<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Role extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
    ];

    /**
     * Relationships
     */
    public function users()
    {
        return $this->belongsToMany(User::class, 'role_user')->withTimestamps();
    }

    public function permissions()
    {
        return $this->belongsToMany(Permission::class, 'permission_role')->withTimestamps();
    }

    /**
     * Helper Methods
     */
    public function givePermissionTo(string|array $permissions): void
    {
        $permissionNames = is_array($permissions) ? $permissions : [$permissions];
        $permissionModels = Permission::whereIn('name', $permissionNames)->get();
        $this->permissions()->syncWithoutDetaching($permissionModels);
    }

    public function revokePermissionTo(string|array $permissions): void
    {
        $permissionNames = is_array($permissions) ? $permissions : [$permissions];
        $permissionModels = Permission::whereIn('name', $permissionNames)->get();
        $this->permissions()->detach($permissionModels);
    }
}
