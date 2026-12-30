<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocument;
use App\Models\Tenant\CashMovement;
use App\Models\Tenant\PaymentMethodType;
use Illuminate\Support\Facades\Log;
use Modules\Finance\Models\GlobalPayment;

/**
 * El unico lugar donde esta escrito que entra a caja y que no.
 *
 * Antes esta decision estaba repartida en cuatro implementaciones que no
 * coincidian (Cash::getCurrentTotals, CashController@close, CashSummaryBuilder
 * y los scopes de GlobalPayment), y por eso la misma caja daba ocho saldos.
 *
 * Reglas:
 *  - Un pago con destino caja genera exactamente un movimiento. El indice unico
 *    sobre (source_type, source_id) lo garantiza.
 *  - El movimiento pertenece a la caja que recibio el dinero, que es la que
 *    quedo grabada en el destino del pago, no la caja donde se emitio la venta.
 *  - Una venta al credito no genera movimiento: lo genera su cobranza.
 *  - "Efectivo" es lo que entra a la caja. Cada familia de pago usa su propio
 *    catalogo de metodos, asi que la equivalencia se resuelve aqui y no en cada
 *    reporte.
 */
class CashLedger
{
    /** Si cada metodo entra a la caja, cacheado por instancia. */
    private $method_scopes = [];

    /** Tipo de cambio por fecha, para no repetir la consulta en cada pago. */
    private $rates_by_date = [];

    /**
     * Datos de un lote de pagos, cargados de una vez por preload(). Solo los
     * usa el reproceso masivo; fuera de el es null y cada pago consulta lo suyo.
     */
    private $preloaded = null;

    /** Metodo de pago "Efectivo" en payment_method_types. */
    private const PAYMENT_METHOD_CASH = '01';

    /** Metodo "CAJA GENERAL" en expense_method_types, que es otro catalogo. */
    /**
     * Traduccion del catalogo de gastos retirado.
     *
     * Escribia en la misma columna del libro con ids de otra serie ('1','2','3'
     * contra '01'..'21'), asi que un gasto contaba en el efectivo teorico pero
     * salia en cero en el desglose por metodo del mismo reporte.
     */
    public const LEGACY_EXPENSE_METHODS = ['1' => '01', '2' => '02', '3' => '03'];

    /**
     * Origen del saldo inicial en dolares. El libro admite un solo movimiento
     * por origen, y la caja ya ocupa el suyo con el saldo en soles.
     */
    public const OPENING_USD_SOURCE = 'cash_opening_usd';

    /** Origen del reverso de un movimiento anulado cuya caja ya estaba cerrada. */
    public const REVERSAL_PREFIX = 'reverso:';

    /** Ajuste que devuelve a una caja abierta un cobro reactivado de una cerrada. */
    public const REENTRY_PREFIX = 'reingreso:';

    /** Ajustes que esperan una caja abierta (anulaciones fuera de turno). */
    public const PENDING_TABLE = 'cash_pending_adjustments';

    /** Nota de credito: lo que se registra como pago sobre ella es dinero devuelto. */
    private const CREDIT_NOTE_TYPE = '07';

    /** Condicion de pago "credito" en un comprobante. */
    private const DOCUMENT_CREDIT_CONDITION = '02';

    /** Metodo "credito" en una nota de venta. */
    private const SALE_NOTE_CREDIT_METHOD = '09';

    /**
     * Sentido del dinero por familia de pago.
     */
    private const DIRECTIONS = [
        'document' => CashMovement::DIRECTION_INCOME,
        'sale_note' => CashMovement::DIRECTION_INCOME,
        'quotation' => CashMovement::DIRECTION_INCOME,
        'technical_service' => CashMovement::DIRECTION_INCOME,
        'hotel_rent_item' => CashMovement::DIRECTION_INCOME,
        'contract' => CashMovement::DIRECTION_INCOME,
        'income' => CashMovement::DIRECTION_INCOME,
        'purchase' => CashMovement::DIRECTION_EGRESS,
        'purchase_settlement' => CashMovement::DIRECTION_EGRESS,
        'expense' => CashMovement::DIRECTION_EGRESS,
    ];

    /**
     * Familias que no pasan por la caja. Los prestamos bancarios y sus cuotas
     * se gestionan en finanzas: su desembolso y sus pagos no se arquean.
     */
    private const OUTSIDE_LEDGER = ['cash_transaction', 'bank_loan', 'bank_loan_payment'];

    /**
     * Concepto por familia de pago. Comprobantes y notas de venta se afinan
     * despues segun sean al contado o cobranza de un credito.
     */
    private const CONCEPTS = [
        'document' => CashMovement::CONCEPT_CASH_SALE,
        'sale_note' => CashMovement::CONCEPT_CASH_SALE,
        'quotation' => CashMovement::CONCEPT_ADVANCE,
        'technical_service' => CashMovement::CONCEPT_TECHNICAL_SERVICE,
        'hotel_rent_item' => CashMovement::CONCEPT_CASH_SALE,
        'contract' => CashMovement::CONCEPT_CASH_SALE,
        'income' => CashMovement::CONCEPT_FINANCE_INCOME,
        'purchase' => CashMovement::CONCEPT_PURCHASE,
        'purchase_settlement' => CashMovement::CONCEPT_PURCHASE,
        'expense' => CashMovement::CONCEPT_EXPENSE,
    ];


    /**
     * Registrar (o actualizar) el movimiento que corresponde a un pago con
     * destino caja. Idempotente: llamarlo dos veces no duplica nada.
     *
     * @param  GlobalPayment $global_payment
     * @return CashMovement|null  null si el pago no tiene destino caja
     */
    public function record(GlobalPayment $global_payment)
    {
        $payment = $global_payment->payment;

        if (!$payment) {
            return null;
        }

        // Pago de un comprobante que repite lo cobrado en una nota de venta o
        // como adelanto de cotizacion: el dinero ya esta en el libro por su origen.
        if ($payment instanceof \App\Models\Tenant\DocumentPayment
            && ($payment->from_sale_note || $payment->from_quotation)) {
            return null;
        }

        // Comprobante de una estadía del hotel (o emitido desde una nota de venta
        // del hotel): el dinero ya entró al libro como pago de la habitación
        // (hotel_rent_item). Contarlo otra vez duplicaba la caja. Regla propia
        // "el pago de hotel manda", igual que en los reportes del pro8.
        if ($this->isHotelRecordPayment($payment)) {
            $existing = $this->existingMovement($global_payment);
            if ($existing && !$this->isClosedCash($existing->cash_id)) {
                $existing->delete();
            }

            return null;
        }

        // El turno al que pertenece el cobro. Si el destino es la caja, es esa;
        // si el dinero fue a un banco o a una pasarela, es la caja que estaba
        // abierta cuando se registro el pago. Ese cobro no esta en la caja,
        // pero si es venta del turno y el cajero necesita verlo.
        $cash_id = $this->resolveCashId($global_payment);

        if (!$cash_id) {
            return null;
        }

        $instance = $this->instanceType($global_payment);

        // El saldo inicial no se toma de aqui. CashTransaction es el registro que
        // el modulo de finanzas usa para reflejarlo, pero no existe en todas las
        // cajas y se borra y recrea cada vez que se edita una. La fuente es
        // cash.beginning_balance, que es el campo que edita el usuario, y lo
        // escribe syncOpeningBalance(). Asi hay siempre un movimiento de saldo
        // inicial por caja, ni ninguno ni dos.
        if (in_array($instance, self::OUTSIDE_LEDGER, true)) {
            return null;
        }

        if ($instance === 'transfer_account') {
            return $this->recordTransfer($global_payment, $payment, $cash_id);
        }

        if (!$instance || !isset(self::DIRECTIONS[$instance])) {
            // Nunca se descarta dinero en silencio: si aparece una familia de
            // pago sin mapear queda registrada para poder mapearla.
            Log::warning('CashLedger: familia de pago sin mapear', [
                'global_payment_id' => $global_payment->id,
                'payment_type' => $global_payment->payment_type,
            ]);

            return null;
        }

        // Una caja cerrada no se reescribe: su anulacion va como reverso en la
        // abierta. Reprocesar (backfill, conciliar) la pasaba a anulada y el
        // reverso ya existente la descontaba otra vez.
        $existing = $this->existingMovement($global_payment);

        if ($existing && $this->isClosedCash($existing->cash_id)) {
            return $existing;
        }

        $record = $this->associatedRecord($payment);
        $attributes = $this->attributes($global_payment, $payment, $record, $instance, $cash_id);

        if ($this->preloaded === null) {
            return CashMovement::updateOrCreate(
                [
                    'source_type' => $global_payment->payment_type,
                    'source_id' => $global_payment->payment_id,
                ],
                $attributes
            );
        }

        // Lo mismo que updateOrCreate, sin volver a buscar la fila que el lote
        // ya trajo. Lo que ya existia se actualiza al momento; lo nuevo espera
        // a flush(), que lo escribe en un solo INSERT por lote.
        $key = $this->sourceKey($global_payment->payment_type, $global_payment->payment_id);

        $movement = $existing ?: new CashMovement([
            'source_type' => $global_payment->payment_type,
            'source_id' => $global_payment->payment_id,
        ]);
        $movement->fill($attributes);

        if ($movement->exists) {
            $movement->save();
        } else {
            $this->preloaded['pending'][$key] = $movement;
        }

        $this->preloaded['movements'][$key] = $movement;

        return $movement;
    }


    /**
     * Escribir de una vez los movimientos nuevos del lote.
     *
     * Las filas salen del mismo modelo que antes se guardaba con save(), asi que
     * se escriben los mismos valores. Si otro proceso registro el mismo pago
     * mientras tanto, el indice unico hace que se actualice, como updateOrCreate.
     * Si el lote falla se reintenta fila por fila, para que un pago con datos
     * invalidos no arrastre a los demas.
     *
     * @return array  [clave del pago => mensaje] de los que no se pudieron escribir
     */
    public function flush()
    {
        $pending = $this->preloaded['pending'] ?? [];

        if (!$pending) {
            return [];
        }

        $this->preloaded['pending'] = [];

        $now = (new CashMovement)->freshTimestamp();
        $rows = [];

        foreach ($pending as $key => $movement) {
            $movement->setCreatedAt($now)->setUpdatedAt($now);
            $rows[$key] = $movement->getAttributes();
        }

        $table = (new CashMovement)->getTable();
        $unique = ['source_type', 'source_id'];

        // Una fila que ya existia conserva su created_at, como en save().
        $update = function ($row) use ($unique) {
            return array_values(array_diff(array_keys($row), array_merge($unique, ['created_at'])));
        };

        // Un INSERT de varias filas exige las mismas columnas en todas.
        $groups = collect($rows)->groupBy(function ($row) {
            $columns = array_keys($row);
            sort($columns);

            return implode(',', $columns);
        }, true);

        $failed = [];

        // MySQL admite hasta 65.535 parametros por consulta: con ~35 columnas,
        // 500 filas por INSERT quedan muy por debajo.
        $groups = $groups->flatMap(fn ($group) => $group->chunk(500));

        foreach ($groups as $group) {
            $group = $group->all();

            try {
                CashMovement::query()->toBase()->from($table)->upsert(array_values($group), $unique, $update(reset($group)));
            } catch (\Throwable $e) {
                foreach ($group as $key => $row) {
                    try {
                        CashMovement::query()->toBase()->from($table)->upsert([$row], $unique, $update($row));
                    } catch (\Throwable $row_error) {
                        $failed[$key] = $row_error->getMessage();
                    }
                }
            }
        }

        return $failed;
    }


    /**
     * Cargar de una vez lo que record() consulta por cada pago de un lote: el
     * pago y su comprobante, el movimiento que ya tenga, el vinculo con la caja
     * y las cajas involucradas.
     *
     * Sin esto el reproceso de una empresa con años de ventas hacia diez
     * consultas por pago. El resultado es el mismo: solo cambia de donde salen
     * los datos. Llamar a forgetPreload() al terminar el lote.
     *
     * @param  \Illuminate\Support\Collection $global_payments
     * @return void
     */
    public function preload($global_payments)
    {
        $data = [
            'movements' => [],
            'pending' => [],
            'linked_cash' => ['document_payment_id' => [], 'sale_note_payment_id' => []],
            'cash_documents' => ['document_id' => [], 'sale_note_id' => []],
            'cashes' => [],
            'bank_accounts' => [],
        ];

        if ($global_payments->isEmpty()) {
            $this->preloaded = $data;

            return;
        }

        $global_payments->load('payment');

        // El comprobante de cada pago, una consulta por familia.
        $global_payments->pluck('payment')->filter()
            ->groupBy(fn ($payment) => get_class($payment))
            ->each(function ($payments) {
                if (!method_exists($payments->first(), 'associated_record_payment')) {
                    return;
                }

                try {
                    (new \Illuminate\Database\Eloquent\Collection($payments->all()))->load('associated_record_payment');
                } catch (\Throwable $e) {
                    // Si la relacion no admite carga en lote, cada pago la
                    // consulta por su cuenta como siempre.
                }
            });

        foreach ($global_payments->groupBy('payment_type') as $type => $group) {
            CashMovement::where('source_type', $type)
                ->whereIn('source_id', $group->pluck('payment_id')->unique()->values())
                ->get()
                ->each(function ($movement) use (&$data) {
                    $data['movements'][$this->sourceKey($movement->source_type, $movement->source_id)] = $movement;
                });
        }

        $payments_by_type = $global_payments->groupBy('payment_type');

        $document_payment_ids = optional($payments_by_type->get(\App\Models\Tenant\DocumentPayment::class))->pluck('payment_id') ?: collect();
        $sale_note_payment_ids = optional($payments_by_type->get(\App\Models\Tenant\SaleNotePayment::class))->pluck('payment_id') ?: collect();

        foreach (['document_payment_id' => $document_payment_ids, 'sale_note_payment_id' => $sale_note_payment_ids] as $column => $ids) {
            if ($ids->isEmpty()) {
                continue;
            }

            // Como value(): la primera fila por id.
            \App\Models\Tenant\CashDocumentPayment::whereIn($column, $ids->unique()->values())
                ->orderBy('id')
                ->get(['id', $column, 'cash_id'])
                ->each(function ($row) use (&$data, $column) {
                    $data['linked_cash'][$column][$row->{$column}] ??= $row->cash_id;
                });

            foreach ($ids as $id) {
                $data['linked_cash'][$column][$id] ??= null;
            }
        }

        $record_ids = ['document_id' => [], 'sale_note_id' => []];

        foreach ($global_payments as $global_payment) {
            $payment = $global_payment->payment;

            if ($payment instanceof \App\Models\Tenant\DocumentPayment && $payment->document_id) {
                $record_ids['document_id'][] = $payment->document_id;
            } elseif ($payment instanceof \App\Models\Tenant\SaleNotePayment && $payment->sale_note_id) {
                $record_ids['sale_note_id'][] = $payment->sale_note_id;
            }
        }

        foreach ($record_ids as $column => $ids) {
            $ids = array_values(array_unique($ids));

            if (!$ids) {
                continue;
            }

            // La caja del comprobante se lee de dos formas: la primera fila
            // (originCash) y la ultima (cashOfRecord). Se guardan ambas.
            CashDocument::whereIn($column, $ids)
                ->orderBy('id')
                ->get(['id', $column, 'cash_id'])
                ->each(function ($row) use (&$data, $column) {
                    $current = $data['cash_documents'][$column][$row->{$column}] ?? null;

                    $data['cash_documents'][$column][$row->{$column}] = [
                        'first' => $current ? $current['first'] : $row->cash_id,
                        'last' => $row->cash_id,
                    ];
                });

            foreach ($ids as $id) {
                $data['cash_documents'][$column][$id] ??= ['first' => null, 'last' => null];
            }
        }

        $cash_ids = $global_payments->where('destination_type', Cash::class)->pluck('destination_id')
            ->merge(collect($data['movements'])->pluck('cash_id'))
            ->merge(collect($data['linked_cash'])->flatten())
            ->merge(collect($data['cash_documents'])->flatten())
            ->filter()->unique()->values();

        if ($cash_ids->isNotEmpty()) {
            $data['cashes'] = Cash::whereIn('id', $cash_ids)->get()->keyBy('id')->all();
        }

        foreach ($cash_ids as $id) {
            $data['cashes'][$id] ??= null;
        }

        $this->preloaded = $data;
    }


    /**
     * Soltar el lote. Lo que no se haya escrito con flush() se escribe ahora:
     * nunca se descarta un movimiento en silencio.
     *
     * @return void
     */
    public function forgetPreload()
    {
        if ($this->preloaded !== null && !empty($this->preloaded['pending'])) {
            foreach ($this->flush() as $key => $error) {
                Log::error('CashLedger: no se pudo escribir el movimiento', ['source' => $key, 'error' => $error]);
            }
        }

        $this->preloaded = null;
    }


    /**
     * @return string
     */
    private function sourceKey($source_type, $source_id)
    {
        return $source_type.'#'.$source_id;
    }


    /**
     * Movimiento ya registrado para el pago, si lo hay.
     *
     * @return CashMovement|null
     */
    private function existingMovement(GlobalPayment $global_payment)
    {
        if ($this->preloaded !== null) {
            return $this->preloaded['movements'][$this->sourceKey($global_payment->payment_type, $global_payment->payment_id)] ?? null;
        }

        return CashMovement::where('source_type', $global_payment->payment_type)
            ->where('source_id', $global_payment->payment_id)
            ->first();
    }


    /**
     * @return Cash|null
     */
    private function findCash($cash_id)
    {
        if ($this->preloaded !== null && array_key_exists($cash_id, $this->preloaded['cashes'])) {
            return $this->preloaded['cashes'][$cash_id];
        }

        $cash = Cash::find($cash_id);

        if ($this->preloaded !== null) {
            $this->preloaded['cashes'][$cash_id] = $cash;
        }

        return $cash;
    }


    /**
     * @return bool
     */
    private function isClosedCash($cash_id)
    {
        if ($this->preloaded === null) {
            return Cash::where('id', $cash_id)->where('state', false)->exists();
        }

        $cash = $this->findCash($cash_id);

        return $cash && !$cash->state;
    }


    /**
     * Caja a la que se vinculo el pago (cash_document_payments).
     *
     * @return int|null
     */
    private function linkedCash(string $column, $payment_id)
    {
        if ($this->preloaded !== null && array_key_exists($payment_id, $this->preloaded['linked_cash'][$column])) {
            return $this->preloaded['linked_cash'][$column][$payment_id];
        }

        return \App\Models\Tenant\CashDocumentPayment::where($column, $payment_id)->value('cash_id');
    }


    /**
     * Caja a la que se vinculo el comprobante al emitirse (cash_documents).
     *
     * @param  string $which  'first' la primera fila, 'last' la ultima
     * @return int|null
     */
    private function cashOfDocument(string $column, $record_id, string $which)
    {
        if ($this->preloaded !== null && isset($this->preloaded['cash_documents'][$column][$record_id])) {
            return $this->preloaded['cash_documents'][$column][$record_id][$which];
        }

        $query = CashDocument::where($column, $record_id);

        return $which === 'last'
            ? $query->orderByDesc('id')->value('cash_id')
            : $query->value('cash_id');
    }


    /**
     * El turno al que pertenece el cobro.
     *
     * Con destino caja es inmediato. Cuando el dinero va a un banco o a una
     * pasarela, el vinculo con el turno lo da cash_document_payments, que se
     * escribe con la caja abierta en el momento de registrar el pago.
     *
     * @return int|null
     */
    private function resolveCashId(GlobalPayment $global_payment)
    {
        if ($global_payment->destination_type === Cash::class && $global_payment->destination_id) {
            return (int) $global_payment->destination_id;
        }

        $column = [
            \App\Models\Tenant\DocumentPayment::class => 'document_payment_id',
            \App\Models\Tenant\SaleNotePayment::class => 'sale_note_payment_id',
        ][$global_payment->payment_type] ?? null;

        if ($column) {
            $cash_id = $this->linkedCash($column, $global_payment->payment_id);

            if ($cash_id) {
                return (int) $cash_id;
            }

            // El vinculo pago-caja lo escribe una segunda llamada del POS que
            // puede no llegar. El comprobante si quedo vinculado al emitirse
            // (cash_documents), y esa caja es la del cobro. Si tampoco esta,
            // el turno abierto de quien registra.
            $cash_id = $this->cashOfRecord($global_payment);

            // La caja del comprobante solo vale si el pago es de su turno. Una
            // devolucion sobre una NC registrada despues del cierre no puede
            // cambiar esa caja: va al turno de quien la registra.
            if ($cash_id && $this->registeredAfterClosing($global_payment, $cash_id)) {
                $cash_id = null;
            }

            return $cash_id ?: $this->shiftAtRegistration($global_payment);
        }

        // El resto de familias -ingresos de finanzas, servicios tecnicos,
        // hoteles, contratos, compras, gastos- no pasa por
        // cash_document_payments. Su turno es el que estaba abierto al
        // registrar el cobro: un dato que solo existe en ese instante.
        return $this->shiftAtRegistration($global_payment);
    }


    /**
     * Caja a la que se vinculo el comprobante del pago al emitirse.
     *
     * @return int|null
     */
    /**
     * Si el pago se registro con la caja ya cerrada.
     *
     * @return bool
     */
    private function registeredAfterClosing(GlobalPayment $global_payment, $cash_id)
    {
        $cash = $this->findCash($cash_id);

        if (!$cash || $cash->state || empty($cash->date_closed)) {
            return false;
        }

        $closed_at = \Carbon\Carbon::parse(trim($cash->date_closed.' '.($cash->time_closed ?: '23:59:59')));
        $registered_at = $global_payment->created_at ?: now();

        return \Carbon\Carbon::parse($registered_at)->gt($closed_at);
    }


    private function cashOfRecord(GlobalPayment $global_payment)
    {
        try {
            $payment = $global_payment->payment;

            if ($payment instanceof \App\Models\Tenant\DocumentPayment && $payment->document_id) {
                return $this->cashOfDocument('document_id', $payment->document_id, 'last');
            }

            if ($payment instanceof \App\Models\Tenant\SaleNotePayment && $payment->sale_note_id) {
                return $this->cashOfDocument('sale_note_id', $payment->sale_note_id, 'last');
            }
        } catch (\Throwable $e) {
            return null;
        }

        return null;
    }


    /**
     * Turno al que pertenece un pago que no deja rastro en la caja.
     *
     * Un ingreso cobrado por Plin no toca el cajon, pero ocurrio dentro del
     * turno y el cajero tiene que verlo en "cobrado por otros medios". Antes se
     * descartaba y ese dinero no aparecia en ningun sitio del reporte de caja.
     *
     * Una vez fijado no se recalcula: al reprocesar el libro, "la caja abierta
     * ahora" no es la que estaba abierta entonces, y recalcularlo movería
     * movimientos viejos a turnos que no les corresponden.
     *
     * @return int|null
     */
    private function shiftAtRegistration(GlobalPayment $global_payment)
    {
        $existing = optional($this->existingMovement($global_payment))->cash_id;

        if ($existing) {
            return (int) $existing;
        }

        // Sin sesion no hay turno que atribuir: en un reproceso por consola se
        // deja fuera antes que adjudicarlo a la caja equivocada.
        if (!auth()->check()) {
            return null;
        }

        return Cash::where('user_id', auth()->id())->where('state', true)->value('id');
    }


    /**
     * Donde quedo el dinero, para poder agrupar por donde se cuadra.
     *
     * @return array
     */
    private function destination(GlobalPayment $global_payment)
    {
        if ($global_payment->destination_type === Cash::class) {
            return [
                'destination_type' => Cash::class,
                'destination_id' => $global_payment->destination_id,
                'destination_name' => 'Caja',
                'destination_kind' => 'cash',
            ];
        }

        if ($this->preloaded === null) {
            $account = \App\Models\Tenant\BankAccount::find($global_payment->destination_id);
        } else {
            $key = (string) $global_payment->destination_id;

            if (!array_key_exists($key, $this->preloaded['bank_accounts'])) {
                $this->preloaded['bank_accounts'][$key] = \App\Models\Tenant\BankAccount::find($global_payment->destination_id);
            }

            $account = $this->preloaded['bank_accounts'][$key];
        }

        return [
            'destination_type' => $global_payment->destination_type,
            'destination_id' => $global_payment->destination_id,
            'destination_name' => $account ? $account->getDestinationName() : 'Sin destino',
            'destination_kind' => $account ? $account->getAccountType() : null,
        ];
    }


    /**
     * Atributos del movimiento a partir del pago y su comprobante.
     *
     * @return array
     */
    private function attributes(GlobalPayment $global_payment, $payment, $record, string $instance, $cash_id)
    {
        $method = $this->paymentMethod($payment, $instance);
        $amount = round((float) $payment->payment, 2);
        $currency = $this->currency($record);
        $document_rate = $this->exchangeRate($record);
        // El dinero vale lo que valia el dia que se cobro, no el dia que se
        // emitio el comprobante: una factura en dolares de hace un mes se
        // cobra hoy al cambio de hoy.
        $rate = $currency === 'PEN'
            ? 1.0
            : ($this->rateOnDate($this->paymentDate($payment)) ?: $document_rate);
        $classification = $this->classify($instance, $method, $record);

        return [
            'cash_id' => $cash_id,
            'occurred_at' => $this->occurredAt($global_payment, $payment),
            'date_of_payment' => $this->dateOfPayment($payment),
            'direction' => $classification['direction'],
            'nature' => $this->nature($instance, $method, $global_payment),
            'concept' => $classification['concept'],
            'payment_method_type_id' => $method !== null ? (string) $method : null,
            'currency_type_id' => $currency,
            'exchange_rate' => $rate,
            'document_exchange_rate' => $currency === 'PEN' ? 1.0 : $document_rate,
            'amount' => $amount,
            // La conversion se hace una sola vez, al registrar. Ningun reporte
            // vuelve a convertir, que es donde hoy unos aplican tipo de cambio
            // y otros suman dolares como si fueran soles.
            'amount_pen' => round($currency === 'PEN' ? $amount : $amount * $rate, 2),
            'status' => $this->isVoided($record) ? CashMovement::STATUS_VOIDED : CashMovement::STATUS_ACTIVE,
            'voided_at' => $this->isVoided($record) ? now() : null,
            'voided_reason' => $this->isVoided($record) ? 'Comprobante anulado o rechazado' : null,
            'user_id' => $global_payment->user_id,
            'reference' => $this->reference($record),
            'description' => $this->description($global_payment, $instance),
        ] + $this->documentDetail($payment, $record)
          + $this->originCash($record, $instance, $cash_id, $classification['direction'])
          + $this->destination($global_payment);
    }


    /**
     * Datos del comprobante que se copian al movimiento para que el libro se
     * pueda imprimir sin volver a recorrer pago -> comprobante -> cliente.
     *
     * Se reutiliza getRowResourceCashPayment(), que ya arma esta informacion
     * para el unico reporte que hoy acierta con las cobranzas.
     *
     * @return array
     */
    private function documentDetail($payment, $record)
    {
        $row = [];

        if (method_exists($payment, 'getDataCashPaymentReport')) {
            try {
                $row = $payment->getDataCashPaymentReport();
            } catch (\Throwable $e) {
                $row = [];
            }
        }

        if (!$row && method_exists($payment, 'getRowResourceCashPayment')) {
            try {
                $row = $payment->getRowResourceCashPayment();
            } catch (\Throwable $e) {
                $row = [];
            }
        }

        return [
            'document_type_description' => $row['document_type_description'] ?? null,
            'counterparty_name' => $row['acquirer_name'] ?? null,
            'counterparty_number' => $row['acquirer_number'] ?? null,
            'date_of_issue' => $row['date_of_issue'] ?? $this->dateOfIssue($record),
            'source_total' => $row['total'] ?? ($record->total ?? null),
        ];
    }


    /**
     * En que caja se emitio el comprobante, y si el cobro es de un comprobante
     * anterior a esta caja.
     *
     * Es la diferencia entre "vendi 500 hoy" y "cobre 500 de lo que vendi
     * ayer": el efectivo es el mismo, la venta no.
     *
     * @return array
     */
    private function originCash($record, string $instance, $cash_id, $direction = CashMovement::DIRECTION_INCOME)
    {
        if (!$record || !in_array($instance, ['document', 'sale_note'], true)) {
            return ['is_prior_collection' => false, 'origin_cash_id' => null];
        }

        // Solo un ingreso es "cobranza de un turno anterior". La devolucion de
        // una NC emitida en otra caja es un egreso de este turno.
        if ($direction !== CashMovement::DIRECTION_INCOME) {
            return [
                'is_prior_collection' => false,
                'origin_cash_id' => $this->cashOfDocument($instance === 'document' ? 'document_id' : 'sale_note_id', $record->id, 'first'),
            ];
        }

        $column = $instance === 'document' ? 'document_id' : 'sale_note_id';
        $origin = $this->cashOfDocument($column, $record->id, 'first');

        if ($origin) {
            return [
                'is_prior_collection' => (int) $origin !== (int) $cash_id,
                'origin_cash_id' => (int) $origin,
            ];
        }

        // Sin vinculo a ninguna caja: se compara con la apertura de esta.
        $cash = $this->findCash($cash_id);
        $issued_before = $cash && !empty($record->date_of_issue)
            && \Carbon\Carbon::parse($record->date_of_issue)->startOfDay()
                ->lt(\Carbon\Carbon::parse($cash->date_opening)->startOfDay());

        return ['is_prior_collection' => (bool) $issued_before, 'origin_cash_id' => null];
    }


    /**
     * @return string|null
     */
    private function dateOfIssue($record)
    {
        if (!$record || empty($record->date_of_issue)) {
            return null;
        }

        try {
            return \Carbon\Carbon::parse($record->date_of_issue)->format('Y-m-d');
        } catch (\Throwable $e) {
            return null;
        }
    }


    /**
     * La decision contable de un pago, aislada y sin dependencias de base de
     * datos para poder fijarla con pruebas: hacia donde va el dinero, si entra
     * a la caja y a que concepto corresponde.
     *
     * @param  string $instance  familia de pago (document, sale_note, expense, ...)
     * @param  string|int|null $method  metodo de pago en el catalogo de su familia
     * @param  mixed $record  comprobante asociado, si lo hay
     * @return array{direction:string,nature:string,concept:string}|null
     *         null si la familia no genera movimiento de caja
     */
    public function classify(string $instance, $method, $record = null)
    {
        if (!isset(self::DIRECTIONS[$instance])) {
            return null;
        }

        $direction = self::DIRECTIONS[$instance];
        $concept = $this->concept($instance, $record);

        // Lo que se registra como pago sobre una nota de credito es dinero que
        // se le devuelve al cliente: sale de la caja, no entra.
        if ($instance === 'document' && $record && (string) ($record->document_type_id ?? '') === self::CREDIT_NOTE_TYPE) {
            $direction = CashMovement::DIRECTION_EGRESS;
            $concept = CashMovement::CONCEPT_REFUND;
        }

        return [
            'direction' => $direction,
            'nature' => $this->nature($instance, $method),
            'concept' => $concept,
        ];
    }


    /**
     * Cobranza de un credito o venta al contado.
     *
     * Es la distincion que hoy no existe y por la que las cobranzas se cuentan
     * dos veces en un reporte y cero en el cierre.
     *
     * @return string
     */
    private function concept(string $instance, $record)
    {
        $concept = self::CONCEPTS[$instance];

        if (!$record) {
            return $concept;
        }

        if ($instance === 'document' && $record->payment_condition_id === self::DOCUMENT_CREDIT_CONDITION) {
            return CashMovement::CONCEPT_CREDIT_COLLECTION;
        }

        if ($instance === 'sale_note' && $this->isSaleNoteCredit($record)) {
            return CashMovement::CONCEPT_CREDIT_COLLECTION;
        }

        return $concept;
    }


    /**
     * Nota de venta fiada: condicion "credito", el metodo 09, o cualquier
     * metodo marcado como credito en el catalogo.
     *
     * @return bool
     */
    private function isSaleNoteCredit($record)
    {
        if (($record->payment_condition_id ?? null) === self::DOCUMENT_CREDIT_CONDITION) {
            return true;
        }

        if ((string) ($record->payment_method_type_id ?? '') === self::SALE_NOTE_CREDIT_METHOD) {
            return true;
        }

        try {
            return method_exists($record, 'isCreditSale') && $record->isCreditSale();
        } catch (\Throwable $e) {
            return false;
        }
    }


    /**
     * Si el dinero entra o sale fisicamente de la caja.
     *
     * Lo decide el metodo de pago, no su id: una transferencia o un Yape llegan
     * a una cuenta aunque alguien haya elegido "caja" como destino, y ese dinero
     * no puede aparecer en el arqueo.
     *
     * @return string
     */
    private function nature(string $instance, $method, GlobalPayment $global_payment = null)
    {
        // Solo el efectivo esta en la caja, y solo si su destino fue la caja.
        // Una transferencia, un Yape o una tarjeta llegan a una cuenta aunque
        // alguien haya elegido "caja" como destino, y ese dinero no puede
        // aparecer en el arqueo.
        $to_cash = !$global_payment || $global_payment->destination_type === Cash::class;

        // Cobros antiguos registrados con una condicion ("Contado", "Contado
        // contraentrega") y destino caja: el dinero entro al cajon. El
        // reetiquetado solo corrio en instalaciones nuevas, asi que en los
        // tenants existentes siguen asi y deben seguir en el arqueo.
        return ($to_cash && ($this->methodGoesToDrawer($method) || $this->isLegacyConditionToCash($method)))
            ? CashMovement::NATURE_CASH
            : CashMovement::NATURE_OTHER;
    }


    /**
     * @param  string|int|null $method
     * @return string
     */
    private function methodGoesToDrawer($method)
    {
        if ($method === null || $method === '') {
            return false;
        }

        if (!array_key_exists((string) $method, $this->method_scopes)) {
            $record = PaymentMethodType::find($method);
            $this->method_scopes[(string) $method] = $record ? $record->goesToCashDrawer() : false;
        }

        return $this->method_scopes[(string) $method];
    }


    /**
     * Condicion de pago al contado usada como metodo (catalogo anterior).
     *
     * @return bool
     */
    private function isLegacyConditionToCash($method)
    {
        if ($method === null || $method === '') {
            return false;
        }

        $key = 'condition:'.$method;

        if (!array_key_exists($key, $this->method_scopes)) {
            $record = PaymentMethodType::find($method);
            $this->method_scopes[$key] = $record && !$record->isPaymentMedium() && !$record->is_credit;
        }

        return $this->method_scopes[$key];
    }


    /**
     * @return string|int|null
     */
    private function paymentMethod($payment, string $instance)
    {
        // Los gastos anteriores a la unificacion solo tienen el id del catalogo
        // viejo: se traduce para que sigan cuadrando en el desglose por metodo.
        if ($instance === 'expense' && empty($payment->payment_method_type_id)) {
            return self::LEGACY_EXPENSE_METHODS[(string) $payment->expense_method_type_id] ?? null;
        }

        return $payment->payment_method_type_id ?? null;
    }


    /**
     * Fecha de pago que escribio el usuario, si el pago la tiene.
     *
     * @return string|null
     */
    private function dateOfPayment($payment)
    {
        try {
            $date = $payment->date_of_payment ?? null;

            if (!$date) {
                return null;
            }

            return $date instanceof \DateTimeInterface ? $date->format('Y-m-d') : substr((string) $date, 0, 10);
        } catch (\Throwable $e) {
            return null;
        }
    }


    /**
     * Instante en que el dinero se imputo a la caja.
     *
     * Las tablas de pagos solo guardan una fecha; el unico momento real
     * disponible es cuando se registro el destino del pago.
     *
     * @return \Illuminate\Support\Carbon
     */
    private function occurredAt(GlobalPayment $global_payment, $payment)
    {
        if ($global_payment->created_at) {
            return $global_payment->created_at;
        }

        return $payment->date_of_payment
            ? \Carbon\Carbon::parse($payment->date_of_payment)
            : now();
    }


    /**
     * @return string
     */
    private function currency($record)
    {
        return ($record && !empty($record->currency_type_id)) ? $record->currency_type_id : 'PEN';
    }


    /**
     * @return float
     */
    private function exchangeRate($record)
    {
        $rate = $record->exchange_rate_sale ?? null;

        return ($rate && (float) $rate > 0) ? (float) $rate : 1;
    }


    /**
     * Tipo de cambio venta de una fecha, o del ultimo dia publicado antes.
     *
     * Los fines de semana y feriados no hay publicacion: vale el ultimo dia
     * habil, que es el que usa SUNAT.
     *
     * @param  string|null $date  Y-m-d
     * @return float|null
     */
    public function rateOnDate($date)
    {
        if (!$date) {
            return null;
        }

        if (!array_key_exists($date, $this->rates_by_date)) {
            try {
                $rate = \Illuminate\Support\Facades\DB::connection('tenant')
                    ->table('exchange_rates')
                    ->where('date', '<=', $date)
                    ->orderByDesc('date')
                    ->value('sale');
            } catch (\Throwable $e) {
                $rate = null;
            }

            $this->rates_by_date[$date] = ($rate && (float) $rate > 0) ? (float) $rate : null;
        }

        return $this->rates_by_date[$date];
    }


    /**
     * @return string|null  Y-m-d
     */
    private function paymentDate($payment)
    {
        if (empty($payment->date_of_payment)) {
            return null;
        }

        try {
            return \Carbon\Carbon::parse($payment->date_of_payment)->format('Y-m-d');
        } catch (\Throwable $e) {
            return null;
        }
    }


    /**
     * @return string|null
     */
    private function reference($record)
    {
        if (!$record) {
            return null;
        }

        return $record->number_full ?? ($record->number ?? null);
    }


    /**
     * @return string|null
     */
    private function description(GlobalPayment $global_payment, string $instance)
    {
        try {
            return $global_payment->instance_type_description;
        } catch (\Throwable $e) {
            return $instance;
        }
    }


    /**
     * Pago de un comprobante o nota de venta que pertenece a una estadía del
     * hotel. Su dinero lo aporta el pago de la habitación.
     *
     * @return bool
     */
    private function isHotelRecordPayment($payment)
    {
        if (!($payment instanceof \App\Models\Tenant\DocumentPayment)
            && !($payment instanceof \App\Models\Tenant\SaleNotePayment)) {
            return false;
        }

        $record = $this->associatedRecord($payment);
        if (!$record) {
            return false;
        }
        if (!empty($record->hotel_rent_id)) {
            return true;
        }

        return $record instanceof \App\Models\Tenant\Document
            && $record->sale_note_id
            && !empty(optional($record->sale_note)->hotel_rent_id);
    }


    /**
     * @return bool
     */
    private function isVoided($record)
    {
        return $record
            && method_exists($record, 'isVoidedOrRejected')
            && $record->isVoidedOrRejected();
    }


    /**
     * @return mixed|null
     */
    private function associatedRecord($payment)
    {
        try {
            return method_exists($payment, 'associated_record_payment')
                ? $payment->associated_record_payment
                : null;
        } catch (\Throwable $e) {
            return null;
        }
    }


    /**
     * @return string|null
     */
    private function instanceType(GlobalPayment $global_payment)
    {
        try {
            return $global_payment->instance_type;
        } catch (\Throwable $e) {
            return null;
        }
    }


    /**
     * Asegurar que la caja tenga su movimiento de saldo inicial, y que coincida
     * con lo que dice la caja.
     *
     * Se llama desde el observador de Cash, asi que cubre las tres pantallas
     * que aperturan caja (web, app y restaurante) sin tocar sus controladores.
     *
     * @param  Cash $cash
     * @return CashMovement|null
     */
    public function syncOpeningBalance(Cash $cash)
    {
        $this->syncOpeningBalanceUsd($cash);

        $amount = round((float) $cash->beginning_balance, 2);

        if ($amount == 0.0) {
            $this->forget(Cash::class, $cash->id);

            return null;
        }

        return CashMovement::updateOrCreate(
            [
                'source_type' => Cash::class,
                'source_id' => $cash->id,
            ],
            [
                'cash_id' => $cash->id,
                'occurred_at' => $this->openedAt($cash),
                'direction' => CashMovement::DIRECTION_INCOME,
                'nature' => CashMovement::NATURE_CASH,
                'concept' => CashMovement::CONCEPT_OPENING_BALANCE,
                'payment_method_type_id' => self::PAYMENT_METHOD_CASH,
                'currency_type_id' => 'PEN',
                'exchange_rate' => 1,
                'document_exchange_rate' => 1,
                'amount' => $amount,
                'amount_pen' => $amount,
                'status' => CashMovement::STATUS_ACTIVE,
                'user_id' => $cash->user_id,
                'reference' => $cash->reference_number,
                'description' => 'Saldo inicial',
            ]
        );
    }


    /**
     * Los billetes de dolar que ya estaban en el cajon al abrir.
     *
     * @return CashMovement|null
     */
    private function syncOpeningBalanceUsd(Cash $cash)
    {
        $amount = round((float) ($cash->beginning_balance_usd ?? 0), 2);

        if ($amount == 0.0) {
            $this->forget(self::OPENING_USD_SOURCE, $cash->id);

            return null;
        }

        $opened_at = $this->openedAt($cash);
        $rate = $this->rateOnDate($opened_at->format('Y-m-d')) ?: 1.0;

        return CashMovement::updateOrCreate(
            [
                'source_type' => self::OPENING_USD_SOURCE,
                'source_id' => $cash->id,
            ],
            [
                'cash_id' => $cash->id,
                'occurred_at' => $opened_at,
                'direction' => CashMovement::DIRECTION_INCOME,
                'nature' => CashMovement::NATURE_CASH,
                'concept' => CashMovement::CONCEPT_OPENING_BALANCE,
                'payment_method_type_id' => self::PAYMENT_METHOD_CASH,
                'currency_type_id' => 'USD',
                'exchange_rate' => $rate,
                'document_exchange_rate' => $rate,
                'amount' => $amount,
                'amount_pen' => round($amount * $rate, 2),
                'status' => CashMovement::STATUS_ACTIVE,
                'user_id' => $cash->user_id,
                'reference' => $cash->reference_number,
                'description' => 'Saldo inicial en dólares',
            ]
        );
    }


    /**
     * @return \Illuminate\Support\Carbon
     */
    private function openedAt(Cash $cash)
    {
        try {
            return \Carbon\Carbon::parse($cash->date_opening.' '.$cash->time_opening);
        } catch (\Throwable $e) {
            return $cash->created_at ?: now();
        }
    }


    /**
     * Completar los movimientos que falten en una caja abierta.
     *
     * El libro se escribe desde los observadores, pero hay pagos que llegan sin
     * pasar por ellos: los que se registraron con codigo anterior al libro, una
     * excepcion que quedo en el log, un insert masivo. Sin esto, la venta existe
     * y esta cobrada pero el arqueo no la ve. Se ejecuta antes de calcular el
     * cierre y antes de imprimir el reporte, que es cuando la caja se compara
     * con el dinero fisico. Es idempotente y no toca cajas cerradas: lo que
     * falte alli lo repone el comando de reconstruccion, a proposito.
     *
     * @param  Cash $cash
     * @return int  movimientos escritos
     */
    public function reconcile(Cash $cash)
    {
        if (!$cash->state) {
            return 0;
        }

        $written = 0;

        $missing = GlobalPayment::query()
            ->where(function ($q) use ($cash) {
                $q->where(function ($to_cash) use ($cash) {
                    $to_cash->where('destination_type', Cash::class)
                            ->where('destination_id', $cash->id);
                })->orWhere(function ($linked) use ($cash) {
                    // Cobros que fueron a una cuenta pero pertenecen al turno.
                    $linked->where('payment_type', \App\Models\Tenant\DocumentPayment::class)
                           ->whereIn('payment_id', \App\Models\Tenant\CashDocumentPayment::where('cash_id', $cash->id)
                                ->whereNotNull('document_payment_id')->select('document_payment_id'));
                })->orWhere(function ($linked) use ($cash) {
                    $linked->where('payment_type', \App\Models\Tenant\SaleNotePayment::class)
                           ->whereIn('payment_id', \App\Models\Tenant\CashDocumentPayment::where('cash_id', $cash->id)
                                ->whereNotNull('sale_note_payment_id')->select('sale_note_payment_id'));
                })->orWhere(function ($by_record) use ($cash) {
                    // Comprobantes vinculados a la caja al emitirse cuyo pago
                    // nunca recibio el vinculo pago-caja.
                    $by_record->where('payment_type', \App\Models\Tenant\DocumentPayment::class)
                        ->whereIn('payment_id', \App\Models\Tenant\DocumentPayment::whereIn('document_id',
                            CashDocument::where('cash_id', $cash->id)->whereNotNull('document_id')->select('document_id')
                        )->select('id'));
                })->orWhere(function ($by_record) use ($cash) {
                    $by_record->where('payment_type', \App\Models\Tenant\SaleNotePayment::class)
                        ->whereIn('payment_id', \App\Models\Tenant\SaleNotePayment::whereIn('sale_note_id',
                            CashDocument::where('cash_id', $cash->id)->whereNotNull('sale_note_id')->select('sale_note_id')
                        )->select('id'));
                });
            })
            ->where('payment_type', '!=', \Modules\Pos\Models\CashTransaction::class)
            ->whereNotExists(function ($q) {
                $q->selectRaw('1')
                  ->from('cash_movements')
                  ->whereColumn('cash_movements.source_type', 'global_payments.payment_type')
                  ->whereColumn('cash_movements.source_id', 'global_payments.payment_id');
            })
            ->orderBy('id')
            ->get();

        foreach ($missing as $global_payment) {
            try {
                if ($this->record($global_payment)) {
                    $written++;
                }
            } catch (\Throwable $e) {
                Log::error('CashLedger: no se pudo reponer el movimiento', [
                    'cash_id' => $cash->id,
                    'global_payment_id' => $global_payment->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        // Pagos borrados sin eventos (p. ej. el hotel borra los pagos de un
        // producto con un delete masivo): su movimiento seguia sumando en la
        // caja abierta. Hotel Buendía 30/12: un producto de S/ 80 000 cargado por
        // error y eliminado dejó la caja en S/ 81 258.
        try {
            $this->purgeOrphans($cash->id);
        } catch (\Throwable $e) {
            Log::error('CashLedger: no se pudieron limpiar movimientos huerfanos', [
                'cash_id' => $cash->id,
                'error' => $e->getMessage(),
            ]);
        }

        if ($written) {
            Log::warning('CashLedger: movimientos repuestos al conciliar la caja', [
                'cash_id' => $cash->id,
                'written' => $written,
            ]);
        }

        return $written;
    }


    /**
     * Propinas del turno.
     *
     * La propina no es venta: es dinero del trabajador que pasa por la caja. El
     * POS la guarda en `tips` y, si el cliente la pago junto con la venta, el
     * cobro queda por encima del total del comprobante. Ese exceso es lo que
     * realmente entro por propinas, y se reparte segun por donde entro el
     * dinero de ese comprobante: primero el efectivo, luego los otros medios.
     * La propina anotada pero no cobrada (el cliente se la dio en mano) no esta
     * en el cajon y no debe esperarse en el arqueo.
     *
     * @param  Cash $cash
     * @return array{registered: float, in_cash: float, with_sale_cash: float, with_sale_other: float, in_hand: float, count: int}
     */
    public function tipsSummary(Cash $cash)
    {
        $registered = 0.0;
        $with_cash = 0.0;
        $with_other = 0.0;
        $count = 0;

        $cash_documents = CashDocument::where('cash_id', $cash->id)
            ->where(function ($q) {
                $q->whereNotNull('document_id')->orWhereNotNull('sale_note_id');
            })
            ->with(['document.tip', 'document.payments', 'sale_note.tip', 'sale_note.payments'])
            ->get();

        foreach ($cash_documents as $cash_document) {
            $record = $cash_document->document ?: $cash_document->sale_note;

            if (!$record || !$record->tip || $this->isVoided($record)) {
                continue;
            }

            $tip = round((float) $record->tip->total, 2);

            if ($tip <= 0) {
                continue;
            }

            $paid = round((float) $record->payments->sum('payment'), 2);

            // Con la marca del POS se sabe con certeza; sin ella (propinas
            // anteriores) se deduce del exceso de pago sobre el comprobante.
            $collected = $record->tip->collected;
            $excess = $collected === null
                ? round(min($tip, max($paid - (float) $record->total, 0)), 2)
                : ($collected ? $tip : 0.0);

            $source_type = $record instanceof \App\Models\Tenant\Document
                ? \App\Models\Tenant\DocumentPayment::class
                : \App\Models\Tenant\SaleNotePayment::class;

            $movements = $record->payments->isEmpty()
                ? collect()
                : CashMovement::active()->where('source_type', $source_type)
                    ->whereIn('source_id', $record->payments->pluck('id'))->get();

            $paid_cash = round((float) $movements->where('nature', CashMovement::NATURE_CASH)->sum('amount'), 2);
            $paid_other = round((float) $movements->where('nature', CashMovement::NATURE_OTHER)->sum('amount'), 2);

            $cash_part = round(min($excess, $paid_cash), 2);
            $other_part = round(min($excess - $cash_part, $paid_other), 2);

            $registered += $tip;
            $with_cash += $cash_part;
            $with_other += $other_part;
            $count++;
        }

        return [
            'registered' => round($registered, 2),
            // Compatibilidad: lo que entro al cajon por propinas.
            'in_cash' => round($with_cash, 2),
            'with_sale_cash' => round($with_cash, 2),
            'with_sale_other' => round($with_other, 2),
            'in_hand' => round($registered - $with_cash - $with_other, 2),
            'count' => $count,
        ];
    }


    /**
     * Compras registradas en el turno y cuanto se les debe.
     *
     * Cuentas por pagar, no caja: lo que si salio del cajon ya esta en los
     * movimientos como "Compra". Aqui se ve que compra quedo al credito, cuanto
     * se amortizo en este turno y cuanto falta.
     *
     * @param  Cash $cash
     * @return array{rows: array, totals: array}
     */
    public function payablesSummary(Cash $cash)
    {
        $rows = [];

        $purchases = CashDocument::where('cash_id', $cash->id)->whereNotNull('purchase_id')
            ->with('purchase')->get()->pluck('purchase')->filter()->unique('id');

        foreach ($purchases as $purchase) {
            if ($this->isVoided($purchase)) {
                continue;
            }

            $payments = $purchase->purchase_payments;
            $paid_total = round((float) $payments->sum('payment'), 2);
            $movements = $payments->isEmpty()
                ? collect()
                : CashMovement::active()->where('source_type', \App\Models\Tenant\PurchasePayment::class)
                    ->whereIn('source_id', $payments->pluck('id'))->get();
            $here = round((float) $movements->where('cash_id', $cash->id)->sum('amount'), 2);
            $total = round((float) $purchase->total, 2);
            $pending = round(max($total - $paid_total, 0), 2);
            $is_credit = (string) $purchase->payment_condition_id !== '01' || $pending > 0.005;

            $rows[] = [
                'purchase_id' => $purchase->id,
                'supplier_name' => optional($purchase->supplier)->name ?? '-',
                'supplier_number' => optional($purchase->supplier)->number ?? '-',
                'document_type_description' => optional($purchase->document_type)->description ?? '-',
                'number_full' => $purchase->number_full ?? '-',
                'date_of_issue' => optional($purchase->date_of_issue)->format('Y-m-d'),
                'condition' => $is_credit ? 'Crédito' : 'Contado',
                'is_credit' => $is_credit,
                'currency_type_id' => $purchase->currency_type_id ?: 'PEN',
                'total' => $total,
                'paid' => $paid_total,
                'paid_here' => $here,
                'paid_elsewhere' => round(max($paid_total - $here, 0), 2),
                'pending' => $pending,
            ];
        }

        $credit = collect($rows)->where('is_credit', true);

        return [
            'rows' => $rows,
            'totals' => [
                'count' => count($rows),
                'credit_count' => $credit->count(),
                'credit_total' => round((float) $credit->sum('total'), 2),
                'amortized_here' => round((float) $credit->sum('paid_here'), 2),
                'pending' => round((float) $credit->sum('pending'), 2),
            ],
        ];
    }


    /**
     * Notas de credito y debito del turno, o que afectan a comprobantes del
     * turno. Descriptivo: una nota no mueve dinero por si sola.
     *
     * @param  Cash $cash
     * @return array
     */
    public function notesForCash(Cash $cash)
    {
        $document_ids = CashDocument::where('cash_id', $cash->id)->whereNotNull('document_id')->pluck('document_id');

        if ($document_ids->isEmpty()) {
            return [];
        }

        $issued_here = \App\Models\Tenant\Document::whereIn('id', $document_ids)
            ->whereIn('document_type_id', ['07', '08'])->with(['note', 'document_type'])->get();

        $affecting = \App\Models\Tenant\Note::whereIn('affected_document_id', $document_ids)
            ->with(['document.document_type', 'affected_document'])->get()
            ->pluck('document')->filter();

        $rows = [];

        foreach ($issued_here->concat($affecting)->unique('id') as $document) {
            if ($this->isVoided($document)) {
                continue;
            }

            $note = $document->note;
            $motive = null;

            try {
                $motive = $note
                    ? optional($note->isCredit() ? $note->note_credit_type : $note->note_debit_type)->description
                    : null;
            } catch (\Throwable $e) {
                $motive = null;
            }

            $rows[] = [
                'document_id' => $document->id,
                'number_full' => $document->number_full,
                'type' => $document->document_type_id === '07' ? 'NC' : 'ND',
                'motive' => $motive ?: ($note->note_credit_type_id ?? $note->note_debit_type_id ?? '-'),
                'affects' => $note ? ($note->getAffectedDocumentNumberFull() ?: '-') : '-',
                'date_of_issue' => optional($document->date_of_issue)->format('Y-m-d'),
                'currency_type_id' => $document->currency_type_id,
                'total' => round((float) $document->total, 2),
                'issued_here' => $issued_here->contains('id', $document->id),
            ];
        }

        return $rows;
    }


    /**
     * Borrar el movimiento de un pago que se elimino.
     *
     * @param  string $source_type
     * @param  int $source_id
     * @return void
     */
    public function forget($source_type, $source_id)
    {
        // Si el pago tenia un reverso por anulacion en otra caja, se va con el.
        CashMovement::where('source_type', self::REVERSAL_PREFIX.$source_type)->where('source_id', $source_id)->delete();
        CashMovement::where('source_type', self::REENTRY_PREFIX.$source_type)->where('source_id', $source_id)->delete();

        CashMovement::where('source_type', $source_type)
            ->where('source_id', $source_id)
            ->delete();
    }


    /**
     * Anular o reactivar los movimientos de un comprobante segun su estado.
     *
     * Anular una factura tiene que sacar su cobro del saldo de la caja; hoy solo
     * lo hacen algunos de los caminos de calculo.
     *
     * @param  string $source_type  clase del pago (DocumentPayment, SaleNotePayment, ...)
     * @param  array $source_ids
     * @param  bool $voided
     * @param  string|null $reason
     * @return int  movimientos afectados
     */
    public function setVoided($source_type, array $source_ids, $voided, $reason = null)
    {
        if (empty($source_ids)) {
            return 0;
        }

        $movements = CashMovement::where('source_type', $source_type)->whereIn('source_id', $source_ids)->get();
        $closed = Cash::whereIn('id', $movements->pluck('cash_id')->unique()->all())
            ->where('state', false)
            ->pluck('id')
            ->all();

        $affected = 0;

        foreach ($movements as $movement) {
            // Una caja cerrada no se toca: su arqueo ya se conto y se firmo. La
            // anulacion se refleja en la caja abierta, que es donde hoy sale el
            // dinero devuelto.
            if (in_array($movement->cash_id, $closed)) {
                $this->adjustClosed($movement, (bool) $voided, $reason);
                $affected++;
                continue;
            }

            $movement->update($this->statusAttributes($voided, $reason));
            $affected++;
        }

        return $affected;
    }


    /**
     * @return array
     */
    private function statusAttributes($voided, $reason = null)
    {
        return $voided
            ? [
                'status' => CashMovement::STATUS_VOIDED,
                'voided_at' => now(),
                'voided_reason' => $reason ?: 'Comprobante anulado o rechazado',
            ]
            : [
                'status' => CashMovement::STATUS_ACTIVE,
                'voided_at' => null,
                'voided_reason' => null,
            ];
    }


    /**
     * Reflejar en la caja abierta el estado de un pago de una caja cerrada.
     *
     * La caja cerrada no cambia: su arqueo ya se conto y se firmo. Se compara
     * cuanto aporta hoy el pago (el original mas sus ajustes) con lo que deberia
     * aportar, y solo se crea o se quita el ajuste que falte. Asi anular dos
     * veces no descuenta dos veces, y reactivar despues del cierre devuelve el
     * cobro aunque se hubiera anulado dentro de su propia caja.
     *
     * @return void
     */
    private function adjustClosed(CashMovement $movement, bool $voided, $reason = null, $cash_id = null)
    {
        $reversal = $this->adjustment(self::REVERSAL_PREFIX, $movement);
        $reentry = $this->adjustment(self::REENTRY_PREFIX, $movement);

        $current = ($movement->status === CashMovement::STATUS_ACTIVE ? 1 : 0)
            - ($reversal ? 1 : 0)
            + ($reentry ? 1 : 0);
        $target = $voided ? 0 : 1;

        $this->forgetPending($movement);

        if ($current === $target) {
            return;
        }

        if ($current > $target) {
            // Sobra el pago: se quita un reingreso aun abierto o se reversa.
            if ($reentry && $this->isOpenCash($reentry->cash_id)) {
                $reentry->delete();
                return;
            }

            if (!$reversal) {
                $this->createAdjustment(self::REVERSAL_PREFIX, $movement, $voided, $reason, $cash_id);
                return;
            }
        } else {
            // Falta el pago: se quita un reverso aun abierto o se reingresa.
            if ($reversal && $this->isOpenCash($reversal->cash_id)) {
                $reversal->delete();
                return;
            }

            if (!$reentry) {
                $this->createAdjustment(self::REENTRY_PREFIX, $movement, $voided, $reason, $cash_id);
                return;
            }
        }

        // Anulado, reactivado y anulado otra vez con cada ajuste en una caja ya
        // cerrada: no hay un tercer ajuste posible sin tocar una caja firmada.
        Log::warning('CashLedger: ajuste de anulacion no aplicable, sus cajas ya cerraron', [
            'movement_id' => $movement->id,
            'voided' => $voided,
        ]);
    }


    /**
     * @return CashMovement|null
     */
    private function adjustment(string $prefix, CashMovement $movement)
    {
        return CashMovement::where('source_type', $prefix.$movement->source_type)
            ->where('source_id', $movement->source_id)
            ->first();
    }


    /**
     * Reverso (sale lo que entro) o reingreso (vuelve lo que se anulo) en la
     * caja abierta. Sin caja abierta queda pendiente para la proxima.
     *
     * @return CashMovement|null
     */
    private function createAdjustment(string $prefix, CashMovement $movement, bool $voided, $reason = null, $cash_id = null)
    {
        $cash_id = $cash_id ?: $this->openCashIdFor($movement);

        if (!$cash_id) {
            // Pasa con bajas que SUNAT confirma fuera de horario. Antes se
            // anulaba en la caja cerrada y su arqueo firmado dejaba de cuadrar.
            $this->rememberPending($movement, $voided, $reason);

            return null;
        }

        $is_reversal = $prefix === self::REVERSAL_PREFIX;
        $source_type = $prefix.$movement->source_type;
        $attributes = collect($movement->getAttributes())->except(['id', 'created_at', 'updated_at'])->all();
        $label = $is_reversal ? 'Anulación de ' : 'Reactivación de ';

        return CashMovement::updateOrCreate(
            ['source_type' => $source_type, 'source_id' => $movement->source_id],
            array_merge($attributes, [
                'source_type' => $source_type,
                'cash_id' => $cash_id,
                'occurred_at' => now(),
                'direction' => $is_reversal
                    ? ($movement->direction === CashMovement::DIRECTION_INCOME ? CashMovement::DIRECTION_EGRESS : CashMovement::DIRECTION_INCOME)
                    : $movement->direction,
                'concept' => $is_reversal ? CashMovement::CONCEPT_REVERSAL : $movement->concept,
                // Un reingreso es dinero de un turno anterior que vuelve.
                'is_prior_collection' => !$is_reversal && $movement->direction === CashMovement::DIRECTION_INCOME,
                'origin_cash_id' => $movement->cash_id,
                'status' => CashMovement::STATUS_ACTIVE,
                'voided_at' => null,
                'voided_reason' => null,
                'user_id' => auth()->id() ?: $movement->user_id,
                'description' => $label.($movement->reference ?: $movement->description).' (caja #'.$movement->cash_id.')',
            ])
        );
    }


    /**
     * Aplicar los ajustes que esperaban una caja abierta de este cajero.
     *
     * @return int
     */
    public function applyPendingAdjustments(Cash $cash)
    {
        if (!$cash->state || !\Illuminate\Support\Facades\Schema::connection('tenant')->hasTable(self::PENDING_TABLE)) {
            return 0;
        }

        $applied = 0;

        $pending = \Illuminate\Support\Facades\DB::connection('tenant')->table(self::PENDING_TABLE)
            ->where('user_id', $cash->user_id)
            ->orderBy('id')
            ->get();

        foreach ($pending as $row) {
            $movement = CashMovement::find($row->cash_movement_id);

            if ($movement) {
                $this->adjustClosed($movement, (bool) $row->voided, $row->reason, $cash->id);
                $applied++;
            }

            \Illuminate\Support\Facades\DB::connection('tenant')->table(self::PENDING_TABLE)->where('id', $row->id)->delete();
        }

        return $applied;
    }


    private function rememberPending(CashMovement $movement, bool $voided, $reason = null)
    {
        Log::warning('CashLedger: anulacion sin caja abierta, queda pendiente para la proxima apertura', [
            'movement_id' => $movement->id,
            'cash_id' => $movement->cash_id,
        ]);

        if (!\Illuminate\Support\Facades\Schema::connection('tenant')->hasTable(self::PENDING_TABLE)) {
            return;
        }

        \Illuminate\Support\Facades\DB::connection('tenant')->table(self::PENDING_TABLE)->updateOrInsert(
            ['cash_movement_id' => $movement->id],
            [
                'user_id' => $movement->user_id,
                'voided' => $voided,
                'reason' => $reason,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }


    private function forgetPending(CashMovement $movement)
    {
        if (\Illuminate\Support\Facades\Schema::connection('tenant')->hasTable(self::PENDING_TABLE)) {
            \Illuminate\Support\Facades\DB::connection('tenant')->table(self::PENDING_TABLE)
                ->where('cash_movement_id', $movement->id)
                ->delete();
        }
    }


    private function isOpenCash($cash_id)
    {
        return Cash::where('id', $cash_id)->where('state', true)->exists();
    }


    /**
     * Caja abierta donde reflejar una anulacion: la de quien anula, o la de
     * quien cobro.
     *
     * @return int|null
     */
    private function openCashIdFor(CashMovement $movement)
    {
        // Una baja que confirma SUNAT llega por consola o por la API con el
        // usuario del proceso (el primero del tenant): ahi manda quien cobro,
        // no la caja de ese usuario.
        $asynchronous = app()->runningInConsole() || request()->is('api/*');
        $users = $asynchronous ? [$movement->user_id, auth()->id()] : [auth()->id(), $movement->user_id];

        foreach (array_unique(array_filter($users)) as $user_id) {
            $cash_id = Cash::where('user_id', $user_id)->where('state', true)->value('id');

            if ($cash_id) {
                return (int) $cash_id;
            }
        }

        return null;
    }


    /**
     * Impedir que se modifique un pago de una caja cerrada.
     *
     * Borrar o editar ese pago cambiaba un arqueo que ya se conto: el reporte
     * dejaba de coincidir con lo que se firmo al cerrar.
     *
     * @param  string $source_type
     * @param  int $source_id
     * @param  string $action  eliminar | editar | modificar
     * @return void
     * @throws \App\Exceptions\CashRuleException
     */
    public function assertNotInClosedCash($source_type, $source_id, $action = 'modificar')
    {
        $cash_id = CashMovement::where('source_type', $source_type)->where('source_id', $source_id)->value('cash_id');
        $cash = $cash_id ? Cash::find($cash_id) : null;

        if (!$cash || $cash->state) {
            return;
        }

        throw new \App\Exceptions\CashRuleException(
            "No se puede {$action} este pago: pertenece a la caja #{$cash->id}, que ya está cerrada y su arqueo no puede cambiar. ".
            'Si hubo un error, anula la operación: la devolución se registra en la caja abierta.'
        );
    }


    /**
     * Borrar movimientos cuyo pago ya no existe.
     *
     * Hay borrados masivos (limpieza de documentos de prueba) que no pasan por
     * los eventos del modelo: sin esto sus cobros seguian sumando en la caja.
     *
     * @return int
     */
    public function purgeOrphans($cash_id = null)
    {
        $deleted = 0;

        $types = CashMovement::query()
            ->when($cash_id, function ($q) use ($cash_id) { $q->where('cash_id', $cash_id); })
            ->distinct()->pluck('source_type');

        foreach ($types as $source_type) {
            $class = $source_type;

            foreach ([self::REVERSAL_PREFIX, self::REENTRY_PREFIX] as $prefix) {
                if (str_starts_with($source_type, $prefix)) {
                    $class = substr($source_type, strlen($prefix));
                }
            }

            if ($class === self::OPENING_USD_SOURCE) {
                $class = Cash::class;
            }

            if (!class_exists($class)) {
                continue;
            }

            $table = (new $class)->getTable();

            $deleted += CashMovement::where('source_type', $source_type)
                ->when($cash_id, function ($q) use ($cash_id) { $q->where('cash_id', $cash_id); })
                ->whereNotExists(function ($query) use ($table) {
                    $query->select(\Illuminate\Support\Facades\DB::raw(1))
                        ->from($table)
                        ->whereColumn("{$table}.id", 'cash_movements.source_id');
                })
                ->delete();
        }

        return $deleted;
    }


    /**
     * Traspaso entre caja y banco, o entre cajas.
     *
     * Cada traspaso genera dos registros de signo contrario: uno por la cuenta
     * que recibe y otro por la que entrega. El libro los descartaba, y un
     * deposito al banco no descontaba la caja: el arqueo seguia esperando un
     * efectivo que ya estaba en el banco.
     *
     * @return CashMovement|null
     */
    private function recordTransfer(GlobalPayment $global_payment, $transfer, $cash_id)
    {
        $signed = round((float) $transfer->amount, 2);

        if ($signed == 0.0) {
            $this->forget($global_payment->payment_type, $global_payment->payment_id);

            return null;
        }

        $to_cash = $global_payment->destination_type === Cash::class;

        // Solo la mitad del traspaso que toca la caja es del libro. La mitad
        // bancaria (y un traspaso banco a banco entero) caia en la caja de quien
        // operaba e inflaba sus "otros ingresos/egresos".
        if (!$to_cash) {
            $existing_cash = CashMovement::where('source_type', $global_payment->payment_type)
                ->where('source_id', $global_payment->payment_id)
                ->value('cash_id');

            // Lo ya registrado en una caja cerrada se queda: no se reescribe.
            if (!$existing_cash || $this->isOpenCash($existing_cash)) {
                $this->forget($global_payment->payment_type, $global_payment->payment_id);
            }

            return null;
        }

        return CashMovement::updateOrCreate(
            [
                'source_type' => $global_payment->payment_type,
                'source_id' => $global_payment->payment_id,
            ],
            [
                'cash_id' => $cash_id,
                'occurred_at' => $transfer->date_of_movement ?: ($global_payment->created_at ?: now()),
                'direction' => $signed > 0 ? CashMovement::DIRECTION_INCOME : CashMovement::DIRECTION_EGRESS,
                'nature' => $to_cash ? CashMovement::NATURE_CASH : CashMovement::NATURE_OTHER,
                'concept' => CashMovement::CONCEPT_TRANSFER,
                'is_prior_collection' => false,
                // No es un cobro: no suma en "como pago el cliente".
                'payment_method_type_id' => null,
                'currency_type_id' => 'PEN',
                'exchange_rate' => 1,
                'document_exchange_rate' => 1,
                'amount' => abs($signed),
                'amount_pen' => abs($signed),
                'status' => CashMovement::STATUS_ACTIVE,
                'user_id' => $global_payment->user_id,
                'description' => 'Traspaso entre cuentas',
            ] + $this->destination($global_payment)
        );
    }


    /**
     * Poner al dia los movimientos de un comprobante cuando cambia su estado.
     *
     * Anular una factura tiene que sacar su cobro del saldo de la caja, y
     * reactivarla tiene que devolverlo. Sirve para comprobantes, notas de venta,
     * compras, gastos, cotizaciones e ingresos: todos exponen payments e
     * isVoidedOrRejected().
     *
     * @param  mixed $record
     * @return int  movimientos afectados
     */
    public function syncRecordStatus($record)
    {
        try {
            $payments = $record->payments;

            if (!$payments || $payments->isEmpty()) {
                return 0;
            }

            return $this->setVoided(
                get_class($payments->first()),
                $payments->pluck('id')->all(),
                $this->isVoided($record),
                'Estado del comprobante: '.$record->state_type_id
            );
        } catch (\Throwable $e) {
            Log::error('CashLedger: no se pudo sincronizar el estado', [
                'record' => get_class($record),
                'id' => $record->id ?? null,
                'error' => $e->getMessage(),
            ]);

            return 0;
        }
    }


    /**
     * El calculo unico de la caja.
     *
     * Una sola agregacion agrupada por naturaleza, sentido, concepto, medio,
     * moneda, tipo de comprobante y destino; cada desglose es una suma
     * distinta de las mismas filas, asi que no pueden contradecirse.
     *
     * @param  Cash $cash
     * @return array
     */
    public function balance(Cash $cash)
    {
        $rows = CashMovement::active()
                    ->where('cash_id', $cash->id)
                    ->selectRaw('nature, direction, concept, payment_method_type_id, is_prior_collection,
                                 destination_name, destination_kind, currency_type_id, document_type_description,
                                 SUM(amount_pen) as total, SUM(amount) as native, COUNT(*) as movements')
                    ->groupBy('nature', 'direction', 'concept', 'payment_method_type_id', 'is_prior_collection',
                              'destination_name', 'destination_kind', 'currency_type_id', 'document_type_description')
                    ->get();

        $sum = function ($nature, $direction) use ($rows) {
            return round((float) $rows->where('nature', $nature)->where('direction', $direction)->sum('total'), 2);
        };

        $cash_by_currency = $this->cashByCurrency($rows);
        $pen = $cash_by_currency['PEN'];

        // Efectivo en soles, contado en soles. Con dolares en el cajon, sumar su
        // equivalente aqui daba un teorico que nadie podia contar: un billete de
        // cien dolares no son S/ 375.
        $cash_income = round($pen['opening'] + $pen['income'], 2);
        $cash_egress = $pen['egress'];
        $other_income = $sum(CashMovement::NATURE_OTHER, CashMovement::DIRECTION_INCOME);
        $other_egress = $sum(CashMovement::NATURE_OTHER, CashMovement::DIRECTION_EGRESS);

        return [
            // El saldo inicial es un movimiento mas, asi que ya esta dentro de
            // cash_income. Se expone aparte solo para mostrarlo en el reporte.
            'opening_balance' => $pen['opening'],
            'cash_income' => $cash_income,
            'cash_egress' => $cash_egress,
            'expected_cash' => round($cash_income - $cash_egress, 2),
            'expected_cash_usd' => $cash_by_currency['USD']['expected'] ?? 0.0,
            'cash_by_currency' => $cash_by_currency,
            // Todo el efectivo convertido a soles, solo para el total combinado.
            'cash_income_equiv' => round((float) $rows
                ->where('nature', CashMovement::NATURE_CASH)
                ->where('direction', CashMovement::DIRECTION_INCOME)
                ->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE)
                ->sum('total'), 2),
            'cash_egress_equiv' => $sum(CashMovement::NATURE_CASH, CashMovement::DIRECTION_EGRESS),
            'totals_by_currency' => $this->totalsByCurrency($rows),

            // Cobrar hoy una venta de otro dia no es haber vendido hoy. Sin esta
            // separacion el cliente no puede saber cuanto vendio realmente.
            'prior_collections_cash' => $pen['income_prior'],
            'prior_collections_other' => round((float) $rows
                ->where('is_prior_collection', true)
                ->where('nature', CashMovement::NATURE_OTHER)
                ->where('direction', CashMovement::DIRECTION_INCOME)
                ->sum('total'), 2),
            'other_income' => $other_income,
            'other_egress' => $other_egress,
            'by_concept' => $this->groupTotals($rows, 'concept'),
            // Lo que no esta en la caja se agrupa por donde quedo, que es
            // contra lo que se cuadra: la liquidacion de Niubiz, la app de Yape
            // o el estado de cuenta del banco.
            'by_destination' => $this->destinationTotals($rows),
            // El desglose por metodo responde "cuanto se cobro con cada medio",
            // asi que el saldo inicial no entra: no se cobro con nada.
            'by_method' => $this->groupTotals(
                $rows->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE),
                'payment_method_type_id'
            ),
            // Concepto x canal (caja, banco, billetera, pasarela, tarjeta), en soles.
            'by_concept_kind' => $this->conceptKindTotals($rows),
            // Tipo de comprobante x canal, solo ingresos, turno y anteriores aparte.
            'by_doc_type_kind' => $this->docTypeKindTotals($rows, false),
            'by_doc_type_kind_prior' => $this->docTypeKindTotals($rows, true),
            // Devoluciones sobre notas de credito, para restarlas de las ventas.
            'refunds_by_doc_type' => $rows->where('direction', CashMovement::DIRECTION_EGRESS)
                ->where('concept', CashMovement::CONCEPT_REFUND)
                ->groupBy(fn ($row) => $row->document_type_description ?: 'NOTA DE CRÉDITO')
                ->map(fn ($group, $type) => $this->kindRow($group, $type, ['document_type_description' => $type]))
                ->values()
                ->all(),
            'movements_count' => (int) $rows->sum('movements'),
            'voided_count' => CashMovement::where('cash_id', $cash->id)
                ->where('status', CashMovement::STATUS_VOIDED)->count(),
        ];
    }


    /**
     * Columnas del Balance (Finanzas) por familia de pago. Los egresos van en
     * positivo: el Balance los resta.
     */
    private const PERIOD_COLUMNS = [
        \App\Models\Tenant\DocumentPayment::class => 'document_payment',
        \App\Models\Tenant\SaleNotePayment::class => 'sale_note_payment',
        \Modules\Sale\Models\QuotationPayment::class => 'quotation_payment',
        \Modules\Sale\Models\ContractPayment::class => 'contract_payment',
        \Modules\Sale\Models\TechnicalServicePayment::class => 'technical_service_payment',
        \Modules\Finance\Models\IncomePayment::class => 'income_payment',
        \App\Models\Tenant\PurchasePayment::class => 'purchase_payment',
        \App\Models\Tenant\PurchaseSettlementPayment::class => 'purchase_payment',
        \Modules\Expense\Models\ExpensePayment::class => 'expense_payment',
        \App\Models\Tenant\TransferAccountPayment::class => 'transfer_beween_account',
    ];

    private const EGRESS_COLUMNS = ['purchase_payment', 'expense_payment'];


    /**
     * Cajas activas en un rango de fechas: abiertas antes de que termine y no
     * cerradas antes de que empiece. Una caja abierta sigue activa hoy; una
     * caja antigua cerrada sin fecha de cierre cuenta solo el dia que abrio.
     *
     * @return \Illuminate\Support\Collection ids
     */
    public function activeCashIds(string $date_start, string $date_end)
    {
        return Cash::where('date_opening', '<=', $date_end)
            ->whereRaw('COALESCE(date_closed, IF(state, ?, date_opening)) >= ?', [now()->toDateString(), $date_start])
            ->pluck('id');
    }


    /**
     * Efectivo de todas las cajas activas en el periodo, en las columnas del
     * Balance de Finanzas.
     *
     * Es la suma del arqueo de esas cajas: mismo libro, mismas reglas (solo el
     * efectivo que entro al cajon, reversos de anulaciones en la caja abierta,
     * traspasos en la mitad que toca la caja). La moneda no se convierte: con
     * USD se suman los billetes en dolares, como en el arqueo.
     *
     * Los cobros que no son efectivo pero se registraron con destino caja se
     * devuelven aparte ('misfiled'): no estan en el cajon y no deben sumar.
     *
     * Saldo acumulado: lo que esas cajas movieron antes del periodo va al saldo
     * inicial, las columnas son solo del periodo y lo posterior no entra. Asi
     * el saldo es el arqueo de esas cajas al cierre del periodo, y una caja
     * que nunca se cerro no infla los ingresos de cada mes.
     *
     * @return array{cash_ids: array, cash: array, misfiled: array}
     */
    public function periodSummary(string $date_start, string $date_end, string $currency = 'PEN')
    {
        $cash_ids = $this->activeCashIds($date_start, $date_end);

        $rows = $cash_ids->isEmpty() ? collect() : CashMovement::active()
            ->whereIn('cash_id', $cash_ids)
            ->where(function ($query) use ($currency) {
                $query->where('currency_type_id', $currency);
                if ($currency === 'PEN') {
                    $query->orWhereNull('currency_type_id');
                }
            })
            ->where('occurred_at', '<=', $date_end . ' 23:59:59')
            ->selectRaw("nature, direction, concept, source_type, destination_kind, IF(occurred_at < ?, 1, 0) as before_period, SUM(amount) as native", [$date_start . ' 00:00:00'])
            ->groupBy('nature', 'direction', 'concept', 'source_type', 'destination_kind', 'before_period')
            ->get();

        $cash = $rows->where('nature', CashMovement::NATURE_CASH);
        $misfiled = $rows->where('nature', CashMovement::NATURE_OTHER)->where('destination_kind', 'cash');

        return [
            'cash_ids' => $cash_ids->all(),
            'cash' => $this->periodColumns($cash),
            'misfiled' => $this->periodColumns($misfiled),
        ];
    }


    /**
     * @param  \Illuminate\Support\Collection $rows
     * @return array columna => monto, mas 'balance'
     */
    private function periodColumns($rows)
    {
        $columns = array_fill_keys(array_merge(
            ['initial_balance'],
            array_values(self::PERIOD_COLUMNS)
        ), 0.0);
        $balance = 0.0;

        foreach ($rows as $row) {
            $amount = (float) $row->native;
            $signed = $row->direction === CashMovement::DIRECTION_INCOME ? $amount : -$amount;
            $balance += $signed;

            $column = $row->before_period ? 'initial_balance' : $this->periodColumn($row);
            $columns[$column] += in_array($column, self::EGRESS_COLUMNS, true) ? -$signed : $signed;
        }

        $columns = array_map(fn ($value) => round($value, 2), $columns);
        $columns['balance'] = round($balance, 2);

        return $columns;
    }


    private function periodColumn($row)
    {
        if ($row->concept === CashMovement::CONCEPT_OPENING_BALANCE) {
            return 'initial_balance';
        }

        // Reversos y reingresos guardan la familia original tras un prefijo.
        $source = preg_replace('/^(' . preg_quote(self::REVERSAL_PREFIX, '/') . '|' . preg_quote(self::REENTRY_PREFIX, '/') . ')/', '', (string) $row->source_type);

        if (isset(self::PERIOD_COLUMNS[$source])) {
            return self::PERIOD_COLUMNS[$source];
        }

        // Familia sin columna: se conserva el dinero en ingresos o gastos.
        return $row->direction === CashMovement::DIRECTION_INCOME ? 'income_payment' : 'expense_payment';
    }


    /**
     * Ventas al credito emitidas durante el turno, en soles.
     *
     * No son caja: son cuentas por cobrar. Se informan aparte precisamente para
     * que nadie las confunda con dinero de la caja.
     *
     * @param  Cash $cash
     * @return array{issued: float, pending: float, count: int, collected_here: float, collected_elsewhere: float, off_ledger: float}
     */
    public function creditSummary(Cash $cash)
    {
        $documents = $this->creditDocuments($cash);

        return [
            'issued' => round((float) $documents->sum('total_pen'), 2),
            'pending' => round((float) $documents->sum('pending_pen'), 2),
            'count' => $documents->count(),
            'collected_here' => round((float) $documents->sum('collected_here_pen'), 2),
            'collected_elsewhere' => round((float) $documents->sum('collected_elsewhere_pen'), 2),
            'off_ledger' => round((float) $documents->sum('off_ledger_pen'), 2),
        ];
    }


    /**
     * Cada venta al credito del turno con cuanto se cobro aqui, cuanto en
     * otras cajas y cuanto falta.
     *
     * Universo: lo que el sistema marco como credito al emitir
     * (cash_documents_credit) mas los comprobantes del turno cuya condicion es
     * credito, para no perder las notas de venta fiadas con "A 30 dias".
     *
     * "Cobrado aqui" sale del libro: movimientos de esta caja cuyo pago
     * pertenece al comprobante. "Cobrado fuera de caja" es lo pagado que no
     * dejo movimiento en ninguna caja (se registro sin turno abierto).
     *
     * @param  Cash $cash
     * @return \Illuminate\Support\Collection
     */
    public function creditDocuments(Cash $cash)
    {
        $records = [];

        foreach ($cash->cash_documents_credit as $credit) {
            $record = $credit->getDataModelAssociated();

            if ($record) {
                $records[get_class($record).'#'.$record->id] = $record;
            }
        }

        $credit_methods = PaymentMethodType::where('is_credit', true)->pluck('id')->map(fn ($id) => (string) $id)->all();

        foreach (CashDocument::where('cash_id', $cash->id)->with(['document', 'sale_note'])->get() as $cash_document) {
            $record = null;

            if ($cash_document->document && $cash_document->document->payment_condition_id === self::DOCUMENT_CREDIT_CONDITION) {
                $record = $cash_document->document;
            } elseif ($cash_document->sale_note && in_array((string) $cash_document->sale_note->payment_method_type_id, $credit_methods, true)) {
                $record = $cash_document->sale_note;
            }

            if ($record) {
                $records[get_class($record).'#'.$record->id] = $record;
            }
        }

        $rows = collect();

        foreach ($records as $record) {
            if ($this->isVoided($record)) {
                continue;
            }

            $rows->push($this->creditRow($record, $cash));
        }

        return $rows->sortBy('date_of_issue')->values();
    }


    /**
     * @return array
     */
    private function creditRow($record, Cash $cash)
    {
        $is_document = $record instanceof \App\Models\Tenant\Document;
        $source_type = $is_document ? \App\Models\Tenant\DocumentPayment::class : \App\Models\Tenant\SaleNotePayment::class;
        $rate = $this->exchangeRate($record) ?: 1;
        $currency = $this->currency($record);

        $payments = $record->payments()->get();
        $paid_total = round((float) $payments->sum('payment'), 2);

        $movements = $payments->isEmpty()
            ? collect()
            : CashMovement::active()->where('source_type', $source_type)->whereIn('source_id', $payments->pluck('id'))->get();

        $here = round((float) $movements->where('cash_id', $cash->id)->sum('amount'), 2);
        $elsewhere = round((float) $movements->where('cash_id', '!=', $cash->id)->sum('amount'), 2);
        $off_ledger = round(max($paid_total - $here - $elsewhere, 0), 2);
        $total = round((float) $record->total, 2);
        // Lo que rebajo una nota de credito ya no se debe (Cuentas por cobrar
        // tambien lo descuenta).
        $credit_notes = $is_document ? round((float) $record->getCreditNotesTotal(), 2) : 0.0;
        $pending = round(max($total - $credit_notes - $paid_total, 0), 2);
        $to_pen = fn ($v) => round($currency === 'PEN' ? $v : $v * $rate, 2);

        return [
            'record_type' => $is_document ? 'document' : 'sale_note',
            'record_id' => $record->id,
            'document_type_description' => $is_document ? (optional($record->document_type)->description ?: 'Comprobante') : 'NOTA DE VENTA',
            'number_full' => $record->number_full ?? '-',
            'date_of_issue' => optional($record->date_of_issue)->format('Y-m-d'),
            'customer_name' => optional($record->customer)->name ?? '-',
            'customer_number' => optional($record->customer)->number ?? '-',
            'currency_type_id' => $currency,
            'exchange_rate' => $rate,
            'total' => $total,
            'paid' => $paid_total,
            'collected_here' => $here,
            'collected_elsewhere' => $elsewhere,
            'off_ledger' => $off_ledger,
            'pending' => $pending,
            'is_settled' => $pending <= 0.005,
            'total_pen' => $to_pen($total),
            'pending_pen' => $to_pen($pending),
            'collected_here_pen' => $to_pen($here),
            'collected_elsewhere_pen' => $to_pen($elsewhere),
            'off_ledger_pen' => $to_pen($off_ledger),
        ];
    }


    /**
     * Movimientos de la caja en el formato que consumen las vistas de reporte.
     *
     * Una sola consulta reemplaza el recorrido por relaciones que hacia cada
     * builder, y todas las filas salen del mismo sitio que los totales, asi que
     * el detalle siempre suma la cabecera.
     *
     * Filtros: nature (cash|other), direction (income|egress), currency,
     * concept, include_voided (bool), sort (asc|desc).
     *
     * @param  Cash $cash
     * @param  array $filters
     * @return \Illuminate\Support\Collection
     */
    public function rows(Cash $cash, array $filters = [])
    {
        $query = CashMovement::with('user')->where('cash_id', $cash->id);

        if (empty($filters['include_voided'])) {
            $query->active();
        }

        foreach (['nature', 'direction', 'concept', 'currency_type_id' => 'currency'] as $column => $filter) {
            if (is_int($column)) {
                $column = $filter;
            }

            if (!empty($filters[$filter])) {
                $query->where($column, $filters[$filter]);
            }
        }

        $direction = ($filters['sort'] ?? 'asc') === 'desc' ? 'desc' : 'asc';

        return $query->orderBy('occurred_at', $direction)->orderBy('id', $direction)->get()->map(function ($movement) {
            $signed = $movement->direction === CashMovement::DIRECTION_EGRESS ? -1 : 1;
            $kind = $this->kindOf($movement);

            return [
                'id' => $movement->id,
                'type' => $movement->concept,
                'type_transaction' => $movement->direction,
                'type_transaction_description' => $movement->concept_label,
                'concept_label' => CashMovement::CONCEPT_LABELS[$movement->concept] ?? $movement->concept,
                'document_type_description' => $movement->document_type_description ?: $movement->description,
                'number_full' => $movement->reference,
                'date_of_issue' => optional($movement->date_of_issue)->format('Y-m-d')
                    ?: $movement->occurred_at->format('Y-m-d'),
                // Fecha declarada en el pago; si el movimiento es anterior a la
                // columna, la de registro.
                'date_of_payment' => optional($movement->date_of_payment)->format('Y-m-d')
                    ?: $movement->occurred_at->format('Y-m-d'),
                'registered_at' => $movement->occurred_at->format('Y-m-d H:i'),
                'registered_time' => $movement->occurred_at->format('H:i'),
                'user_name' => optional($movement->user)->name,
                'acquirer_name' => $movement->counterparty_name ?: '-',
                'acquirer_number' => $movement->counterparty_number ?: '-',
                'currency_type_id' => $movement->currency_type_id,
                'exchange_rate' => (float) $movement->exchange_rate,
                'document_exchange_rate' => (float) ($movement->document_exchange_rate ?: $movement->exchange_rate),
                // Lo cobrado al cambio del dia contra lo que valia al emitirse.
                'exchange_difference' => $movement->currency_type_id === 'PEN' ? 0.0 : round(
                    (float) $movement->amount_pen
                    - (float) $movement->amount * (float) ($movement->document_exchange_rate ?: $movement->exchange_rate),
                    2
                ),
                'payment_method_type_id' => $movement->payment_method_type_id,
                'payment' => (float) $movement->amount,
                'payment_pen' => (float) $movement->amount_pen,
                'signed_payment' => $signed * (float) $movement->amount,
                'signed_payment_pen' => $signed * (float) $movement->amount_pen,
                'total' => (float) $movement->source_total,
                'items_description_html' => '',
                'nature' => $movement->nature,
                'kind' => $kind,
                'kind_label' => self::KIND_LABELS[$kind],
                'concept' => $movement->concept,
                'is_prior_collection' => (bool) $movement->is_prior_collection,
                'origin_cash_id' => $movement->origin_cash_id,
                'destination_name' => $movement->destination_name,
                'destination_kind' => $movement->destination_kind,
                'status' => $movement->status,
                'voided_at' => optional($movement->voided_at)->format('Y-m-d H:i'),
                'voided_reason' => $movement->voided_reason,
            ];
        });
    }


    /**
     * Canales por los que se mueve el dinero, en el orden en que se imprimen.
     */
    const KINDS = ['cash', 'bank', 'wallet', 'gateway', 'card', 'none'];

    const KIND_LABELS = [
        'cash' => 'Efectivo',
        'bank' => 'Banco',
        'wallet' => 'Billetera',
        'gateway' => 'Pasarela',
        'card' => 'Tarjeta de la empresa',
        'none' => 'Sin destino',
    ];

    /**
     * Canal de una fila agregada: el cajon si es efectivo; si no, el tipo de
     * cuenta donde quedo. Un cobro fuera del cajon registrado "en caja" es un
     * dato por corregir y cae en "sin destino" para que no se disimule.
     *
     * @return string
     */
    private function kindOf($row)
    {
        if ($row->nature === CashMovement::NATURE_CASH) {
            return 'cash';
        }

        return in_array($row->destination_kind, ['bank', 'wallet', 'gateway', 'card'], true)
            ? $row->destination_kind
            : 'none';
    }


    /**
     * Concepto x canal. Cada movimiento cae en exactamente una celda.
     *
     * @return array
     */
    private function conceptKindTotals($rows)
    {
        return $rows->groupBy('concept')->map(function ($group, $concept) {
            return $this->kindRow($group, CashMovement::CONCEPT_LABELS[$concept] ?? $concept, [
                'concept' => $concept,
                'direction' => $group->first()->direction,
            ]);
        })->values()->all();
    }


    /**
     * Tipo de comprobante x canal, solo ingresos.
     *
     * @return array
     */
    private function docTypeKindTotals($rows, bool $prior)
    {
        // El reverso de una devolucion anulada vuelve como ingreso, pero no es
        // venta de ningun tipo de comprobante.
        return $rows->where('direction', CashMovement::DIRECTION_INCOME)
            ->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE)
            ->where('concept', '!=', CashMovement::CONCEPT_REVERSAL)
            ->where('is_prior_collection', $prior)
            ->groupBy(fn ($row) => $row->document_type_description ?: 'Otros ingresos')
            ->map(fn ($group, $type) => $this->kindRow($group, $type, ['document_type_description' => $type]))
            ->sortByDesc('total_income')
            ->values()
            ->all();
    }


    /**
     * @return array
     */
    private function kindRow($group, string $label, array $extra = [])
    {
        $income = array_fill_keys(self::KINDS, 0.0);
        $egress = array_fill_keys(self::KINDS, 0.0);

        foreach ($group as $row) {
            $kind = $this->kindOf($row);

            if ($row->direction === CashMovement::DIRECTION_EGRESS) {
                $egress[$kind] = round($egress[$kind] + (float) $row->total, 2);
            } else {
                $income[$kind] = round($income[$kind] + (float) $row->total, 2);
            }
        }

        return $extra + [
            'label' => $label,
            'movements' => (int) $group->sum('movements'),
            'income' => $income,
            'egress' => $egress,
            'total_income' => round(array_sum($income), 2),
            'total_egress' => round(array_sum($egress), 2),
            'net' => round(array_sum($income) - array_sum($egress), 2),
        ];
    }


    /**
     * El efectivo moneda por moneda, en su propia moneda.
     *
     * Es lo que se cuenta: soles contra soles y dolares contra dolares. Soles
     * va siempre, aunque este en cero; el resto solo si hubo movimiento.
     *
     * @return array
     */
    private function cashByCurrency($rows)
    {
        $cash = $rows->where('nature', CashMovement::NATURE_CASH);
        $currencies = $cash->pluck('currency_type_id')->filter()->push('PEN')->unique()->values();

        return $currencies->mapWithKeys(function ($currency) use ($cash) {
            $in = $cash->where('currency_type_id', $currency);
            $native = fn ($collection) => round((float) $collection->sum('native'), 2);
            $pen = fn ($collection) => round((float) $collection->sum('total'), 2);

            $incomes = $in->where('direction', CashMovement::DIRECTION_INCOME);
            $egresses = $in->where('direction', CashMovement::DIRECTION_EGRESS);

            $opening = $native($incomes->where('concept', CashMovement::CONCEPT_OPENING_BALANCE));
            $income = $native($incomes->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE));
            $prior = $native($incomes->where('is_prior_collection', true));
            $egress = $native($egresses);

            return [$currency => [
                'currency_type_id' => $currency,
                'opening' => $opening,
                'income' => $income,
                'income_prior' => $prior,
                'income_today' => round($income - $prior, 2),
                'egress' => $egress,
                'expected' => round($opening + $income - $egress, 2),
                'expected_pen' => round($pen($incomes) - $pen($egresses), 2),
            ]];
        })->sortBy(fn ($value, $currency) => $currency === 'PEN' ? 0 : 1)->all();
    }


    /**
     * Todo lo movido en el turno por moneda, dentro y fuera de la caja.
     *
     * Sin saldo inicial, que no es un cobro. El cambio es el promedio de los
     * cambios de cada cobro, ponderado por su importe.
     *
     * @return array
     */
    private function totalsByCurrency($rows)
    {
        $moved = $rows->where('concept', '!=', CashMovement::CONCEPT_OPENING_BALANCE);
        $currencies = $moved->pluck('currency_type_id')->filter()->push('PEN')->unique()->values();

        return $currencies->mapWithKeys(function ($currency) use ($moved) {
            $in = $moved->where('currency_type_id', $currency);
            $incomes = $in->where('direction', CashMovement::DIRECTION_INCOME);
            $egresses = $in->where('direction', CashMovement::DIRECTION_EGRESS);
            $sum = fn ($collection, $field) => round((float) $collection->sum($field), 2);

            $gross = $sum($in, 'native');
            $gross_pen = $sum($in, 'total');

            return [$currency => [
                'currency_type_id' => $currency,
                'income' => $sum($incomes, 'native'),
                'egress' => $sum($egresses, 'native'),
                'net' => round($sum($incomes, 'native') - $sum($egresses, 'native'), 2),
                'income_pen' => $sum($incomes, 'total'),
                'egress_pen' => $sum($egresses, 'total'),
                'net_pen' => round($sum($incomes, 'total') - $sum($egresses, 'total'), 2),
                'rate' => $currency === 'PEN' ? 1.0 : ($gross != 0.0 ? round($gross_pen / $gross, 3) : null),
            ]];
        })->sortBy(fn ($value, $currency) => $currency === 'PEN' ? 0 : 1)->all();
    }


    /**
     * Totales de lo que no entra a la caja, por cuenta de destino.
     *
     * @return array
     */
    private function destinationTotals($rows)
    {
        return $rows->where('nature', CashMovement::NATURE_OTHER)
            // Cada cuenta tiene una sola moneda; se agrupa tambien por moneda
            // para que un registro mal capturado no sume soles con dolares.
            ->groupBy(fn ($row) => ($row->destination_name ?: '').'|'.($row->currency_type_id ?: 'PEN'))
            ->map(function ($group) {
                $name = $group->first()->destination_name;
                $currency = $group->first()->currency_type_id ?: 'PEN';
                // En la moneda de la cuenta, que es contra lo que se cuadra.
                $income = round((float) $group->where('direction', CashMovement::DIRECTION_INCOME)->sum('native'), 2);
                $egress = round((float) $group->where('direction', CashMovement::DIRECTION_EGRESS)->sum('native'), 2);
                $income_pen = round((float) $group->where('direction', CashMovement::DIRECTION_INCOME)->sum('total'), 2);
                $egress_pen = round((float) $group->where('direction', CashMovement::DIRECTION_EGRESS)->sum('total'), 2);
                $kind = $group->first()->destination_kind;

                // Un cobro que no entra a la caja pero se registro con destino
                // caja es un dato mal capturado de antes de que se validara:
                // se marca para que se pueda corregir en lugar de disimularlo.
                $misfiled = $kind === 'cash';

                return [
                    'name' => $name ?: 'Sin destino',
                    'kind' => $kind,
                    'kind_label' => $misfiled
                        ? 'Registrado con destino caja'
                        : (\App\Models\Tenant\BankAccount::TYPES[$kind] ?? 'Sin tipo'),
                    'reconciles_with' => $misfiled
                        ? 'Este cobro no entra a la caja pero se registró con destino caja. Corrige el destino del pago.'
                        : (\App\Models\Tenant\BankAccount::TYPE_RECONCILES_WITH[$kind] ?? ''),
                    'currency_type_id' => $currency,
                    'income' => $income,
                    'egress' => $egress,
                    'net' => round($income - $egress, 2),
                    'net_pen' => round($income_pen - $egress_pen, 2),
                ];
            })
            ->sortByDesc('net_pen')
            ->values()
            ->all();
    }


    /**
     * @return array
     */
    private function groupTotals($rows, string $key)
    {
        return $rows->groupBy($key)->map(function ($group) {
            $income = round((float) $group->where('direction', CashMovement::DIRECTION_INCOME)->sum('total'), 2);
            $egress = round((float) $group->where('direction', CashMovement::DIRECTION_EGRESS)->sum('total'), 2);

            // Efectivo desglosado por sentido: un solo total con signo ambiguo
            // es justo lo que hace que un egreso termine sumando en algun lado.
            $cash_in = round((float) $group->where('nature', CashMovement::NATURE_CASH)
                                ->where('direction', CashMovement::DIRECTION_INCOME)->sum('total'), 2);
            $cash_out = round((float) $group->where('nature', CashMovement::NATURE_CASH)
                                ->where('direction', CashMovement::DIRECTION_EGRESS)->sum('total'), 2);

            return [
                'income' => $income,
                'egress' => $egress,
                'net' => round($income - $egress, 2),
                'cash_income' => $cash_in,
                'cash_egress' => $cash_out,
                'cash' => round($cash_in - $cash_out, 2),
            ];
        })->toArray();
    }
}
