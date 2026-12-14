<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Sire\Helpers\SireService;

/**
 * SIRE de SUNAT por API (/api/sire/{type}/...): propuesta del Registro de
 * Ventas (type = sale, RVIE) y de Compras (type = purchase, RCE).
 *
 * Flujo:
 *  1. GET  sire/{type}/periods                     periodos del libro
 *  2. POST sire/{type}/periods/{period}/ticket     SUNAT genera la propuesta → ticket
 *  3. GET  sire/{type}/tickets/{ticket}?period=    estado (06 = terminado)
 *  4. GET  sire/{type}/tickets/{ticket}/comparison?period=
 *                                                  propuesta cruzada con el sistema
 *  5. POST sire/sale/periods/{period}/accept       acepta la propuesta de ventas
 *
 * Mismo servicio que el panel web (Modules\Sire\Helpers\SireService) y mismas
 * credenciales SUNAT de la empresa. Acceso: administradores y usuarios con el
 * nivel "account_summary" (el que exige el web en sire/sale y sire/purchase).
 *
 * Errores de SUNAT: 422 credenciales faltantes o rechazadas, 404 ticket sin
 * registros, 409 ticket aún en proceso, 502 SUNAT respondió con error,
 * 504 sin conexión con SUNAT. El cuerpo de SUNAT va en "sunat_error".
 */
class SireController extends CrudController
{
    /** @var SireService */
    private $sire;

    public function __construct(SireService $sire)
    {
        $this->sire = $sire;

        $this->middleware(function ($request, $next) {
            $user = $request->user();

            if (!$user || ($user->type !== 'admin' && !$user->searchLevel('account_summary'))) {
                return $this->fail('No tienes permiso para usar SIRE.', 403);
            }

            return $next($request);
        });
    }

    public function periods(string $type)
    {
        return $this->respond($this->sire->getPeriods($type), function ($data) {
            return collect($data ?: [])->map(function ($year) {
                return [
                    'year' => $year['numEjercicio'] ?? null,
                    'status' => $year['desEstado'] ?? null,
                    'periods' => collect($year['lisPeriodos'] ?? [])->map(function ($period) {
                        return [
                            'period' => $period['perTributario'] ?? null,
                            'status_code' => $period['codEstado'] ?? null,
                            'status' => $period['desEstado'] ?? null,
                        ];
                    })->values(),
                ];
            })->values();
        });
    }

    public function requestTicket(string $type, string $period)
    {
        if ($error = $this->invalidPeriod($period)) {
            return $error;
        }

        return $this->respond($this->sire->getTicket($type, $period), function ($data) use ($type, $period) {
            return [
                'type' => $type,
                'period' => $period,
                'ticket' => $data['numTicket'] ?? null,
            ];
        }, 'SUNAT está generando la propuesta. Consulte el ticket hasta que su estado sea 06.');
    }

    public function ticket(Request $request, string $type, string $ticket)
    {
        $request->validate($this->ticketRules());

        return $this->respond($this->sire->ticketStatus($ticket, $request->input('period'), $request->input('page', 1)), function ($data) use ($type, $ticket, $request) {
            return [
                'type' => $type,
                'period' => $request->input('period'),
                'ticket' => $ticket,
                'status_code' => $data['status_code'],
                'status' => $data['status_description'],
                'finished' => $data['status_code'] === SireService::STATUS_FINISHED,
                'filename' => $data['filename'],
            ];
        });
    }

    public function comparison(Request $request, string $type, string $ticket)
    {
        $request->validate($this->ticketRules());
        $period = $request->input('period');

        $status = $this->sire->ticketStatus($ticket, $period, $request->input('page', 1));
        if (!$status['success']) {
            return $this->sunatFail($status);
        }

        if ($status['data']['status_code'] !== SireService::STATUS_FINISHED || !$status['data']['filename']) {
            return $this->fail('SUNAT aún no termina de generar la propuesta.', 409, [
                'status_code' => $status['data']['status_code'],
                'status' => $status['data']['status_description'],
            ]);
        }

        return $this->respond(
            $this->sire->compareProposal($status['data']['filename'], $type, $period, $ticket),
            function ($data) use ($type, $period, $ticket) {
                return array_merge(['type' => $type, 'period' => $period, 'ticket' => $ticket], $data);
            }
        );
    }

    public function accept(string $period)
    {
        if ($error = $this->invalidPeriod($period)) {
            return $error;
        }

        return $this->respond($this->sire->sendAccept($period), function ($data) use ($period) {
            return ['period' => $period, 'sunat' => $data];
        }, 'Propuesta del Registro de Ventas aceptada.');
    }

    // ------------------------------------------------------------------ helpers

    private function ticketRules(): array
    {
        return [
            'period' => ['required', 'regex:/^\d{4}(0[1-9]|1[0-2])$/'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    private function invalidPeriod(string $period): ?JsonResponse
    {
        if (preg_match('/^\d{4}(0[1-9]|1[0-2])$/', $period)) {
            return null;
        }

        return $this->fail('El periodo debe tener el formato AAAAMM.', 422, [
            'errors' => ['period' => ['El periodo debe tener el formato AAAAMM.']],
        ]);
    }

    private function respond(array $result, callable $map, ?string $message = null): JsonResponse
    {
        if (!$result['success']) {
            return $this->sunatFail($result);
        }

        return $this->ok($map($result['data'] ?? null), $message);
    }

    /**
     * Error del servicio → código HTTP de la API. Los 4xx/5xx de SUNAT (salvo
     * credenciales, ya mapeadas a 422) salen como 502: el fallo es del servicio
     * externo, no de la petición del cliente.
     */
    private function sunatFail(array $result): JsonResponse
    {
        $code = (int) ($result['code'] ?? 502);
        if (!in_array($code, [404, 409, 422, 504], true)) {
            $code = 502;
        }

        $extra = [];
        // Solo cuando SUNAT respondió (los 404/422 propios no traen cuerpo)
        if (array_key_exists('error', $result)) {
            $extra['sunat_code'] = $result['sunat_code'] ?? $result['code'] ?? null;
            $extra['sunat_error'] = $result['error'];
        }

        return $this->fail($result['message'] ?? 'SIRE. Error al consultar SUNAT.', $code, $extra);
    }
}
