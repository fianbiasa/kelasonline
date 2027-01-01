<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Course;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Notifications\PaymentReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        Http::preventStrayRequests();
        Http::fake([
            'multiqris.jowgroup.id/api/v1/payments' => fn (Request $request) => Http::response(['data' => $this->payment($request['external_id'], $request['amount'])], 201),
            'aksesmaster.com/api/v1/events' => Http::response(['ok' => true], 201),
        ]);
        config([
            'services.multiqris.api_key' => 'kunci',
            'services.multiqris.webhook_secret' => 'rahasia',
            'services.aksesmaster.api_key' => 'amk_tes',
            'app.url' => 'http://kelasonline.test',
        ]);
    }

    /** @return array<string, mixed> */
    private function payment(string $code, int $amount, string $status = 'pending'): array
    {
        return [
            'reference' => 'PAY-'.$code, 'external_id' => $code, 'status' => $status, 'base_amount' => $amount, 'unique_code' => 84,
            'amount' => $amount + 84, 'qris_string' => $status === 'pending' ? '000201' : null, 'checkout_url' => 'https://multiqris.jowgroup.id/pay/PAY-'.$code,
            'expires_at' => now()->addMinutes(15)->toIso8601String(), 'paid_at' => $status === 'paid' ? now()->toIso8601String() : null,
            'provider_transaction_id' => $status === 'paid' ? 'trx-1' : null, 'paid_manually' => false,
        ];
    }

    /** @param array<string, mixed> $payment */
    private function webhook(array $payment, string $secret = 'rahasia'): TestResponse
    {
        $body = json_encode(['event' => 'payment.'.$payment['status'], 'data' => $payment]);
        $time = (string) time();

        return $this->call('POST', '/webhook/multiqris', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_WEBHOOK_TIMESTAMP' => $time,
            'HTTP_X_WEBHOOK_SIGNATURE' => hash_hmac('sha256', "{$time}.{$body}", $secret),
        ], content: $body);
    }

    private function order(User $user, Course|Plan $item): Order
    {
        $this->actingAs($user)->post($item instanceof Course ? "/kursus/{$item->slug}/beli" : "/langganan/{$item->id}/beli")->assertRedirect();

        return $user->orders()->latest('id')->firstOrFail();
    }

    private function plan(): Plan
    {
        return Plan::query()->create(['name' => 'Bulanan', 'price' => 99_000, 'duration_months' => 1]);
    }

    public function test_checkout_creates_one_payment_and_reuses_it(): void
    {
        [$user, $course] = [User::factory()->create(), Course::factory()->create()];

        $order = $this->order($user, $course);
        $this->order($user, $course);

        $this->assertSame(1, Order::query()->count());
        $this->assertSame(150_084, $order->total);
        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request) => $request->hasHeader('Idempotency-Key', $order->code)
            && $request->hasHeader('X-Api-Key', 'kunci')
            // MultiQRIS menolak callback_url yang bukan https.
            && ! isset($request['callback_url']));
    }

    public function test_local_https_address_is_not_sent_as_a_webhook(): void
    {
        config(['app.url' => 'https://kelasonline.test']);

        $this->order(User::factory()->create(), Course::factory()->create());

        Http::assertSent(fn (Request $request) => ! isset($request['callback_url']));
    }

    public function test_https_sites_receive_webhooks(): void
    {
        config(['app.url' => 'https://kelasonline.id']);

        $this->order(User::factory()->create(), Course::factory()->create());

        Http::assertSent(fn (Request $request) => str_ends_with((string) ($request['callback_url'] ?? ''), '/webhook/multiqris'));
    }

    public function test_paid_course_opens_access_exactly_once(): void
    {
        [$user, $course] = [User::factory()->create(), Course::factory()->create()];
        $order = $this->order($user, $course);
        $this->assertFalse($user->canLearn($course));

        $paid = $this->payment($order->code, 150_000, 'paid');
        $this->webhook($paid)->assertNoContent();
        $this->webhook($paid)->assertNoContent();

        $this->assertSame(OrderStatus::Paid, $order->refresh()->status);
        $this->assertTrue($user->canLearn($course));
        $this->assertNotNull($order->reported_at);
        Notification::assertSentToTimes($user, PaymentReceived::class, 1);

        $events = Http::recorded(fn (Request $request) => str_contains($request->url(), 'aksesmaster'))->values();
        $this->assertCount(1, $events);
        $this->assertSame('order.paid', $events[0][0]['type']);
        $this->assertSame(150_084, $events[0][0]['amount']);
    }

    public function test_forged_or_mismatched_payments_change_nothing(): void
    {
        [$user, $course] = [User::factory()->create(), Course::factory()->create()];
        $order = $this->order($user, $course);
        $paid = $this->payment($order->code, 150_000, 'paid');

        $this->webhook($paid, 'salah')->assertUnauthorized();
        $this->webhook([...$paid, 'base_amount' => 1])->assertNoContent();
        $this->webhook([...$paid, 'reference' => 'PAY-LAIN'])->assertNoContent();

        $this->assertSame(OrderStatus::Pending, $order->refresh()->status);
        $this->assertFalse($user->canLearn($course));
    }

    public function test_payment_reported_after_expiry_still_counts(): void
    {
        [$user, $course] = [User::factory()->create(), Course::factory()->create()];
        $order = $this->order($user, $course);

        $this->webhook($this->payment($order->code, 150_000, 'expired'));
        $this->assertSame(OrderStatus::Expired, $order->refresh()->status);

        $this->webhook($this->payment($order->code, 150_000, 'paid'));
        $this->assertSame(OrderStatus::Paid, $order->refresh()->status);
        $this->assertTrue($user->canLearn($course));
    }

    public function test_renewing_early_keeps_the_remaining_days(): void
    {
        [$user, $plan] = [User::factory()->create(), $this->plan()];

        foreach (['subscription.started', 'subscription.renewed'] as $i => $type) {
            $order = $this->order($user, $plan);
            $this->webhook($this->payment($order->code, 99_000, 'paid'));
            $events = Http::recorded(fn (Request $request) => str_contains($request->url(), 'aksesmaster'))->values();
            $this->assertSame($type, $events[$i][0]['type']);
        }

        $this->assertEqualsWithDelta(now()->addMonthsNoOverflow(2)->timestamp, $user->activeSubscription()->ends_at->timestamp, 4 * 86400);
        $this->assertSame(2, $user->subscriptions()->count());
    }

    public function test_status_is_polled_when_webhooks_are_unavailable(): void
    {
        [$user, $course] = [User::factory()->create(), Course::factory()->create()];
        $order = $this->order($user, $course);
        Http::fake(["multiqris.jowgroup.id/api/v1/payments/{$order->payment_reference}" => Http::response(['data' => $this->payment($order->code, 150_000, 'paid')])]);

        $this->get("/pesanan/{$order->code}")->assertInertia(fn ($page) => $page->where('order.status', 'paid')->where('order.qr', null));
    }

    public function test_gateway_failure_leaves_no_order_behind(): void
    {
        Http::swap(new Factory);
        Http::fake(['*' => Http::response(['message' => 'penuh'], 503)]);

        $this->actingAs(User::factory()->create())->from('/kursus')->post('/kursus/'.Course::factory()->create()->slug.'/beli')->assertRedirect('/kursus');

        $this->assertDatabaseEmpty('orders');
    }

    public function test_orders_are_private(): void
    {
        $order = $this->order(User::factory()->create(), Course::factory()->create());

        $this->actingAs(User::factory()->create())->get("/pesanan/{$order->code}")->assertNotFound();
    }
}
