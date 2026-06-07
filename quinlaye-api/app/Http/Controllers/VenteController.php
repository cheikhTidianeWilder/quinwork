<?php

namespace App\Http\Controllers;

use App\Models\Caisse;
use App\Models\MouvementStock;
use App\Models\Produit;
use App\Models\Vente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VenteController extends Controller
{
    public function index(Request $request)
    {
        $query = Vente::with('client', 'user', 'details.produit');

        if ($request->filled('date_debut')) {
            $query->whereDate('date', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('date', '<=', $request->date_fin);
        }
        if ($request->filled('statut')) {
            $query->where('statut', $request->statut);
        }
        if ($request->filled('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        return response()->json($query->orderByDesc('date')->orderByDesc('id')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'date'          => 'required|date',
            'client_id'     => 'nullable|exists:clients,id',
            'mode_paiement' => 'required|in:especes,credit,mobile_money',
            'remise'        => 'numeric|min:0',
            'notes'         => 'nullable|string',
            'details'       => 'required|array|min:1',
            'details.*.produit_id'    => 'required|exists:produits,id',
            'details.*.quantite'      => 'required|integer|min:1',
            'details.*.prix_unitaire' => 'required|numeric|min:0',
            'details.*.remise'        => 'numeric|min:0',
        ]);

        return DB::transaction(function () use ($request) {
            $total = 0;

            foreach ($request->details as $detail) {
                $produit = Produit::lockForUpdate()->findOrFail($detail['produit_id']);

                if ($produit->stock_actuel < $detail['quantite']) {
                    abort(422, "Stock insuffisant pour le produit : {$produit->nom} (stock : {$produit->stock_actuel})");
                }

                $sous_total = ($detail['prix_unitaire'] * $detail['quantite']) - ($detail['remise'] ?? 0);
                $total += $sous_total;
            }

            $total -= ($request->remise ?? 0);

            $statut = $request->mode_paiement === 'credit' ? 'credit' : 'payee';

            $vente = Vente::create([
                'client_id'     => $request->client_id,
                'user_id'       => auth()->id(),
                'date'          => $request->date,
                'total'         => $total,
                'remise'        => $request->remise ?? 0,
                'mode_paiement' => $request->mode_paiement,
                'statut'        => $statut,
                'notes'         => $request->notes,
            ]);

            foreach ($request->details as $detail) {
                $produit = Produit::find($detail['produit_id']);
                $stockAvant = $produit->stock_actuel;

                $vente->details()->create([
                    'produit_id'    => $detail['produit_id'],
                    'quantite'      => $detail['quantite'],
                    'prix_unitaire' => $detail['prix_unitaire'],
                    'remise'        => $detail['remise'] ?? 0,
                ]);

                $produit->decrement('stock_actuel', $detail['quantite']);

                MouvementStock::create([
                    'produit_id'  => $produit->id,
                    'type'        => 'sortie',
                    'quantite'    => $detail['quantite'],
                    'stock_avant' => $stockAvant,
                    'stock_apres' => $produit->stock_actuel,
                    'motif'       => 'Vente #' . $vente->id,
                    'date'        => $request->date,
                    'source_type' => Vente::class,
                    'source_id'   => $vente->id,
                ]);
            }

            if ($statut === 'payee') {
                Caisse::create([
                    'user_id'    => auth()->id(),
                    'type'       => 'entree',
                    'montant'    => $total,
                    'motif'      => 'Vente #' . $vente->id,
                    'date'       => $request->date,
                    'source_type' => Vente::class,
                    'source_id'  => $vente->id,
                ]);
            }

            if ($statut === 'credit' && $request->client_id) {
                $vente->client->increment('solde_credit', $total);
            }

            return response()->json($vente->load('details.produit', 'client'), 201);
        });
    }

    public function show(Vente $vente)
    {
        return response()->json($vente->load('details.produit', 'client', 'user'));
    }

    public function destroy(Vente $vente)
    {
        if ($vente->statut === 'annulee') {
            return response()->json(['message' => 'Vente déjà annulée.'], 422);
        }

        return DB::transaction(function () use ($vente) {
            // Restauration du stock
            foreach ($vente->details as $detail) {
                $produit = $detail->produit;
                $stockAvant = $produit->stock_actuel;
                $produit->increment('stock_actuel', $detail->quantite);

                MouvementStock::create([
                    'produit_id'  => $produit->id,
                    'type'        => 'entree',
                    'quantite'    => $detail->quantite,
                    'stock_avant' => $stockAvant,
                    'stock_apres' => $produit->stock_actuel,
                    'motif'       => 'Annulation vente #' . $vente->id,
                    'date'        => now()->toDateString(),
                    'source_type' => Vente::class,
                    'source_id'   => $vente->id,
                ]);
            }

            // Contre-passation en caisse si la vente était payée
            if ($vente->statut === 'payee') {
                Caisse::create([
                    'user_id'     => auth()->id(),
                    'type'        => 'sortie',
                    'montant'     => $vente->total,
                    'motif'       => 'Annulation vente #' . $vente->id,
                    'date'        => now()->toDateString(),
                    'source_type' => Vente::class,
                    'source_id'   => $vente->id,
                ]);
            }

            // Décrémentation du crédit client si la vente était en crédit
            if ($vente->statut === 'credit' && $vente->client_id) {
                $vente->client->decrement('solde_credit', $vente->total);
            }

            $vente->update(['statut' => 'annulee']);

            return response()->json(['message' => 'Vente annulée, stock restauré et caisse corrigée.']);
        });
    }
}
