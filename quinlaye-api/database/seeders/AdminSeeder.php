<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@quinwork.com'],
            [
                'name'     => 'Administrateur',
                'password' => Hash::make('Admin@2024'),
                'role'     => 'admin',
                'actif'    => true,
            ]
        );

        $this->command->info('Admin créé : admin@quinwork.com / Admin@2024');
    }
}
