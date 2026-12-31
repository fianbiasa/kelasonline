<?php

namespace Database\Factories;

use App\Enums\CourseLevel;
use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Course>
 */
class CourseFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        $title = 'Kursus '.implode(' ', (array) fake()->unique()->words(3));

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'summary' => fake()->sentence(),
            'level' => CourseLevel::Dasar,
            'price' => 150_000,
            'in_subscription' => true,
            'published_at' => now(),
        ];
    }

    public function free(): static
    {
        return $this->state(['price' => 0]);
    }

    public function draft(): static
    {
        return $this->state(['published_at' => null]);
    }
}
