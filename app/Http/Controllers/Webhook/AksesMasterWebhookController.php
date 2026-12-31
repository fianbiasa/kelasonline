<?php

namespace App\Http\Controllers\Webhook;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\WebhookSignature;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * @see https://aksesmaster.com/docs/webhook
 */
class AksesMasterWebhookController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        parse_str(str_replace(',', '&', (string) $request->header('X-AksesMaster-Signature')), $signature);

        abort_unless(WebhookSignature::isValid(
            config('services.aksesmaster.webhook_secret'),
            is_string($signature['t'] ?? null) ? $signature['t'] : '',
            $request->getContent(),
            is_string($signature['v1'] ?? null) ? $signature['v1'] : '',
        ), 401);

        $user = User::query()->where('sso_sub', (string) $request->input('data.sub'))->first();

        if ($user) {
            $occurredAt = CarbonImmutable::parse($request->input('occurred_at', 'now'))->setTimezone(config('app.timezone'));

            match ($request->input('event')) {
                'user.logout' => $this->logout($user, $occurredAt),
                'user.updated' => $this->update($user, $occurredAt, (array) $request->input('data')),
                'user.deleted' => $this->forget($user),
                default => null,
            };
        }

        return response()->json(['ok' => true]);
    }

    private function logout(User $user, CarbonImmutable $occurredAt): void
    {
        // Kiriman ulang bisa datang terlambat. Jangan akhiri sesi yang dibuat setelah logout itu.
        if ($user->last_login_at?->greaterThan($occurredAt)) {
            return;
        }

        $this->endSessions($user);
    }

    /** @param array<string, mixed> $data */
    private function update(User $user, CarbonImmutable $occurredAt, array $data): void
    {
        if ($user->sso_synced_at?->greaterThan($occurredAt)) {
            return;
        }

        $user->update([
            'name' => $data['name'] ?? $user->name,
            'email' => strtolower((string) ($data['email'] ?? $user->email)),
            'phone' => $data['phone'] ?? null,
            'phone_verified' => (bool) ($data['phone_verified'] ?? false),
            'sso_synced_at' => $occurredAt,
        ]);
    }

    /**
     * Akun dihapus di AksesMaster: hapus data pribadinya, tapi pesanan tetap ada untuk pembukuan.
     */
    private function forget(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $this->endSessions($user);
            $user->certificates()->delete();
            $user->forceFill([
                'sso_sub' => null,
                'name' => 'Akun dihapus',
                'email' => "dihapus-{$user->id}@invalid",
                'phone' => null,
                'phone_verified' => false,
                'avatar' => null,
                'is_admin' => false,
            ])->save();
        });
    }

    private function endSessions(User $user): void
    {
        DB::table(config('session.table'))->where('user_id', $user->id)->delete();
    }
}
