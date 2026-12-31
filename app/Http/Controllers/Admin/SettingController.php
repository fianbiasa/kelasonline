<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PhotoSlot;
use App\Http\Controllers\Controller;
use App\Support\Integrations;
use App\Support\SiteContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(SiteContent $content, Integrations $integrations): Response
    {
        return Inertia::render('admin/settings', [
            'photos' => array_map(fn (PhotoSlot $slot): array => [
                'slot' => $slot->value,
                'label' => $slot->label(),
                'hint' => $slot->hint(),
                ...$content->photo($slot),
            ], PhotoSlot::cases()),
            'testimonials' => $content->testimonials(),
            'integrations' => $integrations->all(),
        ]);
    }

    public function updatePhoto(Request $request, PhotoSlot $slot, SiteContent $content): RedirectResponse
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
            'transparent' => ['required', 'boolean'],
        ]);

        $content->replacePhoto($slot, $request->file('photo'), $request->boolean('transparent'));
        Inertia::flash('toast', ['type' => 'success', 'message' => "{$slot->label()} diganti."]);

        return back();
    }

    public function resetPhoto(PhotoSlot $slot, SiteContent $content): RedirectResponse
    {
        $content->resetPhoto($slot);
        Inertia::flash('toast', ['type' => 'success', 'message' => "{$slot->label()} kembali ke bawaan."]);

        return back();
    }

    public function updateTestimonials(Request $request, SiteContent $content): RedirectResponse
    {
        $data = $request->validate([
            'testimonials' => ['present', 'array', 'max:6'],
            'testimonials.*.name' => ['required', 'string', 'max:80'],
            'testimonials.*.role' => ['nullable', 'string', 'max:80'],
            'testimonials.*.quote' => ['required', 'string', 'max:400'],
        ]);

        $content->saveTestimonials(array_map(fn (array $item): array => [
            'name' => $item['name'],
            'role' => $item['role'] ?? null,
            'quote' => $item['quote'],
        ], array_values($data['testimonials'])));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Testimoni disimpan.']);

        return back();
    }
}
