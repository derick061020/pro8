<?php

namespace Modules\Report\Helpers;

use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Person;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\SaleNoteItem;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\Item;
use Carbon\Carbon;
use App\CoreFacturalo\Helpers\Functions\FunctionsHelper;
use Modules\Sale\Models\PendingAccountCommission;

class UserCommissionHelper
{

    public static function getCommission($user, $utilities){

        $type = $user->user_commission->type;
        $amount = $user->user_commission->amount;

        // Tipo monto: la comision es el monto fijo; porcentaje: sobre la utilidad
        $commission = ($type == 'amount') ? $amount : ($utilities['total_utility'] * ($amount / 100));

        return number_format($commission, 2, ".", "");

    }


    public static function getUtilities($sale_notes, $documents){

        $sale_notes_utility = self::getUtilityRecords($sale_notes);
        $documents_utility = self::getUtilityRecords($documents);

        return [
            'sale_notes_utility' => number_format($sale_notes_utility, 2, ".", ""),
            'documents_utility' => number_format($documents_utility, 2, ".", ""),
            'total_utility' => number_format($documents_utility + $sale_notes_utility, 2, ".", ""),
        ];

    }


    public static function getUtilityRecords($records){

        // El producto de cada item se carga una sola vez (solo se lee su precio de compra)
        if ($records instanceof \Illuminate\Database\Eloquent\Collection && $records->isNotEmpty()) {
            $records->loadMissing(['items.relation_item' => function ($query) {
                $query->whereFilterWithOutRelations();
            }]);
        }

        $purchase_unit_prices = self::getLastPurchaseUnitPrices($records);

        return $records->sum(function($record) use($purchase_unit_prices){

            return $record->items->sum(function($item) use($record, $purchase_unit_prices){

                $total_item_purchase = self::getPurchaseUnitPrice($item, $purchase_unit_prices) * $item->quantity;
                $total_item_sale = self::calculateTotalCurrencyType($record, $item->total);
                $total_item = $total_item_sale - $total_item_purchase;
                
                return ($record->document_type_id === '07') ? $total_item * -1 : $total_item;
    
            });
             
        });

    }


    /**
     * Ultimo precio de compra de los productos que no tienen precio de compra registrado,
     * en una sola consulta (antes se consultaba por cada item vendido).
     *
     * @param  mixed $records
     * @return \Illuminate\Support\Collection  item_id => unit_price
     */
    private static function getLastPurchaseUnitPrices($records)
    {
        $item_ids = collect($records)->flatMap(function($record){
            return $record->items->filter(function($item){
                return $item->item->unit_type_id != 'ZZ' && !($item->relation_item->purchase_unit_price > 0);
            })->pluck('item_id');
        })->filter()->unique()->values();

        if ($item_ids->isEmpty()) return collect();

        $last_ids = PurchaseItem::selectRaw('MAX(id) as id')->whereIn('item_id', $item_ids)->groupBy('item_id')->pluck('id');

        if ($last_ids->isEmpty()) return collect();

        return PurchaseItem::query()->whereIn('id', $last_ids)->toBase()->pluck('unit_price', 'item_id');
    }

    
    /**
     * @param  mixed $record
     * @param  \Illuminate\Support\Collection|null $purchase_unit_prices ultimos precios de compra ya consultados (item_id => unit_price)
     */
    public static function getPurchaseUnitPrice($record, $purchase_unit_prices = null){

        $purchase_unit_price = 0;

        if($record->item->unit_type_id != 'ZZ'){

            if($record->relation_item->purchase_unit_price > 0){

                $purchase_unit_price = $record->relation_item->purchase_unit_price;

            }else if($purchase_unit_prices !== null){

                $purchase_unit_price = $purchase_unit_prices->has($record->item_id) ? $purchase_unit_prices->get($record->item_id) : $record->unit_price;

            }else{

                $purchase_item = PurchaseItem::select('unit_price')->where('item_id', $record->item_id)->latest('id')->first();
                $purchase_unit_price = ($purchase_item) ? $purchase_item->unit_price : $record->unit_price;

            }

        }

        return $purchase_unit_price;
    }
    
    public static function calculateTotalCurrencyType($record, $total)
    {
        return ($record->currency_type_id === 'USD') ? $total * $record->exchange_rate_sale : $total;
    }

        
    /**
     * 
     * Obtener totales para reporte de comisiones
     * Usado en:
     * Modules\Report\Http\Resources\ReportCommissionCollection
     * Formato excel y pdf (blade) de reportes comisiones
     *
     * @param $user
     * @return array
     */
    public static function getDataForReportCommission($user, $request)
    {

        $requestInner = $request->all();
        $date_start = $requestInner['date_start'];
        $date_end = $requestInner['date_end'];
        $establishment_id = $requestInner['establishment_id'];
        $user_type = $requestInner['user_type'];
        $user_seller_id = $requestInner['user_seller_id'];

        $row_user_id = $user->id;

        FunctionsHelper::setDateInPeriod($requestInner, $date_start, $date_end);

        //si user_seller_id es null, en la consulta se usara el id del usuario de la fila
        $documents = Document::whereFilterCommission($date_start, $date_end, $establishment_id, $user_type, $user_seller_id, $row_user_id)->get();
        $sale_notes = SaleNote::whereFilterCommission($date_start, $date_end, $establishment_id, $user_type, $user_seller_id, $row_user_id)->get();
        
        $sale_notes = $sale_notes->filter(function($sn) {
            return !is_null($sn->document_id) ? false : true;
        });
        
        $total_commision = 0;

        $total_transactions_document = $documents->count();
        $total_transactions_sale_note = $sale_notes->count();

        $acum_sales_document = $documents->sum(function($document){ return $document->getTotalByDocumentType();});
        $acum_sales_sale_note = $sale_notes->sum('total');

        $total_commision_document = self::getTotalCommision($documents);
        $total_commision_sale_note = self::getTotalCommision($sale_notes);

        return [
            'id' => $user->id,
            'user_name' => $user->name,

            'acum_sales' => number_format($acum_sales_document + $acum_sales_sale_note, 2),
            'acum_sales_document' => $acum_sales_document,
            'acum_sales_sale_note' => $acum_sales_sale_note,

            'total_commision' => number_format($total_commision_document + $total_commision_sale_note, 2),
            'total_commision_sale_note' => $total_commision_sale_note,
            'total_commision_document' => $total_commision_document,

            'total_transactions' => $total_transactions_document + $total_transactions_sale_note,
            'total_transactions_document' => $total_transactions_document,
            'total_transactions_sale_note' => $total_transactions_sale_note,
        ];

    }

        
    /**
     * Obtener total de comisiones
     * 
     * Usado para:
     * Documents
     * SaleNotes
     *
     * @param  mixed $records
     * @return float
     */
    public static function getTotalCommision($records){

        // El producto de cada item se carga una sola vez (solo se leen sus datos de comision)
        if ($records instanceof \Illuminate\Database\Eloquent\Collection && $records->isNotEmpty()) {
            $records->loadMissing(['items.relation_item' => function ($query) {
                $query->whereFilterWithOutRelations();
            }]);
        }

        return $records->sum(function($record){
            return $record->items->sum(function($item) use($record){

                $total_commision = 0;

                if ($item->relation_item->commission_amount) 
                {
                    if (!$item->relation_item->commission_type || $item->relation_item->commission_type == 'amount') {
                        $total_commision = $item->quantity * $item->relation_item->commission_amount;
                    } else {
                        $total_commision = $item->quantity * $item->unit_price * ($item->relation_item->commission_amount / 100);
                    }
                }

                return ($record->document_type_id === '07') ? $total_commision * -1 : $total_commision;
            });
        });

    }


    /**
     * Devuelve los datos formateados para el reporte de cuentas pendientes por vendedor.
     * Incluye id, nombre, monto cobrado y comisión.
     *
     * @param $user
     * @param $request
     * @param int $days_expired
     * @return array
     */
    public static function getDataForPendingAccountCommissionReport($user, $request, $finances = [])
    {
        $requestInner = $request->all();
        $date_start = $requestInner['date_start'];
        $date_end = $requestInner['date_end'];
        $establishment_id = $requestInner['establishment_id'] ?? null;
        $user_type = $requestInner['user_type'] ?? null;
        $user_seller_id = $requestInner['user_seller_id'] ?? null;
        $estados_validos_comision = ['01', '03', '05', '07'];
        $row_user_id = $user->id;
        $restriction_enabled = $finances->restriction_expired_debt ?? false;
        $days_expired = $finances->max_expired_days ?? 0;

        FunctionsHelper::setDateInPeriod($requestInner, $date_start, $date_end);

        // Los comprobantes a credito del periodo no dependen del vendedor de la fila: se consultan una sola vez
        [$documents, $sale_notes] = self::getPendingAccountRecords($date_start, $date_end, $establishment_id, $user_seller_id);

        $total_dentro_rango = 0;
        $total_commission = 0;
        $total_fuera_rango = 0;

        $pending_commission = PendingAccountCommission::where('seller_id', $user->id)->first();
        $commission_type = $pending_commission->commission_type ?? 'amount';
        $commission_value = $pending_commission->amount ?? 0;
        
        $documents = $documents->concat($sale_notes);
        $pagos_detalles = [];
        // dd($documents);
        foreach ($documents as $document) {
            $date_of_due = optional($document->invoice)->date_of_due;
            if ($document instanceof SaleNote) {
                $date_of_due = $document->date_of_due;
            } 
            $monto_cobrado = 0;
            $comision_sumada = 0;

            $estado_valido = in_array($document->state_type_id, $estados_validos_comision);

            if ($document->seller_id == $user->id && $estado_valido) {
                foreach ($document->payments as $payment) {
                    $comision = 0;
                    $aplica_comision = false;
                    $motivo_comision = '';
                    // Fechas siempre definidas (sin vencimiento, fecha_venc queda null)
                    $fecha_pago = Carbon::parse($payment->date_of_payment);
                    $fecha_venc = $date_of_due ? Carbon::parse($date_of_due) : null;
                    if ($date_of_due){
                        // Reglas de comisión
                        // $pago_al_contado = $document->payment_condition_id === '01';
                        $antes_del_vencimiento = $fecha_pago->lte($fecha_venc);
                        $dias_despues_vencimiento = $fecha_venc->diffInDays($fecha_pago, false);
                        $dentro_rango_maximo = $restriction_enabled
                            ? ($dias_despues_vencimiento >= 0 && $dias_despues_vencimiento <= $days_expired)
                            : false;

                        $aplica_comision =$antes_del_vencimiento || $dentro_rango_maximo;
                        $motivo_comision = $aplica_comision
                        ? ($antes_del_vencimiento ? 'antes_de_vencimiento' : 'dentro_de_plazo_post_vencimiento')
                        : 'no_aplica';

                        if (!$aplica_comision) {
                            $monto_cobrado += $payment->payment;
                            // Sumar solo este pago, no el acumulado
                            $total_fuera_rango  += $payment->payment;
                        }
                    } else {
                        $aplica_comision = true;
                        $motivo_comision = 'sin_fecha_vencimiento';
                    }
                    if ($aplica_comision) {
                        $monto_cobrado += $payment->payment;

                        if ($commission_type === 'monto' || $commission_type === 'amount') {
                            $comision = $commission_value;
                        } elseif ($commission_type === 'porcentaje' || $commission_type === 'percent') {
                            $comision = $payment->payment * ($commission_value / 100);
                        }

                        $comision_sumada += $comision;
                        $total_commission += $comision;
                        $total_dentro_rango += $payment->payment;
                    }

                    $pagos_detalles[] = [
                        'fecha_pago'      => $fecha_pago->toDateString(),
                        'fecha_venc'      => $fecha_venc ? $fecha_venc->toDateString() : null,
                        'pago'            => $payment->payment,
                        'comision'        => $comision,
                        'tipo_comision'   => $commission_type,
                        'document' => $document->document_type_id.' - '.$document->series.'-'.$document->number,
                        'condicion_pago'  => $document->payment_condition_id,
                        'estado_doc'      => $document->state_type_id,
                        'estado_valido'   => $estado_valido,
                        'aplica_comision' => $aplica_comision,
                        'motivo_comision' => $motivo_comision,
                    ];
                }

            }

        }

        if (!$restriction_enabled) {
            return [
                'id' => $user->id,
                'user_name' => $user->name,
                'total_within_range' => number_format($total_dentro_rango, 2, ".", ""),
                'commission' => number_format(0, 2, ".", ""),
            ];
        }

        return [
            'id' => $user->id,
            'user_name' => $user->name,
            'total_within_range' => number_format($total_dentro_rango, 2, ".", ""),
            'total_completed' => number_format($total_dentro_rango + $total_fuera_rango, 2, ".", ""),
            'commission' => number_format($total_commission, 2, ".", ""),
            'total_out_of_range' => number_format($total_fuera_rango, 2, ".", "")
        ];
    }


    /**
     * Comprobantes y notas de venta a credito para el reporte de cuentas pendientes por vendedor.
     * El reporte los recorre por cada vendedor con los mismos filtros, por eso se conserva el ultimo resultado.
     *
     * @return array [documents, sale_notes]
     */
    private static function getPendingAccountRecords($date_start, $date_end, $establishment_id, $user_seller_id)
    {
        static $last_key = null;
        static $last_records = null;

        $key = json_encode([\DB::connection('tenant')->getDatabaseName(), $date_start, $date_end, $establishment_id, $user_seller_id]);

        if ($key === $last_key) return $last_records;

        $documents = Document::query()
            ->where('payment_condition_id', '02')
            ->where('state_type_id', '!=', '11')
            ->leftJoin('notes', 'documents.id', '=', 'notes.affected_document_id')
            ->select('documents.*', 'notes.affected_document_id')
            ->whereNull('notes.affected_document_id')
            ->whereBetween('date_of_issue', [$date_start, $date_end]);

        $sale_notes = SaleNote::whereHas('payments', function($q) use ($date_start, $date_end) {
                $q->whereBetween('date_of_payment', [$date_start, $date_end]);
            })
            ->where('payment_condition_id', '02')
            ->where('state_type_id', '!=', '11');

        // Si necesitas filtrar por sucursal, usuario, vendedor, etc., hazlo aquí, pero NO por fechas de emisión/vencimiento:
        if ($establishment_id) {
            $documents = $documents->where('establishment_id', $establishment_id);
            $sale_notes = $sale_notes->where('establishment_id', $establishment_id);
        }
        if ($user_seller_id) {
            $documents = $documents->where('seller_id', $user_seller_id);
            $sale_notes = $sale_notes->where('seller_id', $user_seller_id);
        }
        $documents = $documents->get();
        $sale_notes = $sale_notes->get();

        $last_key = $key;
        $last_records = [$documents, $sale_notes];

        return $last_records;
    }
}
