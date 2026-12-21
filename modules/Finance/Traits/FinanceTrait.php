<?php

    namespace Modules\Finance\Traits;

    use App\Models\Tenant\{Document, DocumentPayment, PurchasePayment, SaleNotePayment, PurchaseSettlementPayment, SaleNote};
    use App\Models\Tenant\BankAccount;
    use App\Models\Tenant\Cash;
    use App\Models\Tenant\Company;
    use App\Models\Tenant\TransferAccountPayment;
    use Carbon\Carbon;
    use ErrorException;
    use Illuminate\Database\Eloquent\Collection;
    use Modules\Expense\Models\BankLoanPayment;
    use Modules\Expense\Models\ExpensePayment;
    use Modules\Finance\Models\IncomePayment;
    use Modules\Pos\Models\CashTransaction;
    use Modules\Sale\Models\ContractPayment;
    use Modules\Sale\Models\QuotationPayment;
    use Modules\Sale\Models\TechnicalServicePayment;
    use App\Models\Tenant\ExchangeRate;
    use App\Models\Tenant\CashDocumentPayment;
    use App\Models\Tenant\CashDocumentCredit;
    use App\Models\Tenant\CashDocument;
    use Illuminate\Http\Exceptions\HttpResponseException;

    trait FinanceTrait
    {

        /**
         * @return \Illuminate\Support\Collection
         */
        public function getPaymentDestinations()
        {

            // Solo las cuentas de esta sucursal y las generales: el Culqi de
            // otro local no es un destino posible para este cajero.
            $bank_accounts = self::getBankAccounts(self::currentEstablishmentId());
            $cash = $this->getCash();

            // dd($cash);
            if ($cash) {
                return $bank_accounts->push($cash);
            }

            return $bank_accounts;

        }


        /**
         * Sucursal desde la que se mueve el dinero.
         *
         * La de la caja abierta, porque es donde fisicamente esta el cajero y su
         * terminal de tarjetas; si no hay caja abierta, la del usuario.
         *
         * @return int|null
         */
        public static function currentEstablishmentId()
        {
            $user = auth()->user();

            if (!$user) {
                return null;
            }

            $cash_establishment = Cash::query()
                ->where('user_id', $user->id)
                ->where('state', true)
                ->value('establishment_id');

            return $cash_establishment ?: $user->establishment_id;
        }

        private static function getBankAccounts($establishment_id = null)
        {
            $establishment_id = $establishment_id ?? self::currentEstablishmentId();

            return BankAccount::with('bank')->visibleIn($establishment_id)->get()->transform(function ($row) {
                // Una pasarela o una billetera no pertenecen a ningun banco.
                $prefix = ($row->getAccountType() === BankAccount::TYPE_BANK && $row->bank)
                    ? "{$row->bank->description} - "
                    : '';

                return [
                    'id' => $row->id,
                    'cash_id' => null,
                    'type' => $row->getAccountType(),
                    'type_label' => $row->getAccountTypeLabel(),
                    'reconciles_with' => $row->getReconcilesWith(),
                    'logo_url' => $row->logo_url,
                    // Sin esto el formulario no podia filtrar: una pasarela
                    // aparecia como origen de pago y la tarjeta de la empresa
                    // como destino de cobro, porque la regla no tenia datos.
                    'receives_income' => $row->receivesIncome(),
                    'allows_payments' => $row->allowsPayments(),
                    // Cada cuenta recibe solo su moneda.
                    'currency_type_id' => $row->currency_type_id,
                    'establishment_id' => $row->establishment_id,
                    'description' => "{$prefix}{$row->currency_type_id} - {$row->description}",
                ];
            });

        }


        /**
         * @return array|null
         */
        public function getCash()
        {
            $cash = Cash::query()->where([['user_id', auth()->id()], ['state', true]])->first();
            if ($cash) {
                return [
                    'id' => 'cash',
                    'cash_id' => $cash->id,
                    'description' => ($cash->reference_number) ? "CAJA GENERAL - {$cash->reference_number}" : "CAJA GENERAL",
                ];
            }
            // else{

            //     $cash_create = Cash::create([
            //                             'user_id' => auth()->user()->id,
            //                             'date_opening' => date('Y-m-d'),
            //                             'time_opening' => date('H:i:s'),
            //                             'date_closed' => null,
            //                             'time_closed' => null,
            //                             'beginning_balance' => 0,
            //                             'final_balance' => 0,
            //                             'income' => 0,
            //                             'state' => true,
            //                             'reference_number' => null
            //                         ]);

            //     return [
            //         'id' => 'cash',
            //         'cash_id' => $cash_create->id,
            //         'description' => "CAJA GENERAL"
            //     ];

            // }

            return null;

        }

        public function finance_cash_document($model, $id)
        {
            $isDocument = $model instanceof Document;
            $documentModel = $isDocument ? Document::class : SaleNote::class;
            $documentField = $isDocument ? 'document_id' : 'sale_note_id';
            $paymentConditionField = $isDocument ? 'payment_condition_id' : 'payment_method_type_id';
            $creditCondition = $isDocument ? '02' : '09';

            $document = $documentModel::query()->setEagerLoads([])->findOrFail((int) $id);

            // Tienda / API sin sesión de admin: usar el emisor del comprobante.
            // Si no hay caja abierta, no bloquear la emisión del documento.
            $userId = auth()->id() ?: ($document->user_id ?? null);
            $cash = $userId
                ? Cash::where([['user_id', $userId], ['state', true]])->first()
                : null;

            if (! $cash) {
                return;
            }

            $isCredit = method_exists($document, 'isCreditSale')
                ? $document->isCreditSale()
                : $document->$paymentConditionField === $creditCondition;
            $cashDocumentCredit = $isCredit ? CashDocumentCredit::updateOrCreate([
                'cash_id' => $cash->id,
                $documentField => $document->id,
            ]) : null;
            
            $cashDocument = $cash->cash_documents()->updateOrCreate([
                $documentField => $id
            ]);

            
            $document->payments->each(function($payment) use($cash,$isDocument,$cashDocument){
                CashDocumentPayment::updateOrCreate([
                    'cash_id' => $cash->id,
                    $isDocument ? 'document_payment_id' : 'sale_note_payment_id' => $payment->id,
                    'cash_document_id' => optional($cashDocument)->id,
                ]);
            });

        }

        /**
         * Completar el destino de un pago que llego sin el.
         *
         * Un cliente de la API o una importacion pueden mandar el pago sin
         * payment_destination_id: el pago se guardaba pero nunca llegaba al
         * libro y la venta quedaba cobrada e invisible para el arqueo. Si el
         * medio entra al cajon y hay caja abierta, el destino es la caja; si el
         * medio tiene cuenta fija, esa cuenta. Si no se puede resolver, se
         * rechaza: un cobro sin destino es dinero que no aparece en ningun lado.
         *
         * @param  array $row
         * @return array
         */
        public function defaultPaymentDestination($row)
        {
            if (!is_array($row)) {
                return $row;
            }

            if (empty($row['payment_method_type_id'])) {
                throw new \App\Exceptions\CashRuleException('Selecciona el método de pago de cada cobro.');
            }

            if (!empty($row['payment_destination_id'])) {
                return $this->fixLegacyCashDestination($row);
            }

            $method = \App\Models\Tenant\PaymentMethodType::find($row['payment_method_type_id']);

            // Un cobro sin destino se guardaba sin pago global: el comprobante
            // quedaba pagado y el dinero fuera de toda caja y cuenta. Si no se
            // puede resolver el destino, el comprobante no se acepta.
            if (!$method) {
                throw new \App\Exceptions\CashRuleException('El método de pago enviado no existe.');
            }

            // Un plazo de credito no es dinero recibido. Como fila de pago dejaba
            // el comprobante saldado sin que entrara nada, y despues no admitia
            // el cobro real. El credito se indica con la condicion y sus cuotas.
            if ($method->is_credit) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" es un plazo de crédito, no un pago: ".
                                 'registra la venta al crédito con sus cuotas y el cobro cuando entre el dinero.');
            }

            if (!$method->isPaymentMedium()) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" es una condición de pago, no una forma de cobro. ".
                                 'Elige efectivo, tarjeta, transferencia o billetera.');
            }

            if ($method->goesToCashDrawer()) {
                $cash = $this->getCash();

                if ($cash && isset($cash['cash_id'])) {
                    $row['payment_destination_id'] = 'cash';

                    return $row;
                }

                throw new \App\Exceptions\CashRuleException(
                    'Abre una caja antes de registrar este pago en efectivo: sin caja abierta no aparecería en ningún cierre.'
                );
            }

            if ($method->default_destination_id) {
                $row['payment_destination_id'] = $method->default_destination_id;

                return $row;
            }

            throw new \App\Exceptions\CashRuleException(
                "\"{$method->description}\" no tiene una cuenta de destino configurada. ".
                'Asígnale su cuenta en Configuración → Métodos de pago.'
            );
        }

        /**
         * Compatibilidad con clientes de la API anteriores a las reglas de destino
         * (Mozo, Vendeya): mandan 'cash' para cualquier metodo. Si el metodo no
         * entra al cajon y tiene cuenta fija, el cobro va a esa cuenta en lugar de
         * rechazar la venta. Sin cuenta fija no se adivina: se pide configurarla.
         *
         * @param  array $row
         * @return array
         */
        private function fixLegacyCashDestination($row)
        {
            if ($row['payment_destination_id'] !== 'cash' || (!$this->isUnattendedChannel() && !$this->isHotelChannel() && !$this->isSaleNoteConversion($row))) {
                return $row;
            }

            $method = \App\Models\Tenant\PaymentMethodType::find($row['payment_method_type_id']);

            if (!$method || $method->goesToCashDrawer()) {
                return $row;
            }

            if ($method->default_destination_id) {
                $row['payment_destination_id'] = $method->default_destination_id;

                return $row;
            }

            // Hotel (propio): sin cuenta fija pero con una sola cuenta que recibe
            // cobros, el dinero va ahí (Yape/Plin/transferencia → el banco).
            if ($this->isHotelChannel() && ($sole = $this->soleIncomeAccountId())) {
                $row['payment_destination_id'] = $sole;

                return $row;
            }

            throw new \App\Exceptions\CashRuleException(
                "\"{$method->description}\" no tiene una cuenta de destino configurada. ".
                'Asígnale su cuenta en Configuración → Métodos de pago.'
            );
        }

        public function createGlobalPayment($model, $row)
        {
            $ledger = app(\App\Services\Tenant\CashLedger::class);
            $existing = $model->global_payment;

            // Una caja cerrada no cambia: editar un pago suyo cambiaria un arqueo
            // que ya se conto.
            if ($existing) {
                $ledger->assertNotInClosedCash(get_class($model), $model->id, 'editar');
            }

            $this->assertPaymentDateNotInFuture($row, $model);

            $destination = $this->getDestinationRecord($row);
            $is_expense = ($row['is_expense'] ?? false) === true;

            if ($destination['destination_type'] === BankAccount::class) {
                $this->assertAccountCurrencyMatches($destination['destination_id'], $model);

                if (!$is_expense) {
                    $this->assertCashOpenForCollection($row);
                }
            }

            if ($is_expense && $destination['destination_type'] === Cash::class) {
                $this->assertCashCovers($destination['destination_id'], $model);
            }

            $this->assertNotOverpaid($model);

            $company = Company::active();

            $attributes = [
                'user_id' => auth()->id(),
                'soap_type_id' => $company->soap_type_id,
                'destination_id' => $destination['destination_id'],
                'destination_type' => $destination['destination_type'],
            ];

            // Editar un pago actualiza su pago global en lugar de crear otro: con
            // dos, los reportes de finanzas lo contaban dos veces y el libro se
            // quedaba con el destino anterior.
            if ($existing) {
                $existing->fill(\Illuminate\Support\Arr::except($attributes, ['user_id']))->save();
                // El importe vive en el pago, no en el pago global: si solo cambio
                // el monto, el observador no se entera.
                $ledger->record($existing->fresh());

                return;
            }

            $model->global_payment()->create($attributes);
        }


        /**
         * Tipos de pago que tienen un saldo que no se puede superar.
         *
         * @return array
         */
        private static function balancedPaymentTypes()
        {
            return [
                DocumentPayment::class,
                SaleNotePayment::class,
                PurchasePayment::class,
                PurchaseSettlementPayment::class,
                ExpensePayment::class,
                IncomePayment::class,
                \Modules\Sale\Models\QuotationPayment::class,
                \Modules\Sale\Models\TechnicalServicePayment::class,
                \Modules\Sale\Models\ContractPayment::class,
            ];
        }


        /**
         * No se cobra ni se paga mas de lo que se debe.
         *
         * Se aceptaba registrar S/ 5000 sobre S/ 214.90 pendientes, y la caja
         * esperaba ese efectivo.
         *
         * @return void
         */
        private function assertNotOverpaid($payment)
        {
            if (!in_array(get_class($payment), self::balancedPaymentTypes(), true)) {
                return;
            }

            try {
                $record = $payment->associated_record_payment;
            } catch (\Throwable $e) {
                $record = null;
            }

            if (!$record || !isset($record->total) || !method_exists($record, 'payments')) {
                return;
            }

            $total = (float) $record->total;

            if ($record instanceof Document && $record->retention) {
                $total -= (float) $record->retention->amount;
            }

            // La percepcion se paga junto con la compra.
            if ($record instanceof \App\Models\Tenant\Purchase) {
                $total += max(0, (float) ($record->total_perception ?? 0));
            }

            // La propina cobrada junto con la venta va por encima del total del
            // comprobante: se admite hasta el importe cobrado como propina. La
            // solo anotada (el cliente la dio en mano) no entra en los pagos.
            if (method_exists($record, 'collectedTipAmount')) {
                $total += $record->collectedTipAmount();
            }

            if ($record instanceof Document && $record->document_type_id === '07') {
                $this->assertRefundNotAbovePaid($record, $payment);
            } elseif ($record instanceof Document) {
                // Lo que ya rebajo una nota de credito no se cobra.
                $total -= (float) $record->getCreditNotesTotal();
            }

            $paid = (float) $record->payments()->sum('payment');

            if ($paid <= $total + 0.01) {
                return;
            }

            $pending = round($total - ($paid - (float) $payment->payment), 2);

            throw new \App\Exceptions\CashRuleException(sprintf(
                'El pago de %s supera el saldo pendiente de %s (%s). Registra solo lo que falta.',
                number_format((float) $payment->payment, 2),
                $record->number_full ?? 'la operación',
                number_format(max($pending, 0), 2)
            ));
        }


        /**
         * Canales sin cajero: API (integraciones, app, sincronizacion) y consola.
         *
         * @return bool
         */
        private function isUnattendedChannel()
        {
            return app()->runningInConsole() || request()->is('api/*');
        }

        /**
         * Destino definitivo de un cobro del hotel según su método: el efectivo a
         * la caja, el resto a la cuenta del método (ver fixLegacyCashDestination).
         *
         * @param  string|null     $method_id
         * @param  string|int|null $destination_id
         * @return string|int|null
         */
        public function hotelDestinationForMethod($method_id, $destination_id)
        {
            if (empty($method_id)) {
                return $destination_id;
            }

            $row = $this->fixLegacyCashDestination([
                'payment_method_type_id' => $method_id,
                'payment_destination_id' => $destination_id ?: 'cash',
            ]);

            return $row['payment_destination_id'];
        }

        /**
         * Cobros del módulo Hotel (propio) y los comprobantes que genera su
         * checkout: sus pantallas mandaban 'cash' para cualquier método. Con las
         * reglas de destino de pro9 un Yape a la caja bloqueaba la salida del
         * huésped; aquí se lleva a la cuenta del método.
         *
         * @return bool
         */
        /**
         * Comprobante emitido desde una nota de venta: sus pagos copian los de la
         * nota, que en el pro8 se guardaban con destino 'cash' aunque fueran Yape.
         * Ese dinero ya entró con la nota (el pago va marcado from_sale_note y no
         * vuelve a sumar a caja); rechazarlo dejaba la nota sin poder pasar a
         * factura (Junior, 20/12/2026). Se lleva a la cuenta del método.
         */
        private function isSaleNoteConversion($row = [])
        {
            return !empty($row['from_sale_note'])
                || request()->filled('sale_note_id')
                || request()->filled('sale_notes_relateds');
        }

        private function isHotelChannel()
        {
            return request()->is('hotels/*')
                || str_contains((string) request()->headers->get('referer', ''), '/hotels/');
        }

        /**
         * Única cuenta activa que recibe cobros, o null si hay varias o ninguna.
         *
         * @return int|null
         */
        private function soleIncomeAccountId()
        {
            $accounts = BankAccount::query()->where('status', 1)->get()->filter(function ($account) {
                return !method_exists($account, 'receivesIncome') || $account->receivesIncome();
            });

            return $accounts->count() === 1 ? $accounts->first()->id : null;
        }


        /**
         * Una devolucion no supera lo que el cliente pago.
         *
         * El tope era solo el total de la nota: se podia "devolver" una factura
         * al credito que nunca se cobro, o sumar devoluciones de varias notas
         * parciales por encima de lo pagado.
         *
         * @return void
         */
        private function assertRefundNotAbovePaid(Document $credit_note, $payment)
        {
            $affected = optional($credit_note->note)->affected_document;

            if (!$affected) {
                return;
            }

            $paid = (float) $affected->payments()->sum('payment') - $affected->collectedTipAmount();

            $credit_note_ids = \App\Models\Tenant\Note::where('affected_document_id', $affected->id)->pluck('document_id');
            $refunded = (float) DocumentPayment::whereIn('document_id', $credit_note_ids)
                ->whereHas('associated_record_payment', fn ($query) => $query->whereStateTypeAccepted())
                ->sum('payment');

            if ($refunded <= $paid + 0.01) {
                return;
            }

            $available = round($paid - ($refunded - (float) $payment->payment), 2);

            throw new \App\Exceptions\CashRuleException(sprintf(
                'La devolución de %s supera lo que el cliente pagó en %s. Se puede devolver hasta %s.',
                number_format((float) $payment->payment, 2),
                $affected->number_full,
                number_format(max($available, 0), 2)
            ));
        }


        /**
         * Un cobro que no entra al cajon tambien pertenece a un turno.
         *
         * Sin caja abierta, un Yape o una tarjeta quedaban fuera de todo cierre.
         * Los links de pago los confirma la pasarela, no un cajero: no se exige.
         *
         * @return void
         */
        private function assertCashOpenForCollection($row)
        {
            // Sin usuario no hay turno posible (procesos publicos), y un link de
            // pago lo confirma la pasarela, no un cajero.
            if (($row['from_payment_link'] ?? false) || !auth()->check()) {
                return;
            }

            // Antes la API, la app y un administrador quedaban exentos: el cobro
            // llegaba a su cuenta pero no aparecia en ningun cierre de caja.

            if (Cash::where('user_id', auth()->id())->where('state', true)->exists()) {
                return;
            }

            throw new \App\Exceptions\CashRuleException(
                'Abre una caja antes de registrar este cobro: sin caja abierta no aparecería en ningún cierre.'
            );
        }


        /**
         * No se paga en efectivo mas de lo que hay en la caja.
         *
         * @return void
         */
        private function assertCashCovers($cash_id, $payment)
        {
            $cash = Cash::find($cash_id);

            if (!$cash) {
                return;
            }

            try {
                $record = $payment->associated_record_payment;
            } catch (\Throwable $e) {
                $record = null;
            }

            $currency = optional($record)->currency_type_id === 'USD' ? 'USD' : 'PEN';
            $balance = app(\App\Services\Tenant\CashLedger::class)->balance($cash);
            $available = $currency === 'USD' ? $balance['expected_cash_usd'] : $balance['expected_cash'];

            // Si se esta editando, su propio egreso ya descuenta del teorico.
            $own = \App\Models\Tenant\CashMovement::active()
                ->where('source_type', get_class($payment))
                ->where('source_id', $payment->id)
                ->where('cash_id', $cash->id)
                ->where('nature', \App\Models\Tenant\CashMovement::NATURE_CASH)
                ->where('direction', \App\Models\Tenant\CashMovement::DIRECTION_EGRESS)
                ->value('amount');

            $available += (float) $own;
            $amount = (float) ($payment->payment ?? 0);

            if ($amount <= $available + 0.01) {
                return;
            }

            $symbol = $currency === 'USD' ? '$' : 'S/';

            throw new \App\Exceptions\CashRuleException(
                "En la caja hay {$symbol} ".number_format(max($available, 0), 2)." en efectivo y el pago es de {$symbol} ".
                number_format($amount, 2).'. Registra primero los cobros pendientes o paga con otro medio.'
            );
        }


        /**
         * Un pago se registra cuando se recibe o se hace, no por adelantado.
         *
         * @return void
         */
        private function assertPaymentDateNotInFuture($row, $payment)
        {
            $date = $row['date_of_payment'] ?? ($payment->date_of_payment ?? null);

            if (!$date) {
                return;
            }

            try {
                $day = Carbon::parse($date)->startOfDay();
            } catch (\Throwable $e) {
                return;
            }

            if ($day->lte(Carbon::today())) {
                return;
            }

            throw new \App\Exceptions\CashRuleException(
                'La fecha del pago ('.$day->format('d/m/Y').') es posterior a hoy. Un pago se registra cuando se recibe o se hace.'
            );
        }


        /**
         * El mismo pago enviado dos veces seguidas (doble clic, conexion lenta).
         *
         * @param  mixed $payment  pago aun sin guardar
         * @param  string $parent_column  document_id, sale_note_id...
         * @return void
         */
        public function assertNotDuplicatePayment($payment, $parent_column)
        {
            if ($payment->exists || !auth()->check()) {
                return;
            }

            $duplicate = get_class($payment)::query()
                ->where($parent_column, $payment->{$parent_column})
                ->where('payment', $payment->payment)
                ->where('payment_method_type_id', $payment->payment_method_type_id)
                ->whereHas('global_payment', function ($query) {
                    $query->where('user_id', auth()->id())->where('created_at', '>=', now()->subSeconds(20));
                })
                ->exists();

            if ($duplicate) {
                throw new \App\Exceptions\CashRuleException(
                    'Este pago ya se registró hace unos segundos. Revisa la lista de pagos antes de volver a guardarlo.'
                );
            }
        }

        public function getDestinationRecord($row)
        {
            $to_cash = $row['payment_destination_id'] === 'cash';

            $this->assertDestinationMatchesPaymentMethod($row, $to_cash);

            if ($to_cash) {
                $cash = $this->getCash();

                if (!$cash || !isset($cash['cash_id'])) {
                    // Lanza una excepción con el mensaje y código de error
                    throw new \App\Exceptions\CashRuleException('La caja se encuentra cerrada. Debes abrirla antes de registrar un ingreso.');
                }

                $destination_id = $cash['cash_id']; // Usa la variable $cash ya validada
                $destination_type = Cash::class;

            } else {
                $destination_id = $row['payment_destination_id'];
                $destination_type = BankAccount::class;

                // Un id que no existe dejaba el cobro apuntando a ninguna cuenta.
                if (!BankAccount::whereKey($destination_id)->exists()) {
                    throw new \App\Exceptions\CashRuleException('La cuenta de destino del pago no existe. Elige una cuenta válida.');
                }

                $this->assertAccountBelongsToEstablishment($destination_id);
            }

            return [
                'destination_id' => $destination_id,
                'destination_type' => $destination_type,
            ];
        }


        /**
         * Cada cuenta recibe solo su moneda.
         *
         * Un cobro en dolares registrado en la cuenta en soles aparece en el
         * reporte en una cuenta contra la que no se puede cuadrar: el banco
         * nunca mostrara esos dolares ahi. La caja acepta cualquier moneda y
         * no pasa por aqui.
         *
         * @param  int $account_id
         * @param  mixed $payment
         * @return void
         */
        private function assertAccountCurrencyMatches($account_id, $payment)
        {
            $account = BankAccount::find($account_id);

            try {
                $record = method_exists($payment, 'associated_record_payment')
                    ? $payment->associated_record_payment
                    : null;
            } catch (\Throwable $e) {
                $record = null;
            }

            $currency = optional($record)->currency_type_id;

            if (!$account || !$currency || !$account->currency_type_id || $account->currency_type_id === $currency) {
                return;
            }

            $names = ['PEN' => 'soles', 'USD' => 'dólares'];
            $account_currency = $names[$account->currency_type_id] ?? $account->currency_type_id;
            $payment_currency = $names[$currency] ?? $currency;

            throw new \App\Exceptions\CashRuleException("La cuenta \"{$account->description}\" es en {$account_currency} y este movimiento es en {$payment_currency}. ".
                             'Elige una cuenta en la misma moneda.');
        }


        /**
         * La cuenta tiene que ser de la sucursal del cajero o general.
         *
         * El formulario ya solo ofrece esas; esto evita que se mande otra desde
         * la API o desde una pantalla abierta antes de un cambio.
         *
         * @param  int $account_id
         * @return void
         */
        private function assertAccountBelongsToEstablishment($account_id)
        {
            $account = BankAccount::find($account_id);

            if (!$account || $account->isVisibleIn(self::currentEstablishmentId())) {
                return;
            }

            $establishment = optional($account->establishment)->description ?: 'otra sucursal';

            throw new \App\Exceptions\CashRuleException("La cuenta \"{$account->description}\" es de {$establishment}. ".
                             'Elige una cuenta de tu sucursal o una general.');
        }


        /**
         * El destino tiene que ser coherente con el medio de pago.
         *
         * Una transferencia o un Yape no dejan billetes en la caja: el dinero
         * llega a una cuenta. Permitir "Transferencia -> CAJA GENERAL" es lo que
         * hacia que el arqueo esperara en la caja un dinero que estaba en el
         * banco. El efectivo, al reves, no entra solo a una cuenta.
         *
         * @param  array $row
         * @param  bool $to_cash
         * @return void
         */
        private function assertDestinationMatchesPaymentMethod($row, $to_cash)
        {
            $method_id = $row['payment_method_type_id'] ?? null;

            // Las transferencias entre cuentas y los saldos iniciales no
            // declaran metodo: no hay nada que contrastar.
            if (!$method_id) {
                return;
            }

            $method = \App\Models\Tenant\PaymentMethodType::find($method_id);

            if (!$method) {
                return;
            }

            // El mismo metodo puede cobrar y pagar, con la misma cuenta; lo que
            // cambia es el sentido y el mensaje.
            $is_expense = ($row['is_expense'] ?? false) === true;
            $side = $is_expense ? 'pago' : 'cobro';
            // Una devolucion sale por donde entro el cobro (la pasarela reversa
            // la tarjeta, el Yape vuelve al Yape): se valida con las reglas de
            // cobro. Antes una devolucion por Niubiz era imposible.
            $expense_rules = $is_expense && ($row['is_refund'] ?? false) !== true;

            if (!$method->isPaymentMedium()) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" es una condición de pago, no una forma de {$side}: ".
                                 'dice cuándo se paga, no por dónde se movió el dinero. '.
                                 'Elige efectivo, tarjeta, transferencia o billetera.');
            }

            if ($expense_rules && !$method->use_for_expense) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" no está marcado para pagos. ".
                                 'Actívalo en Configuración → Métodos de pago, o elige otro.');
            }

            if (!$expense_rules && !$method->use_for_income) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" no está marcado para cobros. ".
                                 'Actívalo en Configuración → Métodos de pago, o elige otro.');
            }

            if ($to_cash && !$method->allowsCashDestination()) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" no puede tener la caja como origen ni destino: ".
                                 'ese dinero no pasa por el cajón. Selecciona la cuenta.');
            }

            if (!$to_cash && !$method->allowsBankDestination()) {
                throw new \App\Exceptions\CashRuleException("\"{$method->description}\" es efectivo: pasa por la caja. Selecciona CAJA GENERAL.");
            }

            // Una sola cuenta por metodo: el dinero entra y sale del mismo lugar.
            $allowed_type = $method->getAllowedDestinationType();
            $fixed_account = $method->default_destination_id;

            // Lo que cambia entre cobrar y pagar es que cuentas sirven: una
            // pasarela recibe cobros pero no paga, y la tarjeta de la empresa
            // paga pero no cobra.
            if (!$to_cash && !empty($row['payment_destination_id'])) {
                $account = BankAccount::find($row['payment_destination_id']);

                if ($account && $expense_rules && !$account->allowsPayments()) {
                    throw new \App\Exceptions\CashRuleException("\"{$account->description}\" no permite pagos. Elige otra cuenta.");
                }

                if ($account && !$expense_rules && !$account->receivesIncome()) {
                    throw new \App\Exceptions\CashRuleException("\"{$account->description}\" no recibe cobros. Elige otra cuenta.");
                }
            }

            // Una transferencia no puede acabar en una billetera; un pago con
            // tarjeta de la empresa no sale de una pasarela.
            if (!$to_cash && $allowed_type) {
                $account = BankAccount::find($row['payment_destination_id']);

                if ($account && $account->getAccountType() !== $allowed_type) {
                    $expected = BankAccount::TYPES[$allowed_type] ?? '';

                    throw new \App\Exceptions\CashRuleException("\"{$method->description}\" solo admite como {$side} una ".mb_strtolower($expected).'.');
                }
            }

            // Con cuenta fija definida, esa es la cuenta: en el formulario el
            // campo esta bloqueado y aqui se comprueba para que no se pueda
            // mandar otra desde la API.
            if (!$to_cash && $fixed_account
                && (int) $row['payment_destination_id'] !== (int) $fixed_account) {

                $account = optional(BankAccount::find($fixed_account))->description ?: 'su cuenta habitual';

                throw new \App\Exceptions\CashRuleException("Los movimientos de {$side} con \"{$method->description}\" van siempre a {$account}. ".
                                 'Para cambiarlo, edita el método de pago.');
            }
        }


        public function createCashDocumentPayment($payment, $isDocument = true)
        {

            $cash = Cash::where([
                ['user_id', auth()->id()],
                ['state', true],
            ])->first();

            // Sin caja abierta no hay a que imputar el pago. Antes se hacia
            // $cash->id directamente y registrar un pago sin caja abierta
            // devolvia un error 500.
            if (!$cash) {
                return;
            }

            $cashDocument = ($isDocument)
                ?CashDocument::where('document_id',$payment->document_id)->first()
                :CashDocument::where('sale_note_id',$payment->sale_note_id)->first();
            $cashDocumentCredit = ($isDocument)
                ?CashDocumentCredit::where('document_id',$payment->document_id)->first()
                :CashDocumentCredit::where('sale_note_id',$payment->sale_note_id)->first();

            // Editar un pago lo volvia a enlazar: se evita el enlace repetido.
            CashDocumentPayment::firstOrCreate(
                [
                    'cash_id' => $cash->id,
                    $isDocument ? 'document_payment_id' : 'sale_note_payment_id' => $payment->id,
                ],
                [
                    'cash_document_id' => optional($cashDocument)->id,
                    'cash_document_credit_id' => optional($cashDocumentCredit)->id,
                ]
            );

        }

        public function deleteAllPayments($payments)
        {

            // Primero se comprueban todos: si uno es de una caja cerrada no se
            // borra ninguno, porque esto no siempre corre dentro de una transaccion.
            foreach ($payments as $payment) {
                app(\App\Services\Tenant\CashLedger::class)->assertNotInClosedCash(get_class($payment), $payment->id, 'modificar');
            }

            foreach ($payments as $payment) {
                if (method_exists($payment, 'cashDocumentPayments')) {
                    $payment->cashDocumentPayments()->delete();
                }
                $payment->delete();
            }

        }

        public function getCollectionPaymentTypes()
        {

            return [
                ['id' => DocumentPayment::class, 'description' => 'COMPROBANTES (CPE)'],
                ['id' => SaleNotePayment::class, 'description' => 'NOTAS DE VENTA'],
                ['id' => PurchasePayment::class, 'description' => 'COMPRAS'],
                ['id' => ExpensePayment::class, 'description' => 'GASTOS'],
                ['id' => QuotationPayment::class, 'description' => 'COTIZACIÓN'],
                ['id' => ContractPayment::class, 'description' => 'CONTRATO'],
                ['id' => IncomePayment::class, 'description' => 'INGRESO'],
                // ['id'=> CashTransaction::class, 'description' => 'CAJA CHICA POS'],
                ['id' => TechnicalServicePayment::class, 'description' => 'SERVICIO TÉCNICO'],
                ['id' => PurchaseSettlementPayment::class, 'description' => 'LIQUIDACION COMPRA'],
            ];
        }

        /**
         * @return string[][]
         */
        public function getCollectionDestinationTypes()
        {

            $return = [
                ['id' => Cash::class, 'description' => 'CAJA GENERAL'],
                ['id' => BankAccount::class, 'description' => 'BANCOS, PASARELAS Y BILLETERAS'],
            ];
            /** @var Collection $banks */
            $banks = BankAccount::SelectIdDescription()->get()->transform(function ($v) {
                // Añade el banco con el standar App\Models\Tenant\BankAccount, separado por :: el id del banco
                $v = $v->toArray();
                $v['id'] = BankAccount::class . "::" . $v['id'];
                return $v;
            })->toArray();
            $return = array_merge($return, $banks);
            return $return;
        }

        /**
         * @param array $request
         *
         * @return array
         */
        public function getDatesOfPeriod($request)
        {

            $period = $request['period'];
            $date_start = $request['date_start'];
            $date_end = $request['date_end'];
            $month_start = $request['month_start'];
            $month_end = $request['month_end'];

            $d_start = null;
            $d_end = null;
            /** @todo: Eliminar periodo, fechas y cambiar por

            $date_start = $request['date_start'];
            $date_end = $request['date_end'];
            \App\CoreFacturalo\Helpers\Functions\FunctionsHelper\FunctionsHelper::setDateInPeriod($request, $date_start, $date_end);
             */
            switch ($period) {
                case 'month':
                    $d_start = Carbon::parse($month_start . '-01')->format('Y-m-d');
                    $d_end = Carbon::parse($month_start . '-01')->endOfMonth()->format('Y-m-d');
                    break;
                case 'between_months':
                    $d_start = Carbon::parse($month_start . '-01')->format('Y-m-d');
                    $d_end = Carbon::parse($month_end . '-01')->endOfMonth()->format('Y-m-d');
                    break;
                case 'date':
                    $d_start = $date_start;
                    $d_end = $date_start;
                    break;
                case 'between_dates':
                    $d_start = $date_start;
                    $d_end = $date_end;
                    break;
            }

            return [
                'd_start' => $d_start,
                'd_end' => $d_end
            ];
        }


        /**
         * @param Collection $cash
         *
         * @return array
         */
        public function getBalanceByCash($cash, $requestCurrencyTipeId = 'PEN')
        {

            $document_payment = $this->getSumPayment($cash, DocumentPayment::class, $requestCurrencyTipeId);
            $expense_payment = $this->getSumPayment($cash, ExpensePayment::class, $requestCurrencyTipeId);
            $sale_note_payment = $this->getSumPayment($cash, SaleNotePayment::class, $requestCurrencyTipeId);
            $purchase_payment = $this->getSumPayment($cash, PurchasePayment::class, $requestCurrencyTipeId);
            $quotation_payment = $this->getSumPayment($cash, QuotationPayment::class, $requestCurrencyTipeId);
            // $contract_payment = 0; //$this->getSumPayment($cash, ContractPayment::class);
            $contract_payment = $this->getSumPayment($cash, ContractPayment::class, $requestCurrencyTipeId);
            $income_payment = $this->getSumPayment($cash, IncomePayment::class, $requestCurrencyTipeId);
            $cash_pos = $this->getSumPaymentCashPos($cash, CashTransaction::class);
            $technical_service_payment = $this->getSumPayment($cash, TechnicalServicePayment::class, $requestCurrencyTipeId);
            $purchase__settlement_payment = $this->getSumPayment($cash, PurchaseSettlementPayment::class, $requestCurrencyTipeId);
            $cash_ids = $cash->pluck('destination_id')->unique();

            $transfer_beween_account = 0;
            // transferencias de todas las cajas en una sola consulta (antes: una caja y sus transferencias por cada id)
            $existing_cash_ids = Cash::whereIn('id', $cash_ids)->pluck('id')->all();
            $transfers_by_cash = $existing_cash_ids
                ? TransferAccountPayment::where('destiny_type', Cash::class)->whereIn('destiny_id', $existing_cash_ids)->select('destiny_id', 'amount')->get()->groupBy('destiny_id')
                : collect();
            foreach ($cash_ids as $c) {
                if ($transfers_by_cash->has($c)) $transfer_beween_account += $transfers_by_cash->get($c)->sum('amount');
            }
            $entry = $document_payment +
                $sale_note_payment +
                $quotation_payment +
                $contract_payment +
                $income_payment +
                $cash_pos +
                $technical_service_payment;
            // La liquidacion de compra se calculaba pero no se restaba.
            $egress = $expense_payment +
                $purchase_payment +
                $purchase__settlement_payment;

            $balance =
                $entry -
                $egress +
                $transfer_beween_account;
            $income_payment_return = $income_payment +
                $cash_pos;
            return [

                'id' => 'cash',
                'description' => "CAJA GENERAL",
                'initial_balance' => self::FormatNumber($cash_pos),
                'expense_payment' => self::FormatNumber($expense_payment),
                'purchase_payment' => self::FormatNumber($purchase_payment),
                'document_payment' => self::FormatNumber($document_payment),
                'sale_note_payment' => self::FormatNumber($sale_note_payment),
                'quotation_payment' => self::FormatNumber($quotation_payment),
                'contract_payment' => self::FormatNumber($contract_payment),
                'income_payment' => self::FormatNumber($income_payment_return),
               'debs' => self::FormatNumber( (($transfer_beween_account < 0)?(abs($transfer_beween_account)):0) +$egress),
                'credits' => self::FormatNumber((($transfer_beween_account > 0)?(abs($transfer_beween_account)):0) +$entry),
                'technical_service_payment' => self::FormatNumber($technical_service_payment),
                'balance' => self::FormatNumber($balance),
                'transfer_beween_account' => self::FormatNumber($transfer_beween_account),
            ];
        }

        /**
         * Ajusta el resultado de la coleccion de items para prestamos bancarios
         *
         * @param $bankLoanItems
         * @param $loans
         */
        public static function getBankLoan($bankLoanItems, &$loans)
        {
            if (!empty($bankLoanItems)) {
                $loans = $bankLoanItems->sum('total_ingress');
            }

        }

        /**
         * Carga de una sola vez el registro asociado a cada pago (y las notas de credito
         * cuando es un comprobante), que antes se consultaban pago por pago.
         *
         * @param \Illuminate\Support\Collection|array $payments
         * @param bool $with_credit_notes
         */
        private function loadAssociatedRecordPayments($payments, $with_credit_notes = false)
        {
            collect($payments)
                ->filter(function ($payment) {
                    return $payment instanceof \Illuminate\Database\Eloquent\Model
                        && method_exists($payment, 'associated_record_payment');
                })
                ->groupBy(function ($payment) {
                    return get_class($payment);
                })
                ->each(function ($group, $class) use ($with_credit_notes) {
                    $relation = ($with_credit_notes && $class === DocumentPayment::class)
                        ? 'associated_record_payment.affected_documents.document'
                        : 'associated_record_payment';

                    (new Collection($group->all()))->loadMissing($relation);
                });
        }

        public function getSumPayment($record, $model, $requestCurrencyTipeId = 'PEN')
        {
            // Dinero que se movio, igual que el libro de caja: los cobros suman
            // y la devolucion registrada sobre una nota de credito resta. Antes
            // se restaba el total de la NC en cada pago del comprobante (dos
            // pagos, dos veces), aunque no se hubiera devuelto nada, y el pago
            // de la devolucion sumaba como si fuera un cobro.
            if ($record instanceof Collection) $record->loadMissing('payment');

            // Ya no se restan las notas de crédito: basta con cargar el comprobante de cada pago
            $this->loadAssociatedRecordPayments($record->where('payment_type', $model)->pluck('payment'));

            return $record->where('payment_type', $model)->sum(function ($row) use($model, $requestCurrencyTipeId) {

                if ($model === DocumentPayment::class
                    && (optional($row->payment)->from_sale_note || optional($row->payment)->from_quotation)) {
                    return 0;
                }

                try {
                    $total_currency_type = $this->calculateTotalCurrencyType($row->payment->associated_record_payment, $row->payment->payment, $requestCurrencyTipeId);
                }catch (ErrorException $e) {
                    $total_currency_type = 0;
                    if( $row->payment && $row->payment->payment ) {
                        $total_currency_type = $row->payment->payment;
                    }
                }

                $is_refund = $row->instance_type == 'document'
                    && optional(optional($row->payment)->associated_record_payment)->document_type_id === '07';

                return $is_refund ? -$total_currency_type : $total_currency_type;

            });
        }

        public function getTotalCreditNotes($record, $requestCurrencyTipeId = 'PEN')
        {

            $credit_notes = $record->affected_documents->where('note_type', 'credit');

            $total_credit_notes = $credit_notes->sum(function ($note) use ($requestCurrencyTipeId) {

                if (in_array($note->document->state_type_id, ['01', '03', '05', '07', '13'])) {
                    return $this->calculateTotalCurrencyType($note->document, $note->document->total, $requestCurrencyTipeId);
                }

                return 0;
            });

            return $total_credit_notes;

        }

        public function calculateTotalCurrencyType($record, $payment, $requestCurrencyTipeId = 'PEN')
        {
            if($requestCurrencyTipeId == 'PEN') {
                return ($record->currency_type_id === 'USD') ? $payment * $record->exchange_rate_sale : $payment;
            }
            else {
                if ($record->currency_type_id === 'USD') {
                    return $payment;
                }

                // Un comprobante en soles guarda tipo de cambio 0 o nulo; dividir
                // por cero tiraba el reporte entero con un error 500.
                $rate = (float) $record->exchange_rate_sale;
                if ($rate <= 0 && $record->date_of_issue) {
                    $rate = (float) ExchangeRate::where('date', Carbon::parse($record->date_of_issue)->format('Y-m-d'))->value('sale');
                }
                if ($rate <= 0) {
                    \Illuminate\Support\Facades\Log::warning('Balance: pago en soles sin tipo de cambio para convertir a dolares', [
                        'record' => get_class($record).'#'.$record->id,
                    ]);

                    return $payment;
                }

                return $payment / $rate;
            }
        }

        public function getSumPaymentCashPos($record, $model)
        {
            return $record->where('payment_type', $model)->sum(function ($row) {
                return $row->payment->payment;
            });
        }

        /**
         * Devuelve los movimientos de efectivo entre cuentas.
         *
         * @param BankAccount|Cash $model
         *
         * @return float
         */
        public function getTransferAccountPayment($model)
        {
            if(empty($model) ) return 0;
            $filter = [
                'destiny_id' => $model->id,
                'destiny_type' => get_class($model),
            ];
            return TransferAccountPayment::where($filter)->select('amount')->get()->sum('amount');
        }

        /**
         * @param        $number
         * @param int    $decimal
         * @param string $decimal_separator
         * @param string $thousands_separator
         *
         * @return string
         */
        public static function FormatNumber($number)
        {
            if ($number == '-') return $number;
            if ($number == 0) return '0.00';

            return number_format($number, 2, '.', '');
        }

        /**
         * @param BankAccount| Cash $bank_account
         *
         * @return array
         */
        public function getBalanceBySingleBankAcount($bank_account)
        {

            $cash_pos = 0;

            if (Cash::class == get_class($bank_account)) {
                $data = [];
                $data['id'] = "C:" . $bank_account->id;
                $data['user_id'] = $bank_account->user_id;
                $data['date_opening'] = $bank_account->date_opening;
                $data['time_opening'] = $bank_account->time_opening;
                $data['date_closed'] = $bank_account->date_closed;
                $data['time_closed'] = $bank_account->time_closed;
                $data['beginning_balance'] = $bank_account->beginning_balance;
                $data['final_balance'] = $bank_account->final_balance;
                $data['income'] = $bank_account->income;
                $data['state'] = $bank_account->state;
                $data['reference_number'] = $bank_account->reference_number;

                $data['description'] = $data['reference_number'];
                return $data;

            }

            $document_payment = $this->getSumPayment($bank_account->global_destination, DocumentPayment::class);
            $expense_payment = $this->getSumPayment($bank_account->global_destination, ExpensePayment::class);
            $sale_note_payment = $this->getSumPayment($bank_account->global_destination, SaleNotePayment::class);
            $purchase_payment = $this->getSumPayment($bank_account->global_destination, PurchasePayment::class);
            $quotation_payment = $this->getSumPayment($bank_account->global_destination, QuotationPayment::class);
            // $contract_payment = 0; //$this->getSumPayment($bank_account->global_destination, ContractPayment::class);
            $contract_payment = $this->getSumPayment($bank_account->global_destination, ContractPayment::class);
            $income_payment = $this->getSumPayment($bank_account->global_destination, IncomePayment::class);
            $technical_service_payment = $this->getSumPayment($bank_account->global_destination, TechnicalServicePayment::class);
            $purchase_settlement_payment = $this->getSumPayment($bank_account->global_destination, PurchaseSettlementPayment::class);
            $transfer_beween_account = $this->getTransferAccountPayment($bank_account);
            $initial_balance = $bank_account->initial_balance;

            $entry = $document_payment +
                $sale_note_payment +
                $quotation_payment +
                $contract_payment +
                $income_payment +
                $cash_pos +
                $technical_service_payment +
                $initial_balance +
                $transfer_beween_account;
            $egress = $expense_payment +
                $purchase_payment;

            $balance = $entry -
                $egress;
            $description = (optional($bank_account->bank)->description ? $bank_account->bank->description." - " : "")."{$bank_account->currency_type_id} - {$bank_account->description}";


            return [

                'id' => $bank_account->id,
                'description' => $description,
                'expense_payment' => self::FormatNumber($expense_payment),
                'sale_note_payment' => self::FormatNumber($sale_note_payment),
                'quotation_payment' => self::FormatNumber($quotation_payment),
                'contract_payment' => self::FormatNumber($contract_payment),
                'document_payment' => self::FormatNumber($document_payment),
                'purchase_payment' => self::FormatNumber($purchase_payment),
                'income_payment' => self::FormatNumber($income_payment),
                'initial_balance' => self::FormatNumber($initial_balance),
                'debs' => self::FormatNumber($egress),
                'credits' => self::FormatNumber($entry),
                'technical_service_payment' => self::FormatNumber($technical_service_payment),
                'balance' => self::FormatNumber($balance),
                'transfer_beween_account' => self::FormatNumber($transfer_beween_account),


            ];
        }

        /**
         * Saldo de cada cuenta bancaria.
         *
         * Con periodo, S. Inicial es el saldo al empezar el periodo (saldo inicial
         * de la cuenta + todo lo anterior) y las columnas son solo del periodo,
         * asi el saldo final es el real. Antes las transferencias y los prestamos
         * de cualquier fecha se mezclaban con los pagos del periodo.
         *
         * @param Collection $bank_accounts  con global_destination ya filtrado al periodo
         * @param string     $requestCurrencyTipeId
         * @param array|null $period  ['date_start', 'date_end', 'previous' => [cuenta_id => pagos anteriores]]
         *
         * @return Collection|\Illuminate\Support\Collection
         */
        public function getBalanceByBankAcounts($bank_accounts,  $requestCurrencyTipeId = 'PEN', ?array $period = null)
        {
            $date_start = $period['date_start'] ?? null;
            $date_end = $period['date_end'] ?? null;
            $previous = $period['previous'] ?? [];

            $ids = $bank_accounts->pluck('id')->all();
            $transfers = $this->bankTransfersByPeriod($ids, $date_start, $date_end);
            $loans = $this->bankLoansByPeriod($ids, $date_start, $date_end);

            $records = $bank_accounts->map(function (\App\Models\Tenant\BankAccount $row) use ($requestCurrencyTipeId, $previous, $transfers, $loans) {
                $columns = $this->bankColumns($row->global_destination, $requestCurrencyTipeId);

                $transfer_beween_account = $transfers['period'][$row->id] ?? 0;
                $bankLoan = $loans['period'][$row->id] ?? 0;

                $entry = $columns['entry'] + $bankLoan;
                $egress = $columns['egress'];

                $initial_balance = (float) $row->initial_balance;
                if (isset($previous[$row->id])) {
                    $before = $this->bankColumns($previous[$row->id], $requestCurrencyTipeId);
                    $initial_balance += $before['entry'] - $before['egress'];
                }
                $initial_balance += ($transfers['before'][$row->id] ?? 0) + ($loans['before'][$row->id] ?? 0);

                $balance = $initial_balance +
                    $entry -
                    $egress +
                    $transfer_beween_account;

                return [

                    'id' => $row->id,
                    'description' => (optional($row->bank)->description ? $row->bank->description." - " : "")."{$row->currency_type_id} - {$row->description}",
                    'expense_payment' => self::FormatNumber($columns['expense_payment']),
                    'sale_note_payment' => self::FormatNumber($columns['sale_note_payment']),
                    'quotation_payment' => self::FormatNumber($columns['quotation_payment']),
                    'contract_payment' => self::FormatNumber($columns['contract_payment']),
                    'document_payment' => self::FormatNumber($columns['document_payment']),
                    'purchase_payment' => self::FormatNumber($columns['purchase_payment']),
                    'income_payment' => self::FormatNumber($columns['income_payment']),
                    'bank_loan' => self::FormatNumber($bankLoan),
                    'bank_loan_payment' => self::FormatNumber($columns['bank_loan_payment']),
                    'initial_balance' => self::FormatNumber($initial_balance),
                    'technical_service_payment' => self::FormatNumber($columns['technical_service_payment']),
                    'debs' => self::FormatNumber( (($transfer_beween_account < 0)?(abs($transfer_beween_account)):0) +$egress),
                    'credits' => self::FormatNumber((($transfer_beween_account > 0)?(abs($transfer_beween_account)):0) +$entry),
                    'balance' => self::FormatNumber($balance),
                    'transfer_beween_account' => self::FormatNumber($transfer_beween_account),

                ];

            });

            return $records;

        }

        /**
         * Sumas por familia de los pagos de una cuenta bancaria.
         *
         * Las liquidaciones de compra se calculaban pero no restaban: van con
         * las compras.
         *
         * @return array
         */
        private function bankColumns($payments, $requestCurrencyTipeId = 'PEN')
        {
            $payments = $payments ?: collect();
            $sum = fn ($model) => $this->getSumPayment($payments, $model, $requestCurrencyTipeId);

            $columns = [
                'document_payment' => $sum(DocumentPayment::class),
                'sale_note_payment' => $sum(SaleNotePayment::class),
                'quotation_payment' => $sum(QuotationPayment::class),
                'contract_payment' => $sum(ContractPayment::class),
                'income_payment' => $sum(IncomePayment::class),
                'technical_service_payment' => $sum(TechnicalServicePayment::class),
                'purchase_payment' => $sum(PurchasePayment::class) + $sum(PurchaseSettlementPayment::class),
                'expense_payment' => $sum(ExpensePayment::class),
                'bank_loan_payment' => $sum(BankLoanPayment::class),
            ];

            $columns['entry'] = $columns['document_payment'] +
                $columns['sale_note_payment'] +
                $columns['quotation_payment'] +
                $columns['contract_payment'] +
                $columns['income_payment'] +
                $columns['technical_service_payment'];
            $columns['egress'] = $columns['expense_payment'] +
                $columns['purchase_payment'] +
                $columns['bank_loan_payment'];

            return $columns;
        }

        /**
         * Transferencias recibidas (+) y enviadas (-) por cuenta, antes y dentro
         * del periodo. Sin periodo, todo cae en 'period'.
         *
         * @return array{before: array, period: array}
         */
        private function bankTransfersByPeriod(array $ids, $date_start, $date_end)
        {
            $result = ['before' => [], 'period' => []];
            if (empty($ids)) return $result;

            TransferAccountPayment::where('destiny_type', BankAccount::class)
                ->whereIn('destiny_id', $ids)
                ->selectRaw('destiny_id, amount, DATE(COALESCE(date_of_movement, created_at)) as moved_on')
                ->get()
                ->each(function ($row) use (&$result, $date_start, $date_end) {
                    $bucket = $this->periodBucket($row->moved_on, $date_start, $date_end);
                    if ($bucket) {
                        $result[$bucket][$row->destiny_id] = ($result[$bucket][$row->destiny_id] ?? 0) + (float) $row->amount;
                    }
                });

            return $result;
        }

        /**
         * Prestamos bancarios abonados en cada cuenta, por fecha de emision.
         *
         * @return array{before: array, period: array}
         */
        private function bankLoansByPeriod(array $ids, $date_start, $date_end)
        {
            $result = ['before' => [], 'period' => []];
            if (empty($ids)) return $result;

            \Modules\Expense\Models\BankLoanItem::join('bank_loans', 'bank_loans.id', '=', 'bank_loan_items.bank_loan_id')
                ->whereIn('bank_loans.bank_account_id', $ids)
                ->whereIn('bank_loans.state_type_id', ['01', '03', '05', '07', '13'])
                ->selectRaw('bank_loans.bank_account_id, bank_loans.date_of_issue, bank_loan_items.total_ingress')
                ->get()
                ->each(function ($row) use (&$result, $date_start, $date_end) {
                    $bucket = $this->periodBucket($row->date_of_issue, $date_start, $date_end);
                    if ($bucket) {
                        $result[$bucket][$row->bank_account_id] = ($result[$bucket][$row->bank_account_id] ?? 0) + (float) $row->total_ingress;
                    }
                });

            return $result;
        }

        /**
         * @return string|null 'before', 'period' o null si es posterior al periodo
         */
        private function periodBucket($date, $date_start, $date_end)
        {
            $date = $date ? Carbon::parse($date)->format('Y-m-d') : null;

            if ($date && $date_start && $date < $date_start) return 'before';
            if ($date && $date_end && $date > $date_end) return null;

            return 'period';
        }

        /**
         * @param Collection $payment_method_types
         *
         * @return Collection|\Illuminate\Support\Collection
         */
        public function getRecordsByPaymentMethodTypes($payment_method_types)
        {

            $records = $payment_method_types->map(function (\App\Models\Tenant\PaymentMethodType $row) {
                $document_payment = $this->getSumByPMT($row->document_payments, true);
                $sale_note_payment = $this->getSumByPMT($row->sale_note_payments);
                $purchase_payment = $this->getSumByPMT($row->purchase_payments) ;
                $purchase_settlement_payment = $this->getSumByPMT($row->purchase_settlement_payments) ;
                $quotation_payment = $this->getSumByPMT($row->quotation_payments);
                $contract_payment = $this->getSumByPMT($row->contract_payments);
                // $contract_payment = 0; //$this->getSumByPMT($row->contract_payments);
                // El saldo inicial de caja (cash_transactions) no es un ingreso:
                // es dinero que ya estaba. Sumarlo contaba el mismo efectivo de
                // nuevo en cada apertura de caja.
                $income_payment = $this->getSumByPMT($row->income_payments);
                $technical_service_payment = $this->getSumByPMT($row->technical_service_payments);
                // Los gastos nuevos solo tienen metodo del catalogo comun.
                $expense_payment = $this->getSumByPMT($row->expense_payments);

                $egress = $purchase_payment + $purchase_settlement_payment + $expense_payment;
                $entry = $document_payment +
                    $sale_note_payment +
                    $quotation_payment +
                    $contract_payment +
                    $income_payment +
                    $technical_service_payment;
                $balance =
                    $entry -
                    $egress;


                return [

                    'id' => $row->id,
                    'description' => $row->description,
                    'expense_payment' => self::FormatNumber($expense_payment),
                    'sale_note_payment' => self::FormatNumber($sale_note_payment),

                    'document_payment' => self::FormatNumber($document_payment),
                    'purchase_payment' => self::FormatNumber($purchase_payment),
                    'purchase_settlement_payment' => self::FormatNumber($purchase_settlement_payment),
                    'quotation_payment' => self::FormatNumber($quotation_payment),
                    'contract_payment' => self::FormatNumber($contract_payment),
                    'income_payment' => self::FormatNumber($income_payment),
                    'technical_service_payment' => self::FormatNumber($technical_service_payment),

                    'debs' => self::FormatNumber($egress),
                    'credits' => self::FormatNumber($entry),

                    'balance' => self::FormatNumber($balance),
                ];

            });

            return $records;
        }

        /**
         * @param Collection $records
         * @param false      $include_credit_notes
         *
         * @return mixed
         */
        public function getSumByPMT($records, $include_credit_notes = false)
        {
            // Las notas de crédito ya no se restan: no hace falta cargarlas
            $this->loadAssociatedRecordPayments($records);

            // Dinero que se movio: la devolucion sobre una NC resta. Ya no se
            // resta el total de la NC en cada pago ($include_credit_notes queda
            // por compatibilidad), igual que el balance y el libro de caja.
            return $records->sum(function ($row) {

                if ($row instanceof DocumentPayment && ($row->from_sale_note || $row->from_quotation)) {
                    return 0;
                }

                $total_currency_type = $this->calculateTotalCurrencyType($row->associated_record_payment, $row->payment);

                $is_refund = $row->associated_record_payment instanceof Document
                    && $row->associated_record_payment->document_type_id === '07';

                return $is_refund ? -$total_currency_type : $total_currency_type;
            });

        }

        /**
         * @param Collection $expense_method_types
         *
         * @return Collection|\Illuminate\Support\Collection
         */
        public function getRecordsByExpenseMethodTypes($expense_method_types)
        {

            $records = $expense_method_types->map(function ($row) {

                // dd($row->expense_payments);
                $expense_payment = $this->getSumByPMT($row->expense_payments);

                return [

                    'id' => $row->id,
                    'description' => $row->description,
                    'expense_payment' => self::FormatNumber($expense_payment),
                    'sale_note_payment' => '-',
                    'document_payment' => '-',
                    'quotation_payment' => '-',
                    'contract_payment' => '-',
                    'income_payment' => '-',
                    'purchase_payment' => '-',
                    'technical_service_payment' => '-',
                    'purchase_settlement_payment' => '-',
                    'balance' => self::FormatNumber($expense_payment),

                ];

            });

            return $records;
        }

        /**
         * @param Collection|\Illuminate\Support\Collection $records_by_pmt
         * @param Collection|\Illuminate\Support\Collection $records_by_emt
         *
         * @return array
         */
        public function getTotalsPaymentMethodType($records_by_pmt, $records_by_emt)
        {

            $t_documents = 0;
            $t_sale_notes = 0;
            $t_quotations = 0;
            $t_contracts = 0;
            $t_purchases = 0;
            $t_purchase_settlement = 0;
            $t_expenses = 0;
            $t_income = 0;
            $t_technical_services = 0;

            $t_documents = $records_by_pmt->sum('document_payment');
            $t_sale_notes = $records_by_pmt->sum('sale_note_payment');
            $t_quotations = $records_by_pmt->sum('quotation_payment');
            $t_contracts = $records_by_pmt->sum('contract_payment');
            $t_purchases = $records_by_pmt->sum('purchase_payment') ;
            $t_purchase_settlement = $records_by_pmt->sum('purchase_settlement_payment') ;
            $t_income = $records_by_pmt->sum('income_payment');
            $t_technical_services = $records_by_pmt->sum('technical_service_payment');
            $t_balance = $records_by_pmt->sum('balance') - $records_by_emt->sum('balance');
            $t_expenses = $records_by_pmt->sum('expense_payment') + $records_by_emt->sum('expense_payment');
            $t_bank_loan_payment = $records_by_pmt->sum('bankLoanPayment') ;
            $t_bank_loan = $records_by_pmt->sum('$bankLoan') ;

            /*
            foreach ($records_by_pmt as $value) {

                $t_documents += $value['document_payment'];
                $t_sale_notes += $value['sale_note_payment'];
                $t_quotations += $value['quotation_payment'];
                $t_contracts += $value['contract_payment'];
                $t_purchases += $value['purchase_payment'];
                $t_income += $value['income_payment'];
                $t_technical_services += $value['technical_service_payment'];

            }

            foreach ($records_by_emt as $value) {

                $t_expenses += $value['expense_payment'];

            }

            */
            return [
                't_documents' => self::FormatNumber($t_documents),
                't_sale_notes' => self::FormatNumber($t_sale_notes),
                't_quotations' => self::FormatNumber($t_quotations),
                't_contracts' => self::FormatNumber($t_contracts),
                't_purchases' => self::FormatNumber($t_purchases),
                't_purchase_settlement' => self::FormatNumber($t_purchase_settlement),
                't_expenses' => self::FormatNumber($t_expenses),
                't_income' => self::FormatNumber($t_income),
                't_technical_services' => self::FormatNumber($t_technical_services),
                't_balance' => self::FormatNumber($t_balance),
                't_bank_loan' => self::FormatNumber($t_bank_loan),
                't_bank_loan_payment' => self::FormatNumber($t_bank_loan_payment),
            ];

        }


        //cash transaction

        public function createGlobalPaymentTransaction($model, $row)
        {

            $destination = $this->getDestinationRecordTransaction($row);
            $company = Company::active();

            $model->global_payment()->create([
                'user_id' => auth()->id(),
                'soap_type_id' => $company->soap_type_id,
                'destination_id' => $destination['destination_id'],
                'destination_type' => $destination['destination_type'],
            ]);

        }

        public function getDestinationRecordTransaction($row)
        {

            if ($row['payment_destination_id'] === 'cash') {

                $destination_id = $this->getCashTransaction($row['user_id'])['cash_id'];
                $destination_type = Cash::class;

            } else {

                $destination_id = $row['payment_destination_id'];
                $destination_type = BankAccount::class;

            }

            return [
                'destination_id' => $destination_id,
                'destination_type' => $destination_type,
            ];
        }

        public function getCashTransaction($user_id)
        {

            $cash = Cash::where([['user_id', $user_id], ['state', true]])->first();

            if ($cash) {

                return [
                    'id' => 'cash',
                    'cash_id' => $cash->id,
                    'description' => ($cash->reference_number) ? "CAJA GENERAL - {$cash->reference_number}" : "CAJA GENERAL",
                ];

            }

            return null;

        }


        /**
         * 
         * Obtener soap_type_id para registro de entorno
         *
         * @return string
         */
        public function getCompanySoapTypeId()
        {
            return Company::getCompanySoapTypeId();
        }

    }
