<?php

namespace App\Models\Tenant;

use Modules\Finance\Models\GlobalPayment;
use Modules\Pos\Models\CashTransaction;

/**
 * App\Models\Tenant\Cash
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Tenant\CashDocument[] $cash_documents
 * @property-read int|null $cash_documents_count
 * @property-read CashTransaction|null $cash_transaction
 * @property-read mixed $currency_type_id
 * @property-read mixed $number_full
 * @property-read \Illuminate\Database\Eloquent\Collection|GlobalPayment[] $global_destination
 * @property-read int|null $global_destination_count
 * @property-read \Illuminate\Database\Eloquent\Collection|GlobalPayment[] $global_payments
 * @property-read int|null $global_payments_count
 * @property-read \App\Models\Tenant\User $user
 * @method static \Illuminate\Database\Eloquent\Builder|Cash newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Cash newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Cash query()
 * @method static \Illuminate\Database\Eloquent\Builder|Cash whereTypeUser()
 * @mixin \Eloquent
 */
class Cash extends ModelTenant
{
    // protected $with = ['cash_documents'];

    protected $table = 'cash';

    protected $fillable = [
        'user_id',
        // La sucursal donde estuvo el dinero. Se fija al abrir y no sigue al
        // usuario si luego lo cambian de sucursal.
        'establishment_id',
        'date_opening',
        'time_opening',
        'date_closed',
        'time_closed',
        'beginning_balance',
        'final_balance',
        'income',
        'state',
        'reference_number',
        'apply_restaurant',
        'closed_by_user_id',
        'closed_at',
        'counted_amount',
        'difference',
        'closing_notes',
        // Los billetes de dolar se cuentan en dolares.
        'beginning_balance_usd',
        'counted_amount_usd',
        'difference_usd',
    ];

    protected $casts = [
        'closed_at' => 'datetime',
        'counted_amount' => 'float',
        'difference' => 'float',
        'beginning_balance_usd' => 'float',
        'counted_amount_usd' => 'float',
        'difference_usd' => 'float',
    ];


    /**
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Usuario que ejecuto el cierre (no siempre es el vendedor de la caja).
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function establishment()
    {
        return $this->belongsTo(Establishment::class);
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function closed_by()
    {
        return $this->belongsTo(User::class, 'closed_by_user_id');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function cash_documents()
    {
        return $this->hasMany(CashDocument::class);
    }

    /**
     * @param $query
     *
     * @return null
     */
    public function scopeWhereTypeUser($query)
    {
        /** @var \App\Models\Tenant\User $user */
        $user = auth()->user();
        return ($user->type === 'seller') ? $query->where('user_id', $user->id) : null;
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\MorphMany
     */
    public function global_destination()
    {
        return $this->morphMany(GlobalPayment::class, 'destination');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\MorphToMany
     */
    public function global_payments()
    {
        return $this->morphToMany(GlobalPayment::class, 'destination');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\HasOne
     */
    public function cash_transaction()
    {
        return $this->hasOne(CashTransaction::class);
    }

    /**
     * @return string
     */
    public function getCurrencyTypeIdAttribute()
    {
        return 'PEN';
    }

    /**
     * @return string
     */
    public function getNumberFullAttribute()
    {

        if($this->cash_transaction){
            return "{$this->cash_transaction->description} - Caja chica POS".($this->reference_number ? ' N° '.$this->reference_number:'');
        }

        return '-';

    }

    public function scopeWhereActive($query)
    { 
        return $query->where([
            ['user_id', auth()->user()->id],
            ['state', true],
        ]);
    }

    public function cash_documents_credit()
    {
        return $this->hasMany(CashDocumentCredit::class);
    }


    /**
     *
     * Query base de pagos del módulo Hotel atribuidos a ESTA caja y que aún no
     * fueron facturados.
     *
     * Criterio de atribución: el pago de hotel tiene un global_payment con
     * destino = esta caja (igual que el resto de ingresos del sistema).
     *
     * El pago de hotel es la ÚNICA fuente de verdad del efectivo del módulo:
     * se cuentan todos (estén o no facturados). Para no duplicar, los
     * comprobantes ligados a un hotel_rent se EXCLUYEN del sumatorio de caja
     * (ver CashController::close, report_pdf y report_cash_excel), porque el
     * comprobante de hotel solo re-registra como pago del documento el dinero
     * que ya entró por el pago de hotel.
     *
     * Devuelve null si el módulo Hotel no está disponible.
     *
     * @return \Illuminate\Database\Eloquent\Builder|null
     */
    protected function hotelRentPaymentsBaseQuery()
    {
        $class = \Modules\Hotel\Models\HotelRentItemPayment::class;

        if (!class_exists($class)) {
            return null;
        }

        return $class::query()
            ->whereHas('global_payment', function ($q) {
                $q->where('destination_type', self::class)
                  ->where('destination_id', $this->id);
            });
    }


    /**
     *
     * Pagos del módulo Hotel (habitación / productos / adelantos) atribuidos a
     * esta caja y no facturados, con relaciones para mostrar en reportes.
     *
     * @return \Illuminate\Support\Collection
     */
    public function getHotelRentPaymentsData()
    {
        $query = $this->hotelRentPaymentsBaseQuery();

        if (!$query) {
            return collect();
        }

        return $query->with([
                        'payment_method_type:id,description',
                        'associated_record_payment.hotel_rent.customer',
                    ])
                    ->orderBy('date_of_payment')
                    ->get();
    }


    /**
     *
     * Ingreso neto (ingresos menos devoluciones/vueltos) de los pagos del
     * módulo Hotel atribuidos a esta caja.
     *
     * @return float
     */
    public function getHotelRentIncome()
    {
        $query = $this->hotelRentPaymentsBaseQuery();

        return $query ? (float) $query->sum('payment') : 0.0;
    }


    /**
     * 
     * Filtrar cajas del usuario que realiza la petición
     * 
     * Usado en:
     * caja - app
     *
     * @param  Builder $query
     * @param  string $input
     * @return Builder
     */
    public function scopeWhereFilterRecordsApi($query, $input)
    {
        // Filtro obligatorio primero: es el unico que puede usar indice
        // (user_id tiene indice por la foreign key).
        $query->where('user_id', auth()->id());

        $input = trim((string) $input);

        // Sin busqueda no se arma el bloque de LIKE. Es el caso habitual del
        // listado y antes igual comparaba cadena por cadena en cada fila con
        // un '%%' que siempre daba verdadero.
        if ($input === '') {
            return $query;
        }

        return $query->where(function ($q) use ($input) {
            $q->where('reference_number', 'like', "%{$input}%");

            // income es decimal(12,4): el LIKE obligaba a convertir la columna a
            // texto fila por fila y anulaba su indice. Solo tiene sentido
            // compararlo cuando lo buscado es un numero.
            if (is_numeric($input)) {
                $q->orWhere('income', $input);
            }
        });
    }

        
    /**
     * 
     * Obtener datos para api (app)
     *
     * @return array
     */
    public function getApiRowResource()
    {
        // Mientras la caja está abierta, income/final_balance persistidos están en 0
        // (solo se calculan al cerrar). Para la app calculamos los montos al vuelo.
        // Si está cerrada, reutilizamos lo persistido para no recalcular en cada fila.
        if ($this->state) {
            $current_totals = $this->getCurrentTotals();
            $current_income = $current_totals['income'];
            $current_final_balance = $current_totals['final_balance'];
        } else {
            $current_income = (float) $this->income;
            $current_final_balance = (float) $this->final_balance;
        }

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'user_name' => $this->user->name,
            'date_opening' => $this->date_opening,
            'time_opening' => $this->time_opening,
            'opening' => "{$this->date_opening} {$this->time_opening}",
            'date_closed' => $this->date_closed,
            'time_closed' => $this->time_closed,
            'closed' => !$this->state ? "{$this->date_closed} {$this->time_closed}" : null,
            'beginning_balance' => (float) $this->beginning_balance,
            'final_balance' => (float) $this->final_balance,
            'income' => (float) $this->income,
            'current_income' => $current_income,
            'current_final_balance' => $current_final_balance,
            'state' => (bool) $this->state,
            'state_description' => $this->state_description,
            'reference_number' => $this->reference_number,
        ];
    }


    /**
     *
     * Montos actuales de la caja.
     *
     * Antes esto eran seis agregados SQL propios que decidian por su cuenta que
     * entra a caja, y no coincidian ni con el cierre ni con el reporte. Ahora
     * leen del libro, que es el unico lugar donde esa decision esta escrita.
     *
     * @return array{income: float, final_balance: float}
     */
    public function getCurrentTotals()
    {
        $ledger = app(\App\Services\Tenant\CashLedger::class);
        // El listado y el cierre deben decir lo mismo: si falta un movimiento,
        // se repone aqui tambien y no solo al imprimir.
        $ledger->reconcile($this);
        $balance = $ledger->balance($this);

        return [
            // El saldo inicial ya es un movimiento del libro, asi que
            // expected_cash es directamente el efectivo que deberia haber.
            'income' => round($balance['expected_cash'] - (float) $this->beginning_balance, 2),
            'final_balance' => $balance['expected_cash'],
            'beyond_pen_cash' => $this->beyondPenCash($balance),
        ];
    }


    /**
     * Todo lo que no es efectivo en soles, convertido a soles: tarjeta,
     * transferencia, billetera y los dolares del cajon.
     *
     * @return float
     */
    public function getBeyondPenCash()
    {
        return $this->beyondPenCash(app(\App\Services\Tenant\CashLedger::class)->balance($this));
    }


    private function beyondPenCash(array $balance)
    {
        $foreign_cash = collect($balance['cash_by_currency'])->except('PEN')->sum('expected_pen');

        return round($foreign_cash + $balance['other_income'] - $balance['other_egress'], 2);
    }


    /**
     * Movimientos de esta caja, del mas reciente al mas antiguo.
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function cash_movements()
    {
        return $this->hasMany(CashMovement::class);
    }


    /**
     *
     * @return string
     */
    public function getStateDescriptionAttribute()
    {
        return ($this->state) ? 'Aperturada':'Cerrada';
    }


    /**
     * Se cerro declarando cuanto efectivo habia realmente en el cajon.
     *
     * @return bool
     */
    public function hasArqueo()
    {
        return !$this->state && $this->counted_amount !== null;
    }


    /**
     * Sobrante, faltante o cuadrada. Null si se cerro sin contar.
     *
     * @return string|null
     */
    public function getDifferenceLabelAttribute()
    {
        if (!$this->hasArqueo()) {
            return null;
        }

        $difference = round((float) $this->difference, 2);

        if ($difference > 0) {
            return 'Sobrante';
        }

        return $difference < 0 ? 'Faltante' : 'Cuadrada';
    }


    /**
     * Si se declararon los dolares contados al cerrar.
     *
     * @return bool
     */
    public function hasArqueoUsd()
    {
        return !$this->state && $this->counted_amount_usd !== null;
    }

    /**
     * Sobrante, faltante o cuadrada. Null si se cerro sin contar.
     *
     * @return string|null
     */
    public function getDifferenceUsdLabelAttribute()
    {
        if (!$this->hasArqueoUsd()) {
            return null;
        }

        $difference = round((float) $this->difference_usd, 2);

        if ($difference > 0) {
            return 'Sobrante';
        }

        return $difference < 0 ? 'Faltante' : 'Cuadrada';
    }

        
    /**
     * 
     * Se agrega scope polimorfico para filtrar destino en global payment
     *
     * @param  Builder $query
     * @return Builder
     */
    public function scopeWithBankIfExist($query)
    {
        return $query;
    }

    
    /**
     * 
     * Obtener relaciones necesarias o aplicar filtros para reporte pagos - finanzas
     *
     * @param  Builder $query
     * @return Builder
     */
    public function scopeFilterRelationsGlobalPayment($query)
    {
        return $query->with([
                        'cash_transaction'
                    ]);
    }

    
}
