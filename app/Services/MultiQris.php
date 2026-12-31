<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class MultiQris
{
    /**
     * @return array<string, mixed> objek payment
     */
    public function createPayment(Order $order): array
    {
        $payload = [
            'amount' => $order->amount,
            'external_id' => $order->code,
            'return_url' => route('orders.show', $order),
        ];

        if ($provider = config('services.multiqris.provider')) {
            $payload['provider'] = $provider;
        }

        if ($this->canReceiveWebhooks()) {
            $payload['callback_url'] = route('webhooks.multiqris');
        }

        return $this->request()
            // Aman diulang karena Idempotency-Key: percobaan kedua mengembalikan pembayaran yang sama.
            ->withHeader('Idempotency-Key', $order->code)
            ->retry(3, 500, fn (Throwable $e): bool => $e instanceof ConnectionException
                || ($e instanceof RequestException && $e->response->serverError()))
            ->post('/payments', $payload)
            ->throw()
            ->json('data');
    }

    /**
     * @return array<string, mixed>|null null kalau pembayarannya sudah dihapus dari gateway
     */
    public function findPayment(string $reference): ?array
    {
        $response = $this->request()->get("/payments/{$reference}");

        return $response->notFound() ? null : $response->throw()->json('data');
    }

    /**
     * MultiQRIS hanya mau mengirim webhook ke alamat https publik. Di lokal,
     * status pembayaran dicek lewat polling.
     */
    public function canReceiveWebhooks(): bool
    {
        return Str::startsWith((string) config('app.url'), 'https://');
    }

    private function request(): PendingRequest
    {
        return Http::baseUrl((string) config('services.multiqris.base_url'))
            ->withHeader('X-Api-Key', (string) config('services.multiqris.api_key'))
            ->acceptJson()
            ->timeout(15);
    }
}
