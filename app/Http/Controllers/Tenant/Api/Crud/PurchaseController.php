<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Resources\Tenant\Api\Crud\PurchaseResource;
use App\Models\Tenant\Purchase;
use App\Services\Crud\PurchaseCrudService;
use Illuminate\Http\Request;

/**
 * Compras: ver, editar (solo datos que no mueven stock ni dinero), anular y
 * eliminar. El listado y el alta ya existen (/api/purchases/records,
 * /api/purchases/records-scroll, POST /api/purchases).
 *
 * Permisos del usuario, igual que el listado web: edit_purchase,
 * annular_purchase y delete_purchase; eliminar solo una compra anulada.
 *
 * La edición completa del web (ítems, lotes, insumos, pagos y cuotas) se deja
 * fuera: reemplaza ítems y pagos y con ello el kardex, el costo promedio y el
 * libro de caja. Para corregir una compra se anula y se registra otra.
 */
class PurchaseController extends CrudController
{
    private const RELATIONS = ['state_type', 'document_type', 'items', 'purchase_payments.payment_method_type', 'purchase_payments.global_payment.destination'];

    /** @var PurchaseCrudService */
    private $service;

    public function __construct(PurchaseCrudService $service)
    {
        $this->service = $service;
    }

    public function show($id)
    {
        return $this->ok((new PurchaseResource($this->findScoped(Purchase::class, $id, self::RELATIONS)))->resolve());
    }

    public function update(Request $request, $id)
    {
        $this->requirePermission($request, 'edit_purchase', 'editar');
        $purchase = $this->findScoped(Purchase::class, $id);

        if ($purchase->state_type_id === '11') {
            return $this->fail('La compra está anulada y no se puede editar.', 409);
        }

        $data = $request->validate([
            'observation' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'date_of_due' => ['sometimes', 'nullable', 'date'],
        ]);

        $purchase->fill($data);
        $purchase->save();

        return $this->ok((new PurchaseResource($purchase->fresh(self::RELATIONS)))->resolve(), 'Compra actualizada');
    }

    /**
     * POST /api/purchases/{id}/void
     */
    public function void(Request $request, $id)
    {
        $this->requirePermission($request, 'annular_purchase', 'anular');
        $purchase = $this->findScoped(Purchase::class, $id);

        if ($message = $this->service->cannotVoid($purchase)) {
            return $this->fail($message, 409);
        }

        try {
            $this->service->void($purchase);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok((new PurchaseResource($purchase->fresh(self::RELATIONS)))->resolve(), 'Compra anulada con éxito');
    }

    public function destroy(Request $request, $id)
    {
        $this->requirePermission($request, 'delete_purchase', 'eliminar');
        $purchase = $this->findScoped(Purchase::class, $id);

        if ($purchase->state_type_id !== '11') {
            return $this->fail('Solo se puede eliminar una compra anulada. Anúlala primero.', 409);
        }

        try {
            $this->service->delete($purchase);
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok(['id' => (int) $id], 'Compra eliminada con éxito');
    }

    private function requirePermission(Request $request, string $permission, string $action): void
    {
        if (!$request->user()->{$permission}) {
            $this->abortWith("No tienes permiso para {$action} compras.", 403);
        }
    }
}
