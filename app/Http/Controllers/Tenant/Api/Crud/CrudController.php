<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Exceptions\CashRuleException;
use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Base de la API CRUD (/api/{recurso}, routes/api-crud.php).
 *
 * Formato común de respuesta:
 *   ok()        → {success: true, data, message?}
 *   paginated() → {success: true, data, pagination: {next_cursor, has_more}}
 *                 (mismo cursor que /api/documents/records-scroll: ?limit=&cursor=)
 *   fail()      → {success: false, message} con el código HTTP real
 *                 (404 no existe, 403 sin permiso / de otro vendedor, 409 en uso o
 *                 regla de negocio, 422 lo arma Laravel con el FormRequest).
 */
abstract class CrudController extends Controller
{
    /** Tope de filas por página del cursor */
    protected const MAX_LIMIT = 100;

    protected function ok($data = null, ?string $message = null, int $status = 200): JsonResponse
    {
        $body = ['success' => true, 'data' => $data];

        if ($message !== null) {
            $body['message'] = $message;
        }

        return response()->json($body, $status);
    }

    protected function created($data = null, ?string $message = null): JsonResponse
    {
        return $this->ok($data, $message, 201);
    }

    protected function fail(string $message, int $status = 400, array $extra = []): JsonResponse
    {
        return response()->json(array_merge(['success' => false, 'message' => $message], $extra), $status);
    }

    /**
     * Corta la petición con una respuesta de error (para usar dentro de helpers).
     *
     * @throws HttpResponseException
     */
    protected function abortWith(string $message, int $status): void
    {
        throw new HttpResponseException($this->fail($message, $status));
    }

    /**
     * Pagina por cursor. La consulta debe venir ordenada (orderBy) para que el
     * cursor sea estable; $map convierte cada fila al formato de salida.
     */
    protected function paginated($query, Request $request, callable $map): JsonResponse
    {
        $limit = max(1, min((int) $request->input('limit', 15), self::MAX_LIMIT));
        $cursor = $request->input('cursor');

        $records = $cursor
            ? $query->cursorPaginate($limit, ['*'], 'cursor', $cursor)
            : $query->cursorPaginate($limit);

        return response()->json([
            'success' => true,
            'data' => collect($records->items())->map($map)->values(),
            'pagination' => [
                'next_cursor' => optional($records->nextCursor())->encode(),
                'has_more' => $records->hasMorePages(),
            ],
        ]);
    }

    /**
     * Los recursos de configuración (establecimientos, series, usuarios,
     * almacenes, cuentas bancarias) son solo para administradores. Se llama
     * desde el constructor del controlador.
     */
    protected function adminOnly(array $only = []): void
    {
        $middleware = $this->middleware(function ($request, $next) {
            $user = $request->user();

            if (!$user || $user->type !== 'admin') {
                return $this->fail('Solo un administrador puede gestionar este recurso.', 403);
            }

            return $next($request);
        });

        if ($only) {
            $middleware->only($only);
        }
    }

    /**
     * Busca un registro respetando whereTypeUser() del modelo: 404 si no existe,
     * 403 si existe pero pertenece a otro vendedor.
     *
     * @param  string $model  clase del modelo
     * @return Model
     */
    protected function findScoped(string $model, $id, array $with = [])
    {
        $record = $model::query()->with($with)->find($id);

        if (!$record) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        if (method_exists($model, 'scopeWhereTypeUser')) {
            // El scope de algunos modelos arma "user_id = ? OR seller_id = ?" sin
            // paréntesis: se agrupa para que no anule el whereKey.
            $query = $model::query()
                ->whereKey($record->getKey())
                ->where(function ($q) {
                    $q->whereTypeUser();
                });

            if (!$query->exists()) {
                $this->abortWith('No tienes permiso para acceder a este registro.', 403);
            }
        }

        return $record;
    }

    /**
     * Busca un registro sin scoping de usuario: 404 si no existe.
     *
     * @return Model
     */
    protected function findOr404(string $model, $id, array $with = [])
    {
        $record = $model::query()->with($with)->find($id);

        if (!$record) {
            $this->abortWith('Registro no encontrado.', 404);
        }

        return $record;
    }

    /**
     * Convierte las excepciones conocidas de la lógica de negocio en respuestas:
     * reglas de caja, FK en uso y Exception genérica de negocio → 409; el resto
     * (errores de programación, SQL) se relanza.
     */
    protected function handleException(\Throwable $e): JsonResponse
    {
        if ($e instanceof HttpResponseException) {
            throw $e;
        }

        if ($e instanceof CashRuleException) {
            return $this->fail($e->getMessage(), 409);
        }

        if ($e instanceof QueryException && (string) $e->getCode() === '23000') {
            return $this->fail('El registro está siendo usado por otros registros y no se puede eliminar.', 409);
        }

        // La lógica existente avisa sus reglas con Exception genérica y un
        // mensaje para el usuario (p. ej. "primero debe aperturar caja chica").
        if (get_class($e) === \Exception::class) {
            return $this->fail($e->getMessage(), 409);
        }

        throw $e;
    }
}
