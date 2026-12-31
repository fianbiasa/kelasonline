<?php

namespace App\Support;

use App\Enums\PhotoSlot;
use App\Models\Setting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Isi situs yang diatur admin: foto dan testimoni.
 */
final class SiteContent
{
    private const string TESTIMONIALS = 'testimoni';

    /**
     * @return array{url: string, transparent: bool, custom: bool}
     */
    public function photo(PhotoSlot $slot): array
    {
        $value = $this->get($slot->settingKey());

        return [
            'url' => $value ? Storage::disk('public')->url($value['path']) : $slot->defaultPath(),
            // Foto tanpa latar berdiri bebas di halaman, sisanya dipotong mengikuti bingkai.
            'transparent' => $value ? $value['transparent'] : $slot->defaultIsTransparent(),
            'custom' => $value !== null,
        ];
    }

    public function replacePhoto(PhotoSlot $slot, UploadedFile $file, bool $transparent): void
    {
        $old = $this->get($slot->settingKey());
        $path = $file->store('situs', 'public');
        throw_if($path === false, \RuntimeException::class, 'Foto gagal disimpan.');

        $this->put($slot->settingKey(), ['path' => $path, 'transparent' => $transparent]);
        $this->deleteFile($old);
    }

    public function resetPhoto(PhotoSlot $slot): void
    {
        $old = $this->get($slot->settingKey());
        Setting::query()->whereKey($slot->settingKey())->delete();
        $this->deleteFile($old);
    }

    /** @return list<array{name: string, role: string|null, quote: string}> */
    public function testimonials(): array
    {
        return array_values($this->get(self::TESTIMONIALS) ?? []);
    }

    /** @param list<array{name: string, role: string|null, quote: string}> $testimonials */
    public function saveTestimonials(array $testimonials): void
    {
        $this->put(self::TESTIMONIALS, $testimonials);
    }

    /** @return array<array-key, mixed>|null */
    private function get(string $key): ?array
    {
        return Setting::query()->find($key)?->value;
    }

    /** @param array<array-key, mixed> $value */
    private function put(string $key, array $value): void
    {
        Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
    }

    /** @param array<array-key, mixed>|null $value */
    private function deleteFile(?array $value): void
    {
        if ($value) {
            Storage::disk('public')->delete($value['path']);
        }
    }
}
