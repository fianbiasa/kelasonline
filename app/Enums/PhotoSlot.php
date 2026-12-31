<?php

namespace App\Enums;

/**
 * Tempat foto yang bisa diganti di Admin > Pengaturan.
 */
enum PhotoSlot: string
{
    case Hero = 'hero';
    case About = 'tentang';
    case Greeting = 'sapaan';

    public function label(): string
    {
        return match ($this) {
            self::Hero => 'Foto utama beranda',
            self::About => 'Foto bagian tentang',
            self::Greeting => 'Foto sapaan di dashboard',
        };
    }

    public function hint(): string
    {
        return match ($this) {
            self::Hero => 'Tampil besar di bagian atas beranda. Paling bagus foto orang tegak dengan latar transparan (PNG atau WebP).',
            self::About => 'Tampil di tengah beranda. Pakai foto mendatar.',
            self::Greeting => 'Tampil di banner sapaan siswa dan admin. Paling bagus latar transparan.',
        };
    }

    public function defaultPath(): string
    {
        return match ($this) {
            self::Hero => '/images/hero.webp',
            self::About => '/images/tentang.webp',
            self::Greeting => '/images/sapaan.webp',
        };
    }

    public function defaultIsTransparent(): bool
    {
        return $this !== self::About;
    }

    public function settingKey(): string
    {
        return "foto.{$this->value}";
    }
}
