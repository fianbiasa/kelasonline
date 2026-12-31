<?php

namespace App\Http\Presenters;

use App\Models\Course;
use App\Models\LiveSession;

final class CoursePresenter
{
    /**
     * Butuh relasi `category` dan withCount('lessons').
     *
     * @return array<string, mixed>
     */
    public static function card(Course $course): array
    {
        return [
            'title' => $course->title,
            'slug' => $course->slug,
            'summary' => $course->summary,
            'thumbnail' => $course->thumbnailUrl(),
            'level' => $course->level->value,
            'category' => $course->category?->name,
            'price' => $course->price,
            'in_subscription' => $course->in_subscription,
            'lessons_count' => $course->lessons_count,
        ];
    }

    /** @return array<string, mixed> */
    public static function live(LiveSession $session): array
    {
        return [
            'id' => $session->id,
            'title' => $session->title,
            'description' => $session->description,
            'starts_at' => $session->starts_at->toIso8601String(),
            'ends_at' => $session->endsAt()->toIso8601String(),
        ];
    }
}
