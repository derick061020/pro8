<?php

    namespace App\Models\Tenant;

    use App\Models\Tenant\Catalogs\Cache\CachesCatalogQueries;
    use App\Models\Tenant\Catalogs\CurrencyType;
    use Hyn\Tenancy\Traits\UsesTenantConnection;
    use Illuminate\Database\Eloquent\Builder;
    use Illuminate\Database\Eloquent\Collection;
    use Illuminate\Database\Eloquent\Relations\BelongsTo;
    use Illuminate\Database\Eloquent\Relations\MorphMany;
    use Modules\Expense\Models\BankLoan;
    use Modules\Expense\Models\BankLoanItem;
    use Modules\Finance\Models\GlobalPayment;

    /**
     * Class App\Models\Tenant\BankAccount
     *
     * @property int                             $id
     * @property int                             $bank_id
     * @property string                          $description
     * @property string                          $number
     * @property string|null                     $cci
     * @property string                          $currency_type_id
     * @property int                             $status
     * @property float                           $initial_balance
     * @property bool                            $show_in_documents
     * @property Bank                            $bank
     * @property CurrencyType                    $currency_type
     * @mixin ModelTenant
     * @property-read Collection|GlobalPayment[] $global_destination
     * @property-read int|null                   $global_destination_count
     * @package App\Models\Tenant
     * @method static Builder|BankAccount newModelQuery()
     * @method static Builder|BankAccount newQuery()
     * @method static Builder|BankAccount printShowInDocuments()
     * @method static Builder|BankAccount query()
     * @method static Builder|BankAccount selectIdDescription()
     */
    class BankAccount extends ModelTenant
    {
        use CachesCatalogQueries;

        protected $catalogCacheTtl = 3600;

        use UsesTenantConnection;

        public $timestamps = false;
        protected $casts = [
            'bank_id' => 'int',
            'status' => 'int',
            'initial_balance' => 'float',
            'show_in_documents' => 'bool',
            'receives_income' => 'bool',
            'allows_payments' => 'bool',
        ];

        /**
         * Tipo de cuenta: donde queda el dinero y contra que se cuadra.
         *
         * Una pasarela (Niubiz, Izipay, Culqi, Mercado Pago) no es una forma de
         * pago sino un destino: el cliente paga con tarjeta y el dinero queda
         * ahi hasta que lo depositan, dias despues y neto de comision.
         */
        public const TYPE_BANK = 'bank';
        public const TYPE_GATEWAY = 'gateway';
        public const TYPE_WALLET = 'wallet';
        /**
         * La tarjeta de la empresa es el espejo de la pasarela: no guarda
         * dinero, guarda lo gastado que todavia no ha salido. No lleva saldo;
         * se cuadra contra el estado de cuenta, igual que la pasarela contra la
         * liquidacion del operador.
         *
         * Es distinta de la tarjeta con la que paga el cliente: esa es suya y
         * su dinero llega a la pasarela.
         */
        public const TYPE_CARD = 'card';

        public const TYPES = [
            self::TYPE_BANK => 'Cuenta bancaria',
            self::TYPE_GATEWAY => 'Pasarela de pago',
            self::TYPE_WALLET => 'Billetera digital',
            self::TYPE_CARD => 'Tarjeta de la empresa',
        ];

        /** Contra que se contrasta cada tipo. */
        public const TYPE_RECONCILES_WITH = [
            self::TYPE_BANK => 'Con el estado de cuenta del banco',
            self::TYPE_GATEWAY => 'Con la liquidación del operador (llega neta de comisión)',
            self::TYPE_WALLET => 'Con la aplicación de la billetera',
            self::TYPE_CARD => 'Con el estado de cuenta de la tarjeta',
        ];

        /**
         * Que sabe hacer cada tipo, por defecto. El usuario puede cambiarlo:
         * hay negocios que pagan desde el saldo de Mercado Pago.
         *
         * [recibe cobros, permite pagos]
         */
        public const TYPE_DEFAULT_USES = [
            self::TYPE_BANK => [true, true],
            self::TYPE_WALLET => [true, true],
            self::TYPE_GATEWAY => [true, false],
            self::TYPE_CARD => [false, true],
        ];

        /** Los tipos que no guardan dinero propio: no se les lleva saldo. */
        public const TYPES_WITHOUT_BALANCE = [self::TYPE_CARD];

        protected $fillable = [
            'type',
            'bank_id',
            'logo',
            'description',
            'number',
            'currency_type_id',
            'cci',
            'status',
            'initial_balance',
            'show_in_documents',
            'establishment_id',
            'receives_income',
            'allows_payments',
        ];

        /**
         * @param Builder $query
         *
         * @return Builder
         */
        public function scopeSelectIdDescription($query)
        {
            $query->select(
                'id',
                'description'
            )->orderBy('description');
            return $query;
        }

        /**
         * @return string
         */
        public function getAccountType()
        {
            return $this->type ?: self::TYPE_BANK;
        }

        /**
         * @return string
         */
        public function getAccountTypeLabel()
        {
            return self::TYPES[$this->getAccountType()] ?? self::TYPES[self::TYPE_BANK];
        }

        /**
         * @return string
         */
        public function getReconcilesWith()
        {
            return self::TYPE_RECONCILES_WITH[$this->getAccountType()] ?? '';
        }

        /**
         * Si esta cuenta puede recibir cobros.
         *
         * @return bool
         */
        public function receivesIncome()
        {
            return (bool) $this->receives_income;
        }

        /**
         * Si desde esta cuenta se puede pagar.
         *
         * @return bool
         */
        public function allowsPayments()
        {
            return (bool) $this->allows_payments;
        }

        /**
         * Si esta cuenta se ve en una sucursal.
         *
         * Sin sucursal la cuenta es general: el BCP centralizado aparece en
         * todas. Con sucursal, solo en esa: el Culqi de cada local. Un usuario
         * sin sucursal ve todas, que es como funcionaba antes.
         *
         * @param  int|null $establishment_id
         * @return bool
         */
        public function isVisibleIn($establishment_id)
        {
            return $establishment_id === null
                || $this->establishment_id === null
                || (int) $this->establishment_id === (int) $establishment_id;
        }

        /**
         * @param  Builder $query
         * @param  int|null $establishment_id
         * @return Builder
         */
        public function scopeVisibleIn($query, $establishment_id)
        {
            if ($establishment_id === null) {
                return $query;
            }

            return $query->where(function ($query) use ($establishment_id) {
                $query->whereNull('establishment_id')->orWhere('establishment_id', $establishment_id);
            });
        }

        /**
         * @return string
         */
        public function getEstablishmentLabel()
        {
            return $this->establishment_id
                ? (optional($this->establishment)->description ?: 'Sucursal eliminada')
                : 'Todas';
        }

        /**
         * Para que sirve esta cuenta, en una palabra.
         *
         * @return string
         */
        public function getUsesLabel()
        {
            if ($this->receivesIncome() && $this->allowsPayments()) {
                return 'Cobros y pagos';
            }

            if ($this->allowsPayments()) {
                return 'Solo pagos';
            }

            return $this->receivesIncome() ? 'Solo cobros' : 'Sin uso';
        }

        /**
         * Si se le lleva saldo. La tarjeta de la empresa no: lo que hay ahi no
         * es dinero propio sino lo consumido pendiente de liquidar.
         *
         * @return bool
         */
        public function hasBalance()
        {
            return !in_array($this->getAccountType(), self::TYPES_WITHOUT_BALANCE, true);
        }

        /**
         * Valores por defecto de uso segun el tipo.
         *
         * @param  string|null $type
         * @return array  ['receives_income' => bool, 'allows_payments' => bool]
         */
        public static function defaultUsesFor($type)
        {
            [$receives, $pays] = self::TYPE_DEFAULT_USES[$type] ?? self::TYPE_DEFAULT_USES[self::TYPE_BANK];

            return ['receives_income' => $receives, 'allows_payments' => $pays];
        }

        /**
         * @param Builder $query
         * @return Builder
         */
        public function scopeReceivesIncome($query)
        {
            return $query->where('receives_income', true);
        }

        /**
         * @param Builder $query
         * @return Builder
         */
        public function scopeAllowsPayments($query)
        {
            return $query->where('allows_payments', true);
        }

        /**
         * Nombre para el reporte. Una pasarela o una billetera no tienen banco.
         *
         * @return string
         */
        public function getDestinationName()
        {
            if ($this->getAccountType() === self::TYPE_BANK && $this->bank) {
                return "{$this->bank->description} - {$this->description}";
            }

            return (string) $this->description;
        }

        /**
         * @return string|null
         */
        public function getLogoUrlAttribute()
        {
            if (!$this->logo) {
                return null;
            }

            return file_exists(public_path($this->logo)) ? asset($this->logo) : null;
        }

        /**
         * Monograma para cuando no hay logotipo.
         *
         * @return string
         */
        public function getInitialsAttribute()
        {
            $words = preg_split('/\s+/', trim((string) $this->description));

            if (count($words) > 1) {
                return mb_strtoupper(mb_substr($words[0], 0, 1).mb_substr($words[1], 0, 1));
            }

            return mb_strtoupper(mb_substr((string) $this->description, 0, 2));
        }

        /**
         * Color estable derivado del nombre, para que el monograma no parezca
         * aleatorio entre recargas.
         *
         * @return string
         */
        public function getMonogramColorAttribute()
        {
            $palette = ['#1a4f7a', '#6b3fa0', '#0f766e', '#a1521d', '#7c2d4a', '#37474f', '#155e75', '#5b4636'];

            return $palette[crc32(mb_strtolower((string) $this->description)) % count($palette)];
        }

        /**
         * Tipos de cuenta para el formulario.
         *
         * @return array
         */
        public static function accountTypes()
        {
            return collect(self::TYPES)->map(function ($label, $key) {
                return array_merge([
                    'id' => $key,
                    'description' => $label,
                    'reconciles_with' => self::TYPE_RECONCILES_WITH[$key],
                    // El formulario las precarga al elegir el tipo; el usuario
                    // puede cambiarlas.
                    'has_balance' => !in_array($key, self::TYPES_WITHOUT_BALANCE, true),
                ], self::defaultUsesFor($key));
            })->values()->all();
        }

        /**
         * @return BelongsTo
         */
        public function establishment()
        {
            return $this->belongsTo(Establishment::class);
        }

        /**
         * @return BelongsTo
         */
        public function bank()
        {
            return $this->belongsTo(Bank::class)->withDefault(function ($bank, $account) {
                $bank->description = $account->description ?? '';
            });
        }

        /**
         * @return BelongsTo
         */
        public function currency_type()
        {
            return $this->belongsTo(CurrencyType::class, 'currency_type_id');
        }

        /**
         * @return MorphMany
         */
        public function global_destination()
        {
            return $this->morphMany(GlobalPayment::class, 'destination')->with(['payment']);
        }

        /**
         * @param $value
         *
         * @return bool
         */
        public function getShowInDocumentsAttribute($value)
        {
            return $value ? true : false;
        }

        /**
         * Devuelve las cuentas bancarias o billeteras que esten activas (status 1) y
         * que deban imprimirse en los documentos (show_in_documents 1)
         *
         * @return Builder
         */
        public function scopePrintShowInDocuments($query)
        {
            return $query->where('status', 1)
                        ->where('show_in_documents', 1)
                        ->where(function ($q) {
                            $q->whereNull('type')
                              ->orWhereIn('type', [self::TYPE_BANK, self::TYPE_WALLET]);
                        });
        }

        /**
         * Cuentas que se imprimen en los PDF: cuentas bancarias con banco y
         * billeteras digitales (Yape, Plin). Las pasarelas o tarjetas de la
         * empresa no se imprimen en comprobantes.
         *
         * @param  Builder $query
         * @return Builder
         */
        public function scopeOnlyBanks($query)
        {
            return $query->where(function ($q) {
                $q->where(function ($sub) {
                    $sub->where(function ($typeQuery) {
                        $typeQuery->whereNull('type')->orWhere('type', self::TYPE_BANK);
                    })->whereNotNull('bank_id');
                })->orWhere('type', self::TYPE_WALLET);
            });
        }

        /**
         * @param  Builder $query
         * @return Builder
         */
        public function scopeOfType($query, $type)
        {
            return $query->where('type', $type);
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function bank_loan()
        {
            return $this->hasMany(BankLoan::class);
        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasManyThrough
         */
        public function bank_loan_items(){
            return $this->hasManyThrough(
                BankLoanItem::class,
                BankLoan::class,
                'bank_account_id',
                // Antes 'id': unia bank_loan_items.id = bank_loans.id y tomaba
                // los items de otro prestamo.
                'bank_loan_id'

            )->whereIn('bank_loans.state_type_id', ['01', '03', '05', '07', '13']);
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
            return $query->with(['bank']);
        }


        /**
         *
         * Filtro de busqueda para api (app)
         *
         * @param  Builder $query
         * @param  string|null $input
         * @return Builder
         */
        public function scopeWhereFilterRecordsApi($query, $input)
        {
            if($input === null || $input === '') return $query;

            return $query->where(function($q) use($input){
                $q->where('description', 'like', "%{$input}%")
                    ->orWhere('number', 'like', "%{$input}%")
                    ->orWhere('cci', 'like', "%{$input}%")
                    ->orWhereHas('bank', function($b) use($input){
                        $b->where('description', 'like', "%{$input}%");
                    });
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
            return [
                'id' => $this->id,
                'bank_id' => $this->bank_id,
                'bank_description' => optional($this->bank)->description,
                'description' => $this->description,
                'number' => $this->number,
                'cci' => $this->cci,
                'currency_type_id' => $this->currency_type_id,
                'currency_type_description' => optional($this->currency_type)->description,
                'status' => (int) $this->status,
                'initial_balance' => (float) $this->initial_balance,
                'show_in_documents' => (bool) $this->show_in_documents,
                'establishment_id' => $this->establishment_id,
                'establishment_description' => optional($this->establishment)->description,
            ];
        }


    }
