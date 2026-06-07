<?php

namespace App\Http\Controllers;

use App\Models\Approvisionnement;
use App\Models\MouvementStock;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ApprovisionnementController extends Controller
{
    public function index(Request $request)
    {
        $query = Approvisionnement::with('fournisseur', 'details.produit');

        if ($request->filled('fournisseur_id')) {
            $query->where('fournisseur_id', $request->fournisseur_id);
        }
        if ($request->filled('date_debut')) {
            $query->whereDate('date', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('date', '<=', $request->date_fin);
        }

        return response()->json($query->orderByDesc('date')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'fournisseur_id' => 'nullable|exists:fournisseurs,id',
            'date'           => 'required|date',
            'notes'          => 'nullable|string',
            'details'        => 'required|array|min:1',
            'details.*.produit_id'  => 'required|exists:produits,id',
            'details.*.quantite'    => 'required|integer|min:1',
            'details.*.prix_achat'  => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($request) {
            $total = collect($request->details)->sum(fn($d) => $d['prix_achat'] * $d['quantite']);

            $appro = Approvisionnement::create([
                'fournisseur_id' => $request->fournisseur_id,
                'date'           => $request->date,
                'total'          => $total,
                'notes'          => $request->notes,
            ]);

            foreach ($request->details as $detail) {
                $appro->details()->create($detail);

                $produit = Produit::find($detail['produit_id']);
                $stockAvant = $produit->stock_actuel;
                $produit->increment('stock_actuel', $detail['quantite']);

                if ($detail['prix_achat'] > 0) {
                    $produit->update(['prix_achat' => $detail['prix_achat']]);
                }

                MouvementStock::create([
                    'produit_id'  => $produit->id,
                    'type'        => 'entree',
                    'quantite'    => $detail['quantite'],
                    'stock_avant' => $stockAvant,
                    'stock_apres' => $produit->stock_actuel,
                    'motif'       => 'Approvisionnement #' . $appro->id,
                    'date'        => $request->date,
                    'source_type' => Approvisionnement::class,
                    'source_id'   => $appro->id,
                ]);
            }

            return response()->json($appro->load('details.produit', 'fournisseur'), 201);
        });
    }

    public function show(Approvisionnement $approvisionnement)
    {
        return response()->json($approvisionnement->load('details.produit', 'fournisseur'));
    }

    public function destroy(Approvisionnement $approvisionnement)
    {
        return response()->json(['message' => 'Suppression non autorisée. Annulez via ajustement de stock.'], 403);
    }
}
