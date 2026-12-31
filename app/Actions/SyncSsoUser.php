<?php

namespace App\Actions;

use App\Models\User;

class SyncSsoUser
{
    /**
     * Simpan profil dari AksesMaster. Kuncinya `sub`, karena email bisa berganti.
     *
     * @param  array<string, mixed>  $profile  isi endpoint userinfo
     */
    public function handle(array $profile): User
    {
        $email = strtolower((string) $profile['email']);

        $user = User::query()->where('sso_sub', $profile['sub'])->first()
            // Akun yang dibuat sebelum pernah login (mis. data contoh) ditautkan lewat email terverifikasi.
            ?? User::query()->whereNull('sso_sub')->where('email', $email)->first()
            ?? new User;

        $user->fill([
            'sso_sub' => $profile['sub'],
            'name' => $profile['name'] ?? $user->name ?? strstr($email, '@', true),
            'email' => $email,
            'phone' => $profile['phone_number'] ?? null,
            'phone_verified' => (bool) ($profile['phone_number_verified'] ?? false),
            'avatar' => $profile['picture'] ?? null,
            'last_login_at' => now(),
            'sso_synced_at' => now(),
        ]);

        if (in_array($email, config('lms.admin_emails'), true)) {
            $user->is_admin = true;
        }

        $user->save();

        return $user;
    }
}
