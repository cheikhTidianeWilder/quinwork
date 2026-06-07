<?php

namespace App\Http\Controllers;

use App\Models\Fournisseur;
use Illuminate\Http\Request;

class FournisseurController extends Controller
{
    public function index(Request $request)
    {
        $query = Fournisseur::query();
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where('nom', 'like', "%$s%")->orWhere('telephone', 'like', "%$s%");
        }
        return response()->json($query->orderBy('nom')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'       => 'required|string|max:255',
            'telephone' => 'nullable|string',
            'email'     => 'nullable|email',
            'adresse'   => 'nullable|string',
        ]);

        return response()->json(Fournisseur::create($data), 201);
    }

    public function show(Fournisseur $fournisseur)
    {
        return response()->json($fournisseur->load('approvisionnements.details.produit'));
    }

    public function update(Request $request, Fournisseur $fournisseur)
    {
        $data = $request->validate([
            'nom'       => 'string|max:255',
            'telephone' => 'nullable|string',
            'email'     => 'nullable|email',
            'adresse'   => 'nullable|string',
        ]);
        $fournisseur->update($data);
        return response()->json($fournisseur);
    }

    public function destroy(Fournisseur $fournisseur)
    {
        $fournisseur->delete();
        return response()->json(['message' => 'Fournisseur supprimé.']);
    }
}
