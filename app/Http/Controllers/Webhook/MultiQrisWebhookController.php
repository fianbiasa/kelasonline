<?php

namespace App\Http\Controllers\Webhook;

use App\Actions\SettleOrder;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Support\WebhookSignature;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * @see https://multiqris.jowgroup.id/docs#webhook
 */
class MultiQrisWebhookController extends Controller
{
    public function __invoke(Request $request, SettleOrder $settle): Response
    {
        abort_unless(WebhookSignature::isValid(
            config('services.multiqris.webhook_secret'),
            (string) $request->header('X-Webhook-Timestamp'),
            $request->getContent(),
            (string) $request->header('X-Webhook-Signature'),
        ), 401);

        $payment = (array) $request->input('data');
        $order = Order::query()->where('code', (string) ($payment['external_id'] ?? ''))->first();

        if ($order) {
            $settle->fromPayment($order, $payment);
        }

        return response()->noContent();
    }
}
