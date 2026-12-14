<?php

    namespace App\Models\Tenant;

    use App\Models\Tenant\Catalogs\Cache\CachesCatalogQueries;
    use Illuminate\Database\Eloquent\Builder;
    use Illuminate\Database\Eloquent\Collection as CollectionAlias;
    use Modules\Finance\Models\IncomePayment;
    use Modules\Pos\Models\CashTransaction;
    use Modules\Sale\Models\ContractPayment;
    use Modules\Sale\Models\QuotationPayment;
    use Modules\Sale\Models\TechnicalServicePayment;
    use App\Models\Tenant\PurchaseSettlementPayment;

    /**
     * App\Models\Tenant\PaymentMethodType
     *
     * @property int                                                       $id
     * @property string                                                    $description
     * @property bool                                                      $has_card
     * @property-read CollectionAlias|CashTransaction[]                    $cash_transactions
     * @property-read int|null                                             $cash_transactions_count
     * @property-read CollectionAlias|ContractPayment[]                    $contract_payments
     * @property-read int|null                                             $contract_payments_count
     * @property-read CollectionAlias|\App\Models\Tenant\DocumentPayment[] $document_payments
     * @property-read int|null                                             $document_payments_count
     * @property-read CollectionAlias|\App\Models\Tenant\DocumentFee[]     $fee
     * @property-read int|null                                             $fee_count
     * @property-read CollectionAlias|IncomePayment[]                      $income_payments
     * @property-read int|null                                             $income_payments_count
     * @property-read CollectionAlias|\App\Models\Tenant\PurchasePayment[] $purchase_payments
     * @property-read int|null                                             $purchase_payments_count
     * @property-read CollectionAlias|QuotationPayment[]                   $quotation_payments
     * @property-read int|null                                             $quotation_payments_count
     * @property-read CollectionAlias|\App\Models\Tenant\SaleNotePayment[] $sale_note_payments
     * @property-read int|null                                             $sale_note_payments_count
     * @property-read CollectionAlias|TechnicalServicePayment[]            $technical_service_payments
     * @property-read int|null                                             $technical_service_payments_count
     * @method static Builder|PaymentMethodType credit()
     * @method static Builder|PaymentMethodType excludeMethodTypes($exclude_method_types_id = [])
     * @method static Builder|PaymentMethodType newModelQuery()
     * @method static Builder|PaymentMethodType newQuery()
     * @method static Builder|PaymentMethodType nonCredit()
     * @method static Builder|PaymentMethodType query()
     * @method static Builder|PaymentMethodType whereDescription($value)
     * @method static Builder|PaymentMethodType whereFilterPayments($params)
     * @method static Builder|PaymentMethodType whereHasCard($value)
     * @method static Builder|PaymentMethodType whereId($value)
     * @mixin \App\Models\Tenant\ModelTenant
     * @mixin \Eloquent
     */
    class PaymentMethodType extends ModelTenant
    {
        use CachesCatalogQueries;

        public $incrementing = false;
        public $timestamps = false;

        protected $exclude_method_types = [
            //'01', // Efectivo
            //'02', // Tarjeta de crédito
            //'03', // Tarjeta de débito
            //'04', // Transferencia
            //'05', // Factura a 30 días
            //'06', // Tarjeta crédito visa
            //'07', // Contado contraentrega
            //'08', // A 30 días
            //'09', // Crédito
            //'10', // Contado
        ];
        protected $fillable = [
            'id',
            'description',
            'sort_order',
            'logo',
            'has_card',
            'charge',
            'number_days',
            'is_credit',
            'is_cash',
            'is_active',
            'is_payment_medium',
            'goes_to_cash_drawer',
            'default_destination_id',
            'allowed_destination_type',
            'use_for_income',
            'use_for_expense',
            // Oculto del catalogo: condiciones reservadas por el sistema.
            'is_visible',
        ];

        /**
         * La marca viaja con el metodo a todas las pantallas: al cobrar se
         * reconoce antes por el logotipo que leyendo la descripcion.
         */
        protected $appends = [
            'logo_url',
            'initials',
            'monogram_color',
        ];

        protected $casts = [
            'is_credit' => 'bool',
            'is_cash' => 'bool',
            'is_active' => 'bool',
            'is_payment_medium' => 'bool',
            'goes_to_cash_drawer' => 'bool',
            'use_for_income' => 'bool',
            'use_for_expense' => 'bool',
            'is_visible' => 'bool',
        ];

        /**
         * Logotipo de la marca, o null si no tiene.
         *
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
         * Monograma para cuando no hay logotipo. Ninguna marca se aproxima con
         * un dibujo parecido: o esta el archivo oficial, o van las iniciales.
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
         * Color estable derivado del nombre, para que el monograma no cambie
         * entre recargas.
         *
         * @return string
         */
        public function getMonogramColorAttribute()
        {
            $palette = ['#1a4f7a', '#6b3fa0', '#0f766e', '#a1521d', '#7c2d4a', '#37474f', '#155e75', '#5b4636'];

            return $palette[crc32(mb_strtolower((string) $this->description)) % count($palette)];
        }

        /**
         * Primer codigo asignable. Del 01 al 10 no se reparten nunca.
         *
         * Esos diez tienen significado incrustado por todo el sistema: '01' es
         * efectivo en el calculo de vuelto, '04' transferencia, y sobre todo
         * ['05','08','09'] identifica "a credito" en nueve componentes, que es
         * lo que exime al cobro de tener destino. Un metodo nuevo que reciclara
         * uno de esos huecos se registraria sin destino y quedaria fuera del
         * arqueo, sin que nada avisara.
         */
        public const FIRST_ASSIGNABLE_ID = 11;

        /**
         * Siguiente codigo libre.
         *
         * El codigo es un identificador interno, no un catalogo de SUNAT: no
         * viaja en ningun XML ni se imprime en ningun comprobante. Por eso se
         * asigna solo y no se le pide al usuario.
         *
         * @return string|null  null si se agotaron los codigos de char(2)
         */
        public static function nextAvailableId()
        {
            $used = self::pluck('id')->all();

            for ($n = self::FIRST_ASSIGNABLE_ID; $n <= 99; $n++) {
                $id = str_pad($n, 2, '0', STR_PAD_LEFT);

                if (!in_array($id, $used, true)) {
                    return $id;
                }
            }

            return null;
        }

        /**
         * Ultima posicion del listado, para colocar lo nuevo al final.
         *
         * @return int
         */
        public static function nextSortOrder()
        {
            return ((int) self::max('sort_order')) + 10;
        }

        /**
         * Orden del catalogo. El codigo tiene huecos y no sirve para ordenar.
         *
         * @param  Builder $query
         * @return Builder
         */
        public function scopeOrdered($query)
        {
            return $query->orderBy('sort_order')->orderBy('id');
        }

        /**
         * Para que sirve este medio, en una palabra.
         *
         * @return string
         */
        public function getUsesLabel()
        {
            if (!$this->isPaymentMedium()) {
                return 'Condición de pago';
            }

            if ($this->use_for_income && $this->use_for_expense) {
                return 'Cobros y pagos';
            }

            if ($this->use_for_expense) {
                return 'Solo pagos';
            }

            return $this->use_for_income ? 'Solo cobros' : 'Sin uso';
        }

        /**
         *
         * @return bool
         */
        public function hasNoUse()
        {
            return $this->isPaymentMedium() && !$this->use_for_income && !$this->use_for_expense;
        }

        /**
         * @param  Builder $query
         * @return Builder
         */
        public function scopeWithoutUse($query)
        {
            return $query->where(function ($q) {
                $q->where('is_payment_medium', true)->orWhereNull('is_payment_medium');
            })->where(function ($q) {
                $q->where('use_for_income', false)->orWhereNull('use_for_income');
            })->where(function ($q) {
                $q->where('use_for_expense', false)->orWhereNull('use_for_expense');
            });
        }

        /**
         * @param  Builder $query
         * @return Builder
         */
        public function scopeForIncome($query)
        {
            return $query->where('use_for_income', true);
        }

        /**
         * @param  Builder $query
         * @return Builder
         */
        public function scopeForExpense($query)
        {
            return $query->where('use_for_expense', true);
        }

        /**
         * Si un codigo de metodo entra al cajon. Para el calculo del vuelto, que
         * antes solo reconocia el codigo '01'.
         *
         * @param  string|null $id
         * @return bool
         */
        public static function goesToDrawer($id)
        {
            if ($id === null || $id === '') {
                return false;
            }

            return (bool) optional(self::find((string) $id))->goesToCashDrawer();
        }

        public const CASH_PAYMENT_ID = '01';
        public const TRANSFER_PAYMENT_ID = '04';

        /**
         * Si el dinero de este medio entra al cajon.
         *
         * Es lo unico que el arqueo necesita saber del metodo. Donde se cuadra
         * lo que NO entra al cajon lo dice el destino, no el metodo: si el
         * dinero cae en tu Yape se cuadra con la app de Yape.
         *
         * @return bool
         */
        public function goesToCashDrawer()
        {
            return (bool) $this->goes_to_cash_drawer;
        }

        /**
         * Destino al que va este medio salvo que se indique otro.
         *
         * Yape apunta al Yape del negocio y al cobrar no hay que elegirlo. Los
         * metodos genericos ("Tarjeta de credito") no lo tienen porque pueden
         * liquidarse por Niubiz o por Izipay.
         *
         * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
         */
        public function default_destination()
        {
            return $this->belongsTo(BankAccount::class, 'default_destination_id');
        }

        /**
         * Texto del destino para el listado.
         *
         * @return string
         */
        public function getDestinationLabel()
        {
            // Una condicion de pago dice cuando se cobra, no por donde entra el
            // dinero: no tiene destino que mostrar.
            if (!$this->isPaymentMedium()) {
                return '—';
            }

            if ($this->goesToCashDrawer()) {
                return 'Caja';
            }

            if ($this->default_destination_id) {
                return optional($this->default_destination)->description ?: 'Cuenta eliminada';
            }

            // La misma cuenta para cobrar y pagar: el texto no habla de un lado.
            $types = [
                BankAccount::TYPE_BANK => 'Cualquier banco',
                BankAccount::TYPE_WALLET => 'Cualquier billetera',
                BankAccount::TYPE_GATEWAY => 'Cualquier pasarela',
                BankAccount::TYPE_CARD => 'Cualquier tarjeta de la empresa',
            ];

            return $types[$this->allowed_destination_type] ?? 'Se elige al registrar';
        }

        /**
         * El destino como un solo valor, para el formulario.
         *
         * any | type:<bank|wallet|gateway> | account:<id>
         *
         * @return string
         */
        public function getDestinationRule()
        {
            if ($this->default_destination_id) {
                return 'account:'.$this->default_destination_id;
            }

            return $this->allowed_destination_type ? 'type:'.$this->allowed_destination_type : 'any';
        }

        /**
         * Guardar ese valor unico en las dos columnas, sin que puedan quedar en
         * conflicto: o se fija una cuenta, o se restringe un tipo, o ninguna.
         *
         * @param  string|null $rule
         * @return void
         */
        public function applyDestinationRule($rule)
        {
            $this->default_destination_id = null;
            $this->allowed_destination_type = null;

            if (!$rule || $rule === 'any') {
                return;
            }

            [$kind, $value] = array_pad(explode(':', $rule, 2), 2, null);

            if ($kind === 'account') {
                // Un id inexistente reventaria contra la clave foranea: se
                // ignora y el metodo queda preguntando al cobrar.
                $this->default_destination_id = BankAccount::whereKey($value)->value('id');
            } elseif ($kind === 'type' && in_array($value, array_keys(BankAccount::TYPES), true)) {
                $this->allowed_destination_type = $value;
            }
        }

        /**
         * Tipo de cuenta al que puede ir este medio, o null si cualquiera.
         *
         * Una transferencia siempre llega a una cuenta bancaria; una tarjeta
         * puede liquidarse por varias pasarelas y ahi no se restringe.
         *
         * @return string|null
         */
        public function getAllowedDestinationType()
        {
            return $this->goesToCashDrawer() ? null : $this->allowed_destination_type;
        }

        /**
         * @return bool
         */
        public function allowsCashDestination()
        {
            return $this->goesToCashDrawer();
        }

        /**
         * Todo lo que no es efectivo llega a una cuenta: la del banco, la que
         * representa la billetera o la del operador de tarjetas.
         *
         * @return bool
         */
        public function allowsBankDestination()
        {
            return $this->isPaymentMedium() && !$this->goesToCashDrawer();
        }

        /**
         * Es un medio de pago (como se cobro) y no una condicion (cuando se
         * cobra).
         *
         * El catalogo mezcla ambas cosas: "Efectivo" o "Yape" dicen por donde
         * entro el dinero; "Contado" o "A 30 dias" no dicen nada sobre eso.
         *
         * @return bool
         */
        public function isPaymentMedium()
        {
            return $this->is_payment_medium === null ? true : (bool) $this->is_payment_medium;
        }

        /**
         * Condiciones de pago: plazo de cobro, no forma de cobro.
         *
         * @param  Builder $query
         * @return Builder
         */
        public function scopePaymentConditions($query)
        {
            return $query->active()->where('is_payment_medium', false);
        }

        /**
         * Metodos que se pueden usar para registrar un cobro.
         *
         * @param  Builder $query
         * @return Builder
         */
        public function scopeCollectable($query)
        {
            return $query->active()
                        ->where('is_credit', 0)
                        ->where('is_payment_medium', true);
        }

        /**
         * Devuelve los metodos de pago como standandar. Se pueden excluir elementos por $exclude_method_types_id
         *
         * //'01', // Efectivo
         * //'02', // Tarjeta de crédito
         * //'03', // Tarjeta de débito
         * //'04', // Transferencia
         * //'05', // Factura a 30 días
         * //'06', // Tarjeta crédito visa
         * //'07', // Contado contraentrega
         * //'08', // A 30 días
         * //'09', // Crédito
         * //'10', // Contado
         *
         * @param array $exclude_method_types_id Id de metodos a excluir
         *
         * @return CollectionAlias
         */
        public static function getPaymentMethodTypes($exclude_method_types_id = [])
        {
            return self::whereNotIn('id', $exclude_method_types_id)
                ->active()
                ->ordered()
                ->get()
                ->transform(function ($row) {
                    $row->id = (string)$row->id;
                    $row->number_days = (int)$row->number_days;
                    $row->has_card = (bool)$row->has_card;
                    $row->is_credit = (bool)$row->is_credit;
                    $row->has_card = (bool)$row->has_card;
                    $row->is_cash = (bool)$row->is_cash;
                    $row->is_active = (bool)$row->is_active;
                    $row->charge = (float)$row->charge;
                    $row->description = (string)$row->description;
                    // El frontend usa esto para filtrar los destinos.
                    $row->goes_to_cash_drawer = $row->goesToCashDrawer();
                    $row->default_destination_id = $row->default_destination_id;
                    $row->allowed_destination_type = $row->getAllowedDestinationType();
                    // Separa medios de condiciones: el catalogo trae ambos.
                    $row->is_payment_medium = $row->isPaymentMedium();
                    // Un mismo medio puede servir para cobrar, para pagar o
                    // para las dos cosas; el formulario filtra por esto.
                    $row->use_for_income = (bool) $row->use_for_income;
                    $row->use_for_expense = (bool) $row->use_for_expense;
                    return $row;
                });
        }

        /**
         * @return mixed
         */
        public function getDescription()
        {
            return $this->description;
        }

        /**
         * @param mixed $description
         *
         * @return PaymentMethodType
         */
        public function setDescription($description)
        {
            $this->description = $description;
            return $this;
        }

        /**
         * @return bool
         */
        public function isIsCash()
        {
            return (bool)$this->is_cash;
        }

        /**
         * @param int|bool $is_cash
         *
         * @return PaymentMethodType
         */
        public function setIsCash($is_cash = 0)
        {
            $this->is_cash = (bool)$is_cash;
            return $this;
        }

        /**
         * @return bool
         */
        public function isIsCredit()
        {
            return (bool)$this->is_credit;
        }

        /**
         * @param int|bool $is_cash
         *
         * @return PaymentMethodType
         */
        public function setIsCredit($is_credit = 0)
        {
            $this->is_credit = (bool)$is_credit;
            return $this;
        }

        /**
         * @param $query
         *
         * @return Builder
         */
        public function scopeNonCredit($query)
        {
            return $query->where('is_credit', 0);
        }

        /**
         * @param $query
         *
         * @return Builder
         */
        public function scopeCredit($query)
        {
            return $query->where('is_credit', 1);
        }

        /**
         * Devuelve los metodos de pago como standandar. Se pueden excluir elementos por $exclude_method_types_id
         *
         * @param       $query
         * @param array $exclude_method_types_id
         *
         * @return Builder
         */
        // public function scopeExcludeMethodTypes($query, $exclude_method_types_id = [])
        // {
        //     $exclude_method_types_id = array_merge($this->exclude_method_types, $exclude_method_types_id);
        //     return $query->whereNotIn('id', $exclude_method_types_id);
        // }

        public function document_payments()
        {
            return $this->hasMany(DocumentPayment::class, 'payment_method_type_id');
        }

        public function sale_note_payments()
        {
            return $this->hasMany(SaleNotePayment::class, 'payment_method_type_id');
        }

        public function purchase_payments()
        {
            return $this->hasMany(PurchasePayment::class, 'payment_method_type_id');
        }

        public function quotation_payments()
        {
            return $this->hasMany(QuotationPayment::class, 'payment_method_type_id');
        }

        public function contract_payments()
        {
            return $this->hasMany(ContractPayment::class, 'payment_method_type_id');
        }

        public function income_payments()
        {
            return $this->hasMany(IncomePayment::class, 'payment_method_type_id');
        }

        public function cash_transactions()
        {
            return $this->hasMany(CashTransaction::class, 'payment_method_type_id');
        }

        public function technical_service_payments()
        {
            return $this->hasMany(TechnicalServicePayment::class, 'payment_method_type_id');
        }

        public function purchase_settlement_payments()
        {
            return $this->hasMany(PurchaseSettlementPayment::class, 'payment_method_type_id');
        }

        /**
         * Gastos pagados con este metodo (catalogo comun de cobros y pagos).
         *
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function expense_payments()
        {
            return $this->hasMany(\Modules\Expense\Models\ExpensePayment::class, 'payment_method_type_id');
        }


        public function scopeWhereFilterPayments($query, $params)
        {

            return $query->with(['document_payments' => function ($q) use ($params) {
                $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                    ->whereHas('associated_record_payment', function ($p) {
                        $p->whereStateTypeAccepted()->whereTypeUser();
                    });
            },
                'sale_note_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser()
                                ->whereNotChanged();
                        });
                },
                'quotation_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser()
                                ->whereNotChanged();
                        });
                },
                'contract_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser()
                                ->whereNotChanged();
                        });
                },
                'purchase_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser();
                        });
                },
                'purchase_settlement_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser();
                        });
                },
                'income_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser();
                        });
                },
                'cash_transactions' => function ($q) use ($params) {
                    $q->whereBetween('date', [$params->date_start, $params->date_end]);
                },
                'technical_service_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereTypeUser();
                        });
                },
                'expense_payments' => function ($q) use ($params) {
                    $q->whereBetween('date_of_payment', [$params->date_start, $params->date_end])
                        ->whereHas('associated_record_payment', function ($p) {
                            $p->whereStateTypeAccepted()->whereTypeUser();
                        });
                },
            ]);

        }

        /**
         * @return \Illuminate\Database\Eloquent\Relations\HasMany
         */
        public function fee()
        {
            return $this->hasMany(DocumentFee::class);
        }

        /**
         * @param Builder $query
         *
         * @return Builder
         */
        public function scopeNotCredit(Builder $query)
        {
            return $query->where('is_credit', '!=', 1);
        }

        /**
         * @param Builder $query
         *
         * @return Builder
         */
        public function scopeNotCash(Builder $query)
        {
            return $query->where('is_cash', '!=', 1);
        }

        /**
         * @param Builder $query
         *
         * @return Builder
         */
        public function scopeActive(Builder $query)
        {
            return $query->where('is_active', true);
        }

        
        /**
         * @return bool
         */
        public function isCredit()
        {
            return (bool)$this->is_credit;
        }

        
        /**
         * 
         * Filtrar por metodos de pago contado
         * 
         * @param Builder$query
         * @return Builder
         */
        public function scopeFilterCashPayments($query)
        {
            return $query->where('is_credit', false);
        }

                
        /**
         * 
         * Obtener metodos de pago al contado/efectivo
         *
         * @return array
         */
        public static function getTableCashPaymentMethodTypes()
        {
            return self::notCredit()
                        ->active()
                        ->select([
                            'id',
                            'description'
                        ])
                        ->get();
        }
        

        public static function getDescriptionById($id)
        {
            return self::findOrFail($id)->getDescription();
        }
    }
