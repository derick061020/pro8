<?php

namespace App\Services\Crud;

use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Document;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\SaleNote;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Modules\Inventory\Models\Devolution;
use Modules\Inventory\Models\Inventory;
use Modules\Inventory\Models\InventoryKardex;
use Modules\Order\Models\OrderNote;

/**
 * Kardex de un producto con saldo acumulado: la misma consulta y las mismas
 * reglas de saldo que el reporte web (ReportKardexController, que usa
 * baseQuery() de aquí, e InventoryKardex::getKardexReportCollection()).
 *
 * Saldo y paginación por cursor: el saldo de cada fila depende de todas las
 * anteriores (ajustes a stock real, filas que no afectan saldo porque el stock
 * ya lo movió el documento de origen, etc.), así que no se guarda en el cursor
 * (lo podría alterar el cliente): en cada página se recalcula en el servidor
 * recorriendo, en el mismo orden (id), las filas anteriores a la fecha inicial
 * (saldo inicial del rango) y las del rango anteriores a la página. Así el
 * saldo de la página 2 continúa exactamente el de la 1.
 */
class KardexQueryService
{
    /** Clase del documento de origen → clave estable para la API */
    public const ORIGIN_TYPES = [
        Document::class => 'document',
        Purchase::class => 'purchase',
        PurchaseSettlement::class => 'purchase_settlement',
        SaleNote::class => 'sale_note',
        OrderNote::class => 'order_note',
        Inventory::class => 'inventory',
        Devolution::class => 'devolution',
        Dispatch::class => 'dispatch',
    ];

    private const CHUNK = 500;

    /**
     * Consulta base del kardex con las relaciones que lee
     * InventoryKardex::getKardexReportCollection() (columnas mínimas).
     */
    public function baseQuery(): Builder
    {
        return InventoryKardex::query()
            ->with([
                'item' => function($query) {
                    $query->select('id','description');
                }
                // almacen y precios por almacen: antes se consultaban por cada fila
                , 'warehouse' => function($query) {
                    $query->select('id','description');
                }
                , 'item_warehouse_prices'
                , 'inventory_kardexable' => function (MorphTo $morphTo) {
                $morphTo->constrain([
                    Document::class => function ($query) {
                        $query
                            ->without([
                                'user',
                                'soap_type',
                                'state_type',
                                'document_type',
                                'currency_type',
                                'group',
                                'items',
                                'invoice',
                                'note',
                                'payments',
                                'fee'
                            ])
                            ->with([
                                'note' => function ($query) {
                                    $query
                                        ->with([
                                            'affected_document' => function ($query) {
                                                $query->without([
                                                        'user',
                                                        'soap_type',
                                                        'state_type',
                                                        'document_type',
                                                        'currency_type',
                                                        'group',
                                                        'items',
                                                        'invoice',
                                                'note',
                                                'payments',
                                                'fee'
                                                ])->select('id', 'series', 'number');
                                            }
                                        ])
                                        ->select('id', 'document_id', 'affected_document_id', 'data_affected_document');
                                }, 
                                'sale_note' ,
                                'order_note' => function($query) {
                                    $query->select('prefix', 'id');
                                },
                                // solo lo que lee el kardex de la guia (number_full y hasDiscountedPhysicalStockForItem)
                                'dispatch' => function($query) {
                                    $query
                                        ->without(['user', 'soap_type', 'state_type', 'document_type', 'unit_type', 'transport_mode_type', 'transfer_reason_type', 'items', 'reference_document'])
                                        ->select('id', 'series', 'number', 'document_type_id', 'state_type_id', 'reference_sale_note_id', 'reference_order_note_id', 'reference_document_id');
                                }
                            ])
                            ->select('id', 'sale_note_id', 'order_note_id', 'dispatch_id', 'sale_notes_relateds', 'series', 'number', 'has_prepayment', 'document_type_id', 'date_of_issue' );

                    },
                    Purchase::class => function ($query) {
                        $query
                            ->without([
                                'user', 'soap_type', 'state_type', 'document_type', 'currency_type', 'group', 'items', 'purchase_payments'
                            ])
                            ->select('id', 'series', 'number', 'date_of_issue');
                    }, 
                    PurchaseSettlement::class => function ($query) {
                        $query->select('id', 'series', 'number', 'date_of_issue');
                    },
                    SaleNote::class => function($query) {
                        $query
                            ->without([
                                'user',
                                'soap_type',
                                'state_type',
                                'currency_type',
                                'items',
                                'payments'
                            ])
                            ->with([
                                'order_note' => function($query) {
                                    $query->select('prefix', 'id');
                                }
                            ])
                            ->select('order_note_id', 'series', 'number', 'prefix', 'id', 'date_of_issue');

                    },
                    OrderNote::class => function ($query) {
                        $query
                            ->without([
                                'user',
                                'soap_type',
                                'state_type',
                                'currency_type',
                                'items',
                            ])
                            ->select('prefix', 'id', 'date_of_issue');
                    },
                    Dispatch::class => function($query) {
                        $query
                            ->without(['user', 'soap_type', 'state_type', 'document_type', 'unit_type', 'transport_mode_type', 'items', 'reference_document']
                            )
                            ->with(['transfer_reason_type', 'reference_document',
                                'sale_note' => function ($query) {
                                    $query->select('series', 'number', 'prefix', 'id');
                                },
                                'order_note' => function($query) {
                                    $query->select('prefix', 'id');
                                }
                            ])
                            ->select('id', 'reference_sale_note_id', 'reference_order_note_id', 'reference_document_id', 'transfer_reason_type_id', 'series', 'number', 'date_of_issue');
                    },
                    Devolution::class => function ($query) {
                        $query->select('prefix', 'id', 'date_of_issue');
                    },
                    Inventory::class => function ($query) {
                        $query
                            ->without([
                                'transaction',
                                'warehouse',
                                'warehouse_destination',
                                'item'
                            ])
                            ->with([
                                'guide' => function($query) {
                                    $query->select('id', 'series', 'number', 'date_of_issue');
                                },
                                'inventories_transfer' => function($query) {
                                    $query->select('id', 'series', 'created_at', 'number');
                                },
                                'inventory_transaction' => function($query) {
                                    $query->select('id', 'type');
                                },
                            ])
                            ->select('id', 'type', 'inventory_transaction_id', 'inventories_transfer_id', 'description', 'date_of_issue', 'guide_id', 'warehouse_destination_id', 'warehouse_id', 'real_stock');

                    },
                ]);
            }]);
    }

    /**
     * Movimientos de un producto en un almacén ($warehouse_id null = todos)
     * dentro del rango de fechas (inventory_kardex.date_of_issue), sin orden.
     */
    public function filtered(int $item_id, ?int $warehouse_id, ?string $date_start, ?string $date_end): Builder
    {
        $query = $this->baseQuery()->where('item_id', $item_id);

        if ($warehouse_id) {
            $query->where('warehouse_id', $warehouse_id);
        }
        if ($date_start) {
            $query->where('date_of_issue', '>=', $date_start);
        }
        if ($date_end) {
            $query->where('date_of_issue', '<=', $date_end);
        }

        return $query;
    }

    /**
     * Estado inicial del recorrido: saldo antes de $date_start (0 sin fecha).
     *
     * @return array ['balance' => float, 'warehouse_balances' => array]
     */
    public function openingState(int $item_id, ?int $warehouse_id, ?string $date_start): array
    {
        $state = ['balance' => 0.0, 'warehouse_balances' => []];

        if ($date_start) {
            $before = Carbon::parse($date_start)->subDay()->format('Y-m-d');
            $this->walk($this->filtered($item_id, $warehouse_id, null, $before), $warehouse_id, $state);
        }

        return $state;
    }

    /**
     * Avanza $state por las filas de la consulta (orden id) sin armarlas.
     * $before_id limita a las filas con id menor (null = todas).
     */
    public function walk(Builder $query, ?int $warehouse_id, array &$state, ?int $before_id = null): void
    {
        if ($before_id !== null) {
            $query->where('id', '<', $before_id);
        }

        $selected = $this->selected($warehouse_id);

        $query->chunkById(self::CHUNK, function ($rows) use (&$state, $selected) {
            foreach ($rows as $row) {
                $row->getKardexReportCollection($state['balance'], $selected, $state['warehouse_balances']);
            }
        });
    }

    /**
     * Arma una fila de la API y avanza $state.
     */
    public function row(InventoryKardex $row, ?int $warehouse_id, array &$state): array
    {
        $before = (float) $state['balance'];
        $data = $row->getKardexReportCollection($state['balance'], $this->selected($warehouse_id), $state['warehouse_balances']);
        $after = (float) $state['balance'];

        // Entrada/salida = lo que la fila movió el saldo: saldo = anterior + entrada - salida
        // siempre (incluye ajustes a stock real y filas que no mueven saldo).
        $delta = round($after - $before, 6);
        $clean = function ($value) {
            return ($value === null || $value === '' || $value === '-') ? null : (string) $value;
        };

        $related = [];
        foreach (['document' => 'doc_asoc', 'sale_note' => 'sale_note_asoc', 'order_note' => 'order_note_asoc'] as $type => $key) {
            if ($number = $clean($data[$key] ?? null)) {
                $related[] = ['type' => $type, 'number' => $number];
            }
        }

        $kardexable = $row->inventory_kardexable;
        $transfer = ($kardexable instanceof Inventory && (int) $kardexable->type === 2) ? $kardexable : null;

        return [
            'id' => $row->id,
            'date_of_issue' => $clean($data['date_of_issue'] ?? null) ?: (string) $row->date_of_issue,
            'registered_at' => optional($row->created_at)->format('Y-m-d H:i:s'),
            'warehouse' => [
                'id' => (int) $row->warehouse_id,
                'description' => $data['warehouse'] ?: null,
            ],
            'type' => $data['type_transaction'],
            'origin' => [
                'type' => self::ORIGIN_TYPES[$row->inventory_kardexable_type] ?? null,
                'id' => $kardexable ? (int) $row->inventory_kardexable_id : null,
                'number' => $clean($data['number'] ?? null),
                // Traslado entre almacenes: id del movimiento en /api/inventory/transfers
                'transfer_id' => $transfer ? (int) $transfer->id : null,
            ],
            'related_documents' => $related,
            'quantity' => round((float) $row->quantity, 4),
            'input' => $delta > 0 ? round($delta, 4) : 0,
            'output' => $delta < 0 ? round(-$delta, 4) : 0,
            'balance' => round($after, 4),
            'affects_balance' => abs($delta) > 0.0000001,
            'note' => $data['stock_discount_reason'] ?? null,
        ];
    }

    /** Valor de almacén que espera getKardexReportCollection() */
    private function selected(?int $warehouse_id)
    {
        return $warehouse_id ?: 'all';
    }
}
