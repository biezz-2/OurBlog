<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define all permissions
        $permissions = [
            // Posts
            ['name' => 'posts:create', 'description' => 'Create posts'],
            ['name' => 'posts:read', 'description' => 'Read posts'],
            ['name' => 'posts:update', 'description' => 'Update posts'],
            ['name' => 'posts:delete', 'description' => 'Delete posts'],
            ['name' => 'posts:moderate', 'description' => 'Moderate all posts'],

            // Pages
            ['name' => 'pages:create', 'description' => 'Create pages'],
            ['name' => 'pages:update', 'description' => 'Update pages'],

            // Users
            ['name' => 'users:manage', 'description' => 'Manage users'],
            ['name' => 'users:view', 'description' => 'View users'],

            // Settings
            ['name' => 'settings:manage', 'description' => 'Manage settings'],

            // Comments
            ['name' => 'comments:moderate', 'description' => 'Moderate comments'],
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(
                ['name' => $permission['name']],
                ['description' => $permission['description']]
            );
        }

        // Define roles and their permissions
        $rolesData = [
            'SUPER_ADMIN' => [
                'description' => 'Full system access and management',
                'permissions' => [
                    'posts:create',
                    'posts:read',
                    'posts:update',
                    'posts:delete',
                    'posts:moderate',
                    'pages:create',
                    'pages:update',
                    'users:manage',
                    'users:view',
                    'settings:manage',
                    'comments:moderate',
                ],
            ],
            'ADMIN' => [
                'description' => 'Manage users and moderate all content',
                'permissions' => [
                    'posts:create',
                    'posts:read',
                    'posts:update',
                    'posts:delete',
                    'posts:moderate',
                    'pages:create',
                    'pages:update',
                    'users:manage',
                    'users:view',
                    'comments:moderate',
                ],
            ],
            'EDITOR' => [
                'description' => 'Publish and edit all posts, moderate comments',
                'permissions' => [
                    'posts:create',
                    'posts:read',
                    'posts:update',
                    'posts:delete',
                    'posts:moderate',
                    'pages:create',
                    'pages:update',
                    'comments:moderate',
                ],
            ],
            'AUTHOR' => [
                'description' => 'Publish and edit own posts, upload media',
                'permissions' => [
                    'posts:create',
                    'posts:read',
                    'posts:update',
                    'posts:delete',
                ],
            ],
            'CONTRIBUTOR' => [
                'description' => 'Submit drafts, cannot publish',
                'permissions' => [
                    'posts:create',
                    'posts:read',
                ],
            ],
            'SUBSCRIBER' => [
                'description' => 'Comment, follow, newsletter access',
                'permissions' => [
                    'posts:read',
                ],
            ],
        ];

        foreach ($rolesData as $roleName => $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleName],
                ['description' => $roleData['description']]
            );

            // Attach permissions to role
            $permissionModels = Permission::whereIn('name', $roleData['permissions'])->get();
            $role->permissions()->syncWithoutDetaching($permissionModels);
        }

        $this->command->info('Roles and Permissions seeded successfully!');
    }
}
