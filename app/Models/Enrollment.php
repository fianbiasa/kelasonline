<?php

namespace App\Models;

use App\Enums\EnrollmentSource;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property EnrollmentSource $source
 * @property CarbonImmutable|null $completed_at
 */
#[Fillable(['user_id', 'course_id', 'source', 'last_lesson_id', 'completed_at'])]
class Enrollment extends Model
{
    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<Course, $this> */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['source' => EnrollmentSource::class, 'completed_at' => 'datetime'];
    }
}
