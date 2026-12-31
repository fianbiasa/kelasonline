<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\URL;

#[Signature('dev:login {email}')]
#[Description('Buat link masuk sekali jalan (5 menit) tanpa SSO, hanya di APP_ENV=local')]
class DevLogin extends Command
{
    public function handle(): int
    {
        if (! app()->isLocal()) {
            $this->error('Perintah ini hanya untuk APP_ENV=local.');

            return self::FAILURE;
        }

        $user = User::query()->where('email', $this->argument('email'))->firstOrFail();
        // Ditandatangani tanpa domain, supaya tetap sah saat Herd mengalihkan http ke https.
        $this->line(url(URL::temporarySignedRoute('dev.login', now()->addMinutes(5), ['user' => $user->id], absolute: false)));

        return self::SUCCESS;
    }
}
