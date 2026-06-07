<?php

namespace App\Http\Controllers;

use App\Models\MouvementStock;
use App\Models\Produit;
use Illuminate\Http\Request;

class StockController extends Controller
{
    public function mouvements(Request $request)
    {
        $query = MouvementStock::with('produit');

        if ($request->filled('produit_id')) {
            $query->where('produit_id', $request->produit_id);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('date_debut')) {
            $query->whereDate('date', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('date', '<=', $request->date_fin);
        }

        return response()->json($query->orderByDesc('date')->orderByDesc('id')->paginate(50));
    }

    public function ajustement(Request $request)
    {
        $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'quantite'   => 'required|integer|not_in:0',
            'motif'      => 'required|string',
        ]);

        $produit = Produit::findOrFail($request->produit_id);
        $stockAvant = $produit->stock_actuel;
        $newStock = max(0, $stockAvant + $request->quantite);

        $produit->update(['stock_actuel' => $newStock]);

        $mouvement = MouvementStock::create([
            'produit_id'  => $produit->id,
            'type'        => 'ajustement',
            'quantite'    => abs($request->quantite),
            'stock_avant' => $stockAvant,
            'stock_apres' => $newStock,
            'motif'       => $request->motif,
            'date'        => now()->toDateString(),
        ]);

        return response()->json(['produit' => $produit, 'mouvement' => $mouvement]);
    }
}
