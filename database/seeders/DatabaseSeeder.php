<?php

namespace Database\Seeders;

use App\Enums\CourseLevel;
use App\Enums\LessonType;
use App\Models\Category;
use App\Models\Course;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Data contoh untuk pengembangan. Tidak pernah berjalan di produksi.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command->warn('Data contoh dilewati di produksi.');

            return;
        }

        // sso_sub kosong: akun ini tertaut otomatis kalau emailnya login lewat AksesMaster.
        User::factory()->admin()->create(['name' => 'Admin Contoh', 'email' => 'admin@example.com', 'sso_sub' => null]);
        User::factory()->create(['name' => 'Siswa Contoh', 'email' => 'siswa@example.com', 'sso_sub' => null]);

        Plan::query()->create(['name' => 'Bulanan', 'description' => 'Cocok untuk mencoba dulu.', 'price' => 99_000, 'duration_months' => 1]);
        Plan::query()->create(['name' => 'Enam bulan', 'description' => 'Cukup untuk menamatkan beberapa kursus dengan santai.', 'price' => 449_000, 'duration_months' => 6]);
        Plan::query()->create(['name' => 'Tahunan', 'description' => 'Paling hemat per bulannya.', 'price' => 799_000, 'duration_months' => 12]);

        foreach ($this->courses() as $data) {
            $category = Category::query()->firstOrCreate(['slug' => str($data['category'])->slug()], ['name' => $data['category']]);

            $course = Course::query()->create([
                'category_id' => $category->id,
                'title' => $data['title'],
                'slug' => str($data['title'])->slug(),
                'summary' => $data['summary'],
                'description' => "## Yang akan kamu pelajari\n\n- ".implode("\n- ", $data['outcomes'])."\n\n## Untuk siapa\n\n{$data['audience']}",
                'instructor_name' => $data['instructor'],
                'level' => $data['level'],
                'price' => $data['price'],
                'in_subscription' => $data['price'] > 0,
                'published_at' => now(),
            ]);

            foreach ($data['sections'] as $sectionPosition => [$title, $lessons]) {
                $section = $course->sections()->create(['title' => $title, 'position' => $sectionPosition]);

                foreach ($lessons as $position => [$type, $lessonTitle, $minutes]) {
                    $lesson = $section->lessons()->create([
                        'title' => $lessonTitle,
                        'type' => $type,
                        'duration_minutes' => $minutes,
                        'position' => $position,
                        'is_preview' => $sectionPosition === 0 && $position === 0,
                        'content' => $type === LessonType::Quiz ? null : "Ini materi contoh untuk **{$lessonTitle}**.\n\nGanti isinya dari panel admin. Teks mendukung Markdown:\n\n1. Daftar bernomor\n2. *Penekanan* dan **tebal**\n\n> Kutipan juga bisa.",
                    ]);

                    if ($type === LessonType::Quiz) {
                        $lesson->questions()->createMany([
                            ['question' => 'Apa langkah pertama sebelum memulai proyek?', 'options' => ['Langsung mengerjakan', 'Menentukan tujuan dan batasannya', 'Membeli alat termahal'], 'correct_option' => 1, 'explanation' => 'Tujuan yang jelas membuat keputusan berikutnya lebih mudah.', 'position' => 0],
                            ['question' => 'Kapan sebaiknya hasil kerja ditinjau?', 'options' => ['Secara berkala selama prosesnya', 'Hanya kalau ada keluhan', 'Tidak perlu'], 'correct_option' => 0, 'explanation' => 'Meninjau berkala membuat kesalahan ketahuan selagi murah diperbaiki.', 'position' => 1],
                        ]);
                    }
                }
            }
        }

        Course::query()->where('price', '>', 0)->firstOrFail()->liveSessions()->create([
            'title' => 'Tanya jawab dan bedah tugas',
            'description' => 'Bawa hasil kerjamu, kita bahas bersama.',
            'starts_at' => now()->addDays(3)->setTime(19, 0),
            'duration_minutes' => 90,
            'meeting_url' => 'https://meet.google.com/abc-defg-hij',
        ]);
    }

    /** @return list<array<string, mixed>> */
    private function courses(): array
    {
        [$video, $text, $quiz] = [LessonType::Video, LessonType::Text, LessonType::Quiz];

        return [
            [
                'title' => 'Mengenal Laravel dari Nol', 'category' => 'Pemrograman', 'level' => CourseLevel::Dasar, 'price' => 0, 'instructor' => 'Raka Pratama',
                'summary' => 'Buat aplikasi web pertamamu dengan Laravel, dari instalasi sampai bisa diakses orang lain.',
                'outcomes' => ['Memahami route, controller, dan view', 'Menyimpan data ke database', 'Memasang aplikasi di hosting'],
                'audience' => 'Kamu yang sudah kenal dasar PHP dan ingin mulai membuat aplikasi yang rapi.',
                'sections' => [
                    ['Persiapan', [[$text, 'Alat yang dibutuhkan', 6], [$video, 'Memasang Laravel', 12]]],
                    ['Aplikasi pertama', [[$video, 'Route dan controller', 18], [$video, 'Menyimpan data', 22], [$quiz, 'Kuis: dasar Laravel', 5]]],
                ],
            ],
            [
                'title' => 'Desain Antarmuka yang Mudah Dipakai', 'category' => 'Desain', 'level' => CourseLevel::Menengah, 'price' => 249_000, 'instructor' => 'Sekar Ayuningtyas',
                'summary' => 'Belajar menata informasi, memilih ukuran huruf, dan menguji desain ke pengguna sungguhan.',
                'outcomes' => ['Menyusun hierarki visual', 'Membuat komponen yang konsisten', 'Melakukan uji kegunaan sederhana'],
                'audience' => 'Desainer pemula dan pengembang yang ingin hasil kerjanya enak dipakai.',
                'sections' => [
                    ['Dasar tata letak', [[$video, 'Hierarki visual', 15], [$text, 'Jarak dan keselarasan', 8]]],
                    ['Menguji desain', [[$video, 'Menyiapkan uji kegunaan', 20], [$quiz, 'Kuis: tata letak', 5]]],
                ],
            ],
            [
                'title' => 'Iklan Digital untuk Usaha Kecil', 'category' => 'Pemasaran', 'level' => CourseLevel::Dasar, 'price' => 179_000, 'instructor' => 'Bayu Santoso',
                'summary' => 'Pasang iklan dengan anggaran kecil, baca hasilnya, dan tahu kapan harus berhenti.',
                'outcomes' => ['Menentukan sasaran iklan', 'Menulis materi iklan yang jelas', 'Membaca biaya per hasil'],
                'audience' => 'Pemilik usaha yang mengurus promosinya sendiri.',
                'sections' => [
                    ['Sebelum beriklan', [[$video, 'Mengenal calon pembeli', 14], [$text, 'Menghitung anggaran', 7]]],
                    ['Menjalankan iklan', [[$video, 'Membuat iklan pertama', 19], [$quiz, 'Kuis: anggaran', 5]]],
                ],
            ],
            [
                'title' => 'Analisis Data dengan SQL', 'category' => 'Data', 'level' => CourseLevel::Lanjutan, 'price' => 349_000, 'instructor' => 'Nadia Kusuma',
                'summary' => 'Dari query sederhana sampai window function, dengan data penjualan yang mirip kasus nyata.',
                'outcomes' => ['Menggabungkan banyak tabel', 'Memakai window function', 'Menyusun laporan yang bisa dipercaya'],
                'audience' => 'Analis dan pengembang yang sudah bisa menulis SELECT dasar.',
                'sections' => [
                    ['Menggabungkan data', [[$video, 'JOIN tanpa bingung', 21], [$text, 'Menghindari baris ganda', 9]]],
                    ['Analisis lanjutan', [[$video, 'Window function', 26], [$quiz, 'Kuis: SQL', 5]]],
                ],
            ],
        ];
    }
}
