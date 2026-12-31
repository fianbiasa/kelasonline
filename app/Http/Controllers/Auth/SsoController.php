<?php

namespace App\Http\Controllers\Auth;

use App\Actions\SyncSsoUser;
use App\Http\Controllers\Controller;
use App\Services\AksesMaster;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use JsonException;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Laravel\Socialite\Two\User;
use Symfony\Component\HttpFoundation\Response;

class SsoController extends Controller
{
    public function __construct(private readonly AksesMaster $sso) {}

    public function redirect(Request $request): Response
    {
        if (! $this->sso->canLogin()) {
            return $this->failed($request, 'Login belum bisa dipakai karena AksesMaster belum dikonfigurasi di situs ini.');
        }

        // Inertia::location dipakai karena permintaan XHR tidak bisa mengikuti redirect ke domain lain.
        return Inertia::location(Socialite::driver('aksesmaster')->redirect()->getTargetUrl());
    }

    public function callback(Request $request, SyncSsoUser $sync): Response
    {
        if ($request->has('error')) {
            return $this->failed($request, 'Login dibatalkan. Kamu bisa mencobanya lagi kapan saja.');
        }

        try {
            /** @var User $sso */
            $sso = Socialite::driver('aksesmaster')->user();
        } catch (InvalidStateException) {
            return $this->failed($request, 'Sesi login sudah tidak berlaku. Silakan coba lagi.');
        } catch (GuzzleException|JsonException $e) {
            report($e);

            return $this->failed($request, 'AksesMaster sedang tidak bisa dihubungi. Silakan coba lagi sebentar lagi.');
        }

        $profile = $sso->getRaw();

        if (blank($profile['email'] ?? null) || ($profile['email_verified'] ?? false) !== true) {
            return $this->failed($request, 'Email akun AksesMaster-mu belum terverifikasi.');
        }

        Auth::login($sync->handle($profile));
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    public function logout(Request $request): Response
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->sso->canLogin()
            ? Inertia::location($this->sso->logoutUrl(route('home')))
            : redirect()->route('home');
    }

    private function failed(Request $request, string $message): Response
    {
        return Inertia::render('login-failed', ['message' => $message])->toResponse($request);
    }
}
