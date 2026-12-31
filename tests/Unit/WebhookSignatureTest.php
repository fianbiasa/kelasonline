<?php

namespace Tests\Unit;

use App\Support\WebhookSignature;
use PHPUnit\Framework\TestCase;

class WebhookSignatureTest extends TestCase
{
    private function sign(string $secret, string $timestamp, string $body): string
    {
        return hash_hmac('sha256', "{$timestamp}.{$body}", $secret);
    }

    public function test_accepts_a_fresh_signature(): void
    {
        $now = (string) time();

        $this->assertTrue(WebhookSignature::isValid('rahasia', $now, '{"a":1}', $this->sign('rahasia', $now, '{"a":1}')));
    }

    public function test_rejects_changed_bodies_wrong_secrets_and_replays(): void
    {
        $now = (string) time();
        $old = (string) (time() - WebhookSignature::TOLERANCE_SECONDS - 5);

        $this->assertFalse(WebhookSignature::isValid('rahasia', $now, '{"a":2}', $this->sign('rahasia', $now, '{"a":1}')));
        $this->assertFalse(WebhookSignature::isValid('rahasia', $now, '{}', $this->sign('lain', $now, '{}')));
        $this->assertFalse(WebhookSignature::isValid('rahasia', $old, '{}', $this->sign('rahasia', $old, '{}')));
        $this->assertFalse(WebhookSignature::isValid('rahasia', '', '{}', $this->sign('rahasia', '', '{}')));
    }

    public function test_an_empty_secret_never_validates(): void
    {
        $now = (string) time();

        foreach ([null, '', ' '] as $secret) {
            $this->assertFalse(WebhookSignature::isValid($secret, $now, '{}', $this->sign((string) $secret, $now, '{}')));
        }
    }
}
