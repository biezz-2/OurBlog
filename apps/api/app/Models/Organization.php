<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    protected $table = 'Organization';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];

    public function siteConfig()
    {
        return $this->hasOne(SiteConfig::class, 'orgId', 'id');
    }

    public function posts()
    {
        return $this->hasMany(Post::class, 'orgId', 'id');
    }

    public function members()
    {
        return $this->hasMany(Member::class, 'orgId', 'id');
    }

    public function categories()
    {
        return $this->hasMany(Category::class, 'orgId', 'id');
    }

    public function tags()
    {
        return $this->hasMany(Tag::class, 'orgId', 'id');
    }
}
