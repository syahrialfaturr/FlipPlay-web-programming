<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(CreatorSeeder::class);

        $demoUser = User::firstOrNew([
            'email' => 'user@flipplay.com',
        ]);
        $demoUser->name = 'FlipPlay User';
        $demoUser->password = 'user12345'; // minimal 8 karakter
        $demoUser->role = 'user';
        $demoUser->save();
    }
}
