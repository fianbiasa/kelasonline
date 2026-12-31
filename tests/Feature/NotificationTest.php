<?php

namespace Tests\Feature;

use App\Enums\EnrollmentSource;
use App\Models\Course;
use App\Models\User;
use App\Notifications\LiveSessionStarting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_live_reminder_goes_out_once_by_email_and_whatsapp(): void
    {
        config(['services.wasend.api_key' => 'ws_tes', 'services.wasend.session' => 'kelas']);
        Http::fake(['wasend.web.id/*' => Http::response(['ok' => true])]);
        $course = Course::factory()->create();
        $verified = User::factory()->create(['phone' => '6281234567890']);
        $unverified = User::factory()->create(['phone_verified' => false]);
        foreach ([$verified, $unverified] as $user) {
            $course->enrollments()->create(['user_id' => $user->id, 'source' => EnrollmentSource::Purchase]);
        }
        $course->liveSessions()->create(['title' => 'Tanya jawab', 'starts_at' => now()->addMinutes(30)]);

        $this->artisan('lms:remind');
        $this->artisan('lms:remind');

        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request) => $request->url() === 'https://wasend.web.id/api/v1/sessions/kelas/send/text'
            && $request->hasHeader('X-API-Key', 'ws_tes') && $request['to'] === '6281234567890' && str_contains($request['text'], 'Tanya jawab'));

        $this->assertSame('Tanya jawab', $unverified->notifications()->sole()->data['body']);

        $messages = Mail::getSymfonyTransport()->messages();
        $this->assertCount(2, $messages);
        $this->assertSame('transactional', $messages[0]->getOriginalMessage()->getHeaders()->get('X-Kirim-Type')->getBodyAsString());
    }

    public function test_reminder_mail_is_in_indonesian(): void
    {
        $session = Course::factory()->create()->liveSessions()->create(['title' => 'Tanya jawab', 'starts_at' => now()->addHour()]);

        $html = (string) (new LiveSessionStarting($session))->toMail(User::factory()->create())->render();

        $this->assertStringContainsString('Kalau tombol', $html);
        $this->assertStringNotContainsString('trouble', $html);
    }
}
