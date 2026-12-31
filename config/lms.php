<?php

return [

    // Email yang otomatis menjadi admin saat login. AksesMaster hanya meloloskan
    // email yang sudah terverifikasi, jadi daftar ini aman dipakai sebagai penentu.
    'admin_emails' => array_values(array_filter(array_map(
        fn (string $email): string => strtolower(trim($email)),
        explode(',', (string) env('ADMIN_EMAILS', '')),
    ))),

    // Batas nominal satu pembayaran di MultiQRIS.
    'max_price' => 9_999_000,

];
