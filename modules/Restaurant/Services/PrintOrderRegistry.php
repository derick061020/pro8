<?php

namespace Modules\Restaurant\Services;

use App\Services\CentrifugoService;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Modules\Restaurant\Models\PrintOrder;
use Modules\Restaurant\Models\PrintOrderAttempt;

/**
 * Registro de la impresión directa: mozo manda el PDF a su BuhoPrinter local,
 * avisa aquí que lo mandó (dispatch) y BuhoPrinter avisa cómo terminó (report).
 *
 * Los dos avisos pueden llegar en cualquier orden y repetirse, así que los dos
 * hacen upsert por uuid de orden y de intento. La regla para el status:
 *
 * - Un intento que el backend ve por primera vez pasa a ser el vigente de la
 *   orden (los intentos viejos ya tienen fila: los registró mozo o su reporte).
 * - Solo el reporte del intento vigente cambia el status de la orden. El de un
 *   intento anterior que llega tarde (outbox del agente) queda en el historial.
 */
class PrintOrderRegistry
{
    /**
     * Mozo avisa que mandó (o reintentó) una orden a su agente local.
     */
    public function registerDispatch(array $data, ?int $userId): PrintOrder
    {
        $order = DB::connection('tenant')->transaction(function () use ($data, $userId) {
            $order = $this->lockOrCreateOrder($data['uuid'], [
                'name_printer'    => $data['name_printer'],
                'status'          => PrintOrder::STATUS_SENT,
                'last_attempt_at' => Carbon::now(),
            ]);

            // Contexto: lo completa el primer aviso que lo traiga, no se pisa
            foreach (['source', 'reference', 'table_id', 'document_id', 'sale_note_id', 'device_id'] as $field) {
                if ($order->{$field} === null && isset($data[$field])) {
                    $order->{$field} = $data[$field];
                }
            }
            if ($order->user_id === null && $userId) {
                $order->user_id = $userId;
            }
            if (!empty($data['pdf_b64']) && empty($order->getAttributes()['pdf_b64'] ?? null)) {
                $order->pdf_b64 = $data['pdf_b64'];
            }

            [$attempt, $isNew] = $this->firstOrCreateAttempt($order, $data['attempt_uuid'], [
                'name_printer' => $data['name_printer'],
                'status'       => PrintOrderAttempt::STATUS_SENT,
                'device_id'    => $data['device_id'] ?? null,
                'user_id'      => $userId,
            ]);

            if (!$isNew) {
                // El agente reportó antes de que llegara este aviso: solo completar quién lo mandó
                $attempt->device_id = $attempt->device_id ?? ($data['device_id'] ?? null);
                $attempt->user_id   = $attempt->user_id ?? $userId;
                $attempt->save();
            }

            if ($isNew) {
                $this->makeCurrent($order, $attempt);
            }

            $order->save();

            return $order;
        });

        $this->publish($order);

        return $order;
    }

    /**
     * BuhoPrinter reporta cómo terminó un intento. Idempotente por attempt_uuid.
     */
    public function reportAttempt(string $orderUuid, array $data): PrintOrder
    {
        $changed = false;

        $order = DB::connection('tenant')->transaction(function () use ($orderUuid, $data, &$changed) {
            $order = $this->lockOrCreateOrder($orderUuid, [
                // Si mozo todavía no avisó, la orden nace con lo que sabe el agente
                'name_printer'    => $data['name_printer'] ?? '',
                'status'          => PrintOrder::STATUS_SENT,
                'device_id'       => $data['device_id'] ?? null,
                'last_attempt_at' => Carbon::now(),
            ]);

            $result = [
                'status'      => (int) $data['status'],
                'error'       => $data['status'] == PrintOrderAttempt::STATUS_FAILED
                    ? ($data['error'] ?? 'No se pudo imprimir')
                    : null,
                'platform'    => $data['platform'] ?? null,
                'reported_at' => Carbon::now(),
            ];

            [$attempt, $isNew] = $this->firstOrCreateAttempt($order, $data['attempt_uuid'], $result + [
                'name_printer' => $data['name_printer'] ?? $order->name_printer,
                'device_id'    => $data['device_id'] ?? null,
            ]);

            if (!$isNew) {
                if ($attempt->reported_at !== null) {
                    return $order; // reporte repetido (outbox): nada que hacer
                }
                $attempt->fill($result);
                $attempt->device_id = $attempt->device_id ?? ($data['device_id'] ?? null);
                $attempt->save();
            }

            if ($isNew) {
                $this->makeCurrent($order, $attempt);
            } elseif ($order->attempt_uuid === $attempt->attempt_uuid) {
                $order->status = $attempt->status;
                $order->error  = $attempt->error;
            }

            $order->save();
            $changed = true;

            return $order;
        });

        if ($changed) {
            $this->publish($order);
        }

        return $order;
    }

    public function dismiss(PrintOrder $order): PrintOrder
    {
        $order->status = PrintOrder::STATUS_DISMISSED;
        $order->save();

        $this->publish($order);

        return $order;
    }

    /**
     * Avisa a todos los equipos del restaurante (vista de seguimiento y avisos de
     * fallo en mozo). Best-effort: CentrifugoService no lanza si falla.
     */
    public function publish(PrintOrder $order): void
    {
        $order->loadMissing(['attempts', 'user']);

        $fqdn = 'local';
        try {
            $fqdn = app(CurrentHostname::class)?->fqdn ?? 'local';
        } catch (\Throwable $e) {
            // sin tenant identificado (consola, pruebas)
        }

        app(CentrifugoService::class)->publish("restaurant:{$fqdn}", [
            'event'   => 'print-order-updated',
            'payload' => $order->toSummary(),
        ]);
    }

    private function makeCurrent(PrintOrder $order, PrintOrderAttempt $attempt): void
    {
        $order->attempt_uuid    = $attempt->attempt_uuid;
        $order->name_printer    = $attempt->name_printer ?: $order->name_printer;
        $order->status          = $attempt->status;
        $order->error           = $attempt->error;
        $order->last_attempt_at = Carbon::now();
    }

    /**
     * Busca la orden por uuid bloqueando la fila, o la crea. Si dos avisos la crean
     * a la vez, el índice único hace fallar a uno, que la vuelve a buscar.
     */
    private function lockOrCreateOrder(string $uuid, array $defaults): PrintOrder
    {
        $order = PrintOrder::where('uuid', $uuid)->lockForUpdate()->first();
        if ($order) {
            return $order;
        }

        try {
            return DB::connection('tenant')->transaction(
                fn () => PrintOrder::create(['uuid' => $uuid] + $defaults)
            );
        } catch (QueryException $e) {
            if (!$this->isDuplicateKey($e)) {
                throw $e;
            }

            return PrintOrder::where('uuid', $uuid)->lockForUpdate()->firstOrFail();
        }
    }

    /**
     * @return array{0: PrintOrderAttempt, 1: bool} el intento y si se creó ahora
     */
    private function firstOrCreateAttempt(PrintOrder $order, string $attemptUuid, array $values): array
    {
        $attempt = PrintOrderAttempt::where('attempt_uuid', $attemptUuid)->lockForUpdate()->first();
        if ($attempt) {
            return [$attempt, false];
        }

        try {
            $attempt = DB::connection('tenant')->transaction(
                fn () => PrintOrderAttempt::create([
                    'print_order_id' => $order->id,
                    'attempt_uuid'   => $attemptUuid,
                ] + $values)
            );

            return [$attempt, true];
        } catch (QueryException $e) {
            if (!$this->isDuplicateKey($e)) {
                throw $e;
            }

            return [PrintOrderAttempt::where('attempt_uuid', $attemptUuid)->lockForUpdate()->firstOrFail(), false];
        }
    }

    private function isDuplicateKey(QueryException $e): bool
    {
        return ($e->errorInfo[1] ?? null) === 1062;
    }
}
