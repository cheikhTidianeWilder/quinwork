<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fournisseur extends Model
{
    protected $fillable = ['nom', 'telephone', 'email', 'adresse', 'solde_dette'];

    protected $casts = ['solde_dette' => 'float'];

    public function approvisionnements()
    {
        return $this->hasMany(Approvisionnement::class);
    }
}
