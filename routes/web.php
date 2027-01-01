<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin;
use App\Http\Controllers\Auth\SsoController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LearnController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PlanController;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('kursus', [CourseController::class, 'index'])->name('courses.index');
Route::get('kursus/{course}', [CourseController::class, 'show'])->name('courses.show');
Route::get('langganan', PlanController::class)->name('plans.index');
Route::get('sertifikat/{certificate}', [CertificateController::class, 'verify'])->name('certificates.verify');

// Login hanya lewat AksesMaster.
Route::get('login', [SsoController::class, 'redirect'])->middleware('guest')->name('login');
Route::get('auth/callback', [SsoController::class, 'callback'])->middleware('throttle:30,1')->name('auth.callback');
Route::post('logout', [SsoController::class, 'logout'])->middleware('auth')->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('belajar', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('kursus-saya', [DashboardController::class, 'courses'])->name('enrollments.index');

    Route::post('kursus/{course}/daftar', EnrollmentController::class)->name('enrollments.store');
    Route::post('kursus/{course}/beli', [CheckoutController::class, 'course'])->middleware('throttle:10,1')->name('checkout.course');
    Route::post('langganan/{plan}/beli', [CheckoutController::class, 'plan'])->middleware('throttle:10,1')->name('checkout.plan');

    Route::get('pesanan', [OrderController::class, 'index'])->name('orders.index');
    Route::get('pesanan/{order}', [OrderController::class, 'show'])->name('orders.show');

    Route::scopeBindings()->group(function () {
        Route::get('belajar/{course}/{lesson?}', [LearnController::class, 'show'])->name('learn.show');
        Route::post('belajar/{course}/{lesson}/selesai', [LearnController::class, 'complete'])->name('learn.complete');
        Route::post('belajar/{course}/{lesson}/kuis', [LearnController::class, 'submitQuiz'])->middleware('throttle:20,1')->name('learn.quiz');
    });

    Route::get('sertifikat-saya', [CertificateController::class, 'index'])->name('certificates.index');
    Route::get('sertifikat/{certificate}/unduh', [CertificateController::class, 'download'])->name('certificates.download');
    Route::get('akun', AccountController::class)->name('account.show');

    Route::post('notifikasi/dibaca', [NotificationController::class, 'readAll'])->name('notifications.read');
    Route::post('notifikasi/{notification}', [NotificationController::class, 'open'])->whereUuid('notification')->name('notifications.open');
});

// Simpan, pindah, dan hapus sengaja memakai POST. Firewall di banyak hosting menolak PUT,
// PATCH, DELETE, dan isian _method dengan 403 sebelum permintaannya sampai ke aplikasi.
Route::middleware(['auth', 'can:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\DashboardController::class)->name('dashboard');

    Route::resource('kursus', Admin\CourseController::class)->parameters(['kursus' => 'course'])
        ->names('courses')->only(['index', 'store', 'edit']);
    Route::post('kursus/{course}', [Admin\CourseController::class, 'update'])->name('courses.update');
    Route::post('kursus/{course}/hapus', [Admin\CourseController::class, 'destroy'])->name('courses.destroy');

    Route::post('kursus/{course}/bab', [Admin\SectionController::class, 'store'])->name('sections.store');
    Route::post('bab/{section}', [Admin\SectionController::class, 'update'])->name('sections.update');
    Route::post('bab/{section}/pindah', [Admin\SectionController::class, 'move'])->name('sections.move');
    Route::post('bab/{section}/hapus', [Admin\SectionController::class, 'destroy'])->name('sections.destroy');

    Route::post('bab/{section}/materi', [Admin\LessonController::class, 'store'])->name('lessons.store');
    Route::get('materi/{lesson}', [Admin\LessonController::class, 'edit'])->name('lessons.edit');
    Route::post('materi/{lesson}', [Admin\LessonController::class, 'update'])->name('lessons.update');
    Route::post('materi/{lesson}/pindah', [Admin\LessonController::class, 'move'])->name('lessons.move');
    Route::post('materi/{lesson}/hapus', [Admin\LessonController::class, 'destroy'])->name('lessons.destroy');

    Route::post('kursus/{course}/live', [Admin\LiveSessionController::class, 'store'])->name('live.store');
    Route::post('live/{liveSession}', [Admin\LiveSessionController::class, 'update'])->name('live.update');
    Route::post('live/{liveSession}/hapus', [Admin\LiveSessionController::class, 'destroy'])->name('live.destroy');

    Route::resource('kategori', Admin\CategoryController::class)->parameters(['kategori' => 'category'])
        ->names('categories')->only(['index', 'store']);
    Route::post('kategori/{category}', [Admin\CategoryController::class, 'update'])->name('categories.update');
    Route::post('kategori/{category}/hapus', [Admin\CategoryController::class, 'destroy'])->name('categories.destroy');

    Route::resource('paket', Admin\PlanController::class)->parameters(['paket' => 'plan'])
        ->names('plans')->only(['index', 'store']);
    Route::post('paket/{plan}', [Admin\PlanController::class, 'update'])->name('plans.update');
    Route::post('paket/{plan}/hapus', [Admin\PlanController::class, 'destroy'])->name('plans.destroy');

    Route::get('pesanan', [Admin\OrderController::class, 'index'])->name('orders.index');
    Route::post('pesanan/{order}/lunas', [Admin\OrderController::class, 'markPaid'])->name('orders.paid');

    Route::get('siswa', [Admin\UserController::class, 'index'])->name('users.index');
    Route::post('siswa/{user}', [Admin\UserController::class, 'update'])->name('users.update');

    Route::get('pengaturan', [Admin\SettingController::class, 'index'])->name('settings.index');
    Route::post('pengaturan/foto/{slot}', [Admin\SettingController::class, 'updatePhoto'])->name('settings.photo');
    Route::post('pengaturan/foto/{slot}/hapus', [Admin\SettingController::class, 'resetPhoto'])->name('settings.photo.reset');
    Route::post('pengaturan/testimoni', [Admin\SettingController::class, 'updateTestimonials'])->name('settings.testimonials');
});

// Masuk tanpa SSO, hanya di komputer pengembang: `php artisan dev:login email`.
if (app()->isLocal()) {
    Route::get('dev/login/{user}', function (User $user) {
        Auth::login($user);

        return redirect()->route('dashboard');
    })->middleware('signed:relative')->name('dev.login');
}
