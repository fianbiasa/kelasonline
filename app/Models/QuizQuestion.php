<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property list<string> $options
 */
#[Fillable(['question', 'options', 'correct_option', 'explanation', 'position'])]
class QuizQuestion extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['options' => 'array', 'correct_option' => 'integer'];
    }
}
