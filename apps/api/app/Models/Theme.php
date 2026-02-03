<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Theme extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'version',
        'is_active',
        'config',
        'custom_css',
    ];

    protected $casts = [
        'config' => 'array',
        'is_active' => 'boolean',
    ];

    public function siteConfigs()
    {
        return $this->hasMany(SiteConfig::class, 'active_theme_id');
    }
}
