<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class MouvementStock extends Model
{
    protected $table = 'mouvements_stock';

    protected $fillable = [
        'produit_id', 'type', 'quantite', 'stock_avant',
        'stock_apres', 'motif', 'date', 'source_type', 'source_id',
    ];

    protected $casts = ['date' => 'date'];

    public function produit()
    {
        return $this->belongsTo(Produit::class);
    }

    public function source(): MorphTo
    {
        return $this->morphTo();
    }
}
