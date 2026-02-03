<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AdZone extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'allowed_types',
        'dimensions',
    ];

    protected $casts = [
        'allowed_types' => 'array',
    ];

    public function ads()
    {
        return $this->hasMany(Ad::class);
    }
}
