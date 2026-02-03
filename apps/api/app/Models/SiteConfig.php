<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteConfig extends Model
{
    protected $table = 'SiteConfig';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];

    public function organization()
    {
        return $this->belongsTo(Organization::class, 'orgId', 'id');
    }

    public function activeTheme()
    {
        return $this->belongsTo(Theme::class, 'active_theme_id');
    }
}
