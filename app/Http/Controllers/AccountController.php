<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Profil hanya ditampilkan. Mengubahnya di AksesMaster, tempat data itu berasal.
 */
class AccountController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('account', [
            'profile' => $request->user()->only(['name', 'email', 'phone', 'phone_verified', 'avatar']),
            'manageUrl' => config('services.aksesmaster.base_url').'/account',
        ]);
    }
}
