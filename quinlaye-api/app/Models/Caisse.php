<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Caisse extends Model
{
    protected $fillable = ['user_id', 'type', 'montant', 'motif', 'date', 'source_type', 'source_id'];

    protected $casts = ['date' => 'date', 'montant' => 'float'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function source(): MorphTo
    {
        return $this->morphTo();
    }
}
