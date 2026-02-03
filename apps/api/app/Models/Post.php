<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $table = 'posts';
    public $incrementing = true;
    protected $keyType = 'int';
    protected $guarded = [];

    protected $casts = [
        'content' => 'json',
    ];

    public function organization()
    {
        return $this->belongsTo(Organization::class, 'orgId', 'id');
    }

    public function categories()
    {
        return $this->belongsToMany(Category::class, '_CategoryToPost', 'B', 'A');
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class, '_PostToTag', 'A', 'B');
    }

    public function seo()
    {
        return $this->hasOne(Seo::class, 'post_id', 'id');
    }

    public function analytics()
    {
        return $this->hasMany(Analytics::class, 'post_id', 'id');
    }
}
