<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property array<int, int|null> $answers
 */
#[Fillable(['user_id', 'answers', 'score', 'passed'])]
class QuizAttempt extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['answers' => 'array', 'score' => 'integer', 'passed' => 'boolean'];
    }
}
