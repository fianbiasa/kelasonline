<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Section;
use App\Support\Reorder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SectionController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $data = $request->validate(['title' => ['required', 'string', 'max:150']]);
        $course->sections()->create([...$data, 'position' => (int) $course->sections()->max('position') + 1]);

        return back();
    }

    public function update(Request $request, Section $section): RedirectResponse
    {
        $section->update($request->validate(['title' => ['required', 'string', 'max:150']]));

        return back();
    }

    public function move(Request $request, Section $section): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];
        Reorder::move($section->course->sections, $section, $direction);

        return back();
    }

    public function destroy(Section $section): RedirectResponse
    {
        $section->delete();

        return back();
    }
}
