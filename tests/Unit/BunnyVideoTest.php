<?php

namespace Tests\Unit;

use App\Rules\BunnyVideo;
use PHPUnit\Framework\TestCase;

class BunnyVideoTest extends TestCase
{
    public function test_reads_the_video_id_from_an_id_or_a_link(): void
    {
        $id = '8f1c2c1e-6c0b-4c55-9d0a-2f7d0a3b9e11';

        $this->assertSame($id, BunnyVideo::extractId($id));
        $this->assertSame($id, BunnyVideo::extractId(strtoupper($id)));
        $this->assertSame($id, BunnyVideo::extractId("https://iframe.mediadelivery.net/embed/99/{$id}?autoplay=true"));
    }

    public function test_ignores_anything_else(): void
    {
        $this->assertNull(BunnyVideo::extractId(null));
        $this->assertNull(BunnyVideo::extractId('https://youtube.com/watch?v=abc'));
    }
}
