<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vente extends Model
{
    protected $fillable = [
        'client_id', 'user_id', 'date', 'total',
        'remise', 'mode_paiement', 'statut', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'total' => 'float',
        'remise' => 'float',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function details()
    {
        return $this->hasMany(VenteDetail::class);
    }

    public function getTotalNetAttribute(): float
    {
        return $this->total - $this->remise;
    }
}
