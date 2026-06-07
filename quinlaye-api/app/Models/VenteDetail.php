<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VenteDetail extends Model
{
    protected $fillable = ['vente_id', 'produit_id', 'quantite', 'prix_unitaire', 'remise'];

    protected $casts = ['prix_unitaire' => 'float', 'remise' => 'float'];

    public function vente()
    {
        return $this->belongsTo(Vente::class);
    }

    public function produit()
    {
        return $this->belongsTo(Produit::class);
    }

    public function getSousTotalAttribute(): float
    {
        return ($this->prix_unitaire * $this->quantite) - $this->remise;
    }
}
