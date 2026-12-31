<?php

namespace App\Http\Controllers;

use App\Enums\PhotoSlot;
use App\Http\Presenters\CoursePresenter;
use App\Models\Course;
use App\Models\Plan;
use App\Support\SiteContent;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(SiteContent $content): Response
    {
        return Inertia::render('home', [
            'courses' => Course::query()->published()->with('category')->withCount('lessons')
                ->latest('published_at')->limit(6)->get()
                ->map(CoursePresenter::card(...)),
            'cheapestPlan' => Plan::query()->where('is_active', true)->orderBy('price')->first(['name', 'price', 'duration_months']),
            'photos' => ['hero' => $content->photo(PhotoSlot::Hero), 'about' => $content->photo(PhotoSlot::About)],
            'testimonials' => $content->testimonials(),
        ]);
    }
}
