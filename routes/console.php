<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
 * Cukup satu cron di hosting:  * * * * * php /path/ke/artisan schedule:run
 *
 * Schedule::call dipakai, bukan Schedule::command, supaya semuanya berjalan di
 * proses yang sama. Banyak shared hosting menonaktifkan proc_open.
 */
Schedule::call(fn () => Artisan::call('orders:reconcile'))
    ->name('orders:reconcile')->everyMinute()->withoutOverlapping(5);

Schedule::call(fn () => Artisan::call('lms:remind'))
    ->name('lms:remind')->everyFiveMinutes()->withoutOverlapping(10);

// Pengganti supervisor: habiskan antrean email, WhatsApp, dan laporan SSO tiap menit.
Schedule::call(fn () => Artisan::call('queue:work', ['--stop-when-empty' => true, '--max-time' => 50]))
    ->name('queue:work')->everyMinute()->withoutOverlapping(5);
