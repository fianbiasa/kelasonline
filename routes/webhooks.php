<?php

use App\Http\Controllers\Webhook\AksesMasterWebhookController;
use App\Http\Controllers\Webhook\MultiQrisWebhookController;
use Illuminate\Support\Facades\Route;

// Di luar grup "web": tanpa sesi dan CSRF. Keasliannya dijamin tanda tangan HMAC.
Route::post('webhook/aksesmaster', AksesMasterWebhookController::class)->name('webhooks.aksesmaster');
Route::post('webhook/multiqris', MultiQrisWebhookController::class)->name('webhooks.multiqris');
