<?php

namespace App\Enums;

enum CourseLevel: string
{
    case Dasar = 'dasar';
    case Menengah = 'menengah';
    case Lanjutan = 'lanjutan';

    public function label(): string
    {
        return ucfirst($this->value);
    }
}
