<?php

namespace App\Http\Controllers;

use App\Models\Caisse;
use App\Models\Vente;
use App\Models\Approvisionnement;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;

class CaisseController extends Controller
{
    public function index(Request $request)
    {
        $query = Caisse::with(['user', 'source' => function (MorphTo $morphTo) {
            $morphTo->morphWith([
                Vente::class           => ['details.produit', 'client'],
                Approvisionnement::class => ['details.produit', 'fournisseur'],
            ]);
        }]);

        if ($request->filled('date')) {
            $query->whereDate('date', $request->date);
        }
        if ($request->filled('date_debut')) {
            $query->whereDate('date', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('date', '<=', $request->date_fin);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $transactions = $query->orderByDesc('date')->orderByDesc('id')->get();

        $solde = Caisse::sum(
            \DB::raw("CASE WHEN type = 'entree' THEN montant ELSE -montant END")
        );

        return response()->json([
            'transactions' => $transactions,
            'solde'        => $solde,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'type'   => 'required|in:entree,sortie',
            'montant' => 'required|numeric|min:0.01',
            'motif'  => 'required|string',
            'date'   => 'required|date',
        ]);

        $transaction = Caisse::create([
            'user_id' => auth()->id(),
            'type'    => $request->type,
            'montant' => $request->montant,
            'motif'   => $request->motif,
            'date'    => $request->date,
        ]);

        return response()->json($transaction, 201);
    }

    public function soldeDuJour(Request $request)
    {
        $date = $request->get('date', today()->toDateString());

        $entrees = Caisse::whereDate('date', $date)->where('type', 'entree')->sum('montant');
        $sorties = Caisse::whereDate('date', $date)->where('type', 'sortie')->sum('montant');

        return response()->json([
            'date'    => $date,
            'entrees' => $entrees,
            'sorties' => $sorties,
            'solde'   => $entrees - $sorties,
        ]);
    }
}
