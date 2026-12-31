<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/plans', [
            'plans' => Plan::query()->withCount(['subscriptions' => fn ($query) => $query->active()])->orderBy('duration_months')
                ->get(['id', 'name', 'description', 'price', 'duration_months', 'is_active']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Plan::query()->create($this->validated($request));

        return back();
    }

    public function update(Request $request, Plan $plan): RedirectResponse
    {
        $plan->update($this->validated($request));

        return back();
    }

    public function destroy(Plan $plan): RedirectResponse
    {
        if (Order::query()->whereMorphedTo('purchasable', $plan)->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Paket yang sudah pernah dipesan tidak bisa dihapus. Nonaktifkan saja.']);

            return back();
        }

        $plan->delete();

        return back();
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:500'],
            'price' => ['required', 'integer', 'min:1', 'max:'.config('lms.max_price')],
            'duration_months' => ['required', 'integer', 'min:1', 'max:36'],
            'is_active' => ['required', 'boolean'],
        ]);
    }
}
