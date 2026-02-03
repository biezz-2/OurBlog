<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Subscriber extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'name',
        'status',
        'preferences',
        'confirmation_token',
        'confirmed_at',
    ];

    protected $casts = [
        'preferences' => 'array',
        'confirmed_at' => 'datetime',
    ];
}
