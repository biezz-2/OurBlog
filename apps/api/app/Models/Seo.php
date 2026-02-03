<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Seo extends Model
{
    use HasFactory;

    protected $table = 'seo';

    protected $fillable = [
        'post_id',
        'type',
        'title',
        'description',
        'canonical_url',
        'robots',
        'og_image',
        'schema_json',
    ];

    protected $casts = [
        'schema_json' => 'array',
    ];

    public function post()
    {
        return $this->belongsTo(Post::class, 'post_id', 'id');
    }
}
