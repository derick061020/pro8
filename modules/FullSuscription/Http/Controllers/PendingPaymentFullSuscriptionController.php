<?php

namespace Modules\FullSuscription\Http\Controllers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\Person;
use App\Services\Crud\SubscriptionCrudService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\FullSuscription\Models\Tenant\SuscriptionOrder;
use Modules\FullSuscription\Models\Tenant\UserRelSuscriptionPlan;
use Modules\Payment\Models\PaymentConfiguration;

class PendingPaymentFullSuscriptionController extends Controller
{
    public function index()
    {
        return view('full_suscription::pending_payments.index');
    }

    public function tables()
    {
        $status_types = SuscriptionOrder::getStatusTypes();
        $message      = Configuration::first()->message_notify_to_suscription_orders;

        return [
            'status_types' => $status_types,
            'message'      => $message,
        ];
    }

    public function getMessage()
    {
        $message = Configuration::first()->message_notify_to_suscription_orders;

        return response()->json(['message' => $message]);
    }

    public function saveMessage(Request $request)
    {
        $request->validate([
            'message' => 'required|string',
        ]);

        $configuration = Configuration::first();
        $configuration->message_notify_to_suscription_orders = $request->input('message');
        $configuration->save();

        return response()->json(['success' => true]);
    }

    /**
     * Cambia el estado de la orden desde el panel. Marcar como pagada emite primero el
     * comprobante (cobro en efectivo a la caja abierta del usuario): si no se emite (caja
     * cerrada, sin serie...) la orden queda como estaba y se responde 422 con el motivo.
     */
    public function changeStatus(string $id, Request $request)
    {
        $order  = SuscriptionOrder::findOrFail($id);
        $status = (string) $request->input('status');

        if (!in_array($status, array_column(SuscriptionOrder::getStatusTypes(), 'value'), true)) {
            return response()->json(['success' => false, 'message' => 'Estado no válido.'], 422);
        }

        if ($status === SuscriptionOrder::STATUS_PAID) {
            try {
                $result = app(SubscriptionCrudService::class)->markOrderPaid($order);
            } catch (\Exception $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }

            $message = 'Orden pagada. ' . ($result['message'] ?? '');

            $suscription = $order->suscription;
            if ($suscription && $suscription->subscription_status === UserRelSuscriptionPlan::STATUS_PAUSED) {
                $message .= ' La suscripción está pausada: actívala en Suscripciones para que siga generando cobros.';
            }

            return response()->json(['success' => true, 'message' => trim($message)]);
        }

        $order->status = $status;
        $order->save();

        return response()->json(['success' => true, 'message' => 'Estado actualizado']);
    }

    /**
     * Resultado del checkout de la página de pago de la orden.
     *
     * El estado lo informa el navegador y no es confiable: nunca marca la orden como
     * pagada. Un pago informado como exitoso deja la orden pendiente hasta que el
     * administrador lo confirme en el panel; solo se registra un rechazo.
     *
     * TODO Fase 2: verificar el cargo con la pasarela (Izipay/Culqi/MercadoPago) en el
     * servidor y, si está aprobado, marcar la orden como pagada y emitir el comprobante.
     */
    public function changeStatusOrders(string $id, Request $request)
    {
        if (!auth()->check()) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
        }

        $validated = $request->validate([
            'status' => 'required',
        ]);

        // la orden es la de la ruta: order_id del checkout es "id-timestamp"
        $order = SuscriptionOrder::findOrFail($id);

        if ($order->status === SuscriptionOrder::STATUS_PAID) {
            return response()->json(['success' => true, 'message' => 'Este pago ya fue confirmado.']);
        }

        if ($this->returnStatusOrder((string) $validated['status']) === SuscriptionOrder::STATUS_REJECTED) {
            $order->status = SuscriptionOrder::STATUS_REJECTED;
            $order->count_rejected_payments += 1;
            $order->save();

            return response()->json(['success' => false, 'message' => 'El pago fue rechazado.']);
        }

        return response()->json([
            'success' => true,
            'pending_confirmation' => true,
            'message' => 'Recibimos tu pago; lo confirmaremos en breve.',
        ]);
    }

    public function viewOrder(Request $request, string $external_id)
    {
        $order = SuscriptionOrder::with('suscription', 'suscription.suscription_plan')
            ->where('external_id', $external_id)
            ->first();

        if (!$order) {
            return response()->json(['error' => 'Orden no encontrada'], 404);
        }

        $co      = Company::select('name', 'trade_name', 'number', 'logo')->first();
        $company = [
            'name' => $co->trade_name ?: $co->name,
            'ruc'  => $co->number,
            'logo' => $co->logo ? asset('storage/uploads/logos/' . $co->logo) : null,
        ];
        $public_key = PaymentConfiguration::GetPublicKey();
        $suscription = $order->suscription;
        $person = Person::where('id', $suscription->parent_customer_id)
                        ->orWhere('id', $suscription->customer_id)->first();

        return view('full_suscription::pending_payments.view-order', compact('order', 'company', 'public_key', 'suscription', 'person'));
    }

    public function sendNotify(Request $request)
    {
        $orderIds = $request->input('multipleIds');
        $orders   = SuscriptionOrder::whereIn('id', (array) $orderIds)->get();

        $sent   = 0;
        $errors = [];

        foreach ($orders as $order) {
            $result = $order->notification(['email']);

            if ($result['success']) {
                $sent++;
            } else {
                $errors[] = $result['message'];
            }
        }

        if ($sent === 0) {
            return response()->json([
                'success' => false,
                'message' => 'No se envió ninguna notificación. ' . implode(' ', $errors),
            ], 422);
        }

        $message = $sent === 1 ? 'Se envió 1 notificación.' : "Se enviaron {$sent} notificaciones.";
        if (!empty($errors)) {
            $message .= ' No se enviaron ' . count($errors) . ': ' . implode(' ', $errors);
        }

        return response()->json(['success' => true, 'message' => $message, 'errors' => $errors]);
    }

    public function sendNotifyOne(string $id)
    {
        $order  = SuscriptionOrder::findOrFail($id);
        $result = $order->notification(['email']);

        return response()->json($result, $result['success'] ? 200 : 422);
    }

    public function returnStatusOrder(string $status)
    {
            // Izipay y Culqi. Solo se usa para registrar rechazos: el pago lo confirma el panel
            // (TODO Fase 2: verificar el cargo con la pasarela)
        return match($status) {
                'venta_exitosa' => SuscriptionOrder::STATUS_PAID,
                'operacion_denegada' => SuscriptionOrder::STATUS_REJECTED,
                'PAID' => SuscriptionOrder::STATUS_PAID,
                default => SuscriptionOrder::STATUS_PENDING,
            };
    }
}
