<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $query = Client::query();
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

        return response()->json(Client::create($data), 201);
    }

    public function show(Client $client)
    {
        return response()->json($client->load('ventes'));
    }

    public function update(Request $request, Client $client)
    {
        $data = $request->validate([
            'nom'       => 'string|max:255',
            'telephone' => 'nullable|string',
            'email'     => 'nullable|email',
            'adresse'   => 'nullable|string',
        ]);
        $client->update($data);
        return response()->json($client);
    }

    public function destroy(Client $client)
    {
        $client->delete();
        return response()->json(['message' => 'Client supprimé.']);
    }

    public function reglerCredit(Request $request, Client $client)
    {
        $request->validate(['montant' => 'required|numeric|min:0.01']);

        $montant = min($request->montant, $client->solde_credit);
        $client->decrement('solde_credit', $montant);

        \App\Models\Caisse::create([
            'user_id' => auth()->id(),
            'type'    => 'entree',
            'montant' => $montant,
            'motif'   => 'Règlement crédit client : ' . $client->nom,
            'date'    => now()->toDateString(),
        ]);

        return response()->json(['message' => 'Crédit réglé.', 'solde_restant' => $client->solde_credit]);
    }
}
