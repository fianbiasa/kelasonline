# KelasOnline

Platform belajar online (LMS) untuk satu brand. Siswa masuk lewat AksesMaster, membeli kursus atau berlangganan dengan QRIS, lalu belajar sampai mendapat sertifikat.

| Bagian     | Dipakai                                                                    |
| ---------- | -------------------------------------------------------------------------- |
| Aplikasi   | Laravel 13, React 19 + TypeScript lewat Inertia 3, Tailwind CSS 4          |
| Login      | [AksesMaster](https://aksesmaster.com/docs) (SSO), tanpa password lokal    |
| Pembayaran | [MultiQRIS](https://multiqris.jowgroup.id/docs)                            |
| Email      | [Kirim.id](https://panduan.kirim.id/email/developer/smtp-relay) lewat SMTP |
| WhatsApp   | [Wasend](https://wasend.web.id/docs)                                       |
| Video      | Bunny Stream dengan link bertanda tangan                                   |

## Menjalankan di komputer sendiri

```bash
composer setup              # pasang paket, .env, migrasi, dan build
php artisan db:seed         # data contoh (tidak berjalan di produksi)
composer dev                # server, antrean, log, dan Vite sekaligus
```

Belum punya kunci AksesMaster? Buat link masuk sementara, hanya bisa di `APP_ENV=local`:

```bash
php artisan dev:login admin@example.com
php artisan dev:login siswa@example.com
```

## Mengisi kunci layanan

Semua kunci ada di `.env`. Halaman **Admin > Pengaturan** menunjukkan mana yang belum terisi.

**AksesMaster.** Buat aplikasi di konsol utama, lalu isi:

| Di AksesMaster  | Nilai                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| Alamat aplikasi | `https://domainmu.com`                                                                                  |
| Redirect URI    | `https://domainmu.com/auth/callback` (tambahkan `http://kelasonline.test/auth/callback` untuk lokal)    |
| Webhook         | `https://domainmu.com/webhook/aksesmaster`, minimal event `user.logout`, `user.updated`, `user.deleted` |

Salin Client ID, client secret, API key, dan secret webhook ke `AKSESMASTER_*`. Client secret dan API key hanya ditampilkan sekali.

**Admin pertama.** Isi `ADMIN_EMAILS` dengan email akun AksesMaster-mu, lalu masuk. Admin berikutnya bisa diangkat dari menu Siswa.

**MultiQRIS.** Isi `MULTIQRIS_API_KEY` dan `MULTIQRIS_WEBHOOK_SECRET` dari menu API key. Alamat webhook dikirim otomatis di tiap pembayaran, asalkan `APP_URL` memakai `https://`. Di lokal, status pembayaran dicek berkala.

**Kirim.id.** Ubah `MAIL_MAILER` menjadi `smtp`, isi username dan password dari Settings > Kredensial SMTP, dan pakai `MAIL_FROM_ADDRESS` dari domain yang sudah aktif di sana.

**Bunny Stream.** `BUNNY_TOKEN_KEY` adalah _Token authentication key_ di halaman Security library, bukan API key library. Nyalakan juga token authentication di halaman itu. Tanpa itu, link video tetap bisa dibuka siapa saja.

## Memasang di hosting (`public_html`)

Seluruh isi proyek ditaruh langsung di `public_html`. `.htaccess` di root meneruskan semua permintaan ke `public/`, jadi vhost tidak perlu diubah, dan `.env` serta kode sumber tidak bisa dibuka dari browser. Butuh PHP 8.3 atau lebih baru dan Apache/LiteSpeed dengan `mod_rewrite`.

1. Siapkan paketnya di komputer sendiri:

    ```bash
    npm run build
    composer install --no-dev --optimize-autoloader
    zip -r kelasonline.zip . -x 'node_modules/*' '.git/*' '.env' 'public/hot' 'tests/*' 'database/*.sqlite' 'storage/logs/*' 'storage/framework/views/*'
    composer install
    ```

2. Ekstrak di `public_html`. Pastikan file `.htaccess` ikut (aktifkan "Show hidden files" di File Manager).
3. Salin `.env.example` menjadi `.env`, lalu isi:

    ```ini
    APP_ENV=production
    APP_DEBUG=false
    APP_URL=https://domainmu.com
    DB_CONNECTION=mariadb
    DB_HOST=127.0.0.1
    DB_DATABASE=...
    DB_USERNAME=...
    DB_PASSWORD=...
    ```

4. Lewat Terminal hosting:

    ```bash
    php artisan key:generate
    php artisan migrate --force
    php artisan optimize
    ```

5. Tambahkan satu cron tiap menit. Ini mengirim email dan WhatsApp, melapor ke AksesMaster, dan memastikan status pembayaran:

    ```
    * * * * * php /home/USER/public_html/artisan schedule:run >/dev/null 2>&1
    ```

Setiap kali `.env` berubah, jalankan `php artisan optimize` lagi. Saat memperbarui aplikasi, jangan menimpa folder `public/uploads`, karena gambar sampul kursus dan foto situs ada di sana.

## Hal yang perlu diketahui saat mengubah kode

- **Aset ada di `/assets/*`.** Diatur di dua tempat yang harus sama: `buildDirectory` di `vite.config.ts` dan `Vite::useBuildDirectory()` di `AppServiceProvider`.
- **Status pesanan hanya diubah lewat `App\Actions\SettleOrder`.** Kelas itu aman dipanggil berkali-kali, dan tetap menerima pelunasan setelah pesanan kedaluwarsa, sesuai perilaku MultiQRIS.
- **Pesanan dilaporkan ke AksesMaster tepat sekali.** Events API tidak mendeteksi kiriman ganda, jadi `orders.reported_at` menjadi penandanya.
- **Identitas siswa adalah `sso_sub`,** bukan email, karena email bisa berganti.

## Memeriksa kode

```bash
composer ci:check           # format, tipe, analisis statis, dan tes
```
