<?php

namespace App\Http\Controllers;

use App\Models\Caisse;
use App\Models\Produit;
use App\Models\Vente;
use App\Models\VenteDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $today = now()->toDateString();
        $moisDebut = now()->startOfMonth()->toDateString();

        $ventesJour = Vente::whereDate('date', $today)->where('statut', 'payee')->sum('total');
        $ventesMois = Vente::whereDate('date', '>=', $moisDebut)->where('statut', 'payee')->sum('total');
        $nombreVentesJour = Vente::whereDate('date', $today)->where('statut', '!=', 'annulee')->count();

        $soldeEntrees = Caisse::where('type', 'entree')->sum('montant');
        $soldeSorties = Caisse::where('type', 'sortie')->sum('montant');

        $produitsFaibleStock = Produit::where('actif', true)
            ->whereRaw('stock_actuel <= stock_minimum')
            ->count();

        $topProduits = VenteDetail::select('produit_id', DB::raw('SUM(quantite) as total_vendu'))
            ->with('produit')
            ->whereHas('vente', fn($q) => $q->where('statut', 'payee')->whereDate('date', '>=', $moisDebut))
            ->groupBy('produit_id')
            ->orderByDesc('total_vendu')
            ->limit(5)
            ->get();

        $ventesParJour = Vente::select(DB::raw('DATE(date) as jour'), DB::raw('SUM(total) as total'))
            ->where('statut', 'payee')
            ->whereDate('date', '>=', now()->subDays(29)->toDateString())
            ->groupBy('jour')
            ->orderBy('jour')
            ->get();

        return response()->json([
            'ventes_jour'          => $ventesJour,
            'ventes_mois'          => $ventesMois,
            'nombre_ventes_jour'   => $nombreVentesJour,
            'solde_caisse'         => $soldeEntrees - $soldeSorties,
            'produits_faible_stock' => $produitsFaibleStock,
            'top_produits'         => $topProduits,
            'ventes_par_jour'      => $ventesParJour,
        ]);
    }
}
