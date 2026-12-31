<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Plan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('plans', [
            'plans' => Plan::query()->where('is_active', true)->orderBy('duration_months')
                ->get(['id', 'name', 'description', 'price', 'duration_months']),
            'coursesCount' => Course::query()->published()->where('in_subscription', true)->count(),
            'activeUntil' => $request->user()?->activeSubscription()?->ends_at->toIso8601String(),
        ]);
    }
}
