<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'organization_id',
        'key',
        'value',
        'type',
    ];

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
