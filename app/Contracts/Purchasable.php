<?php

namespace App\Contracts;

use App\Models\Order;

/**
 * Sesuatu yang bisa dibeli lewat checkout: kursus atau paket langganan.
 */
interface Purchasable
{
    public function purchaseName(): string;

    public function purchasePrice(): int;

    /**
     * Berikan hak akses kepada pembeli. Hanya dipanggil sekali per pesanan lunas.
     */
    public function grant(Order $order): void;

    /**
     * Keterangan produk untuk Events API AksesMaster.
     *
     * @return array{sku: string, name: string, type: string, price: int}
     */
    public function toSsoProduct(): array;
}
