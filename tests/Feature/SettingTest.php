<?php

namespace Tests\Feature;

use App\Enums\PhotoSlot;
use App\Models\User;
use App\Support\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SettingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    public function test_default_photos_exist_on_disk(): void
    {
        foreach (PhotoSlot::cases() as $slot) {
            $this->assertFileExists(public_path($slot->defaultPath()));
        }
    }

    public function test_admin_replaces_a_photo_and_goes_back_to_the_default(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $this->post('/admin/pengaturan/foto/hero', ['photo' => UploadedFile::fake()->image('a.jpg'), 'transparent' => '0'])->assertSessionHasNoErrors();
        [$first] = Storage::disk('public')->files('situs');
        $this->get('/')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('photos.hero.url', Storage::disk('public')->url($first))
            ->where('photos.hero.transparent', false)
            ->where('photos.about.custom', false));

        $this->post('/admin/pengaturan/foto/hero', ['photo' => UploadedFile::fake()->image('b.png'), 'transparent' => '1'])->assertSessionHasNoErrors();
        Storage::disk('public')->assertMissing($first);
        $this->assertCount(1, Storage::disk('public')->files('situs'));

        $this->post('/admin/pengaturan/foto/hero/hapus')->assertRedirect();
        $this->assertSame([], Storage::disk('public')->files('situs'));
        $this->assertSame('/images/hero.webp', app(SiteContent::class)->photo(PhotoSlot::Hero)['url']);
    }

    public function test_unsafe_files_and_unknown_slots_are_rejected(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $svg = UploadedFile::fake()->createWithContent('a.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

        $this->post('/admin/pengaturan/foto/hero', ['photo' => $svg, 'transparent' => '1'])->assertSessionHasErrors('photo');
        $this->post('/admin/pengaturan/foto/hero', ['photo' => UploadedFile::fake()->create('a.php', 1), 'transparent' => '1'])->assertSessionHasErrors('photo');
        $this->post('/admin/pengaturan/foto/lain', ['photo' => UploadedFile::fake()->image('a.jpg'), 'transparent' => '0'])->assertNotFound();

        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_testimonials_appear_on_the_home_page_only_after_saving(): void
    {
        $this->get('/')->assertInertia(fn (AssertableInertia $page) => $page->where('testimonials', []));

        $this->actingAs(User::factory()->admin()->create());
        $this->post('/admin/pengaturan/testimoni', ['testimonials' => [['name' => 'Sari', 'role' => null, 'quote' => '']]])->assertSessionHasErrors('testimonials.0.quote');
        $this->post('/admin/pengaturan/testimoni', ['testimonials' => [['name' => 'Sari', 'role' => 'Siswa', 'quote' => 'Jelas sekali.']]])->assertSessionHasNoErrors();

        $this->get('/')->assertInertia(fn (AssertableInertia $page) => $page->has('testimonials', 1)->where('testimonials.0.name', 'Sari'));
    }
}
