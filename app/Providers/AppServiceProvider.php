<?php

namespace App\Providers;

use App\Models\Course;
use App\Models\Plan;
use App\Models\User;
use App\Socialite\AksesMasterProvider;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Harus sama dengan buildDirectory di vite.config.ts.
        Vite::useBuildDirectory('assets');

        $this->configureDefaults();

        Relation::enforceMorphMap(['course' => Course::class, 'plan' => Plan::class, 'user' => User::class]);

        Socialite::extend('aksesmaster', fn ($app) => Socialite::buildProvider(
            AksesMasterProvider::class,
            $app['config']['services.aksesmaster'],
        ));

        Gate::define('admin', fn (User $user): bool => $user->is_admin);

        // Batas Wasend: 20 pesan per menit per nomor pengirim.
        RateLimiter::for('wasend', fn (): Limit => Limit::perMinute(18));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Model::shouldBeStrict(! app()->isProduction());

        // Di belakang Cloudflare atau proxy, permintaan bisa tiba sebagai http.
        if (Str::startsWith((string) config('app.url'), 'https://')) {
            URL::forceHttps();
        }
    }
}
