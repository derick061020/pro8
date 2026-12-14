<?php

    namespace Modules\Finance\Http\Controllers;

    use App\Models\Tenant\BankAccount;
    use App\Models\Tenant\Cash;
    use App\Services\Tenant\CashLedger;
    use App\Models\Tenant\Company;
    use App\Models\Tenant\Configuration;
    use App\Models\Tenant\Establishment;
    use App\Models\Tenant\TransferAccountPayment;
    use Auth;
    use Barryvdh\DomPDF\Facade\Pdf as PDF;
    use Carbon\Carbon;
    use Illuminate\Contracts\View\Factory;
    use Illuminate\Foundation\Application;
    use Illuminate\Http\Request;
    use Illuminate\Http\Response;
    use Illuminate\Routing\Controller;
    use Illuminate\Support\Collection;
    use Illuminate\View\View;
    use Modules\Finance\Exports\BalanceExport;
    use Modules\Finance\Models\GlobalPayment;
    use Modules\Finance\Traits\FinanceTrait;
    use Illuminate\Support\Facades\DB;
    use Symfony\Component\HttpFoundation\BinaryFileResponse;

    class BalanceController extends Controller
    {

        use FinanceTrait;

        /**
         * @return Factory|Application|View
         */
        public function index()
        {
            $configuration = Configuration::first();
            return view('finance::balance.index', compact('configuration'));
        }


        /**
         * @return array
         */
        public function filter()
        {

            $payment_types = [];
            $destination_types = [];

            return compact('payment_types', 'destination_types');
        }

        /**
         * @param Request $request
         *
         * @return array
         */
        public function records(Request $request)
        {   
            return $this->setTotals([], $this->getRecords($request->all()));
        }

        /**
         * @param array                                               $data
         * @param \Illuminate\Database\Eloquent\Collection|Collection $record
         */
        public function setTotals($data = [], $record)
        {
            $data['records'] = $record;
            $data['totals'] = [];
            // La fila de cobros mal registrados con destino caja se muestra pero no suma.
            $record = collect($record)->reject(fn ($row) => !empty($row['excluded_from_totals']));

            // La caja no tiene saldo inicial ('-'): solo suman las cuentas
            $data['totals']['t_initial_balance'] = $this::FormatNumber($record->sum(function ($row) {
                return is_numeric($row['initial_balance']) ? (float) $row['initial_balance'] : 0;
            }));
            $data['totals']['t_documents'] = $this::FormatNumber($record->sum('document_payment'));
            $data['totals']['t_sale_notes'] = $this::FormatNumber($record->sum('sale_note_payment'));
            $data['totals']['t_quotations'] = $this::FormatNumber($record->sum('quotation_payment'));
            $data['totals']['t_contracts'] = $this::FormatNumber($record->sum('contract_payment'));
            $data['totals']['t_technical_services'] = $this::FormatNumber($record->sum('technical_service_payment'));
            $data['totals']['t_income'] = $this::FormatNumber($record->sum('income_payment'));
            $data['totals']['t_expenses'] = $this::FormatNumber($record->sum('expense_payment'));
            $data['totals']['t_balance'] = $this::FormatNumber($record->sum('balance'));
            $data['totals']['t_purchases'] = $this::FormatNumber($record->sum('purchase_payment'));
            $data['totals']['t_bank_loan'] = $this::FormatNumber($record->sum('bank_loan'));
            $data['totals']['t_bank_loan_payment'] = $this::FormatNumber($record->sum('bank_loan_payment'));
            $data['totals']['t_transfers'] = $this::FormatNumber($record->sum('transfer_beween_account'));
            return $data;
        }

        /**
         * Filas del Balance: una por cuenta bancaria, CAJA GENERAL y, si hay,
         * los cobros no efectivo registrados con destino caja (no suman).
         *
         * @param array $request
         *
         * @return \Illuminate\Database\Eloquent\Collection|Collection
         */
        public function getRecords($request = [])
        {
            set_time_limit(3900);

            $currency = ($request['currency_type_id'] ?? 'PEN') === 'USD' ? 'USD' : 'PEN';
            $data_of_period = $this->getDatesOfPeriod($request);

            $params = (object)[
                'date_start' => $data_of_period['d_start'],
                'date_end' => $data_of_period['d_end'],
            ];

            $bank_accounts = BankAccount::where('currency_type_id', $currency)
                ->with(['global_destination' => function ($query) use ($params) {
                    $query->whereFilterPaymentType($params);
                }, 'bank'])
                ->get();

            $balance_by_bank_acounts = $this->getBalanceByBankAcounts($bank_accounts, $currency, [
                'date_start' => $params->date_start,
                'date_end' => $params->date_end,
                'previous' => $this->bankPaymentsBefore($bank_accounts, $params->date_start),
            ]);

            return $balance_by_bank_acounts->toBase()->merge($this->cashRows($params->date_start, $params->date_end, $currency))->values();
        }

        /**
         * Pagos de cada cuenta anteriores al periodo, para su saldo de arrastre.
         *
         * @return array cuenta_id => Collection
         */
        private function bankPaymentsBefore($bank_accounts, $date_start)
        {
            if (!$date_start || $bank_accounts->isEmpty()) {
                return [];
            }

            $params = (object)[
                'date_start' => null,
                'date_end' => Carbon::parse($date_start)->subDay()->format('Y-m-d'),
            ];

            return GlobalPayment::where('destination_type', BankAccount::class)
                ->whereIn('destination_id', $bank_accounts->pluck('id'))
                ->whereFilterPaymentType($params)
                ->with('payment')
                ->get()
                ->groupBy('destination_id')
                ->all();
        }

        /**
         * CAJA GENERAL desde el libro de caja: la suma del arqueo de las cajas
         * activas en el periodo.
         *
         * @return array
         */
        private function cashRows($date_start, $date_end, $currency)
        {
            $summary = app(CashLedger::class)->periodSummary($date_start, $date_end, $currency);
            $count = count($summary['cash_ids']);

            $rows = [$this->cashRow('cash', 'CAJA GENERAL'.($count ? " ({$count} ".($count === 1 ? 'caja' : 'cajas').')' : ''), $summary['cash'])];

            $misfiled = $summary['misfiled'];
            if (collect($misfiled)->except('balance')->filter(fn ($value) => $value != 0)->isNotEmpty()) {
                $rows[] = $this->cashRow('cash_misfiled', 'Registrado con destino caja (no es efectivo, no suma)', $misfiled) + [
                    'excluded_from_totals' => true,
                ];
            }

            return $rows;
        }

        private function cashRow($id, $description, array $columns)
        {
            $row = ['id' => $id, 'description' => $description, 'bank_loan' => '0.00', 'bank_loan_payment' => '0.00'];

            foreach ($columns as $key => $value) {
                $row[$key] = $this::FormatNumber($value);
            }

            return $row;
        }

        /**
         * @param Request $request
         *
         * @return Response|BinaryFileResponse
         */
        public function pdf(Request $request)
        {

            $company = Company::first();
            $establishment = ($request->establishment_id)
                ? Establishment::findOrFail($request->establishment_id)
                : auth()->user()->establishment;
            $records = $this->getRecords($request->all());
            $data = $this->setTotals([], $records);
            $data['symbol'] = $request->currency_type_id === 'USD' ? '$' : 'S/';
            $pdf = PDF::loadView('finance::balance.report_pdf', compact('records', 'company', 'establishment', 'data'))->setPaper('a4', 'landscape');
            $filename = 'Balance_' . date('YmdHis');

            return $pdf->download($filename . '.pdf');
        }


        /**
         * @param Request $request
         *
         * @return Response|BinaryFileResponse
         */
        public function excel(Request $request)
        {

            $company = Company::first();
            $establishment = ($request->establishment_id)
                ? Establishment::findOrFail($request->establishment_id)
                : auth()->user()->establishment;
            $records = $this->getRecords($request->all());
            $data = $this->setTotals([], $records);
            $data['symbol'] = $request->currency_type_id === 'USD' ? '$' : 'S/';
            $balance = new BalanceExport();
            $balance
                ->records($records)
                ->setData($data)
                ->company($company)
                ->establishment($establishment);

            // return $balance->View();
            return $balance->download('Balance_' . Carbon::now() . '.xlsx');

        }

        public function getBankAcounts()
        {
            // El saldo que ve el modal es el mismo del Balance y de la validacion
            // del traspaso: getBalanceBySingleBankAcount sumaba tambien los pagos
            // de comprobantes anulados y de notas de venta ya convertidas.
            $params = (object)['date_start' => null, 'date_end' => null];
            $accounts = BankAccount::where('status', 1)
                ->with(['global_destination' => function ($query) use ($params) {
                    $query->whereFilterPaymentType($params);
                }, 'bank'])
                ->get();
            $balances = [];
            foreach ($accounts->groupBy('currency_type_id') as $currency => $group) {
                foreach ($this->getBalanceByBankAcounts($group, $currency ?: 'PEN') as $row) {
                    $balances[$row['id']] = $row['balance'];
                }
            }

            $banks = $accounts->transform(function ($bank) use ($balances) {
                $data = $this->getBalanceBySingleBankAcount($bank);
                $data['balance'] = str_replace(',', '', $balances[$bank->id] ?? '0');
                $data['id'] = "B:" . $bank->id;
                $data['bank_id'] = $bank->bank_id;
                $data['description'] = $bank->description;
                $data['number'] = $bank->number;
                $data['currency_type_id'] = $bank->currency_type_id;
                $data['cci'] = $bank->cci;

                $data['description'] = $data['description'] . " - " . $data['currency_type_id'] . " - " . $data['cci'];
                return $data;

            });
            return compact('banks');
        }

        public function getCashAcounts()
        {
            $cash = Cash::where('state', 1)
                ->where('user_id', Auth::user()->id)
                ->get()
                ->transform(function ($cash) {
                    $data = $this->getBalanceBySingleBankAcount($cash);
                    $data['id'] = "C:" . $cash->id;
                    $data['user_id'] = $cash->user_id;
                    $data['date_opening'] = $cash->date_opening;
                    $data['time_opening'] = $cash->time_opening;
                    $data['date_closed'] = $cash->date_closed;
                    $data['time_closed'] = $cash->time_closed;
                    $data['beginning_balance'] = $cash->beginning_balance;
                    $data['final_balance'] = $cash->final_balance;
                    $data['income'] = $cash->income;
                    $data['state'] = $cash->state;
                    $data['reference_number'] = $cash->reference_number;


                    // "Caja 0001 · abierta 15/10/2026"; sin referencia usa el id
                    // ("Caja #1 ..."), antes salía una opción en blanco.
                    $label = trim((string) $cash->reference_number) !== ''
                        ? 'Caja ' . trim($cash->reference_number)
                        : 'Caja #' . $cash->id;
                    if ($cash->date_opening) {
                        $label .= ' · abierta ' . Carbon::parse($cash->date_opening)->format('d/m/Y');
                    }
                    $data['description'] = $label;
                    return $data;

                });
            return compact('cash');
        }

        public function makeTransfer(Request $request)
        {
            $data = $request->input('data');
            if (!is_array($data)) {
                return ['success' => false, 'message' => 'Faltan los datos del traspaso.'];
            }

            $origin = null;
            $destiny = null;
            self::setAcountToTransfer($origin, $data['from'] ?? '');
            self::setAcountToTransfer($destiny, $data['to'] ?? '');

            // Monto en la moneda de origen: es lo que sale de la cuenta.
            $amount = round((float) ($data['amount_transform_temp'] ?? 0), 2);

            $error = $this->transferError($origin, $destiny, $amount);
            if ($error) {
                return ['success' => false, 'message' => $error];
            }

            // Lo que llega se calcula aqui con el tipo de cambio del dia; antes
            // lo mandaba el navegador y origen y destino podian no cuadrar.
            $received = $this->convertTransfer($amount, $this->transferCurrency($origin), $this->transferCurrency($destiny), (float) ($data['amount_transform'] ?? 0));
            if ($received === null) {
                return ['success' => false, 'message' => 'No hay tipo de cambio para hoy: no se puede traspasar entre monedas.'];
            }

            [$transfer, $transfer_minus] = DB::connection('tenant')->transaction(function () use ($origin, $destiny, $amount, $received) {
                $transfer = new TransferAccountPayment();
                $transfer_minus = new TransferAccountPayment();

                // Entra en destino (+) y sale de origen (-): cada registro es la
                // mitad de su cuenta, y cada una genera su global_payment.
                $this->fillTransfer($transfer, $origin, $destiny, $received);
                $this->fillTransfer($transfer_minus, $destiny, $origin, $amount * (-1));

                $transfer->push();
                $transfer_minus->push();

                return [$transfer, $transfer_minus];
            });

            return [
                'success' => true,
                'message' => 'Traspaso registrado.',
                'modelo' => compact('origin', 'destiny', 'transfer', 'transfer_minus'),
            ];
        }

        /**
         * @param BankAccount|Cash|null $origin
         * @param BankAccount|Cash|null $destiny
         *
         * @return string|null
         */
        private function transferError($origin, $destiny, float $amount)
        {
            if (empty($origin) || empty($destiny)) {
                return 'Elige la cuenta de origen y la de destino.';
            }

            if ($amount <= 0) {
                return 'El monto a traspasar debe ser mayor que cero.';
            }

            if (get_class($origin) === get_class($destiny) && $origin->id === $destiny->id) {
                return 'La cuenta de origen y la de destino son la misma.';
            }

            foreach ([$origin, $destiny] as $account) {
                // Una caja cerrada no recibe ni entrega dinero.
                if ($account instanceof Cash && !$account->state) {
                    return "La caja #{$account->id} está cerrada: no se puede traspasar dinero desde ni hacia ella.";
                }
                if ($account instanceof BankAccount && !$account->status) {
                    return "La cuenta {$account->description} está inactiva.";
                }
            }

            $symbol = $this->transferCurrency($origin) === 'USD' ? '$' : 'S/';

            if ($origin instanceof Cash) {
                // No se traspasa mas efectivo del que hay, en la moneda que sale.
                $balance = app(CashLedger::class)->balance($origin);
                $available = $this->transferCurrency($origin) === 'USD' ? $balance['expected_cash_usd'] : $balance['expected_cash'];

                if ($amount > $available + 0.01) {
                    return "La caja tiene {$symbol} ".number_format(max($available, 0), 2)." en efectivo; no alcanza para traspasar {$symbol} ".number_format($amount, 2).'.';
                }
            }

            if ($origin instanceof BankAccount) {
                $available = $this->bankAvailable($origin);

                if ($amount > $available + 0.01) {
                    return "La cuenta {$origin->description} tiene un saldo de {$symbol} ".number_format($available, 2)."; no alcanza para traspasar {$symbol} ".number_format($amount, 2).'.';
                }
            }

            return null;
        }

        /**
         * Saldo total de la cuenta con el mismo calculo del Balance.
         */
        private function bankAvailable(BankAccount $account)
        {
            $params = (object)['date_start' => null, 'date_end' => null];
            $accounts = BankAccount::where('id', $account->id)
                ->with(['global_destination' => function ($query) use ($params) {
                    $query->whereFilterPaymentType($params);
                }, 'bank'])
                ->get();

            return (float) $this->getBalanceByBankAcounts($accounts, $account->currency_type_id)->first()['balance'];
        }

        /**
         * La caja cuenta en soles salvo que el traspaso sea de una cuenta en dolares.
         */
        private function transferCurrency($account)
        {
            return $account instanceof BankAccount ? ($account->currency_type_id ?: 'PEN') : 'PEN';
        }

        /**
         * @return float|null null si hace falta un tipo de cambio y no hay
         */
        private function convertTransfer(float $amount, string $from, string $to, float $client_amount)
        {
            if ($from === $to) {
                return $amount;
            }

            $rate = (float) \App\Models\Tenant\ExchangeRate::where('date', date('Y-m-d'))->value('sale');
            if ($rate <= 0) {
                // Sin tipo de cambio guardado se acepta el que uso la pantalla,
                // que lo consulta en linea.
                return $client_amount > 0 ? round($client_amount, 2) : null;
            }

            return round($from === 'PEN' ? $amount / $rate : $amount * $rate, 2);
        }

        private function fillTransfer(TransferAccountPayment $transfer, $origin, $destiny, $amount)
        {
            $origin_is_cash = $origin instanceof Cash;
            $destiny_is_cash = $destiny instanceof Cash;

            if ($origin_is_cash && $destiny_is_cash) {
                $transfer->TransforFromCashToCash($origin->id, $destiny->id, $amount);
            } elseif ($origin_is_cash) {
                $transfer->TransforFromCashToBank($origin->id, $destiny->id, $amount);
            } elseif ($destiny_is_cash) {
                $transfer->TransforFromBankToCash($origin->id, $destiny->id, $amount);
            } else {
                $transfer->TransforFromBankToBank($origin->id, $destiny->id, $amount);
            }
        }


        public static function setAcountToTransfer(&$model, $id)
        {
            $split = explode(':', $id);

            if ($split[0] == 'C') {
                $model = Cash::find($split[1]);
            } elseif ($split[0] == 'B') {
                $model = BankAccount::find($split[1]);
            }
        }
    }
