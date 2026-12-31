<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class AksesMasterWebhookTest extends TestCase
{
    use RefreshDatabase;

    /** @param array<string, mixed> $data */
    private function send(string $event, array $data, ?string $occurredAt = null, string $secret = 'rahasia', ?int $time = null): TestResponse
    {
        config(['services.aksesmaster.webhook_secret' => 'rahasia']);
        $body = json_encode(['id' => 'x', 'event' => $event, 'occurred_at' => $occurredAt ?? now()->toIso8601String(), 'data' => $data]);
        $time ??= time();

        return $this->call('POST', '/webhook/aksesmaster', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_AKSESMASTER_SIGNATURE' => "t={$time},v1=".hash_hmac('sha256', "{$time}.{$body}", $secret),
        ], content: $body);
    }

    private function memberWithSession(): User
    {
        $user = User::factory()->create(['last_login_at' => now()->subHour(), 'sso_synced_at' => now()->subHour()]);
        DB::table('sessions')->insert(['id' => 's1', 'user_id' => $user->id, 'payload' => '', 'last_activity' => time()]);

        return $user;
    }

    public function test_single_logout_ends_local_sessions(): void
    {
        $user = $this->memberWithSession();

        $this->send('user.logout', ['sub' => $user->sso_sub])->assertOk();

        $this->assertDatabaseEmpty('sessions');
    }

    public function test_late_logout_does_not_end_a_newer_session(): void
    {
        $user = $this->memberWithSession();

        $this->send('user.logout', ['sub' => $user->sso_sub], now()->subHours(2)->toIso8601String())->assertOk();

        $this->assertDatabaseCount('sessions', 1);
    }

    public function test_bad_old_or_unconfigured_signatures_are_rejected(): void
    {
        $user = $this->memberWithSession();

        $this->send('user.logout', ['sub' => $user->sso_sub], secret: 'salah')->assertUnauthorized();
        $this->send('user.logout', ['sub' => $user->sso_sub], time: time() - 600)->assertUnauthorized();

        config(['services.aksesmaster.webhook_secret' => null]);
        $time = time();
        $this->call('POST', '/webhook/aksesmaster', server: ['HTTP_X_AKSESMASTER_SIGNATURE' => "t={$time},v1=".hash_hmac('sha256', "{$time}.{}", '')], content: '{}')->assertUnauthorized();

        $this->assertDatabaseCount('sessions', 1);
    }

    public function test_profile_changes_are_synced(): void
    {
        $user = $this->memberWithSession();

        $this->send('user.updated', ['sub' => $user->sso_sub, 'name' => 'Nama Baru', 'email' => 'Baru@Example.com', 'phone' => '62811', 'phone_verified' => true])->assertOk();

        $this->assertSame(['Nama Baru', 'baru@example.com', '62811'], array_values($user->refresh()->only(['name', 'email', 'phone'])));
    }

    public function test_deleted_account_is_anonymised(): void
    {
        $user = $this->memberWithSession();

        $this->send('user.deleted', ['sub' => $user->sso_sub])->assertOk();

        $user->refresh();
        $this->assertNull($user->sso_sub);
        $this->assertNull($user->phone);
        $this->assertSame('Akun dihapus', $user->name);
        $this->assertDatabaseEmpty('sessions');
    }
}
