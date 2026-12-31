<?php

namespace App\Models;

use App\Contracts\Purchasable;
use App\Enums\CourseLevel;
use App\Enums\EnrollmentSource;
use Carbon\CarbonImmutable;
use Database\Factories\CourseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\Storage;

/**
 * @property CourseLevel $level
 * @property CarbonImmutable|null $published_at
 */
#[Fillable(['category_id', 'title', 'slug', 'summary', 'description', 'instructor_name', 'thumbnail_path', 'level', 'price', 'in_subscription', 'published_at'])]
class Course extends Model implements Purchasable
{
    /** @use HasFactory<CourseFactory> */
    use HasFactory;

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return HasMany<Section, $this> */
    public function sections(): HasMany
    {
        return $this->hasMany(Section::class)->orderBy('position')->orderBy('id');
    }

    /**
     * Semua materi, urut sesuai kurikulum.
     *
     * @return HasManyThrough<Lesson, Section, $this>
     */
    public function lessons(): HasManyThrough
    {
        return $this->hasManyThrough(Lesson::class, Section::class)
            ->orderBy('sections.position')->orderBy('sections.id')
            ->orderBy('lessons.position')->orderBy('lessons.id');
    }

    /** @return HasMany<LiveSession, $this> */
    public function liveSessions(): HasMany
    {
        return $this->hasMany(LiveSession::class)->orderBy('starts_at');
    }

    /** @return HasMany<Enrollment, $this> */
    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    /** @param Builder<$this> $query */
    #[Scope]
    protected function published(Builder $query): void
    {
        $query->whereNotNull('published_at');
    }

    public function isFree(): bool
    {
        return $this->price === 0;
    }

    public function thumbnailUrl(): ?string
    {
        return $this->thumbnail_path ? Storage::disk('public')->url($this->thumbnail_path) : null;
    }

    public function purchaseName(): string
    {
        return $this->title;
    }

    public function purchasePrice(): int
    {
        return $this->price;
    }

    public function grant(Order $order): void
    {
        $this->enrollments()->updateOrCreate(
            ['user_id' => $order->user_id],
            ['source' => EnrollmentSource::Purchase],
        );
    }

    public function toSsoProduct(): array
    {
        return ['sku' => "kursus-{$this->id}", 'name' => $this->title, 'type' => 'one_time', 'price' => $this->price];
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'level' => CourseLevel::class,
            'price' => 'integer',
            'in_subscription' => 'boolean',
            'published_at' => 'datetime',
        ];
    }
}
