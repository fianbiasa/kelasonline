<?php

namespace Tests\Feature;

use App\Models\User;
use App\Socialite\AksesMasterProvider;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\Response;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Laravel\Socialite\Facades\Socialite;
use Tests\TestCase;

class SsoLoginTest extends TestCase
{
    use RefreshDatabase;

    private const array PROFILE = [
        'sub' => '8f1c2c1e-6c0b-4c55-9d0a-2f7d0a3b9e11',
        'name' => 'Budi Santoso',
        'email' => 'Budi@Example.com',
        'email_verified' => true,
        'phone_number' => '6281234567890',
        'phone_number_verified' => true,
    ];

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.aksesmaster.client_id' => 'klien-1',
            'services.aksesmaster.client_secret' => 'rahasia',
            'services.aksesmaster.redirect' => 'http://kelasonline.test/auth/callback',
        ]);
    }

    /** @param array<string, mixed> $profile */
    private function fakeSso(array $profile): void
    {
        $http = new Client(['handler' => HandlerStack::create(new MockHandler([
            new Response(200, [], json_encode(['access_token' => 'token', 'expires_in' => 86400])),
            new Response(200, [], json_encode($profile)),
        ]))]);

        Socialite::extend('aksesmaster', fn () => Socialite::buildProvider(
            AksesMasterProvider::class, config('services.aksesmaster'),
        )->setHttpClient($http));
    }

    public function test_login_goes_to_aksesmaster_with_state_and_pkce(): void
    {
        $location = $this->get('/login')->assertRedirect()->headers->get('Location');
        parse_str((string) parse_url($location, PHP_URL_QUERY), $query);

        $this->assertStringStartsWith('https://aksesmaster.com/oauth/authorize?', $location);
        $this->assertSame('klien-1', $query['client_id']);
        $this->assertSame('http://kelasonline.test/auth/callback', $query['redirect_uri']);
        $this->assertSame('openid profile email phone', $query['scope']);
        $this->assertSame('S256', $query['code_challenge_method']);
        $this->assertNotEmpty($query['state']);
    }

    public function test_inertia_visits_get_a_full_page_redirect(): void
    {
        $this->get('/login', ['X-Inertia' => 'true'])->assertStatus(409)->assertHeader('X-Inertia-Location');
    }

    public function test_login_without_configuration_shows_a_message(): void
    {
        config(['services.aksesmaster.client_id' => null]);

        $this->get('/login')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page->component('login-failed'));
    }

    public function test_callback_creates_the_member_and_returns_to_the_intended_page(): void
    {
        $this->fakeSso(self::PROFILE);

        $this->withSession(['state' => 'abc', 'code_verifier' => 'v', 'url.intended' => 'http://kelasonline.test/pesanan'])
            ->get('/auth/callback?code=kode&state=abc')->assertRedirect('/pesanan');

        $user = User::query()->sole();
        $this->assertAuthenticatedAs($user);
        $this->assertSame('budi@example.com', $user->email);
        $this->assertSame(self::PROFILE['sub'], $user->sso_sub);
        $this->assertTrue($user->phone_verified);
        $this->assertFalse($user->is_admin);
    }

    public function test_returning_member_keeps_their_account_after_changing_email(): void
    {
        $user = User::factory()->create(['sso_sub' => self::PROFILE['sub'], 'email' => 'lama@example.com']);
        $this->fakeSso(self::PROFILE);

        $this->withSession(['state' => 'abc'])->get('/auth/callback?code=kode&state=abc')->assertRedirect('/belajar');

        $this->assertAuthenticatedAs($user);
        $this->assertSame('budi@example.com', $user->refresh()->email);
    }

    public function test_an_account_owned_by_another_sub_is_never_taken_over_by_email(): void
    {
        $victim = User::factory()->create(['sso_sub' => 'orang-lain', 'email' => 'budi@example.com']);
        $this->fakeSso(self::PROFILE);

        $this->withSession(['state' => 'abc'])->get('/auth/callback?code=kode&state=abc')->assertRedirect('/belajar');

        $this->assertAuthenticated();
        $this->assertFalse($victim->is(auth()->user()));
        $this->assertSame('orang-lain', $victim->refresh()->sso_sub);
    }

    public function test_listed_emails_become_admin(): void
    {
        config(['lms.admin_emails' => ['budi@example.com']]);
        $this->fakeSso(self::PROFILE);

        $this->withSession(['state' => 'abc'])->get('/auth/callback?code=kode&state=abc')->assertRedirect('/belajar');

        $this->assertTrue(User::query()->sole()->is_admin);
    }

    public function test_wrong_state_unverified_email_and_denied_consent_do_not_log_in(): void
    {
        $this->fakeSso(self::PROFILE);
        $this->withSession(['state' => 'abc'])->get('/auth/callback?code=kode&state=salah')->assertInertia(fn ($page) => $page->component('login-failed'));

        $this->fakeSso([...self::PROFILE, 'email_verified' => false]);
        $this->withSession(['state' => 'abc'])->get('/auth/callback?code=kode&state=abc')->assertInertia(fn ($page) => $page->component('login-failed'));

        $this->get('/auth/callback?error=access_denied&state=abc')->assertInertia(fn ($page) => $page->component('login-failed'));

        $this->assertGuest();
        $this->assertDatabaseEmpty('users');
    }

    public function test_logout_also_ends_the_aksesmaster_session(): void
    {
        $this->actingAs(User::factory()->create())->post('/logout')
            ->assertRedirectContains('https://aksesmaster.com/oauth/logout?client_id=klien-1');

        $this->assertGuest();
    }
}
