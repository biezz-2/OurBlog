<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ad extends Model
{
    use HasFactory;

    protected $fillable = [
        'ad_zone_id',
        'name',
        'type',
        'content',
        'image_url',
        'destination_url',
        'start_date',
        'end_date',
        'is_active',
        'impressions',
        'clicks',
        'weight',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_active' => 'boolean',
    ];

    public function zone()
    {
        return $this->belongsTo(AdZone::class, 'ad_zone_id');
    }
}
