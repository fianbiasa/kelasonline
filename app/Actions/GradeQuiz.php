<?php

namespace App\Actions;

use App\Models\Lesson;
use App\Models\QuizAttempt;
use App\Models\User;

class GradeQuiz
{
    /**
     * @param  array<int|string, mixed>  $answers  id soal => indeks pilihan
     */
    public function handle(User $user, Lesson $lesson, array $answers): QuizAttempt
    {
        $questions = $lesson->questions;
        abort_if($questions->isEmpty(), 422, 'Kuis ini belum punya soal.');

        $given = $questions->mapWithKeys(fn ($question): array => [
            $question->id => isset($answers[$question->id]) ? (int) $answers[$question->id] : null,
        ]);

        $correct = $questions->filter(fn ($question): bool => $given[$question->id] === $question->correct_option)->count();
        // Dibulatkan ke bawah supaya 69,9 tidak lolos batas 70.
        $score = (int) floor($correct / $questions->count() * 100);

        return $lesson->attempts()->create([
            'user_id' => $user->id,
            'answers' => $given->all(),
            'score' => $score,
            'passed' => $score >= $lesson->passing_score,
        ]);
    }
}
