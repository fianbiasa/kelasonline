<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    // Login (SSO), Events API, dan webhook. https://aksesmaster.com/docs
    'aksesmaster' => [
        'base_url' => rtrim((string) env('AKSESMASTER_URL', 'https://aksesmaster.com'), '/'),
        'client_id' => env('AKSESMASTER_CLIENT_ID'),
        'client_secret' => env('AKSESMASTER_CLIENT_SECRET'),
        'redirect' => env('AKSESMASTER_REDIRECT_URI', rtrim((string) env('APP_URL'), '/').'/auth/callback'),
        'api_key' => env('AKSESMASTER_API_KEY'),
        'webhook_secret' => env('AKSESMASTER_WEBHOOK_SECRET'),
    ],

    // Pembayaran QRIS. https://multiqris.jowgroup.id/docs
    'multiqris' => [
        'base_url' => rtrim((string) env('MULTIQRIS_URL', 'https://multiqris.jowgroup.id/api/v1'), '/'),
        'api_key' => env('MULTIQRIS_API_KEY'),
        'webhook_secret' => env('MULTIQRIS_WEBHOOK_SECRET'),
        // Kosong = modul default di panel MultiQRIS. Pilihan: gobiz, shopeepay.
        'provider' => env('MULTIQRIS_PROVIDER'),
    ],

    // Notifikasi WhatsApp. https://wasend.web.id/docs
    'wasend' => [
        'base_url' => rtrim((string) env('WASEND_URL', 'https://wasend.web.id/api/v1'), '/'),
        'api_key' => env('WASEND_API_KEY'),
        'session' => env('WASEND_SESSION'),
    ],

    // Video materi. https://bunny.net/docs/stream/token-authentication
    'bunny' => [
        'embed_url' => rtrim((string) env('BUNNY_EMBED_URL', 'https://player.mediadelivery.net/embed'), '/'),
        'library_id' => env('BUNNY_LIBRARY_ID'),
        // Token authentication key di Stream > library > Security, bukan API key library.
        'token_key' => env('BUNNY_TOKEN_KEY'),
    ],

];
