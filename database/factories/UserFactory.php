<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'sso_sub' => (string) Str::uuid(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => '62812'.fake()->unique()->numerify('########'),
            'phone_verified' => true,
            'avatar' => null,
            'is_admin' => false,
            'last_login_at' => now(),
            'sso_synced_at' => now(),
            'remember_token' => null,
        ];
    }

    public function admin(): static
    {
        return $this->state(['is_admin' => true]);
    }
}
