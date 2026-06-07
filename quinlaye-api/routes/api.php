<?php

use App\Http\Controllers\ApprovisionnementController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CaisseController;
use App\Http\Controllers\CategorieController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FournisseurController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\VenteController;
use Illuminate\Support\Facades\Route;

// Auth publique
Route::post('/login', [AuthController::class, 'login']);

// Routes protégées par JWT
Route::middleware('auth:api')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Admin seulement
    Route::post('/register', [AuthController::class, 'register']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'stats']);

    // Produits
    Route::get('/produits/alertes-stock', [ProduitController::class, 'alertesStock']);
    Route::apiResource('/produits', ProduitController::class);

    // Catégories — parameters() force {categorie} au lieu de {category} (anglais)
    Route::apiResource('/categories', CategorieController::class)
        ->except(['show'])
        ->parameters(['categories' => 'categorie']);

    // Ventes
    Route::apiResource('/ventes', VenteController::class)->except(['update']);

    // Approvisionnements
    Route::apiResource('/approvisionnements', ApprovisionnementController::class)->except(['update']);

    // Clients
    Route::post('/clients/{client}/regler-credit', [ClientController::class, 'reglerCredit']);
    Route::apiResource('/clients', ClientController::class);

    // Fournisseurs
    Route::apiResource('/fournisseurs', FournisseurController::class);

    // Caisse
    Route::get('/caisse/solde-du-jour', [CaisseController::class, 'soldeDuJour']);
    Route::get('/caisse', [CaisseController::class, 'index']);
    Route::post('/caisse', [CaisseController::class, 'store']);

    // Stock
    Route::get('/stock/mouvements', [StockController::class, 'mouvements']);
    Route::post('/stock/ajustement', [StockController::class, 'ajustement']);
});
