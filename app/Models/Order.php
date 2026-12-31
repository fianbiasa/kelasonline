<?php

namespace App\Models;

use App\Contracts\Purchasable;
use App\Enums\OrderStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Str;

/**
 * @property OrderStatus $status
 * @property (Model&Purchasable)|null $purchasable
 * @property CarbonImmutable|null $expires_at
 * @property CarbonImmutable|null $paid_at
 * @property CarbonImmutable|null $reported_at
 */
#[Fillable(['code', 'user_id', 'purchasable_type', 'purchasable_id', 'item_name', 'amount', 'total', 'status', 'payment_reference', 'qris_string', 'checkout_url', 'expires_at', 'paid_at', 'provider_transaction_id', 'paid_manually', 'reported_at'])]
class Order extends Model
{
    public static function newCode(): string
    {
        return 'KO-'.now()->format('ymd').'-'.Str::upper(Str::random(8));
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return MorphTo<Model, $this> */
    public function purchasable(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return HasOne<Subscription, $this> */
    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class);
    }

    public function isPending(): bool
    {
        return $this->status === OrderStatus::Pending;
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'amount' => 'integer',
            'total' => 'integer',
            'paid_manually' => 'boolean',
            'expires_at' => 'datetime',
            'paid_at' => 'datetime',
            'reported_at' => 'datetime',
        ];
    }
}
