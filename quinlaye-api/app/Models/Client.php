<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    protected $fillable = ['nom', 'telephone', 'email', 'adresse', 'solde_credit'];

    protected $casts = ['solde_credit' => 'float'];

    public function ventes()
    {
        return $this->hasMany(Vente::class);
    }
}
