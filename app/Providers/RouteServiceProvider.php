<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * This namespace is applied to your controller routes.
     *
     * In addition, it is set as the URL generator's root namespace.
     *
     * @var string
     */
    protected $namespace = 'App\Http\Controllers';

    /**
     * Define your route model bindings, pattern filters, etc.
     *
     * @return void
     */
    public function boot()
    {
        $this->configureRateLimiting();

        parent::boot();
    }

    /**
     * Límite de peticiones del grupo "api": por usuario autenticado o, sin
     * sesión, por dominio + IP. Una integración que emite por varias cajas con
     * el mismo usuario comparte este cupo, por eso es configurable.
     *
     * @return void
     */
    protected function configureRateLimiting()
    {
        RateLimiter::for('api', function (Request $request) {
            $user = $request->user();

            return Limit::perMinute((int) config('tenant.api_rate_limit', 60))
                ->by($user ? $user->getAuthIdentifier() : $request->getHost().'|'.$request->ip());
        });
    }

    /**
     * Define the routes for the application.
     *
     * @return void
     */
    public function map()
    {
        $this->mapApiRoutes();

        $this->mapWebRoutes();

        $this->mapFallbackRoute();
    }

    /**
     * Con route:cache, un 404 obliga a Laravel a construir los ~2700 objetos
     * Route para ver si la URL existe con otro método (405), unos 25 ms. Esta
     * ruta de respaldo resuelve el 404 sin esa búsqueda: cualquier método (la de
     * Route::fallback() es solo GET y haría que un POST inexistente dé 405) y sin
     * middleware, igual que un 404 sin ruta. Efecto: una URL existente pedida con
     * otro método responde 404 en vez de 405.
     *
     * @return void
     */
    protected function mapFallbackRoute()
    {
        Route::any('{fallbackPlaceholder}', function () {
            abort(404);
        })->where('fallbackPlaceholder', '.*')->fallback();
    }

    /**
     * Define the "web" routes for the application.
     *
     * These routes all receive session state, CSRF protection, etc.
     *
     * @return void
     */
    protected function mapWebRoutes()
    {
        Route::middleware('web')
             ->namespace($this->namespace)
             ->group(base_path('routes/web.php'));
    }

    /**
     * Define the "api" routes for the application.
     *
     * These routes are typically stateless.
     *
     * @return void
     */
    protected function mapApiRoutes()
    {
        Route::prefix('api')
             ->middleware('api')
             ->namespace($this->namespace)
             ->group(base_path('routes/api.php'));

        // CRUD estándar de la API (Tenant\Api\Crud): va después de api.php y
        // antes de las rutas de los módulos; ver la cabecera del archivo.
        Route::prefix('api')
             ->middleware('api')
             ->namespace($this->namespace)
             ->group(base_path('routes/api-crud.php'));
    }
}
