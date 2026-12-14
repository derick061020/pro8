<?php

namespace Modules\Report\Exports\Rows;

use App\CoreFacturalo\Helpers\Template\ReportHelper;
use App\CoreFacturalo\Helpers\Template\TemplateHelper;
use App\Models\Tenant\Document;
use App\Models\Tenant\SaleNote;
use App\Services\ItemLotsGroupService;
use Modules\Report\Http\Resources\GeneralItemCollection;

/**
 * Filas del Excel del reporte general de productos, sin pasar por Blade.
 *
 * Porta literalmente general_items/report_excel.blade.php y sus partials
 * (report_excel_header, report_excel_body_sale, report_excel_body_purchase):
 * mismas columnas segun type y document_type_id, mismo orden y mismos
 * number_format/round. Cada celda es el texto que Blade imprimia, recortado
 * (el lector HTML hacia trim) y con <br> como salto de linea.
 */
class GeneralItemRowBuilder
{
    /** @var string sale|purchase */
    protected $type;

    /** @var string|null '80' solo en el reporte de notas de venta */
    protected $document_type_id;

    /** @var bool */
    protected $apply_conversion_to_pen;

    /** @var ItemLotsGroupService */
    protected $lots_service;

    /** @var array pagos por comprobante (clase|id) dentro del lote actual */
    protected $payments_memo = [];

    /** @var array codigo de lote por id (lote unico seleccionado) */
    protected $lot_code_memo = [];

    public function __construct($type, $document_type_id, $request_apply_conversion_to_pen)
    {
        $this->type = $type ?? 'sale';
        $this->document_type_id = $document_type_id;
        // Las vistas comparaban `== 'true'`
        $this->apply_conversion_to_pen = $request_apply_conversion_to_pen == 'true';
        $this->lots_service = new ItemLotsGroupService();
    }

    /**
     * Libera lo memorizado por comprobante. Llamar entre lotes de lineas.
     */
    public function flush(): void
    {
        $this->payments_memo = [];
        $this->lot_code_memo = [];
    }

    protected function isSale(): bool
    {
        return $this->type == 'sale';
    }

    /** Comprobante distinto de nota de venta (el nombre viene de la vista original) */
    protected function isDocument(): bool
    {
        return $this->document_type_id != '80' && $this->isSale();
    }

    /**
     * Encabezados: report_excel_header.blade.php
     */
    public function headings(): array
    {
        $sale = $this->isSale();
        $h = ['#', 'FECHA DE EMISIÓN'];
        if ($sale) $h[] = 'USUARIO/VENDEDOR';
        if ($this->isDocument()) array_push($h, 'DIST', 'DPTO', 'PROV');
        array_push($h, 'TIPO DOCUMENTO', 'ID TIPO', 'SERIE', 'NÚMERO');
        if ($sale) array_push($h, 'ORDEN DE COMPRA', 'PLATAFORMA');
        array_push($h, 'ANULADO', 'DOC ENTIDAD TIPO DNI RUC', 'DOC ENTIDAD NÚMERO', 'DENOMINACIÓN ENTIDAD');
        if ($sale) array_push($h, 'VENDEDOR', 'OBSERVACIÓN');
        array_push($h, 'MONEDA', 'UNIDAD DE MEDIDA', 'CÓDIGO INTERNO');
        if ($sale) $h[] = 'DATOS DE REFERENCIA';
        array_push($h, 'DESCRIPCIÓN', 'CANTIDAD');
        if ($sale) $h[] = 'MÉTODO DE PAGO';
        $h[] = 'SERIES';
        if ($sale) $h[] = 'LOTES';
        if ($sale) $h[] = 'MODELO';
        array_push(
            $h,
            'COSTO UNIDAD', 'VALOR UNITARIO', 'PRECIO UNITARIO', 'DESCUENTO', 'SUBTOTAL',
            'TIPO DE IGV', 'IGV', 'TIPO DE ISC', 'ISC', 'IMPUESTO BOLSAS', 'TOTAL'
        );
        if ($sale) array_push($h, 'TOTAL COMPRA', 'GANANCIA', 'MARCA', 'CATEGORÍA');
        array_push($h, 'TIPO CAMBIO', 'ALMACÉN');

        return $h;
    }

    /**
     * Nombres (indice base 0) de las columnas que llevan varias lineas de texto.
     */
    public function wrapColumns(): array
    {
        if (!$this->isSale()) return [];

        $headings = $this->headings();
        $cols = [];
        foreach (['MÉTODO DE PAGO', 'LOTES'] as $name) {
            $i = array_search($name, $headings, true);
            if ($i !== false) $cols[] = $i;
        }

        return $cols;
    }

    /**
     * Filas de una linea (la linea y, si es un pack, sus piezas).
     *
     * @param  mixed $value     DocumentItem|SaleNoteItem|PurchaseItem
     * @param  int   $iteration posicion de la linea en el reporte (1..n)
     * @return array[]
     */
    public function rows($value, int $iteration): array
    {
        return $this->isSale()
            ? $this->saleRows($value, $iteration)
            : $this->purchaseRows($value, $iteration);
    }

    // ------------------------------------------------------------------ ventas

    protected function saleRows($value, int $iteration): array
    {
        $is_note = $this->document_type_id == '80';

        $series = '';
        if (isset($value->item->lots)) {
            $series = implode(' - ', collect($value->item->lots)->where('has_sale', 1)->pluck('series')->toArray());
        }

        $total_item_purchase = GeneralItemCollection::getPurchaseUnitPrice($value);
        $utility_item = $value->total - $total_item_purchase;

        $relation = ($value->relationLoaded('relation_item') && $value->relation_item) ? $value->relation_item : $value->getModelItem();
        $model = $relation->model;
        $document = $is_note ? $value->sale_note : $value->document;

        $pack = $relation->is_set
            ? ($relation->relationLoaded('sets') ? $relation->sets : $relation->getSetItems())
            : null;

        // Nota de venta: la linea se describe con el producto; comprobantes: con el snapshot de la linea
        $item = $is_note ? $relation : $value->item;
        $location = $is_note ? null : ReportHelper::getLocationData($document);

        $rows = [$this->saleRow($value, $document, $item, $iteration, null, $series, $model, $total_item_purchase, $utility_item, $location)];

        if ($pack !== null) {
            $n = 0;
            foreach ($pack as $item_pack) {
                $n++;
                // En las piezas la numeracion es la del bucle interno (1..n)
                $rows[] = $this->saleRow($value, $document, $item_pack->individual_item, $n, $item_pack->quantity, $series, $model, $total_item_purchase, $utility_item, $location);
            }
        }

        return $rows;
    }

    /**
     * report_excel_body_sale.blade.php
     *
     * @param  mixed $qty null = linea normal; numero = pieza de un pack ($item es el Item de la pieza)
     */
    protected function saleRow($value, $document, $item, int $iteration, $qty, $series, $model, $total_item_purchase, $utility_item, $location): array
    {
        $is_pack = $qty !== null;
        $is_document = $this->isDocument();

        $data = GeneralItemCollection::getDocument($value);
        if ($this->document_type_id == '80') {
            $observation = $data['observation'] ? $data['observation'] : '';
        } else {
            $observation = $data['additional_information'] ? $data['additional_information'][0] : '';
        }

        $stablihsment = $location ?? ['district' => '', 'department' => '', 'province' => ''];
        $discount = '';
        $unit_price = '';
        $unit_value = '';
        $total = '';
        $total_value = '';
        $total_item_purchase = round($total_item_purchase, 2);
        $utility_item = number_format($utility_item, 2);
        $relation_item = $value->relation_item;
        $web_platform = '';
        $purchase_unit_price = '';
        $igv = '';
        $system_isc_type_id = '';
        $total_isc = '';
        $total_plastic_bag_taxes = '';
        $pack_prefix = '';
        $pack_price_prefix = '';
        $description_apply_conversion_to_pen = null;

        if (!$is_pack) {
            $discount = $value->total_discount;
            $unit_price = $value->unit_price;
            $unit_value = $value->unit_value;
            $total = $value->total;
            $total_value = $value->total_value;
            $web_platform = optional($relation_item->web_platform)->name;
            $purchase_unit_price = ($relation_item) ? $relation_item->purchase_unit_price : 0;
            $igv = $value->total_igv;
            $total_isc = $value->total_isc;
            $system_isc_type_id = $value->system_isc_type_id;
            $total_plastic_bag_taxes = $value->total_plastic_bag_taxes;
            $category = $relation_item->category->name;
            $brand = $relation_item->brand->name;

            if ($this->apply_conversion_to_pen && $value->isCurrencyTypeUsd()) {
                $total = round($value->getConvertTotalToPen(), 2);
                $utility_item = round($total - $total_item_purchase, 2);
                $unit_price = round($value->getConvertUnitPriceToPen(), 6);
                $unit_value = round($value->getConvertUnitValueToPen(), 6);
                $total_value = round($value->getConvertTotalValueToPen(), 2);
                $igv = round($value->getConvertTotalIgvToPen(), 2);
                $total_isc = round($value->getConvertTotalIscToPen(), 2);
                $description_apply_conversion_to_pen = '(Se aplicó conversión a soles)';
            }
        } else {
            // Pieza de un pack: el Item viene precargado (antes Item::find)
            $pack_prefix = '(Item de pack) - ';
            $pack_price_prefix = '(pck) ';
            $unit_price = $item->sale_unit_price;
            $utility_item = '';
            $relation_item = $item;
            $purchase_unit_price = ($relation_item) ? $relation_item->purchase_unit_price : 0;
            $total = number_format($qty * (float) $purchase_unit_price, 2);
            $item_web_platform = $item->relationLoaded('web_platform') ? $item->web_platform : $item->getWebPlatformModel();
            if ($item_web_platform) {
                $web_platform = $item_web_platform->name;
            }
            $category = $item->category->name;
            $brand = $item->brand->name;
        }

        $qty = $qty ?? $value->quantity;

        $payments = [];
        if (get_class($document) == Document::class || get_class($document) == SaleNote::class) {
            $key = get_class($document) . '|' . $document->id;
            if (!array_key_exists($key, $this->payments_memo)) {
                $this->payments_memo[$key] = TemplateHelper::getDetailedPayment($document);
            }
            $payments = $this->payments_memo[$key];
        }

        $warehouse_description = ReportHelper::getWarehouseDescription($value, $document);

        // En las piezas la vista leia IdLoteSelected del Item serializado: nunca lo tiene
        $lots = $is_pack ? '' : $this->lotsDescription($value->item->IdLoteSelected ?? []);

        $seller_name = $document->seller_id == null ? $document->user->name : $document->seller->name;

        $row = [];
        $row[] = $iteration;
        $row[] = $document->date_of_issue->format('Y-m-d');
        $row[] = $seller_name;
        if ($is_document) {
            $row[] = $stablihsment['district'];
            $row[] = $stablihsment['department'];
            $row[] = $stablihsment['province'];
        }
        $row[] = $is_document ? $document->document_type->description : 'NOTA DE VENTA';
        $row[] = $is_document ? $document->document_type_id : 80;
        $row[] = $document->series;
        $row[] = $document->number;
        $row[] = $document->purchase_order;
        $row[] = $web_platform;
        $row[] = $document->state_type_id == '11' ? 'SI' : 'NO';
        $row[] = data_get($document, 'customer.identity_document_type.description');
        $row[] = data_get($document, 'customer.number');
        $row[] = data_get($document, 'customer.name');
        $row[] = $is_document ? $seller_name : $document->user->name;
        $row[] = $observation;
        $row[] = $document->currency_type_id . ' ' . ($description_apply_conversion_to_pen ?? '');
        $row[] = $is_document ? data_get($item, 'unit_type_id') : $relation_item->unit_type->description;
        $row[] = $is_document ? data_get($item, 'internal_id') : $relation_item->internal_id;
        $row[] = $document->reference_data;
        $row[] = $pack_prefix . data_get($item, 'description');
        $row[] = $qty;
        $row[] = $this->paymentsText($payments);
        $row[] = $series;
        $row[] = $lots;
        $row[] = $model;
        $row[] = (!empty($purchase_unit_price) ? $pack_price_prefix : '') . $purchase_unit_price;
        $row[] = $unit_value;
        $row[] = $unit_price;
        $row[] = $discount;
        $row[] = $total_value;
        $row[] = $value->affectation_igv_type_id;
        $row[] = $igv;
        $row[] = $system_isc_type_id;
        $row[] = $total_isc;
        $row[] = $total_plastic_bag_taxes;
        $row[] = (!empty($total) ? $pack_price_prefix : '') . $total;
        $row[] = (!empty($total_item_purchase) ? $pack_price_prefix : '') . $total_item_purchase;
        $row[] = $utility_item;
        $row[] = $brand;
        $row[] = $category;
        $row[] = $document->exchange_rate_sale;
        $row[] = $warehouse_description;

        return $this->clean($row);
    }

    /**
     * Descripciones de pago, una por linea de la celda (el partial las
     * separaba con <br> dentro de cada grupo de pagos).
     */
    protected function paymentsText(array $payments): string
    {
        $text = '';
        foreach ($payments as $payment) {
            $lines = [];
            foreach ($payment as $pay) {
                $lines[] = trim((string) $pay['description']);
            }
            $text .= ($text === '' ? '' : ' ') . implode("\n", $lines);
        }

        return $text;
    }

    /**
     * ItemLotsGroupService::getItemLotGroupLineBreak sin la consulta que
     * hacia con un id vacio.
     */
    protected function lotsDescription($id_lote_selected): string
    {
        if (is_array($id_lote_selected)) {
            return (string) $this->lots_service->getItemLotGroupLineBreak($id_lote_selected);
        }

        if ($id_lote_selected === null || $id_lote_selected === '' || $id_lote_selected === false) {
            return '';
        }

        if (!array_key_exists($id_lote_selected, $this->lot_code_memo)) {
            $this->lot_code_memo[$id_lote_selected] = (string) $this->lots_service->getItemLotGroupLineBreak($id_lote_selected);
        }

        return $this->lot_code_memo[$id_lote_selected];
    }

    // ------------------------------------------------------------------ compras

    protected function purchaseRows($value, int $iteration): array
    {
        $purchase = $value->purchase;

        if ($purchase === null) {
            return [];
        }

        // report_excel_body_purchase.blade.php
        $warehouse_description = ReportHelper::getWarehouseDescription($value, $purchase);

        $unit_price = $value->unit_price;
        $unit_value = $value->unit_value;
        $total_value = $value->total_value;
        $total_isc = $value->total_isc;
        $total = $value->total;
        $total_igv = $value->total_igv;
        $description_apply_conversion_to_pen = null;

        if ($this->apply_conversion_to_pen && $value->isCurrencyTypeUsd()) {
            $total = round($value->getConvertTotalToPen(), 2);
            $unit_price = round($value->getConvertUnitPriceToPen(), 6);
            $unit_value = round($value->getConvertUnitValueToPen(), 6);
            $total_value = round($value->getConvertTotalValueToPen(), 2);
            $total_isc = round($value->getConvertTotalIscToPen(), 2);
            $total_igv = round($value->getConvertTotalIgvToPen(), 2);
            $description_apply_conversion_to_pen = '(Se aplicó conversión a soles)';
        }

        $row = [
            $iteration,
            $purchase->date_of_issue->format('Y-m-d'),
            $purchase->document_type->description,
            $purchase->document_type_id,
            $purchase->series,
            $purchase->number,
            $purchase->state_type_id == '11' ? 'SI' : 'NO',
            $purchase->supplier->identity_document_type->description,
            $purchase->supplier->number,
            $purchase->supplier->name,
            $purchase->currency_type_id . ' ' . ($description_apply_conversion_to_pen ?? ''),
            $value->item->unit_type_id,
            $value->relation_item ? $value->relation_item->internal_id : '',
            $value->item->description,
            $value->quantity,
            '',
            '',
            $unit_value,
            $unit_price,
            $value->discounts ? collect($value->discounts)->sum('amount') : '',
            $total_value,
            $value->affectation_igv_type_id,
            $total_igv,
            optional($value->system_isc_type)->description,
            $total_isc,
            $value->total_plastic_bag_taxes,
            $total,
            $purchase->exchange_rate_sale,
            $warehouse_description,
        ];

        return [$this->clean($row)];
    }

    /**
     * Texto de celda: string recortado y <br> como salto de linea.
     * Los vacios quedan como null (no crean celda).
     */
    protected function clean(array $row): array
    {
        foreach ($row as $i => $cell) {
            if ($cell === null || $cell === '') {
                $row[$i] = null;
                continue;
            }

            if (is_bool($cell)) {
                $cell = $cell ? '1' : '';
            }

            $cell = trim(str_ireplace(['<br>', '<br/>', '<br />'], "\n", (string) $cell));
            $row[$i] = $cell === '' ? null : $cell;
        }

        return $row;
    }
}
