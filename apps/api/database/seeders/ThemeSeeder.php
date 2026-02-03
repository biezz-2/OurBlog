<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Theme;

class ThemeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $themes = [
            [
                'name' => 'Minimal',
                'slug' => 'minimal',
                'version' => '1.0.0',
                'is_active' => true,
                'config' => json_encode([
                    'colors' => [
                        'primary' => '#2c3e50',
                        'secondary' => '#34495e',
                        'background' => '#ffffff',
                        'text' => '#333333',
                    ],
                    'fonts' => [
                        'heading' => 'system-ui',
                        'body' => 'system-ui',
                    ],
                    'layout' => [
                        'maxWidth' => '1200px',
                        'sidebarPosition' => 'right',
                    ],
                ]),
            ],
            [
                'name' => 'Magazine',
                'slug' => 'magazine',
                'version' => '1.0.0',
                'is_active' => false,
                'config' => json_encode([
                    'colors' => [
                        'primary' => '#e74c3c',
                        'secondary' => '#c0392b',
                        'background' => '#f8f9fa',
                        'text' => '#2d3436',
                    ],
                    'fonts' => [
                        'heading' => 'Georgia, serif',
                        'body' => 'Helvetica, Arial, sans-serif',
                    ],
                    'layout' => [
                        'maxWidth' => '1400px',
                        'sidebarPosition' => 'right',
                    ],
                ]),
            ],
            [
                'name' => 'Portfolio',
                'slug' => 'portfolio',
                'version' => '1.0.0',
                'is_active' => false,
                'config' => json_encode([
                    'colors' => [
                        'primary' => '#3498db',
                        'secondary' => '#2980b9',
                        'background' => '#ecf0f1',
                        'text' => '#34495e',
                    ],
                    'fonts' => [
                        'heading' => 'Montserrat, sans-serif',
                        'body' => 'Open Sans, sans-serif',
                    ],
                    'layout' => [
                        'maxWidth' => '1600px',
                        'sidebarPosition' => 'none',
                    ],
                ]),
            ],
            [
                'name' => 'Classic',
                'slug' => 'classic',
                'version' => '1.0.0',
                'is_active' => false,
                'config' => json_encode([
                    'colors' => [
                        'primary' => '#16a085',
                        'secondary' => '#1abc9c',
                        'background' => '#ffffff',
                        'text' => '#2c3e50',
                    ],
                    'fonts' => [
                        'heading' => 'Merriweather, serif',
                        'body' => 'Lato, sans-serif',
                    ],
                    'layout' => [
                        'maxWidth' => '1100px',
                        'sidebarPosition' => 'left',
                    ],
                ]),
            ],
        ];

        foreach ($themes as $theme) {
            Theme::updateOrCreate(
                ['slug' => $theme['slug']],
                $theme
            );
        }
    }
}
