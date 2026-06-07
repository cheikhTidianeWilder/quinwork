<?php

namespace App\Http\Controllers;

use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index(Request $request)
    {
        $query = Produit::with('categorie');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'like', "%$search%")
                  ->orWhere('reference', 'like', "%$search%")
                  ->orWhere('code_barre', 'like', "%$search%");
            });
        }

        if ($request->filled('categorie_id')) {
            $query->where('categorie_id', $request->categorie_id);
        }

        if ($request->boolean('stock_faible')) {
            $query->whereRaw('stock_actuel <= stock_minimum');
        }

        if ($request->boolean('actif')) {
            $query->where('actif', true);
        }

        return response()->json($query->orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'           => 'required|string|max:255',
            'reference'     => 'nullable|string|unique:produits',
            'categorie_id'  => 'nullable|exists:categories,id',
            'prix_achat'    => 'required|numeric|min:0',
            'prix_vente'    => 'required|numeric|min:0',
            'stock_actuel'  => 'integer|min:0',
            'stock_minimum' => 'integer|min:0',
            'unite'         => 'nullable|string',
            'code_barre'    => 'nullable|string',
        ]);

        $produit = Produit::create($data);

        return response()->json($produit->load('categorie'), 201);
    }

    public function show(Produit $produit)
    {
        return response()->json($produit->load('categorie', 'mouvements'));
    }

    public function update(Request $request, Produit $produit)
    {
        $data = $request->validate([
            'nom'           => 'string|max:255',
            'reference'     => 'nullable|string|unique:produits,reference,' . $produit->id,
            'categorie_id'  => 'nullable|exists:categories,id',
            'prix_achat'    => 'numeric|min:0',
            'prix_vente'    => 'numeric|min:0',
            'stock_minimum' => 'integer|min:0',
            'unite'         => 'nullable|string',
            'code_barre'    => 'nullable|string',
            'actif'         => 'boolean',
        ]);

        $produit->update($data);

        return response()->json($produit->load('categorie'));
    }

    public function destroy(Produit $produit)
    {
        $produit->update(['actif' => false]);
        return response()->json(['message' => 'Produit désactivé.']);
    }

    public function alertesStock()
    {
        $produits = Produit::with('categorie')
            ->where('actif', true)
            ->whereRaw('stock_actuel <= stock_minimum')
            ->orderBy('stock_actuel')
            ->get();

        return response()->json($produits);
    }
}
