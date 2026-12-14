<?php

namespace Tests\Feature\Routing;

use App\Http\Middleware\TenantRequired;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Hyn\Tenancy\Models\Hostname;
use Illuminate\Http\Request;
use Illuminate\Routing\CompiledRouteCollection;
use Illuminate\Routing\Route;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Tests\TestCase;

/**
 * Las rutas del tenant no llevan Route::domain($hostname->fqdn): van dentro de
 * Route::middleware('tenant.required') para que todo el sistema tenga un solo
 * conjunto de rutas y se pueda usar `php artisan route:cache`. Las del sistema
 * llevan Route::domain(config('tenant.system_domain')) y se registran antes.
 *
 * Estos tests cuidan ese esquema:
 * - que las rutas se puedan cachear (sin nombres repetidos, serializables);
 * - que ninguna ruta del tenant quede sin tenant.required (accesible desde el
 *   dominio del sistema o un host desconocido);
 * - que no desaparezca ni cambie ninguna ruta existente (foto en fixtures);
 * - que cada dominio llegue a su controlador, igual con y sin route:cache.
 *
 * Si agregas una ruta del tenant: dentro de Route::middleware('tenant.required').
 * Si cambias o quitas rutas a propósito, regenera las fotos:
 *   UPDATE_ROUTE_SNAPSHOT=1 vendor/bin/phpunit tests/Feature/Routing/RoutesTest.php
 */
class RoutesTest extends TestCase
{
    private const TENANT_HOST = 'cliente-de-prueba.example.test';
    private const FALLBACK_URI = '{fallbackPlaceholder}';

    private function fixture(string $name): string
    {
        return __DIR__ . '/fixtures/' . $name;
    }

    /**
     * Rutas de herramientas de desarrollo: existen o no según APP_DEBUG/APP_ENV,
     * así que no entran en las fotos.
     */
    private function isDevToolRoute(Route $route): bool
    {
        return (bool) preg_match('/^(Barryvdh\\\\Debugbar|Laravel\\\\Dusk)\\\\/', $route->getActionName());
    }

    /** @return Route[] */
    private function routes(): array
    {
        return $this->app['router']->getRoutes()->getRoutes();
    }

    private function systemDomain(): string
    {
        return config('tenant.system_domain');
    }

    private function isGuarded(Route $route): bool
    {
        return in_array('tenant.required', $route->middleware(), true);
    }

    private function methods(Route $route): string
    {
        return implode('|', array_diff($route->methods(), ['HEAD']));
    }

    private function signature(Route $route): string
    {
        return $this->methods($route) . ' ' . ($route->getDomain() ?: '*') . ' /' . ltrim($route->uri(), '/');
    }

    private function compiledCollection(): CompiledRouteCollection
    {
        $compiled = $this->app['router']->getRoutes()->compile();

        return (new CompiledRouteCollection($compiled['compiled'], $compiled['attributes']))
            ->setRouter($this->app['router'])
            ->setContainer($this->app);
    }

    /** URL de ejemplo para una ruta: parámetros con "1" y opcionales fuera. */
    private function sampleUri(Route $route): string
    {
        $uri = preg_replace('/\{[^}]+\?\}/', '', $route->uri());
        $uri = preg_replace('/\{[^}]+\}/', '1', $uri);

        return '/' . trim(preg_replace('#/+#', '/', $uri), '/');
    }

    private function writeOrCompareFixture(string $name, array $lines): ?array
    {
        sort($lines);
        $path = $this->fixture($name);

        if (getenv('UPDATE_ROUTE_SNAPSHOT') || !is_file($path)) {
            if (!is_dir(dirname($path))) {
                mkdir(dirname($path), 0777, true);
            }
            file_put_contents($path, implode("\n", $lines) . "\n");

            return null;
        }

        return array_values(array_filter(array_map('trim', file($path))));
    }

    // 1) route:cache --------------------------------------------------------

    public function test_no_hay_nombres_de_ruta_repetidos()
    {
        $byName = [];
        foreach ($this->routes() as $route) {
            if ($route->getName()) {
                $byName[$route->getName()][] = $this->signature($route);
            }
        }

        $duplicated = array_filter($byName, fn ($signatures) => count($signatures) > 1);

        $this->assertSame([], $duplicated,
            'route:cache falla con nombres repetidos. Renombra una de las rutas: ' . json_encode($duplicated, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    public function test_las_rutas_se_pueden_compilar_y_exportar_como_route_cache()
    {
        $routes = $this->app['router']->getRoutes();

        // Lo mismo que hace RouteCacheCommand antes de escribir el archivo.
        foreach ($routes as $route) {
            $route->prepareForSerialization();
        }
        $compiled = $routes->compile();
        $exported = var_export($compiled, true);

        $this->assertNotEmpty($compiled['compiled']);
        $this->assertCount(count($this->routes()), $compiled['attributes']);
        $this->assertGreaterThan(0, strlen($exported));
    }

    // 2) dominios ----------------------------------------------------------

    public function test_las_unicas_rutas_con_dominio_son_las_del_sistema()
    {
        $allowed = array_filter([config('tenant.system_domain'), config('tenant.app_url_base')]);
        $others = [];

        foreach ($this->routes() as $route) {
            if ($route->getDomain() && !in_array($route->getDomain(), $allowed, true)) {
                $others[] = $this->signature($route) . ' => ' . $route->getActionName();
            }
        }

        $this->assertSame([], $others,
            "Rutas con un dominio que no es el del sistema (¿Route::domain(\$hostname->fqdn)?). Usa Route::middleware('tenant.required').");
    }

    public function test_ninguna_ruta_del_tenant_queda_sin_tenant_required()
    {
        $current = [];
        foreach ($this->routes() as $route) {
            if (!$route->getDomain() && !$this->isGuarded($route) && $route->uri() !== self::FALLBACK_URI && !$this->isDevToolRoute($route)) {
                $current[] = $this->signature($route) . ' => ' . $route->getActionName();
            }
        }

        $allowed = $this->writeOrCompareFixture('global-routes.txt', $current);
        if ($allowed === null) {
            $this->markTestSkipped('Se generó fixtures/global-routes.txt');
        }

        $unexpected = array_values(array_diff($current, $allowed));

        $this->assertSame([], $unexpected,
            "Rutas sin dominio y sin tenant.required (responderían en el dominio del sistema y en cualquier host).\n"
            . "Si son del tenant: ponlas dentro de Route::middleware('tenant.required') (ojo: un ->middleware([...]) encadenado reemplaza al anterior; usa una sola lista).\n"
            . "Si deben ser globales a propósito, agrégalas a tests/Feature/Routing/fixtures/global-routes.txt.");
    }

    // 3) que no se caiga ninguna ruta -------------------------------------

    public function test_no_desaparece_ni_cambia_ninguna_ruta_existente()
    {
        $current = [];
        foreach ($this->routes() as $route) {
            if ($this->isDevToolRoute($route)) {
                continue;
            }
            $current[] = $this->signature($route)
                . ' | ' . ($route->getName() ?: '-')
                . ' | ' . $route->getActionName()
                . ' | ' . ($this->isGuarded($route) ? 'tenant.required' : '-');
        }

        $snapshot = $this->writeOrCompareFixture('routes-snapshot.txt', $current);
        if ($snapshot === null) {
            $this->markTestSkipped('Se generó fixtures/routes-snapshot.txt');
        }

        $missing = array_values(array_diff($snapshot, $current));

        $this->assertSame([], $missing,
            "Rutas que existían y ya no están igual (método, dominio, URL, nombre, controlador o tenant.required).\n"
            . "Si el cambio es a propósito: UPDATE_ROUTE_SNAPSHOT=1 vendor/bin/phpunit tests/Feature/Routing/RoutesTest.php");
    }

    // 4) cada dominio llega a su controlador ------------------------------

    public function dominiosProvider(): array
    {
        // [método, host (SYSTEM | API_SYSTEM | TENANT), url, controlador esperado, debe tener tenant.required]
        return [
            'login tenant' => ['GET', 'TENANT', '/login', 'App\Http\Controllers\Auth\LoginController@showLoginForm', true],
            'login sistema' => ['GET', 'SYSTEM', '/login', 'App\Http\Controllers\System\LoginController@showLoginForm', false],
            'post login tenant' => ['POST', 'TENANT', '/login', 'App\Http\Controllers\Auth\LoginController@login', true],
            'post login sistema' => ['POST', 'SYSTEM', '/login', 'App\Http\Controllers\System\LoginController@login', false],
            'logout tenant' => ['POST', 'TENANT', '/logout', 'App\Http\Controllers\Auth\LoginController@logout', true],
            'logout sistema' => ['POST', 'SYSTEM', '/logout', 'App\Http\Controllers\System\LoginController@logout', false],
            'password reset tenant' => ['GET', 'TENANT', '/password/reset', 'App\Http\Controllers\Auth\ForgotPasswordController@showLinkRequestForm', true],
            'password reset sistema' => ['GET', 'SYSTEM', '/password/reset', 'App\Http\Controllers\System\Auth\ForgotPasswordController@showLinkRequestForm', false],
            'password token tenant' => ['GET', 'TENANT', '/password/reset/abc', 'App\Http\Controllers\Auth\ResetPasswordController@showResetForm', true],
            'password token sistema' => ['GET', 'SYSTEM', '/password/reset/abc', 'App\Http\Controllers\System\Auth\ResetPasswordController@showResetForm', false],
            'companies tenant' => ['GET', 'TENANT', '/companies/record', 'App\Http\Controllers\Tenant\CompanyController@record', true],
            'companies sistema' => ['GET', 'SYSTEM', '/companies/record', 'App\Http\Controllers\System\CompanyController@record', false],
            'dashboard tenant' => ['GET', 'TENANT', '/dashboard', 'Modules\Dashboard\Http\Controllers\DashboardController@index', true],
            'dashboard sistema' => ['GET', 'SYSTEM', '/dashboard', 'App\Http\Controllers\System\HomeController@index', false],
            'api login tenant' => ['POST', 'TENANT', '/api/login', 'App\Http\Controllers\Tenant\Api\MobileController@login', true],
            'api login sistema' => ['POST', 'API_SYSTEM', '/api/login', 'App\Http\Controllers\System\Api\AuthController@login', false],
            'pasarela tenant' => ['GET', 'TENANT', '/payment-gateway/enabled-checkout', 'Modules\Payment\Http\Controllers\PaymentGatewayController@enabledCheckouts', true],
            'pasarela sistema' => ['GET', 'SYSTEM', '/payment-gateway/enabled-checkout', 'Modules\Payment\Http\Controllers\PaymentGatewayController@enabledCheckouts', false],
            'comprobantes tenant' => ['GET', 'TENANT', '/documents', 'App\Http\Controllers\Tenant\DocumentController@index', true],
            'nuevo comprobante tenant' => ['GET', 'TENANT', '/documents/create', 'App\Http\Controllers\Tenant\DocumentController@create', true],
            'pos tenant' => ['GET', 'TENANT', '/pos', null, true],
            'ruta de tenant en el sistema' => ['GET', 'SYSTEM', '/documents', 'App\Http\Controllers\Tenant\DocumentController@index', true],
        ];
    }

    /**
     * @dataProvider dominiosProvider
     */
    public function test_cada_dominio_llega_a_su_controlador_con_y_sin_cache($method, $host, $uri, $action, $guarded)
    {
        $host = ['SYSTEM' => $this->systemDomain(), 'API_SYSTEM' => config('tenant.app_url_base'), 'TENANT' => self::TENANT_HOST][$host];
        $request = Request::create("https://{$host}{$uri}", $method);

        foreach (['sin caché' => $this->app['router']->getRoutes(), 'con route:cache' => $this->compiledCollection()] as $mode => $collection) {
            $route = $collection->match($request);

            if ($action !== null) {
                $this->assertSame($action, $route->getActionName(), "$method $host$uri ($mode)");
            }
            $this->assertSame($guarded, $this->isGuarded($route), "$method $host$uri ($mode): tenant.required");
        }
    }

    public function test_todas_las_rutas_resuelven_igual_con_y_sin_cache()
    {
        $plain = $this->app['router']->getRoutes();
        $compiled = $this->compiledCollection();
        $differences = [];

        foreach ($this->routes() as $route) {
            if ($route->uri() === self::FALLBACK_URI) {
                continue;
            }
            $host = $route->getDomain() ?: self::TENANT_HOST;
            foreach (array_diff($route->methods(), ['HEAD']) as $method) {
                $request = Request::create('https://' . $host . $this->sampleUri($route), $method);
                $a = $this->matchedAction($plain, $request);
                $b = $this->matchedAction($compiled, $request);
                if ($a !== $b) {
                    $differences[] = "$method $host{$this->sampleUri($route)}: sin caché=$a, con caché=$b";
                }
            }
        }

        $this->assertSame([], $differences, 'route:cache resolvería distinto estas URLs');
    }

    private function matchedAction($collection, Request $request): string
    {
        try {
            $route = $collection->match($request);

            return $route->getActionName() . ($this->isGuarded($route) ? ' [tenant.required]' : '');
        } catch (\Throwable $e) {
            return get_class($e);
        }
    }

    // 5) tenant.required ---------------------------------------------------

    public function test_tenant_required_responde_404_sin_tenant()
    {
        $this->app->instance(CurrentHostname::class, null);

        $this->expectException(NotFoundHttpException::class);

        (new TenantRequired())->handle(Request::create('/documents'), fn () => response('no debería llegar'));
    }

    public function test_tenant_required_deja_pasar_con_tenant()
    {
        $hostname = new Hostname();
        $hostname->fqdn = self::TENANT_HOST;
        $this->app->instance(CurrentHostname::class, $hostname);

        $response = (new TenantRequired())->handle(Request::create('/documents'), fn () => response('ok'));

        $this->assertSame('ok', $response->getContent());
    }

    public function test_tenant_required_corre_antes_de_autenticar_y_de_los_bindings()
    {
        $priority = $this->app['router']->middlewarePriority;
        $position = array_search(TenantRequired::class, $priority, true);

        $this->assertNotFalse($position, 'TenantRequired no está en $middlewarePriority del Kernel');
        $this->assertLessThan(array_search(\Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests::class, $priority, true), $position);
        $this->assertLessThan(array_search(\Illuminate\Routing\Middleware\SubstituteBindings::class, $priority, true), $position);
    }

    // 6) por HTTP (sin tenant identificado, como en el dominio del sistema) --

    public function urlsSinTenantProvider(): array
    {
        return [
            'comprobantes' => ['GET', '/documents'],
            'nuevo comprobante' => ['GET', '/documents/create'],
            'pos' => ['GET', '/pos'],
            'guardar comprobante' => ['POST', '/documents'],
            'api del tenant' => ['GET', '/api/document/series'],
            'ruta inexistente GET' => ['GET', '/esta-ruta-no-existe'],
            'ruta inexistente POST' => ['POST', '/esta-ruta-no-existe'],
            'api inexistente' => ['GET', '/api/esta-ruta-no-existe'],
        ];
    }

    /**
     * @dataProvider urlsSinTenantProvider
     */
    public function test_sin_tenant_las_rutas_del_tenant_e_inexistentes_dan_404($method, $uri)
    {
        $this->app->instance(CurrentHostname::class, null);

        // 404 y no redirección al login: tenant.required corre antes que auth.
        $this->call($method, 'https://' . $this->systemDomain() . $uri)->assertNotFound();
    }

    // 7) URLs generadas -----------------------------------------------------

    public function test_route_genera_las_urls_con_el_host_actual()
    {
        $this->app['url']->forceRootUrl('https://' . self::TENANT_HOST);
        $this->assertSame('https://' . self::TENANT_HOST . '/login', route('login'));
        $this->assertSame('https://' . self::TENANT_HOST . '/documents', route('tenant.documents.index'));

        $this->app['url']->forceRootUrl('https://' . $this->systemDomain());
        // login/logout/password.* tienen la misma URL en el tenant y en el sistema.
        $this->assertSame('https://' . $this->systemDomain() . '/login', route('login'));
        $this->assertSame(route('system.login'), route('login'));
        $this->assertSame(route('system.password.request'), route('password.request'));
        $this->assertSame('https://' . $this->systemDomain() . '/dashboard', route('system.dashboard'));
    }
}
