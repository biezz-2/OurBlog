<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory; // Added this import for HasFactory

class SearchQuery extends Model
{
    use HasFactory;

    protected $table = 'search_queries';

    protected $fillable = [
        'query',
        'results_count',
        'clicked_post_id',
    ];

    public function clickedPost()
    {
        return $this->belongsTo(Post::class, 'clicked_post_id', 'id');
    }
}
