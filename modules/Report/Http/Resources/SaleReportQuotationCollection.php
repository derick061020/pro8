<?php

namespace Modules\Report\Http\Resources;

use App\Models\Tenant\Quotation;
use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Modules\Report\Helpers\ReportPreloadHelper;

/**
 * Filas de cotizaciones para el reporte de ventas (/reports/sales), con las
 * mismas claves que DocumentCollection y SaleNoteCollection.
 */
class SaleReportQuotationCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    public function toArray($request)
    {
        // Relaciones que cada fila lee al transformarse: se cargan una sola vez
        $this->loadCollectionRelations(['seller', 'user', 'sale_opportunity', 'items', 'soap_type', 'state_type', 'documents', 'sale_notes']);
        ReportPreloadHelper::loadWebPlatforms($this->getCollectionModels());

        return $this->collection->transform(function (Quotation $row) {
            $document_type = $row->getDocumentType();
            $seller = $row->getSellerData();
            // Anuladas suman 0, como en los demás tipos
            $is_voided = $row->state_type_id === '11';
            $amount = function ($value) use ($is_voided) {
                return number_format($is_voided ? 0 : (float) $value, 2, '.', '');
            };

            return [
                'id' => $row->id,
                'group_id' => null,
                'soap_type_id' => $row->soap_type_id,
                'soap_type_description' => optional($row->soap_type)->description,
                'date_of_issue' => $row->date_of_issue->format('Y-m-d'),
                'date_of_due' => $row->date_of_due,

                'number' => $row->number_full,
                'customer_name' => optional($row->customer)->name,
                'customer_number' => optional($row->customer)->number,
                'client_direction' => optional($row->customer)->address ?? '',
                'currency_type_id' => $row->currency_type_id,
                'serie' => $row->series ?: $row->prefix,
                'series' => $row->series,
                'establishment_id' => $row->establishment_id,
                'establishment_description' => ReportPreloadHelper::getEstablishmentName($row),
                'alone_number' => $row->number ?: $row->id,
                'purchase_order' => null,
                'guides' => !empty($row->guides) ? (array) $row->guides : null,

                'total_exportation' => $amount($row->total_exportation),
                'total_exonerated' => $amount($row->total_exonerated),
                'total_unaffected' => $amount($row->total_unaffected),
                'total_free' => $amount($row->total_free),
                'total_taxed' => $amount($row->total_taxed),
                'total_igv' => $amount($row->total_igv),
                'total' => $amount($row->total),
                'total_isc' => $amount($row->total_isc),
                'total_charge' => $row->total_charge,

                'state_type_id' => $row->state_type_id,
                'state_type_description' => optional($row->state_type)->description,
                'document_type_description' => $document_type->description,
                'document_type_id' => $document_type->id,
                'affected_document' => null,
                'user_name' => $seller->name ?? '',
                'user_email' => $seller->email ?? '',

                'notes' => null,
                'quotation_number_full' => '',
                'sale_opportunity_number_full' => optional($row->sale_opportunity)->number_full ?? '',
                'web_platforms' => ReportPreloadHelper::getWebPlatforms($row),
                'items' => $row->items->transform(function ($row, $key) {
                    return [
                        'key' => $key + 1,
                        'id' => $row->id,
                        'description' => $row->item->description,
                        'quantity' => round($row->quantity, 2),
                    ];
                }),

                'agent_name' => null,
                'reference_data' => null,
                'plate_number' => null,

                // Columnas compartidas con comprobantes y notas de venta
                'time_of_issue' => $row->time_of_issue,
                'total_canceled' => null,
                'customer_region' => optional(optional($row->customer)->department)->description,
                'documents' => $row->documents->map(function ($document) {
                    return ['number_full' => $document->number_full];
                }),
                // Notas de venta generadas desde la cotización
                'note_sale' => $row->sale_notes->pluck('identifier')->implode(', '),
                'total_discount' => $amount($row->total_discount),
            ];
        });
    }
}
