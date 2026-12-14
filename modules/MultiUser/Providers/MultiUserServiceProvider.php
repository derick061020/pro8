<?php

namespace Modules\MultiUser\Providers;

use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Event;
use Illuminate\Auth\Events\Login;
use Modules\MultiUser\Listeners\SyncMultiUserPermissionsOnLogin;
use Modules\MultiUser\Services\SyncLinkedUserPassword;
// use Illuminate\Database\Eloquent\Factory;

class MultiUserServiceProvider extends ServiceProvider
{
    /**
     * Boot the application events.
     *
     * @return void
     */
    public function boot()
    {
        $this->registerTranslations();
        $this->registerConfig();
        $this->registerViews();
    // $this->registerFactories();
        $this->loadMigrationsFrom(__DIR__ . '/../Database/Migrations');

        Event::listen(Login::class, SyncMultiUserPermissionsOnLogin::class);

        // Después del commit: cambiar de empresa en medio de la transacción
        // dejaría guardada la contraseña en la base equivocada.
        User::saved(function (User $user) {
            if (!$user->wasChanged('password') || $user->is_multi_user) {
                return;
            }

            $userId = (int) $user->id;
            $passwordHash = (string) $user->password;

            DB::connection('tenant')->afterCommit(function () use ($userId, $passwordHash) {
                app(SyncLinkedUserPassword::class)->fromCurrentTenant($userId, $passwordHash);
            });
        });

        if ($this->app->runningInConsole()) {
            $this->commands([
                \Modules\MultiUser\Console\Commands\SyncMultiUserPermissionsCommand::class,
            ]);
        }
    }

    /**
     * Register the service provider.
     *
     * @return void
     */
    public function register()
    {
        $this->app->register(RouteServiceProvider::class);
    }

    /**
     * Register config.
     *
     * @return void
     */
    protected function registerConfig()
    {
        $this->publishes([
            __DIR__.'/../Config/config.php' => config_path('multiuser.php'),
        ], 'config');
        $this->mergeConfigFrom(
            __DIR__.'/../Config/config.php', 'multiuser'
        );
    }

    /**
     * Register views.
     *
     * @return void
     */
    public function registerViews()
    {
        $viewPath = resource_path('views/modules/multiuser');

        $sourcePath = __DIR__.'/../Resources/views';

        $this->publishes([
            $sourcePath => $viewPath
        ],'views');

        $this->loadViewsFrom(array_merge(array_map(function ($path) {
            return $path . '/modules/multiuser';
        }, \Config::get('view.paths')), [$sourcePath]), 'multiuser');
    }

    /**
     * Register translations.
     *
     * @return void
     */
    public function registerTranslations()
    {
        $langPath = resource_path('lang/modules/multiuser');

        if (is_dir($langPath)) {
            $this->loadTranslationsFrom($langPath, 'multiuser');
        } else {
            $this->loadTranslationsFrom(__DIR__ .'/../Resources/lang', 'multiuser');
        }
    }

    /**
     * Register an additional directory of factories.
     *
     * @return void
     */
    public function registerFactories()
    {
        if (! app()->environment('production') && $this->app->runningInConsole()) {
            app(Factory::class)->load(__DIR__ . '/../Database/factories');
        }
    }

    /**
     * Get the services provided by the provider.
     *
     * @return array
     */
    public function provides()
    {
        return [];
    }
}
