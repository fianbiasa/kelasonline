<?php

namespace App\Models;

use App\Enums\EnrollmentSource;
use Carbon\CarbonImmutable;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * @property CarbonImmutable|null $last_login_at
 * @property CarbonImmutable|null $sso_synced_at
 */
#[Fillable(['sso_sub', 'name', 'email', 'phone', 'phone_verified', 'avatar', 'last_login_at', 'sso_synced_at'])]
#[Hidden(['remember_token', 'sso_sub'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Masuk hanya lewat AksesMaster, jadi tidak ada kolom password. Laravel tetap menanyakannya saat login.
     */
    public function getAuthPassword(): string
    {
        return '';
    }

    /** @return HasMany<Enrollment, $this> */
    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    /** @return HasMany<Subscription, $this> */
    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    /** @return HasMany<Order, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /** @return HasMany<Certificate, $this> */
    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class);
    }

    /** @return HasMany<LessonCompletion, $this> */
    public function completions(): HasMany
    {
        return $this->hasMany(LessonCompletion::class);
    }

    public function activeSubscription(): ?Subscription
    {
        return $this->subscriptions()->active()->latest('ends_at')->first();
    }

    /**
     * Boleh membuka materi kursus ini sekarang?
     */
    public function canLearn(Course $course): bool
    {
        if ($this->is_admin) {
            return true;
        }

        $enrollment = $this->enrollments()->whereBelongsTo($course)->first();

        return match ($enrollment?->source) {
            null => false,
            EnrollmentSource::Free, EnrollmentSource::Purchase => true,
            // Akses dari langganan ikut berhenti saat langganannya habis.
            EnrollmentSource::Subscription => $course->in_subscription && $this->activeSubscription() !== null,
        };
    }

    /**
     * Nomor tujuan WhatsApp, hanya kalau sudah diverifikasi di AksesMaster.
     */
    public function routeNotificationForWasend(): ?string
    {
        return $this->phone_verified ? $this->phone : null;
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'phone_verified' => 'boolean',
            'is_admin' => 'boolean',
            'last_login_at' => 'datetime',
            'sso_synced_at' => 'datetime',
        ];
    }
}
