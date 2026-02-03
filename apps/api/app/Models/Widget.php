<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Widget extends Model
{
    protected $fillable = [
        'organization_id',
        'type',
        'area',
        'order',
        'config',
        'visibility',
    ];

    protected $casts = [
        'config' => 'array',
        'visibility' => 'array',
    ];

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
