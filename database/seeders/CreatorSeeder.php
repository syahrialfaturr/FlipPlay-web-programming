<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew([
            'email' => 'creator@flipplay.com',
        ]);

        $creator->name = 'FlipPlay Creator';
        $creator->password = 'creator123';
        $creator->role = 'creator';

        $creator->save();
    }
}
