<?php
namespace App\Http\Controllers\Tenant;

use App\Exports\CashProductExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\CashRequest;
use App\Http\Resources\Tenant\CashCollection;
use App\Http\Resources\Tenant\CashResource;
use App\Models\Tenant\Cash;
use App\Models\Tenant\CashDocument;
use App\Models\Tenant\Company;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\DocumentItem;
use App\Models\Tenant\PaymentMethodType;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\SaleNoteItem;
use App\Models\Tenant\SaleNote;
use App\Models\Tenant\Document;
use App\Models\Tenant\User;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Pos\Models\CashTransaction;
use App\Models\Tenant\CashDocumentCredit;
use Modules\Finance\Models\Income;
use App\CoreFacturalo\Helpers\Template\ReportHelper;
use Modules\CashReport\Services\Builders\ProductsBuilder;
use Modules\CashReport\Services\CashReportRenderer;
use App\Services\Tenant\CashLedger;
use Carbon\Carbon;
use Modules\Restaurant\Models\RestaurantTable;
use Modules\Restaurant\Models\RestaurantTableEnv;
use App\Models\Tenant\CashDocumentPayment;


/**
 * Class CashController
 *
 * @package App\Http\Controllers\Tenant
 * @mixin  Controller
 */
class CashController extends Controller
{

    use FinanceTrait;

    const SELLER_NO_CASH_COUNT_MESSAGE = 'El arqueo de su caja es automático: ciérrela sin contar el efectivo.';

    const AUTO_CASH_COUNT_NOTE = 'Arqueo automático: el vendedor cerró sin contar el efectivo y se registró el teórico como contado.';

    public function index()
    {
        return view('tenant.cash.index');
    }

    public function columns()
    {
        return [
            'income' => 'Ingresos',
            'user' => 'Vendedor',
        ];
    }

    public function records(Request $request)
    {
        $query = Cash::withOut(['cash_documents'])
                ->with(['user', 'closed_by'])
                ->whereTypeUser();
                
        if ($request->column == 'user') {   
            $query->whereHas('user', function($q) use($request) {
                $q->where('name', 'like', "%{$request->value}%");
            });
        } elseif (!empty($request->column)) {
            $query->where($request->column, 'like', "%{$request->value}%");
        }
    
        $query->orderBy('date_opening', 'DESC')
                ->orderBy('time_opening','desc');

        return new CashCollection($query->paginate(config('tenant.items_per_page')));
    }

    public function create()
    {
        return view('tenant.items.form');
    }

    public function tables()
    {
        $user = auth()->user();
        $type = $user->type;
        $users = array();

        switch($type)
        {
            case 'admin':
                $users = User::where('type', 'seller')->get();
                $users->push($user);
                break;
            case 'seller':
                $users = User::where('id', $user->id)->get();
                break;
        }

        // El saldo inicial en dolares solo se pide si la empresa cobra en dolares.
        $usd_active = self::usdActive();

        return compact('users', 'user', 'usd_active');
    }

    public function opening_cash()
    {

        $cash = Cash::where([['user_id', auth()->user()->id],['state', true]])->first();

        return compact('cash');
    }
    
    /**
     * 
     * Usado en:
     * CashController - App
     *
     * @param  int $user_id
     * @return array
     */
    public function opening_cash_check($user_id)
    {
        $cash = Cash::where([['user_id', $user_id],['state', true]])->first();
        return compact('cash');
    }

    
    /**
     * 
     * Usado en:
     * CashController - App
     *
     * @param  int $id
     * @return array
     */
    public function record($id)
    {
        $record = new CashResource(Cash::findOrFail($id));

        return $record;
    }
    
    
    /**
     * 
     * Usado en:
     * CashController - App
     *
     * @param  CashRequest $request
     * @return array
     */
    public function store(CashRequest $request) {

        $id = $request->input('id');
        $cashId = 0;
        $notFound = false;
        $alreadyOpen = false;
        $blocked = null;


        DB::connection('tenant')->transaction(function () use ($id, $request,&$cashId,&$notFound,&$alreadyOpen,&$blocked) {
            $user_id = $request->input('user_id');

            if($user_id == 0){
                $user_id = auth()->user()->id;
                $request->merge(['user_id' => auth()->user()->id]);
            }

            if (!$id) {
                // Apertura. Si el usuario ya tiene una caja activa NO se toca: antes se
                // reutilizaba y el fill() le reescribia el saldo inicial y le movia la
                // hora de apertura al momento actual, lo que ademas expulsaba del saldo
                // los ingresos anteriores a esa hora. Un doble clic alteraba una caja
                // con ventas ya registradas.
                $cash = Cash::where('user_id', $user_id)
                        ->where('state', true)
                        ->first();

                if ($cash) {
                    $alreadyOpen = true;
                    $cashId = $cash->id;
                    return;
                }

                $cash = new Cash;
            } else {
                // Edición: la caja debe existir, no se crea una nueva
                $cash = Cash::find($id);

                if (!$cash) {
                    $notFound = true;
                    return;
                }

                // Una caja cerrada ya tiene su arqueo: cambiarle el saldo
                // inicial o reabrirla reescribe un cierre que alguien firmo.
                if (!$cash->state) {
                    $blocked = 'La caja está cerrada y su arqueo no puede cambiar. Si hubo un error, corrígelo en la caja abierta.';
                    return;
                }

                // Reasignar la caja a alguien que ya tiene una abierta dejaria a
                // ese usuario con dos turnos y los cobros caerian en cualquiera.
                if ($user_id != $cash->user_id && Cash::where('user_id', $user_id)->where('state', true)->exists()) {
                    $blocked = 'Ese usuario ya tiene una caja aperturada. Ciérrala antes de asignarle otra.';
                    return;
                }
            }

            // El estado solo cambia al cerrar, y las fechas al aperturar.
            $cash->fill($request->except(['state', 'date_opening', 'time_opening', 'date_closed', 'time_closed', 'final_balance', 'income', 'counted_amount', 'difference', 'closed_by_user_id', 'closed_at']));

            // Una pantalla que no manda dolares no los borra: se conserva lo que
            // habia, y una caja nueva sin dolares arranca en cero.
            $cash->beginning_balance_usd = (float) ($request->input('beginning_balance_usd') ?? $cash->beginning_balance_usd ?? 0);

            if(!$id){
                $cash->state = true;
                $cash->date_opening = date('Y-m-d');
                $cash->time_opening = date('H:i:s');
            }

            $cash->save();
            $cashId = $cash->id;
            $this->createCashTransaction($cash, $request);

        });

        if ($notFound) {
            return [
                'success' => false,
                'message' => 'Caja no encontrada',
            ];
        }

        if ($blocked) {
            return [
                'success' => false,
                'message' => $blocked,
            ];
        }

        if ($alreadyOpen) {
            // La app (api/cash/open) espera success como en main, donde se
            // reutilizaba la caja: se devuelve la abierta, sin tocarla.
            if ($request->is('api/*')) {
                return [
                    'success' => true,
                    'message' => 'La caja ya se encontraba aperturada.',
                    'data' => [
                        'cash_id' => $cashId
                    ]
                ];
            }

            return [
                'success' => false,
                'message' => 'El vendedor ya tiene una caja aperturada. Ciérrala antes de abrir otra, o edítala si necesitas corregir el saldo inicial.',
                'data' => [
                    'cash_id' => $cashId
                ]
            ];
        }


        return [
            'success' => true,
            'message' => ($id)?'Caja actualizada con éxito':'Caja aperturada con éxito',
            'data' => [
                'cash_id' => $cashId
            ]
        ];

    }


    public function createCashTransaction($cash, $request){

        $this->destroyCashTransaction($cash);

        $data = [
            'date' => date('Y-m-d'),
            'description' => 'Saldo inicial',
            'payment_method_type_id' => '01',
            'payment' => $request->beginning_balance,
            'payment_destination_id' => 'cash',
            'user_id' => $request->user_id,
        ];

        $cash_transaction = $cash->cash_transaction()->create($data);

        $this->createGlobalPaymentTransaction($cash_transaction, $data);

    }

    
    /**
     * 
     * Usado en:
     * CashController - App
     *
     * @param  int $id
     * @return array
     */
    public function close($id, Request $request = null) {

        $request = $request ?: request();
        $cash = Cash::find($id);

        if(!$cash){
            return [
                'success' => false,
                'message' => 'Caja no encontrada',
            ];
        }

        if(!$cash->state){
            return [
                'success' => false,
                'message' => 'La caja ya se encuentra cerrada.',
            ];
        }

        // Web, API, app movil y restaurante cierran por aqui. Si el vendedor
        // no hace arqueo, cierra igual y el conteo se toma del teorico (lo
        // decide el administrador); lo que mande la pantalla se ignora.
        $auto_count = Configuration::sellerCashRestricted('seller_does_cash_count');

        if($message = $this->getClosingBlockerMessage($cash)){
            return [
                'success' => false,
                'message' => $message,
            ];
        }

        // El arqueo es lo que convierte un saldo calculado en un saldo auditado.
        // Es opcional a nivel de API para no romper la app movil, pero cuando no
        // viene la caja queda marcada como cerrada sin contar.
        $counted_amount = $request->filled('counted_amount') ? (float) str_replace(',', '.', $request->input('counted_amount')) : null;
        // Los dolares se cuentan en dolares. Opcional, como el conteo en soles.
        $counted_amount_usd = $request->filled('counted_amount_usd') ? (float) str_replace(',', '.', $request->input('counted_amount_usd')) : null;
        $closing_notes = $request->input('closing_notes');

        if ($auto_count) {
            $counted_amount = $counted_amount_usd = null;
            $closing_notes = self::AUTO_CASH_COUNT_NOTE;
        }

        return DB::connection('tenant')->transaction(function () use ($id, $counted_amount, $closing_notes, $counted_amount_usd, $auto_count) {

            // Se relee bloqueando la fila: dos cierres simultaneos (web y app)
            // recalculaban y se pisaban el saldo el uno al otro.
            $cash = Cash::lockForUpdate()->find($id);

            if(!$cash || !$cash->state){
                return [
                    'success' => false,
                    'message' => 'La caja ya se encuentra cerrada.',
                ];
            }

            return $this->applyClose($cash, $counted_amount, $closing_notes, $counted_amount_usd, $auto_count);

        });

    }


    /**
     *
     * Motivo por el que la caja no puede cerrarse, o null si puede.
     *
     * @param  Cash $cash
     * @return string|null
     */
    private function getClosingBlockerMessage(Cash $cash)
    {
        // Las mesas solo bloquean el cierre de una caja de restaurante. Antes la
        // consulta era global y sin condiciones: una sola mesa ocupada dejaba sin
        // poder cerrar a todas las cajas del tenant, usara o no el modulo.
        // apply_restaurant solo lo marca la API: la caja web del restaurante no
        // lo lleva, asi que tambien cuenta el modulo del usuario de la caja.
        $is_restaurant = $cash->apply_restaurant
            || (bool) optional($cash->user)->searchModule('restaurant_app');

        if(!$is_restaurant){
            return null;
        }

        $pending_environments = RestaurantTable::where('status', 'notavailable')
            ->where('is_active', true)
            ->where('is_paid', false)
            ->pluck('environment');

        if ($pending_environments->isEmpty()) {
            return null;
        }

        $environments = RestaurantTableEnv::whereIn(
            'name',
            $pending_environments->filter()->unique()
        )->get()->keyBy('name');

        $pending_categories = [
            'tables' => false,
            'delivery' => false,
            'takeaway' => false,
        ];

        foreach ($pending_environments as $environment_name) {
            $environment = $environments->get($environment_name);

            if (!$environment || ($environment->is_delivery && $environment->is_takeaway)) {
                // Los entornos sin clasificacion valida conservan el bloqueo como mesa.
                $pending_categories['tables'] = true;
            } elseif ($environment->is_delivery) {
                $pending_categories['delivery'] = true;
            } elseif ($environment->is_takeaway) {
                $pending_categories['takeaway'] = true;
            } else {
                $pending_categories['tables'] = true;
            }
        }

        $messages = [];

        if ($pending_categories['tables']) {
            $messages[] = 'mesas con consumo pendiente de cobro';
        }

        if ($pending_categories['delivery']) {
            $messages[] = 'pedidos de delivery pendientes de cobro';
        }

        if ($pending_categories['takeaway']) {
            $messages[] = 'pedidos para llevar pendientes de cobro';
        }

        $last_message = array_pop($messages);
        $message = $messages
            ? implode(', ', $messages).' y '.$last_message
            : $last_message;

        return 'No se puede cerrar la caja: hay '.$message.'.';
    }


    /**
     *
     * Calcular y persistir el cierre. La caja ya viene validada y bloqueada.
     *
     * @param  Cash $cash
     * @return array
     */
    private function applyClose(Cash $cash, $counted_amount = null, $closing_notes = null, $counted_amount_usd = null, $auto_count = false)
    {

        // El saldo sale del libro de caja. Antes este metodo recorria los
        // cash_documents con su propia aritmetica, distinta de la del listado y
        // de la del reporte, y por eso lo que quedaba guardado al cerrar no
        // coincidia con lo que el cliente acababa de imprimir.
        $ledger = app(CashLedger::class);
        $ledger->reconcile($cash);
        $balance = $ledger->balance($cash);

        // Arqueo automatico: lo contado es el teorico, sin diferencia.
        if ($auto_count) {
            $counted_amount = (float) $balance['expected_cash'];
            $counted_amount_usd = (self::usdActive() || round((float) ($balance['expected_cash_usd'] ?? 0), 2) != 0)
                ? (float) ($balance['expected_cash_usd'] ?? 0)
                : null;
        }

        // Lo que la pantalla ya exige, tambien aqui: el conteo no puede ser
        // negativo y una diferencia sin explicacion no es un arqueo.
        if ($counted_amount !== null && $counted_amount < 0) {
            return ['success' => false, 'message' => 'El efectivo contado no puede ser negativo.'];
        }

        if ($counted_amount !== null
            && round($counted_amount - $balance['expected_cash'], 2) != 0
            && trim((string) $closing_notes) === '') {
            return ['success' => false, 'message' => 'Hay una diferencia entre el efectivo contado y el teórico. Explícala antes de cerrar.'];
        }

        // Lo mismo en dolares: la pantalla lo pedia, el servidor no.
        if ($counted_amount_usd !== null && $counted_amount_usd < 0) {
            return ['success' => false, 'message' => 'El efectivo contado en dólares no puede ser negativo.'];
        }

        if ($counted_amount_usd !== null
            && round($counted_amount_usd - $balance['expected_cash_usd'], 2) != 0
            && trim((string) $closing_notes) === '') {
            return ['success' => false, 'message' => 'Hay una diferencia en dólares entre lo contado y el teórico. Explícala antes de cerrar.'];
        }

        $cash->date_closed = date('Y-m-d');
        $cash->time_closed = date('H:i:s');
        $cash->final_balance = $balance['expected_cash'];
        $cash->income = round($balance['expected_cash'] - (float) $cash->beginning_balance, 2);
        $cash->counted_amount = $counted_amount !== null ? round($counted_amount, 2) : null;
        $cash->difference = $counted_amount !== null ? round($counted_amount - $balance['expected_cash'], 2) : null;
        $cash->counted_amount_usd = $counted_amount_usd !== null ? round($counted_amount_usd, 2) : null;
        $cash->difference_usd = $counted_amount_usd !== null
            ? round($counted_amount_usd - $balance['expected_cash_usd'], 2)
            : null;
        $cash->closing_notes = $closing_notes ?: null;
        $cash->state = false;
        $cash->closed_by_user_id = auth()->id();
        $cash->closed_at = now();
        $cash->save();

        return [
            'success' => true,
            'message' => $auto_count
                ? 'Caja cerrada. El arqueo se registró automáticamente.'
                : $this->closingMessage($cash),
            'data' => array_merge($this->closingSummaryData($cash, $balance), [
                'counted_amount' => $cash->counted_amount,
                'difference' => $cash->difference,
                'difference_label' => $cash->difference_label,
                'counted_amount_usd' => $cash->counted_amount_usd,
                'difference_usd' => $cash->difference_usd,
                'difference_usd_label' => $cash->difference_usd_label,
            ]),
        ];

    }


    /**
     * Mensaje del cierre. Un faltante no se anuncia como un exito sin mas.
     *
     * @param  Cash $cash
     * @return string
     */
    private function closingMessage(Cash $cash)
    {
        if (!$cash->hasArqueo()) {
            return 'Caja cerrada sin arqueo. No se registró el efectivo contado.';
        }

        $parts = [];
        $difference = round((float) $cash->difference, 2);

        if ($difference != 0.0) {
            $parts[] = ($difference > 0 ? 'sobrante' : 'faltante').' de S/ '.number_format(abs($difference), 2);
        }

        if ($cash->hasArqueoUsd()) {
            $difference_usd = round((float) $cash->difference_usd, 2);

            if ($difference_usd != 0.0) {
                $parts[] = ($difference_usd > 0 ? 'sobrante' : 'faltante').' de $ '.number_format(abs($difference_usd), 2);
            }
        }

        return $parts
            ? 'Caja cerrada con '.implode(' y ', $parts).'.'
            : 'Caja cerrada y cuadrada.';
    }


    /**
     * Datos del arqueo para la pantalla de cierre y para la respuesta.
     *
     * @param  Cash $cash
     * @param  array $balance
     * @return array
     */
    private static function usdActive()
    {
        return \App\Models\Tenant\Catalogs\CurrencyType::where('id', 'USD')->where('active', true)->exists();
    }


    /**
     * @param  Cash $cash
     * @param  array $balance
     * @return array
     */
    private function closingSummaryData(Cash $cash, array $balance)
    {
        return [
            'cash_id' => $cash->id,
            'reference_number' => $cash->reference_number,
            'user' => optional($cash->user)->name,
            'opening' => "{$cash->date_opening} {$cash->time_opening}",
            'beginning_balance' => round((float) $cash->beginning_balance, 2),
            'cash_income' => round($balance['cash_income'] - $balance['opening_balance'], 2),
            'cash_egress' => $balance['cash_egress'],
            'expected_cash' => $balance['expected_cash'],
            // Se pide contar dolares si la empresa cobra en dolares o si en esta
            // caja hubo dolares, aunque despues se haya desactivado la moneda.
            'has_usd' => isset($balance['cash_by_currency']['USD'])
                || (float) $cash->beginning_balance_usd != 0.0
                || self::usdActive(),
            'beginning_balance_usd' => round((float) $cash->beginning_balance_usd, 2),
            'cash_income_usd' => $balance['cash_by_currency']['USD']['income'] ?? 0.0,
            'cash_egress_usd' => $balance['cash_by_currency']['USD']['egress'] ?? 0.0,
            'expected_cash_usd' => $balance['expected_cash_usd'],
            'other_means' => round($balance['other_income'] - $balance['other_egress'], 2),
            'movements' => \App\Models\Tenant\CashMovement::active()->where('cash_id', $cash->id)->count(),
        ];
    }


    /**
     * Resumen previo al cierre: lo que la pantalla de arqueo le muestra al
     * cajero antes de pedirle que cuente.
     *
     * @param  int $id
     * @return array
     */
    public function closing_summary($id)
    {
        $cash = Cash::find($id);

        if (!$cash) {
            return ['success' => false, 'message' => 'Caja no encontrada'];
        }

        // El resumen es el arqueo: si el vendedor no puede cerrar tampoco ve
        // el efectivo teorico por aqui.
        if (Configuration::sellerCashRestricted('seller_does_cash_count')) {
            return ['success' => false, 'message' => self::SELLER_NO_CASH_COUNT_MESSAGE];
        }

        $ledger = app(CashLedger::class);
        $ledger->reconcile($cash);
        $balance = $ledger->balance($cash);

        return [
            'success' => true,
            'blocker' => $cash->state ? $this->getClosingBlockerMessage($cash) : 'La caja ya se encuentra cerrada.',
            'data' => $this->closingSummaryData($cash, $balance),
        ];
    }

    /**
     * 
     * Usado en:
     * CashController - App
     * 
     * @param \Illuminate\Http\Request $request
     *
     * @return array
     */
    public function cash_document(Request $request)
    {
        $cash = Cash::where([
            ['user_id', auth()->id()],
            ['state', true],
        ])->firstOrFail();

        $isDocument = $request->document_id !== null;
        $documentModel = $isDocument ? Document::class : SaleNote::class;
        $documentField = $isDocument ? 'document_id' : 'sale_note_id';
        $paymentConditionField = $isDocument ? 'payment_condition_id' : 'payment_method_type_id';
        $creditCondition = $isDocument ? '02' : '09';

        $document = $documentModel::findOrFail((int) $request->$documentField);

        $isCredit = method_exists($document, 'isCreditSale')
            ? $document->isCreditSale()
            : $document->$paymentConditionField === $creditCondition;
        // Evitar duplicicdad si ya existe

        $cashDocumentCredit = $isCredit ? CashDocumentCredit::updateOrCreate([
            'cash_id' => $cash->id,
            $documentField => $document->id,
        ]) : null;
        
        // NOTA: Se esta colocando dentro de los eventos de los modelos para poder registrarlo en caja
        // Gracias al updateOrCreate la información que primero se creo dentro de evento del modelo, no duplicara la información sino solo
        // lo actualiza
        $cashDocument = $cash->cash_documents()->updateOrCreate([
            'document_id' => $request->document_id,
            'sale_note_id' => $request->sale_note_id,
            'quotation_id' => $request->quotation_id,
        ]);
        
        $document->payments->each(function($payment) use($cash,$isDocument,$cashDocument){
            CashDocumentPayment::updateOrCreate([
                'cash_id' => $cash->id,
                $isDocument ? 'document_payment_id' : 'sale_note_payment_id' => $payment->id,
                'cash_document_id' => optional($cashDocument)->id,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Venta con éxito',
        ]);
    }

    
    /**
     * 
     * Usado en:
     * CashController - App
     *
     * @param  int $id
     * @return array
     */
    public function destroy($id)
    {

        $data = DB::connection('tenant')->transaction(function () use ($id) {

            $cash = Cash::findOrFail($id);

            if(!$cash->state && $cash->hasArqueo()){
                return [
                    'success' => false,
                    'message' => 'La caja está cerrada con arqueo: es un registro auditable y no se elimina.'
                ];
            }

            $has_payments = $cash->global_destination()->where('payment_type', '!=', CashTransaction::class)->exists()
                || \App\Models\Tenant\CashDocumentPayment::where('cash_id', $cash->id)->exists()
                || \App\Models\Tenant\CashMovement::where('cash_id', $cash->id)
                    ->where('concept', '!=', \App\Models\Tenant\CashMovement::CONCEPT_OPENING_BALANCE)->exists();

            if($has_payments){
                return [
                    'success' => false,
                    'message' => 'No puede eliminar la caja: tiene cobros o pagos registrados.'
                ];
            }

            $this->destroyCashTransaction($cash);
            \App\Models\Tenant\CashMovement::where('cash_id', $cash->id)->delete();
            \App\Models\Tenant\CashDocument::where('cash_id', $cash->id)->delete();
            $cash->delete();

            return [
                'success' => true,
                'message' => 'Caja eliminada con éxito'
            ];

        });

        return $data;

    }


    public function destroyCashTransaction($cash){

        $ini_cash_transaction = $cash->cash_transaction;

        if($ini_cash_transaction){
            CashTransaction::find($ini_cash_transaction->id)->delete();
        }

    }


    /**
     * Legacy: el "Reporte general" de cabecera. Ahora es el consolidado del
     * día, que sale del libro de caja y coincide con cada cierre.
     */
    public function report_general(Request $request)
    {
        $request->merge(['action' => 'download']);

        return app(\Modules\CashReport\Http\Controllers\CashReportController::class)
            ->daily($request, app(\Modules\CashReport\Services\CashReportRenderer::class));
    }
    

    /**
     * Legacy (web y app móvil): productos PDF inline.
     * La lógica vive en Modules\CashReport.
     *
     * @param  int $id
     * @param  bool $is_garage
     */
    public function report_products($id, $is_garage = false)
    {
        $cash = Cash::findOrFail($id);
        $content = app(CashReportRenderer::class)->pdfContent($is_garage ? 'products_garage' : 'products', $cash);

        $temp = tempnam(sys_get_temp_dir(), 'cash_report_products');
        file_put_contents($temp, $content);

        return response()->file($temp, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="Reporte"'
        ]);
    }

    /**
     * Legacy web: productos Excel.
     *
     * @deprecated Usar cash-reports/generate/products/{cash}?format=excel
     */
    public function report_products_excel($id)
    {
        $cash = Cash::findOrFail($id);
        $renderer = app(CashReportRenderer::class);

        return $renderer->excelExport('products', $cash)->download($renderer->filename('products', $cash).'.xlsx');
    }

    /**
     * Compatibilidad: data del reporte de productos.
     */
    public function getDataReport($id, $is_garage = false)
    {
        return app(ProductsBuilder::class)->getDataReport($id, $is_garage);
    }


    public static function CalculeTotalOfCurency(
        $total = 0,
        $currency_type_id = 'PEN',
        $exchange_rate_sale = 1
    ) {
        if ($currency_type_id !== 'PEN') {
            $total = $total * $exchange_rate_sale;
        }
        return $total;
    }

    public static function getStateTypeId(){
        return [
            '01', //Registrado
            '03', // Enviado
            '05', // Aceptado
            '07', // Observado
            // '09', // Rechazado
            // '11', // Anulado
            '13' // Por anular
        ];
    }

    public static function FormatNumber($number = 0, $decimal = 2, $decimal_separador = '.', $miles_separador = '') {
        return number_format($number, $decimal, $decimal_separador, $miles_separador);
    }

    public static function getStringPaymentMethod($payment_id) {
        $payment_method = PaymentMethodType::find($payment_id);
        return (!empty($payment_method)) ? $payment_method->description : '';
    }


}
