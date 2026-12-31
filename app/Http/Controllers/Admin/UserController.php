<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('q')->toString());

        return Inertia::render('admin/users', [
            'users' => User::query()->withCount(['enrollments', 'certificates'])
                ->when($search, fn ($query) => $query->whereAny(['name', 'email', 'phone'], 'like', "%{$search}%"))
                ->latest('id')->paginate(25)->withQueryString()
                ->through(fn (User $user): array => [
                    ...$user->only(['id', 'name', 'email', 'avatar', 'phone', 'is_admin', 'enrollments_count', 'certificates_count']),
                    'last_login_at' => $user->last_login_at?->toIso8601String(),
                ]),
            'filters' => ['q' => $search],
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $isAdmin = $request->validate(['is_admin' => ['required', 'boolean']])['is_admin'];

        if ($user->is($request->user())) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Kamu tidak bisa mencabut akses adminmu sendiri.']);

            return back();
        }

        $user->forceFill(['is_admin' => $isAdmin])->save();

        return back();
    }
}
