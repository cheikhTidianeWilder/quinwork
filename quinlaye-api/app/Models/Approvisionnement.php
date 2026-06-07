<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Approvisionnement extends Model
{
    protected $fillable = [
        'fournisseur_id', 'date', 'total', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'total' => 'float',
    ];

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function details()
    {
        return $this->hasMany(ApprovisionnementDetail::class);
    }
}
