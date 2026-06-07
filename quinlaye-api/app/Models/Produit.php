<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    protected $fillable = [
        'nom', 'reference', 'categorie_id', 'prix_achat',
        'prix_vente', 'stock_actuel', 'stock_minimum',
        'unite', 'photo', 'code_barre', 'actif',
    ];

    protected $casts = [
        'actif' => 'boolean',
        'prix_achat' => 'float',
        'prix_vente' => 'float',
    ];

    public function categorie()
    {
        return $this->belongsTo(Categorie::class);
    }

    public function mouvements()
    {
        return $this->hasMany(MouvementStock::class);
    }

    public function venteDetails()
    {
        return $this->hasMany(VenteDetail::class);
    }

    public function approvisionnementDetails()
    {
        return $this->hasMany(ApprovisionnementDetail::class);
    }

    public function isStockFaible(): bool
    {
        return $this->stock_actuel <= $this->stock_minimum;
    }
}
