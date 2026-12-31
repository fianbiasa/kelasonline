<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            // ID tetap member di AksesMaster. Inilah identitasnya, bukan email.
            $table->string('sso_sub')->nullable()->unique();
            $table->string('name');
            $table->string('email')->index();
            $table->string('phone', 32)->nullable();
            $table->boolean('phone_verified')->default(false);
            $table->string('avatar', 500)->nullable();
            $table->boolean('is_admin')->default(false);
            $table->dateTime('last_login_at')->nullable();
            $table->dateTime('sso_synced_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('sessions');
    }
};
