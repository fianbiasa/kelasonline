<?php

namespace App\Http\Controllers;

use App\Http\Presenters\CoursePresenter;
use App\Models\Course;
use App\Models\Plan;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('home', [
            'courses' => Course::query()->published()->with('category')->withCount('lessons')
                ->latest('published_at')->limit(6)->get()
                ->map(CoursePresenter::card(...)),
            'cheapestPlan' => Plan::query()->where('is_active', true)->orderBy('price')->first(['name', 'price', 'duration_months']),
        ]);
    }
}
