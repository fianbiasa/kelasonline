<?php

namespace App\Models;

use App\Contracts\Purchasable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'description', 'price', 'duration_months', 'is_active'])]
class Plan extends Model implements Purchasable
{
    /** @return HasMany<Subscription, $this> */
    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function purchaseName(): string
    {
        return "Langganan {$this->name}";
    }

    public function purchasePrice(): int
    {
        return $this->price;
    }

    public function grant(Order $order): void
    {
        // Perpanjangan sebelum habis menyambung dari tanggal berakhir, jadi sisa hari tidak hangus.
        $latest = Subscription::query()->where('user_id', $order->user_id)->active()->latest('ends_at')->first();
        $startsAt = $latest ? $latest->ends_at : now()->toImmutable();

        $this->subscriptions()->create([
            'user_id' => $order->user_id,
            'order_id' => $order->id,
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->addMonthsNoOverflow($this->duration_months),
        ]);
    }

    public function toSsoProduct(): array
    {
        return ['sku' => "langganan-{$this->id}", 'name' => $this->purchaseName(), 'type' => 'subscription', 'price' => $this->price];
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['price' => 'integer', 'duration_months' => 'integer', 'is_active' => 'boolean'];
    }
}
