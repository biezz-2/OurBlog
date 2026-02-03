<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Follow extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $fillable = [
        'follower_id',
        'blog_id',
        'author_id'
    ];

    protected $dates = ['created_at'];

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($model) {
            if (empty($model->id)) {
                $model->id = (string) Str::ulid();
            }
            $model->created_at = now();
        });
    }

    // Relationships
    public function follower()
    {
        return $this->belongsTo(User::class, 'follower_id');
    }

    public function blog()
    {
        return $this->belongsTo(Organization::class, 'blog_id');
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
