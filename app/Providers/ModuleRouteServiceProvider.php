<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;

/**
 * Base de los RouteServiceProvider de modules/*.
 *
 * El RouteServiceProvider de Laravel, al cargar sus rutas, programa un
 * app->booted() que recorre TODA la colección de rutas (refreshNameLookups +
 * refreshActionLookups). Con 49 módulos eso eran 49 recorridos idénticos de
 * ~2 500 rutas en cada request (~73 ms). Aquí se cargan las rutas igual, pero
 * sin ese callback: el de App\Providers\RouteServiceProvider corre después de
 * que todos los providers cargaron sus rutas y basta con esa única pasada.
 */
abstract class ModuleRouteServiceProvider extends ServiceProvider
{
    public function register()
    {
        $this->booted(function () {
            $this->setRootControllerNamespace();

            if ($this->routesAreCached()) {
                $this->loadCachedRoutes();
            } else {
                $this->loadRoutes();
            }
        });
    }
}
