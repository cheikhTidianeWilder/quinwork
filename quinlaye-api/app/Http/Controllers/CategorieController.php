<?php

namespace App\Http\Controllers;

use App\Models\Categorie;
use Illuminate\Http\Request;

class CategorieController extends Controller
{
    public function index()
    {
        return response()->json(Categorie::withCount('produits')->orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'         => 'required|string|max:255|unique:categories',
            'description' => 'nullable|string',
        ]);

        return response()->json(Categorie::create($data), 201);
    }

    public function update(Request $request, Categorie $categorie)
    {
        $data = $request->validate([
            'nom'         => 'string|max:255|unique:categories,nom,' . $categorie->id,
            'description' => 'nullable|string',
        ]);

        $categorie->update($data);
        return response()->json($categorie);
    }

    public function destroy(Categorie $categorie)
    {
        if ($categorie->produits()->count() > 0) {
            return response()->json(['message' => 'Impossible : des produits sont liés à cette catégorie.'], 422);
        }
        $categorie->delete();
        return response()->json(['message' => 'Catégorie supprimée.']);
    }
}
