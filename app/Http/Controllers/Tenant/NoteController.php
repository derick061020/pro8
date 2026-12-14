<?php
namespace App\Http\Controllers\Tenant;

use App\Helpers\CacheHelper;
use App\Http\Controllers\Controller;
use App\Models\Tenant\Document;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Item;
use Illuminate\Support\Facades\DB;

class NoteController extends Controller
{
    /**
     * Código interno del ítem de servicio usado en las notas de débito
     * por penalidad (motivo 13), creado por migración.
     */
    public const PENALTY_ITEM_INTERNAL_ID = 'PENALIDAD';

    /**
     * Código de barras del ítem "Producto manual" (ver partials/item.vue).
     */
    public const MANUAL_ITEM_BARCODE = 'VARIOUS_ITEM';

    public function create($document_id)
    {
        $document_affected = Document::find($document_id);
        $configuration = Configuration::first();

        return view('tenant.documents.note', compact('document_affected', 'configuration'));
    }

    /**
     * Nota de crédito o débito para un comprobante emitido en otro sistema: reutiliza el
     * formulario de notas sin comprobante relacionado. Los datos del comprobante
     * afectado se ingresan a mano y viajan en data_affected_document.
     */
    public function createExternal()
    {
        // las líneas de la nota externa son siempre "Producto manual"
        self::ensureManualItem();

        $document_affected = null;
        $is_external = true;
        $configuration = Configuration::first();

        return view('tenant.documents.note', compact('document_affected', 'is_external', 'configuration'));
    }

    /**
     * Ítem "Producto manual" (código de barras VARIOUS_ITEM) de la casilla "Producto
     * manual" del modal de productos: cada línea lleva la descripción digitada. Los
     * productos de un comprobante de otro sistema pueden no existir en el catálogo.
     *
     * Servicio (ZZ) gravado y con precio 0: no controla stock y el precio se digita
     * en cada línea. Si el tenant ya lo registró, no se toca.
     */
    public static function ensureManualItem()
    {
        if (Item::where('barcode', self::MANUAL_ITEM_BARCODE)->exists()) {
            return;
        }

        // insert directo, como el servicio Penalidad: text_filter se arma aquí
        DB::connection('tenant')->table('items')->insert([
            'description'                      => 'Producto manual',
            'name'                             => 'Producto manual',
            'internal_id'                      => 'PRODUCTO-MANUAL',
            'barcode'                          => self::MANUAL_ITEM_BARCODE,
            'text_filter'                      => 'Producto manual PRODUCTO-MANUAL ' . self::MANUAL_ITEM_BARCODE,
            'item_type_id'                     => '02', // Servicio
            'unit_type_id'                     => 'ZZ', // Servicio
            'currency_type_id'                 => 'PEN',
            'sale_unit_price'                  => 0.00,
            'purchase_unit_price'              => 0.00,
            'sale_affectation_igv_type_id'     => '10', // Gravado - Operación Onerosa
            'purchase_affectation_igv_type_id' => '10',
            'has_igv'                          => 1,
            'purchase_has_igv'                 => 1,
            'has_isc'                          => 0,
            'percentage_isc'                   => 0,
            'stock'                            => 0,
            'stock_min'                        => 0,
            'active'                           => 1,
            'is_set'                           => 0,
            'apply_store'                      => 0,
            'created_at'                       => now(),
            'updated_at'                       => now(),
        ]);

        // el insert directo no pasa por el observer de Item, que limpia la búsqueda
        // de productos en caché: sin esto seguiría respondiendo "no existe"
        CacheHelper::flush(['items_list']);
    }

    public function record($document_id)
    {
        $record = Document::find($document_id);

        return $record;
    }

    public function hasDocuments($document_id)
    {

        $record = Document::wherehas('affected_documents', function ($q) {
            $q->whereHas('document', function ($q) {
                $q->where('state_type_id', '05');
            });
        })->find($document_id);

        if($record){

            return [
                'success' => true,
                'data' => $record->affected_documents->transform(function($row, $key) {
                            return [
                                'id' => $row->id,
                                'document_id' => $row->document_id,
                                'document_type_description' => $row->document->document_type->description,
                                'description' => $row->document->number_full,
                            ];
                        })
            ];
            
        }

        return [
            'success' => false,
            'data' => []
        ];

    }

    /**
     * Devuelve el ítem de penalidad para preseleccionarlo en la nota de débito
     * con motivo 13, donde solo se debe ingresar el monto.
     */
    public function penaltyItem()
    {
        $item = Item::where('internal_id', self::PENALTY_ITEM_INTERNAL_ID)
                    ->where('item_type_id', '02')
                    ->whereIsActive()
                    ->first();

        if (!$item) {
            return [
                'success' => false,
                'message' => 'No se encontró el servicio "Penalidad". Regístrelo como servicio inafecto al IGV para emitir notas de débito por penalidad.',
            ];
        }

        return [
            'success' => true,
            'data' => [
                'id' => $item->id,
                'description' => $item->description,
            ],
        ];
    }


}
