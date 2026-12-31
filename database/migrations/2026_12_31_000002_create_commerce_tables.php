<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('description', 500)->nullable();
            $table->unsignedInteger('price');
            $table->unsignedTinyInteger('duration_months');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->morphs('purchasable');
            $table->string('item_name');
            $table->unsignedInteger('amount');
            // Nominal yang benar-benar dibayar: amount + kode unik dari MultiQRIS.
            $table->unsignedInteger('total')->nullable();
            $table->string('status', 20)->index();
            $table->string('payment_reference', 64)->nullable()->unique();
            $table->text('qris_string')->nullable();
            $table->string('checkout_url', 500)->nullable();
            $table->dateTime('expires_at')->nullable();
            $table->dateTime('paid_at')->nullable();
            $table->string('provider_transaction_id')->nullable();
            $table->boolean('paid_manually')->default(false);
            // Diisi setelah AksesMaster menerima laporannya; mencegah pendapatan terhitung ganda.
            $table->dateTime('reported_at')->nullable();
            $table->timestamps();
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('plan_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('order_id')->unique()->constrained()->restrictOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->index();
            $table->dateTime('reminded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['subscriptions', 'orders', 'plans'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
