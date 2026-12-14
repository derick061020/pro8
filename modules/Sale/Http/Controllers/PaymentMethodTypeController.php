<?php

namespace Modules\Sale\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;
use App\Services\Crud\PaymentMethodTypeCrudService;
use Modules\Sale\Http\Resources\PaymentMethodTypeCollection;
use App\Models\Tenant\PaymentMethodType;
use Exception;
use Modules\Sale\Http\Requests\PaymentMethodTypeRequest;

class PaymentMethodTypeController extends Controller
{

    public function records(Request $request)
    {
        // "Credito" y "Contado" son condiciones que usa el sistema, no formas de
        // pago: no se listan ni se editan aqui.
        // Un medio sin uso no puede quedar activo, aunque venga asi de antes.
        PaymentMethodType::withoutUse()->where('is_active', true)->update(['is_active' => false]);

        $records = PaymentMethodType::ordered()->where('is_visible', true)->get();

        return new PaymentMethodTypeCollection($records);
    }


    public function record($id)
    {
        $record = PaymentMethodType::findOrFail($id);

        // is_credit va casteado a bool en el modelo y el selector usa 0/1: si
        // se devuelve el booleano, ninguna opcion casa y el campo muestra
        // "false" en lugar de "Contado".
        return [
            'id' => $record->id,
            'description' => $record->description,
            'is_credit' => (int) $record->is_credit,
            'number_days' => (int) $record->number_days,
            'goes_to_cash_drawer' => (bool) $record->goesToCashDrawer(),
            'destination_rule' => $record->getDestinationRule(),
            'use_for_income' => (bool) $record->use_for_income,
            'use_for_expense' => (bool) $record->use_for_expense,
            'logo_url' => $record->logo_url,
            'initials' => $record->initials,
            'monogram_color' => $record->monogram_color,
        ];
    }

    /**
     * Logotipo del metodo (ver PaymentMethodTypeCrudService::uploadLogo).
     */
    public function uploadLogo(Request $request, $id, PaymentMethodTypeCrudService $service)
    {
        $request->validate(['file' => 'required|image|mimes:jpeg,png,jpg,svg,webp|max:1024']);

        $record = $service->uploadLogo(PaymentMethodType::findOrFail($id), $request->file('file'));

        return ['success' => true, 'message' => 'Logotipo actualizado', 'logo_url' => $record->logo_url];
    }

    /**
     * Registrar o editar. Las reglas (codigo interno, credito, cajon, usos,
     * destino y conflicto de cuenta) viven en PaymentMethodTypeCrudService,
     * compartidas con la API (/api/payment-method-types).
     */
    public function store(PaymentMethodTypeRequest $request, PaymentMethodTypeCrudService $service)
    {
        $id = $request->input('id');
        $record = PaymentMethodType::firstOrNew(['id' => $id]);

        if ($message = $service->save($record, $request->all())) {
            return ['success' => false, 'message' => $message];
        }

        return [
            'success' => true,
            'message' => ($id)?'Método de pago editado con éxito':'Método de pago registrado con éxito',
        ];
    }

    public function destroy($id, PaymentMethodTypeCrudService $service)
    {
        try {
            $record = PaymentMethodType::findOrFail($id);

            if ($message = $service->delete($record)) {
                return ['success' => false, 'message' => $message];
            }

            return [
                'success' => true,
                'message' => 'Método de pago eliminado con éxito'
            ];

        } catch (Exception $e) {

            return ['success' => false,'message' => "Error inesperado, no se pudo eliminar el Método de pago "];

        }
    }

    /**
     * Guarda el orden de los métodos de pago según la lista reordenada.
     */
    public function setSortOrder(Request $request, PaymentMethodTypeCrudService $service)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required',
        ]);

        $service->setSortOrder($request->input('ids', []));

        return [
            'success' => true,
            'message' => 'Orden actualizado con éxito',
        ];
    }

}
