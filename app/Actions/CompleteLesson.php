<?php

namespace App\Actions;

use App\Jobs\ReportCompletionToSso;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use App\Notifications\CertificateIssued;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CompleteLesson
{
    /**
     * Tandai materi selesai. Mengembalikan sertifikat kalau kursusnya baru saja tamat.
     */
    public function handle(User $user, Course $course, Lesson $lesson): ?Certificate
    {
        $certificate = DB::transaction(function () use ($user, $course, $lesson): ?Certificate {
            // Kunci pendaftarannya supaya dua klik bersamaan tidak menerbitkan dua sertifikat.
            $enrollment = $course->enrollments()->whereBelongsTo($user)->lockForUpdate()->first();

            $user->completions()->firstOrCreate(['lesson_id' => $lesson->id]);

            if (! $enrollment || $enrollment->completed_at || ! $this->isFinished($user, $course)) {
                return null;
            }

            $enrollment->update(['completed_at' => now()]);

            return Certificate::query()->create([
                'code' => 'KO-'.Str::upper(Str::random(10)),
                'user_id' => $user->id,
                'course_id' => $course->id,
                'recipient_name' => $user->name,
                'course_title' => $course->title,
                'issued_at' => now(),
            ]);
        });

        if ($certificate) {
            $user->notify(new CertificateIssued($certificate));
            ReportCompletionToSso::dispatch($certificate);
        }

        return $certificate;
    }

    private function isFinished(User $user, Course $course): bool
    {
        $lessonIds = $course->lessons()->pluck('lessons.id');

        return $lessonIds->isNotEmpty()
            && $user->completions()->whereIn('lesson_id', $lessonIds)->count() === $lessonIds->count();
    }
}
