<?php

namespace App\Support;

use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

final class QrCode
{
    /**
     * Gambar QR sebagai data URI, siap dipakai di <img>.
     */
    public static function dataUri(string $content): string
    {
        $svg = new Writer(new ImageRenderer(new RendererStyle(320, 2), new SvgImageBackEnd))->writeString($content);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
