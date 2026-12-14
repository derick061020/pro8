<?php

namespace App\Providers;

use App\Listeners\FlushCatalogCacheAfterMigrations;
use App\Listeners\FlushCatalogCacheOnWrite;
use Illuminate\Database\Events\MigrationsEnded;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\Event;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    /**
     * The event listener mappings for the application.
     *
     * @var array
     */
    protected $listen = [
        Registered::class => [
            SendEmailVerificationNotification::class,
        ],
        MigrationsEnded::class => [
            FlushCatalogCacheAfterMigrations::class,
        ],
        QueryExecuted::class => [
            FlushCatalogCacheOnWrite::class,
        ],
    ];

    /**
     * Register any events for your application.
     *
     * @return void
     */
    public function boot()
    {
        parent::boot();

        // Se dispara en cada consulta SQL: evitar resolverlo del contenedor cada vez
        $this->app->singleton(FlushCatalogCacheOnWrite::class);
    }
}
