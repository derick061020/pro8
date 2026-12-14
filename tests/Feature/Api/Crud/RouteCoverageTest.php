<?php

namespace Tests\Feature\Api\Crud;

use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Tests\TestCase;

/**
 * Guardián de cobertura de la API CRUD: toda ruta con nombre api.crud.*
 * (routes/api-crud.php) tiene que aparecer llamada en algún test de este
 * directorio. Si alguien agrega una ruta sin test, este test falla y lista
 * cuáles faltan.
 *
 * Cómo decide que una ruta está "llamada" (análisis estático de los tests con
 * token_get_all, sin depender del orden ni de que se corra la suite entera):
 *
 *  1. Llamadas con verbo HTTP como primer argumento:
 *       $this->api('PUT', "brands/{$id}", ...)   $this->json('GET', '/api/x')
 *     El segundo argumento se arma juntando los literales; cada variable,
 *     interpolación o llamada se reemplaza por "1" (los {id} son numéricos) y
 *     se descarta el query string.
 *  2. Helpers con el verbo en el nombre: ->get('/api/..'), ->post(), ->getJson(),
 *     ->postJson(), ->putJson(), ->patchJson(), ->deleteJson(), ->delete()...
 *  3. Literales sueltos con "/" (p. ej. una lista const de URIs que un test
 *     recorre en un foreach, como CatalogLookupTest::ROUTES): cuentan como GET.
 *
 * Cada URI resultante se resuelve con el router real
 * (RouteCollection::match), así que cuenta la ruta que Laravel despacharía:
 * si otra ruta registrada antes la pisa, no cuenta como cubierta.
 *
 * Por qué así y no registrando en CrudApiTestCase::api() las rutas visitadas:
 * un registro en tiempo de ejecución depende de que el guardián corra último
 * y de que se ejecute la suite completa (con --filter fallaría siempre). El
 * análisis estático es determinista y también ve los tests de otros archivos
 * (CatalogLookupTest) sin que tengan que usar un helper concreto. Lo que no
 * ve: una URI armada solo con variables (foreach ($uris as $uri) con un
 * array no literal); esas rutas necesitan además una llamada literal.
 */
class RouteCoverageTest extends TestCase
{
    private const VERBS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

    /** Helpers de TestCase cuyo nombre trae el verbo */
    private const VERB_HELPERS = [
        'get' => 'GET', 'getjson' => 'GET',
        'post' => 'POST', 'postjson' => 'POST',
        'put' => 'PUT', 'putjson' => 'PUT',
        'patch' => 'PATCH', 'patchjson' => 'PATCH',
        'delete' => 'DELETE', 'deletejson' => 'DELETE',
        // Helper multipart de tests/Feature/Api/Legacy/Catalog (siempre POST)
        'apimultipart' => 'POST',
    ];

    public function test_todas_las_rutas_api_crud_tienen_un_test()
    {
        $routes = $this->crudRoutes();

        $this->assertGreaterThanOrEqual(
            101,
            count($routes),
            'No se cargaron las rutas api.crud.*: ¿route:cache vigente? Correr con APP_ROUTES_CACHE=/tmp/no-existe-routes.php'
        );

        $covered = [];
        foreach ($this->testFiles() as $file) {
            foreach ($this->calls(file_get_contents($file)) as [$method, $uri]) {
                if ($name = $this->resolve($method, $uri)) {
                    $covered[$name] = true;
                }
            }
        }

        $missing = [];
        foreach ($routes as $name => $route) {
            if (!isset($covered[$name])) {
                $missing[] = implode('|', array_diff($route->methods(), ['HEAD'])) . ' /' . $route->uri() . "  ({$name})";
            }
        }

        $this->assertSame(
            [],
            $missing,
            count($missing) . ' de ' . count($routes) . " rutas api.crud.* sin test en tests/Feature/Api/Crud:\n  " . implode("\n  ", $missing)
        );
    }

    /**
     * Toda ruta /api/* documentada para integradores (la colección Postman
     * resources/docs/api/postman/api-facturador.postman_collection.json) tiene
     * que aparecer llamada en algún test de tests/Feature/Api (Crud y Legacy).
     * Quedan fuera solo las que la colección excluye a propósito (ver
     * excludedReason()).
     */
    public function test_todas_las_rutas_api_documentadas_tienen_un_test()
    {
        $routes = [];
        foreach ($this->app['router']->getRoutes() as $route) {
            if (strpos($route->uri(), 'api/') !== 0 || $this->excludedReason($route)) {
                continue;
            }
            $routes[$this->routeKey($route)] = $route;
        }

        $this->assertGreaterThanOrEqual(400, count($routes), 'No se cargaron las rutas /api: ¿route:cache vigente? Correr con APP_ROUTES_CACHE=/tmp/no-existe-routes.php');

        $covered = [];
        foreach ($this->apiTestFiles() as $file) {
            foreach ($this->calls(file_get_contents($file)) as [$method, $uri]) {
                if ($route = $this->matchRoute($method, $uri)) {
                    $covered[$this->routeKey($route)] = true;
                }
            }
        }

        $missing = array_keys(array_diff_key($routes, $covered));
        sort($missing);

        $this->assertSame(
            [],
            $missing,
            count($missing) . ' de ' . count($routes) . " rutas /api documentadas sin test en tests/Feature/Api:\n  " . implode("\n  ", $missing)
        );
    }

    /**
     * Motivo por el que una ruta /api no se documenta ni se exige test, o null.
     * Mismo criterio que la colección Postman (sección "Endpoints no incluidos").
     */
    private function excludedReason(Route $route): ?string
    {
        $uri = substr($route->uri(), 4);
        $method = array_values(array_diff($route->methods(), ['HEAD']))[0] ?? 'GET';
        $middleware = (array) $route->middleware();

        if ($route->getDomain() || in_array('auth:system_api', $middleware, true)) {
            return 'API del sistema (revendedores, planes, alta de empresas)';
        }
        foreach (['whatsapp-notify/' => 'token propio del superadmin', 'whatsapp-bot/' => 'webhooks entrantes', 'sync/' => 'sincronización offline interna', 'certificates-qztray/' => 'impresión local del panel', 'help-center/' => 'panel web', 'user/menu-preferences' => 'panel web'] as $prefix => $reason) {
            if (strpos($uri, $prefix) === 0) {
                return $reason;
            }
        }
        $deprecated = ['POST item', 'POST items/{id}/update', 'GET item/destroy/{item}', 'POST items/update', 'GET items/change-active/{id}/{active}', 'GET persons/change-enabled/{id}/{enabled}', 'GET documents/record/{id}', 'GET documents/records'];
        if (in_array("{$method} {$uri}", $deprecated, true)) {
            return 'en proceso de retiro (api.deprecated)';
        }
        if (in_array($uri, ['configurations/default-image', 'coupons/validate', 'generate_token', 'sendserver/{document_id}/{query?}', 'configurations/generateDispatch', 'documents/search/customers', 'app.json', 'claims/remote/store'], true)) {
            return 'uso interno del panel o de la app';
        }
        if ($route->getActionName() === 'Closure') {
            return 'plantilla de módulo sin funcionalidad';
        }

        return null;
    }

    private function routeKey(Route $route): string
    {
        return implode('|', array_diff($route->methods(), ['HEAD'])) . ' /' . $route->uri();
    }

    private function matchRoute(string $method, string $uri): ?Route
    {
        try {
            return $this->app['router']->getRoutes()->match(Request::create($uri, $method));
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** Tests de tests/Feature/Api y sus subcarpetas, salvo este archivo. */
    private function apiTestFiles(): array
    {
        $files = [];
        $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(dirname(__DIR__), \FilesystemIterator::SKIP_DOTS));
        foreach ($iterator as $file) {
            if ($file->getExtension() === 'php' && realpath($file->getPathname()) !== realpath(__FILE__)) {
                $files[] = $file->getPathname();
            }
        }

        return $files;
    }

    /**
     * El propio analizador: si deja de reconocer los patrones de llamada, el
     * guardián daría falsos "sin test" (o falsos positivos).
     */
    public function test_el_analizador_reconoce_los_patrones_de_llamada()
    {
        $source = <<<'PHP'
<?php
$this->api('PUT', "brands/{$id}", ['name' => 'x']);
$this->api('GET', 'expense-reasons?limit=2&search=' . urlencode($p));
$this->api('DELETE', 'drivers/' . $second->json('data.id'));
$this->withHeaders([])->post("/api/establishments/{$id}/logo", []);
const ROUTES = ['catalogs/banks', 'texto suelto'];
PHP;

        $calls = $this->calls($source);

        $this->assertContains(['PUT', '/api/brands/1'], $calls);
        $this->assertContains(['GET', '/api/expense-reasons'], $calls);
        $this->assertContains(['DELETE', '/api/drivers/1'], $calls);
        $this->assertContains(['POST', '/api/establishments/1/logo'], $calls);
        $this->assertContains(['GET', '/api/catalogs/banks'], $calls);

        $this->assertSame('api.crud.brands.update', $this->resolve('PUT', '/api/brands/1'));
        $this->assertSame('api.crud.establishments.logo.store', $this->resolve('POST', '/api/establishments/1/logo'));
        // {id} no numérico: no es la ruta CRUD
        $this->assertNull($this->resolve('GET', '/api/purchases/records'));
    }

    // ------------------------------------------------------------------ internos

    /** @return array<string, Route> */
    private function crudRoutes(): array
    {
        $routes = [];
        foreach ($this->app['router']->getRoutes() as $route) {
            $name = $route->getName();
            if ($name && strpos($name, 'api.crud.') === 0) {
                $routes[$name] = $route;
            }
        }
        ksort($routes);

        return $routes;
    }

    private function testFiles(): array
    {
        return array_values(array_filter(
            glob(__DIR__ . '/*.php'),
            fn ($file) => realpath($file) !== realpath(__FILE__)
        ));
    }

    /**
     * Nombre de la ruta api.crud.* que despacharía el router, o null.
     */
    private function resolve(string $method, string $uri): ?string
    {
        try {
            $route = $this->app['router']->getRoutes()->match(Request::create($uri, $method));
        } catch (\Throwable $e) {
            return null;
        }

        $name = $route->getName();

        return $name && strpos($name, 'api.crud.') === 0 ? $name : null;
    }

    /**
     * [método, uri] de cada llamada HTTP encontrada en el código.
     */
    private function calls(string $source): array
    {
        $tokens = array_values(array_filter(token_get_all($source), fn ($t) => !(is_array($t) && in_array($t[0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true))));
        $calls = [];
        $count = count($tokens);

        for ($i = 0; $i < $count; $i++) {
            $token = $tokens[$i];

            // 3. literal suelto con "/" → GET
            if (is_array($token) && $token[0] === T_CONSTANT_ENCAPSED_STRING) {
                $literal = $this->unquote($token[1]);
                if (strpos($literal, '/') !== false && preg_match('#^[A-Za-z0-9_\-/?=&.]+$#', $literal)) {
                    $calls[] = ['GET', $this->normalize($literal)];
                }
                continue;
            }

            // ->metodo( o ::metodo(
            if (!is_array($token) || $token[0] !== T_STRING || ($tokens[$i + 1] ?? null) !== '(') {
                continue;
            }
            $previous = $tokens[$i - 1] ?? null;
            if (!is_array($previous) || !in_array($previous[0], [T_OBJECT_OPERATOR, T_DOUBLE_COLON], true)) {
                continue;
            }

            $args = $this->arguments($tokens, $i + 2);
            $name = strtolower($token[1]);

            // 1. verbo como primer argumento
            if (isset($args[0], $args[1]) && in_array(strtoupper($args[0]), self::VERBS, true)) {
                $calls[] = [strtoupper($args[0]), $this->normalize($args[1])];
                continue;
            }

            // 2. helper con el verbo en el nombre
            // apiMultipart() antepone /api como api(), así que su URI puede venir sin el prefijo.
            if (isset(self::VERB_HELPERS[$name], $args[0]) && ($name === 'apimultipart' || preg_match('#^/?api/#', $args[0]))) {
                $calls[] = [self::VERB_HELPERS[$name], $this->normalize($args[0])];
            }
        }

        return $calls;
    }

    /**
     * Los dos primeros argumentos de una llamada, armados como texto: literales
     * tal cual y cualquier expresión como "1".
     */
    private function arguments(array $tokens, int $start): array
    {
        $args = [];
        $current = '';
        $placeholder = false;
        $depth = 0;
        $in_string = false;

        $push = function (string $text) use (&$current, &$placeholder) {
            $current .= $text;
            $placeholder = false;
        };
        $expr = function () use (&$current, &$placeholder) {
            if (!$placeholder) {
                $current .= '1';
                $placeholder = true;
            }
        };

        for ($i = $start, $count = count($tokens); $i < $count && count($args) < 2; $i++) {
            $token = $tokens[$i];
            $text = is_array($token) ? $token[1] : $token;

            if ($token === '"') {
                $in_string = !$in_string;
                continue;
            }

            if ($in_string) {
                if (is_array($token) && $token[0] === T_ENCAPSED_AND_WHITESPACE) {
                    $push($token[1]);
                } else {
                    $expr();
                }
                continue;
            }

            if ($depth === 0 && ($text === ',' || $text === ')')) {
                $args[] = $current;
                $current = '';
                $placeholder = false;
                if ($text === ')') {
                    break;
                }
                continue;
            }

            if (in_array($text, ['(', '['], true)) {
                $depth++;
            } elseif (in_array($text, [')', ']'], true)) {
                $depth--;
            }

            if ($depth === 0 && is_array($token) && $token[0] === T_CONSTANT_ENCAPSED_STRING) {
                $push($this->unquote($token[1]));
            } elseif ($text !== '.') {
                $expr();
            }
        }

        return $args;
    }

    private function unquote(string $literal): string
    {
        return stripcslashes(substr($literal, 1, -1));
    }

    private function normalize(string $uri): string
    {
        $path = explode('?', $uri, 2)[0];

        return '/' . (preg_match('#^/?api/#', $path) ? ltrim($path, '/') : 'api/' . ltrim($path, '/'));
    }
}
