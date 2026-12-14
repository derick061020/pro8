<?php

namespace Tests\Unit;

use Illuminate\Http\Request;
use Illuminate\Routing\Router;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Facade;
use Modules\Ecommerce\Http\Middleware\EnsureEcommerceAdmin;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

/**
 * La administración de la tienda virtual se cierra por defecto.
 *
 * Hasta el 03/11/2026 las rutas que leen y cambian la configuración de pagos (`GET ecommerce/record`
 * devolvía `token_private_culqui`), suben archivos y administran cupones, campañas, zonas y sucursales
 * no exigían ninguna sesión. Estas pruebas fijan la regla para que no vuelva a pasar:
 *
 *  - toda ruta de `modules/Ecommerce/Routes/web.php` es de administración (`auth:web` + `ecommerce.admin`)
 *    salvo que figure en PUBLIC, la lista de lo que la tienda sirve a un visitante;
 *  - una ruta nueva sin protección falla aquí hasta que alguien decida a propósito si es pública.
 */
class EcommerceRoutesTest extends TestCase
{
    /**
     * Lo que se sirve sin sesión del panel. Agregar una ruta aquí es decidir que cualquiera en Internet puede
     * llamarla: si lee o cambia la configuración, el catálogo o los pedidos de la empresa, va en el grupo de
     * administración de `Routes/web.php`, no aquí.
     */
    private const PUBLIC = [
        // Páginas y datos de la tienda, abiertos a cualquier visitante
        'GET ecommerce',
        'GET ecommerce/{category}',
        'GET ecommerce/{name?}',
        'GET ecommerce/item/{id}/{slug?}',
        'GET ecommerce/item_partial/{id}',
        'GET ecommerce/tag/{tag}',
        'GET ecommerce/items',
        'GET ecommerce/items_bar',
        'GET ecommerce/marca/{id}/{slug?}',
        'GET ecommerce/marca/{slug}',
        'GET ecommerce/nosotros',
        'GET ecommerce/politica-de-privacidad',
        'GET ecommerce/terminos-y-condiciones',
        'GET ecommerce/sitemap.xml',
        'GET ecommerce/color-ecommerce',
        'GET ecommerce/detail_cart',
        'GET ecommerce/pay_cart',
        'GET ecommerce/thanks/{external_id}',
        'GET ecommerce/rating_item/{id}',
        'GET ecommerce/search-document/{number}',
        'GET ecommerce/seguimiento',
        'GET ecommerce/seguimiento/buscar',
        'GET ecommerce/seguimiento/lookup',
        'GET ecommerce/social-proof/frequently-bought-together/{itemId?}',
        'GET ecommerce/social-proof/trust-badges',
        'GET ecommerce/delivery-zones/check',
        'GET ecommerce/pickup-branches/public',
        'GET ecommerce/google-maps',
        'GET ecommerce/google-maps-script',
        'GET ecommerce/get-location-cascade',
        'GET libro-de-reclamaciones',

        // Cotizaciones del visitante
        'GET ecommerce/quotations',
        'GET ecommerce/quotations/{id}',
        'GET ecommerce/quotation_list',
        'POST ecommerce/quotations',

        // Cuenta del cliente: la sesión del cliente (guard ecommerce) se comprueba dentro de cada acción
        'GET ecommerce/login',
        'POST ecommerce/login',
        'POST ecommerce/logout',
        'POST ecommerce/storeUser',
        'POST ecommerce/saveDataUser',
        'GET ecommerce/account',
        'GET ecommerce/orders',
        'GET ecommerce/order_list',
        'GET ecommerce/documents',
        'GET ecommerce/document_list',
        'GET ecommerce/shipping-addresses',
        'POST ecommerce/shipping-address',
        'DELETE ecommerce/shipping-address',

        // Compra y pago: los hace el visitante al terminar su pedido
        'POST ecommerce/apply-coupon',
        'POST ecommerce/validate-coupon',
        'POST api/coupons/validate',
        'POST ecommerce/discount-campaigns/validate',
        'POST ecommerce/culqi',
        'POST ecommerce/izipay/payment',
        'POST ecommerce/izipay/transaction',
        'GET ecommerce/izipay/record',
        'POST ecommerce/mercadopago/payment',
        'POST ecommerce/payment_cash',
        'POST ecommerce/transaction_finally',
        'POST ecommerce/rating_item',
    ];

    /** @var array<int, array{key: string, method: string, uri: string, middleware: array<int, string>}> */
    private array $routes = [];

    protected function setUp(): void
    {
        parent::setUp();

        $this->routes = $this->loadRoutes();
    }

    public function test_toda_ruta_que_no_es_publica_exige_sesion_del_panel_y_el_modulo(): void
    {
        $unprotected = [];

        foreach ($this->routes as $route) {
            if (in_array($route['key'], self::PUBLIC, true)) {
                continue;
            }

            if (! in_array('auth:web', $route['middleware'], true) || ! in_array('ecommerce.admin', $route['middleware'], true)) {
                $unprotected[] = $route['key'];
            }
        }

        $this->assertSame([], $unprotected, "Rutas de la tienda sin `auth:web` y `ecommerce.admin` que no están en la lista de públicas:\n" . implode("\n", $unprotected));
    }

    public function test_las_rutas_publicas_no_quedan_detras_de_la_administracion(): void
    {
        $blocked = [];

        foreach ($this->routes as $route) {
            if (in_array($route['key'], self::PUBLIC, true) && in_array('ecommerce.admin', $route['middleware'], true)) {
                $blocked[] = $route['key'];
            }
        }

        $this->assertSame([], $blocked, 'La tienda dejaría de abrir para los visitantes: ' . implode(', ', $blocked));
    }

    public function test_la_lista_de_publicas_no_tiene_rutas_que_ya_no_existen(): void
    {
        $registered = array_column($this->routes, 'key');

        $this->assertSame([], array_values(array_diff(self::PUBLIC, $registered)));
    }

    public function test_la_administracion_no_queda_tapada_por_las_rutas_comodin(): void
    {
        $position = [];
        foreach ($this->routes as $index => $route) {
            $position[$route['key']] = $index;
        }

        $catchAll = min($position['GET ecommerce/{category}'], $position['GET ecommerce/{name?}']);

        $shadowed = [];
        foreach ($this->routes as $index => $route) {
            // Una ruta fija de un solo segmento (`ecommerce/configuration`) declarada después del comodín nunca se alcanzaría.
            if ($route['method'] === 'GET' && preg_match('#^ecommerce/[^/{}]+$#', $route['uri']) && $index > $catchAll) {
                $shadowed[] = $route['key'];
            }
        }

        $this->assertSame([], $shadowed, 'Quedan después de `ecommerce/{category}`, que las captura: ' . implode(', ', $shadowed));
    }

    public function test_hay_rutas_de_administracion_protegidas(): void
    {
        $admin = array_filter($this->routes, function ($route) {
            return in_array('ecommerce.admin', $route['middleware'], true);
        });

        // Un archivo de rutas vacío o mal cargado haría pasar las demás pruebas sin proteger nada.
        $this->assertGreaterThanOrEqual(50, count($admin));
        $this->assertContains('GET ecommerce/record', array_column($admin, 'key'));
        $this->assertContains('POST ecommerce/configuration_culqui', array_column($admin, 'key'));
        $this->assertContains('POST ecommerce/uploads', array_column($admin, 'key'));
    }

    public function test_pasa_quien_tiene_el_modulo_de_tienda_virtual(): void
    {
        $request = $this->requestWithPanelUser(['documents', 'ecommerce']);

        $response = (new EnsureEcommerceAdmin())->handle($request, function () {
            return response('adentro');
        });

        $this->assertSame('adentro', $response->getContent());
    }

    public function test_no_pasa_quien_no_tiene_el_modulo_y_la_pantalla_recibe_un_mensaje(): void
    {
        $request = $this->requestWithPanelUser(['documents', 'inventory']);
        $request->headers->set('X-Requested-With', 'XMLHttpRequest');
        $request->headers->set('Accept', 'application/json');

        $response = (new EnsureEcommerceAdmin())->handle($request, function () {
            $this->fail('No debía llegar a la acción');
        });

        $this->assertSame(403, $response->getStatusCode());
        $this->assertFalse($response->getData(true)['success']);
        $this->assertNotSame('', $response->getData(true)['message']);
    }

    public function test_una_navegacion_sin_el_modulo_recibe_403(): void
    {
        $request = $this->requestWithPanelUser([]);

        try {
            (new EnsureEcommerceAdmin())->handle($request, function () {
                $this->fail('No debía llegar a la acción');
            });
            $this->fail('Debía rechazar la petición');
        } catch (HttpException $e) {
            $this->assertSame(403, $e->getStatusCode());
        }
    }

    public function test_un_cliente_de_la_tienda_no_es_un_usuario_del_panel(): void
    {
        // Sesión abierta con el guard de los clientes (`ecommerce`), ninguna con el del panel (`web`).
        $customer = $this->userWithModules(['ecommerce']);
        $request = Request::create('/ecommerce/record', 'GET');
        $request->setUserResolver(function ($guard = null) use ($customer) {
            return $guard === 'ecommerce' ? $customer : null;
        });
        $request->headers->set('X-Requested-With', 'XMLHttpRequest');
        $request->headers->set('Accept', 'application/json');

        $response = (new EnsureEcommerceAdmin())->handle($request, function () {
            $this->fail('Un cliente de la tienda no administra la tienda');
        });

        $this->assertSame(403, $response->getStatusCode());
    }

    /**
     * Carga el archivo de rutas en un Router propio, sin tocar el de la aplicación, y las devuelve en el orden
     * en que se registraron (el orden decide cuál ruta captura una URL).
     */
    private function loadRoutes(): array
    {
        $original = $this->app->make('router');
        $router = new Router($this->app['events'], $this->app);
        $this->app->instance('router', $router);
        Facade::clearResolvedInstance('router');

        try {
            require base_path('modules/Ecommerce/Routes/web.php');
        } finally {
            $this->app->instance('router', $original);
            Facade::clearResolvedInstance('router');
        }

        $routes = [];
        foreach ($router->getRoutes()->getRoutes() as $route) {
            $method = array_values(array_diff($route->methods(), ['HEAD']))[0];
            $routes[] = [
                'key' => $method . ' ' . $route->uri(),
                'method' => $method,
                'uri' => $route->uri(),
                'middleware' => array_map('strval', array_filter($route->gatherMiddleware(), 'is_string')),
            ];
        }

        return $routes;
    }

    private function requestWithPanelUser(array $modules): Request
    {
        $user = $this->userWithModules($modules);
        $request = Request::create('/ecommerce/record', 'GET');
        $request->setUserResolver(function ($guard = null) use ($user) {
            return $guard === 'web' ? $user : null;
        });

        return $request;
    }

    private function userWithModules(array $values): object
    {
        $modules = new Collection(array_map(function ($value) {
            return (object) ['value' => $value];
        }, $values));

        return new class($modules) {
            private $modules;

            public function __construct($modules)
            {
                $this->modules = $modules;
            }

            public function getModules()
            {
                return $this->modules;
            }
        };
    }
}
