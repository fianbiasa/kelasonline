<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\LiveSession;
use App\Rules\BunnyVideo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;

class LiveSessionController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $course->liveSessions()->create($this->validated($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kelas live ditambahkan.']);

        return back();
    }

    public function update(Request $request, LiveSession $liveSession): RedirectResponse
    {
        $data = $this->validated($request);

        // Jadwal diundur atau dimajukan: pengingatnya perlu dikirim lagi.
        if (! $liveSession->starts_at->equalTo($data['starts_at'])) {
            $data['reminded_at'] = null;
        }

        $liveSession->update($data);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kelas live disimpan.']);

        return back();
    }

    public function destroy(LiveSession $liveSession): RedirectResponse
    {
        $liveSession->delete();

        return back();
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'starts_at' => ['required', 'date'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:600'],
            'meeting_url' => ['nullable', 'url:https', 'max:500'],
            'recording_video_id' => ['nullable', 'string', new BunnyVideo],
        ]);

        $data['starts_at'] = Date::parse($data['starts_at']);
        $data['recording_video_id'] = BunnyVideo::extractId($data['recording_video_id'] ?? null);

        return $data;
    }
}
