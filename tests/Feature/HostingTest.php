<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Vite;
use Tests\TestCase;

/**
 * Dua syarat hosting: aset di /assets/*, dan aplikasi jalan dari public_html.
 */
class HostingTest extends TestCase
{
    public function test_vite_and_laravel_agree_on_the_assets_folder(): void
    {
        $this->assertStringContainsString("buildDirectory: 'assets'", (string) file_get_contents(base_path('vite.config.ts')));

        $this->withVite();
        $method = new \ReflectionProperty(Vite::getFacadeRoot(), 'buildDirectory');
        $this->assertSame('assets', $method->getValue(Vite::getFacadeRoot()));
    }

    public function test_uploads_do_not_need_a_storage_symlink(): void
    {
        $this->assertSame(public_path('uploads'), config('filesystems.disks.public.root'));
        $this->assertSame('/uploads', config('filesystems.disks.public.url'));
    }

    public function test_root_htaccess_forwards_everything_to_public(): void
    {
        $htaccess = (string) file_get_contents(base_path('.htaccess'));

        $this->assertStringContainsString('RewriteRule ^(.*)$ public/$1 [L]', $htaccess);
        $this->assertStringContainsString('Require all denied', $htaccess);
    }
}
