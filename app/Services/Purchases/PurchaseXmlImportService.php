<?php

namespace App\Services\Purchases;

use App\CoreFacturalo\Requests\Inputs\Common\PersonInput;
use App\Models\Tenant\Catalogs\District;
use App\Models\Tenant\Catalogs\UnitType;
use App\Models\Tenant\Company;
use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitType;
use App\Models\Tenant\PaymentMethodType;
use App\Models\Tenant\Person;
use App\Models\Tenant\Purchase;
use App\Models\Tenant\PurchaseItem;
use App\Models\Tenant\SupplierItemCode;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Str;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Inventory\Models\Warehouse;

/**
 * Importación de compras desde el XML de la factura del proveedor.
 *
 * Dos pasos:
 *  - preview(): lee el XML y propone, para cada línea, el producto propio que le corresponde
 *    (found), uno parecido para confirmar (suggested) o crear uno nuevo (new). No guarda nada.
 *  - import(): vuelve a leer el XML y, con las decisiones del usuario, crea proveedor y
 *    productos nuevos, recuerda la relación código del proveedor → producto y registra la
 *    compra (el stock entra por el listener de PurchaseItem::created) y su pago o cuotas.
 *
 * Los importes salen siempre del XML, nunca del navegador.
 */
class PurchaseXmlImportService
{
    use FinanceTrait;

    const STATUS_FOUND = 'found';
    const STATUS_SUGGESTED = 'suggested';
    const STATUS_NEW = 'new';

    /** Diferencia tolerada entre la suma de las líneas y el total del XML */
    const TOLERANCE = 0.1;

    /** Similitud mínima (0-100) de la descripción para sugerir un producto */
    const MIN_SIMILARITY = 70;

    /** Similitud con la que un Código Interno igual se da por el mismo producto */
    const SAME_ITEM_SIMILARITY = 85;

    /** @var UblInvoiceParser */
    protected $parser;

    public function __construct(?UblInvoiceParser $parser = null)
    {
        $this->parser = $parser ?: new UblInvoiceParser();
    }

    // ================================================================ vista previa

    /**
     * @throws Exception
     */
    public function preview(string $xml): array
    {
        $invoice = $this->parser->parse($xml);

        $supplier = $this->findSupplier($invoice['supplier']['number']);
        $person_ids = $this->personIds($invoice['supplier']['number']);
        $lines = $this->matchLines($invoice['lines'], $person_ids);

        $company = Company::active();
        $warnings = [];

        if ($invoice['customer_number'] && $company && $invoice['customer_number'] !== $company->number) {
            $warnings[] = "La factura está emitida a otro RUC/DNI ({$invoice['customer_number']}), no a tu empresa ({$company->number}).";
        }

        $duplicate = $this->findDuplicate($invoice);

        return [
            'document' => [
                'document_type_id' => $invoice['document_type_id'],
                'series' => $invoice['series'],
                'number' => $invoice['number'],
                'date_of_issue' => $invoice['date_of_issue'],
                'time_of_issue' => $invoice['time_of_issue'],
                'date_of_due' => $invoice['date_of_due'],
                'currency_type_id' => $invoice['currency_type_id'],
                'customer_number' => $invoice['customer_number'],
                'payment_condition_id' => $invoice['payment']['is_credit'] ? '02' : '01',
                'fees' => $invoice['payment']['fees'],
            ],
            'supplier' => array_merge($invoice['supplier'], [
                'id' => $supplier ? $supplier->id : null,
                'exists' => (bool) $supplier,
                'registered_name' => $supplier ? $supplier->name : null,
            ]),
            'duplicate' => $duplicate ? [
                'id' => $duplicate->id,
                'number_full' => "{$duplicate->series}-{$duplicate->number}",
                'date_of_issue' => optional($duplicate->date_of_issue)->format('Y-m-d'),
            ] : null,
            'allowances' => $invoice['allowances'],
            'totals' => $this->compareTotals($invoice),
            'lines' => $lines,
            'warnings' => $warnings,
            'defaults' => [
                'warehouse_id' => $this->defaultWarehouseId(),
            ],
        ];
    }

    /**
     * Para cada línea: producto encontrado, sugerido o nuevo.
     *
     * Orden: relación guardada del proveedor → código de barras (producto o presentación) →
     * código del proveedor igual a un Código Interno (sugerido) → descripción parecida (sugerido).
     * El código SUNAT no se usa: es una categoría y muchos proveedores mandan uno genérico.
     */
    public function matchLines(array $lines, array $person_ids): array
    {
        $codes = collect($lines)->map(function ($line) {
            return $this->mappingKey($line);
        })->filter()->unique()->values();

        $mappings = $person_ids && $codes->isNotEmpty()
            ? SupplierItemCode::whereIn('person_id', $person_ids)
                ->whereIn('supplier_code', $codes)
                ->orderByDesc('updated_at')
                ->get()
                ->unique('supplier_code')
                ->keyBy('supplier_code')
            : collect();

        $barcodes = collect($lines)->pluck('barcode')->filter()->unique()->values();
        $items_by_barcode = $barcodes->isNotEmpty()
            ? Item::whereIn('barcode', $barcodes)->where('active', true)->get()->keyBy('barcode')
            : collect();
        $units_by_barcode = $barcodes->isNotEmpty()
            ? ItemUnitType::whereIn('barcode', $barcodes)->get()->keyBy('barcode')
            : collect();

        $supplier_codes = collect($lines)->pluck('supplier_code')->filter()->unique()->values();
        $items_by_internal = $supplier_codes->isNotEmpty()
            ? Item::whereIn('internal_id', $supplier_codes)->where('active', true)->get()->keyBy('internal_id')
            : collect();

        $item_ids = $mappings->pluck('item_id')
            ->merge($units_by_barcode->pluck('item_id'))
            ->unique()->values();
        $items_by_id = $item_ids->isNotEmpty()
            ? Item::whereIn('id', $item_ids)->get()->keyBy('id')
            : collect();

        $result = [];
        foreach ($lines as $line) {
            $match = null;
            $key = $this->mappingKey($line);

            if ($key && $mappings->has($key) && $items_by_id->has($mappings[$key]->item_id)) {
                $mapping = $mappings[$key];
                $match = $this->match(self::STATUS_FOUND, 'mapping', $items_by_id[$mapping->item_id], $mapping->item_unit_type_id);
            }

            if (!$match && $line['barcode']) {
                if ($items_by_barcode->has($line['barcode'])) {
                    $match = $this->match(self::STATUS_FOUND, 'barcode', $items_by_barcode[$line['barcode']]);
                } elseif ($units_by_barcode->has($line['barcode']) && $items_by_id->has($units_by_barcode[$line['barcode']]->item_id)) {
                    $unit = $units_by_barcode[$line['barcode']];
                    $match = $this->match(self::STATUS_FOUND, 'barcode', $items_by_id[$unit->item_id], $unit->id);
                }
            }

            // Mismo código y casi la misma descripción: es el mismo producto. Solo el código: se sugiere.
            if (!$match && $line['supplier_code'] && $items_by_internal->has($line['supplier_code'])) {
                $item = $items_by_internal[$line['supplier_code']];
                $similarity = $this->similarity($line['description'], $item->description);
                $status = $similarity >= self::SAME_ITEM_SIMILARITY ? self::STATUS_FOUND : self::STATUS_SUGGESTED;
                $match = $this->match($status, 'internal_id', $item, null, $similarity);
            }

            if (!$match && ($similar = $this->findSimilar($line['description']))) {
                $match = $this->match(self::STATUS_SUGGESTED, 'description', $similar['item'], null, $similar['score']);
            }

            $result[] = array_merge($line, $match ?: [
                'status' => self::STATUS_NEW,
                'source' => null,
                'item' => null,
                'item_unit_type_id' => null,
                'similarity' => null,
            ]);
        }

        return $result;
    }

    protected function match(string $status, string $source, Item $item, $item_unit_type_id = null, $similarity = null): array
    {
        return [
            'status' => $status,
            'source' => $source,
            'item' => $this->itemSummary($item),
            'item_unit_type_id' => $item_unit_type_id,
            'similarity' => $similarity,
        ];
    }

    public function itemSummary(Item $item): array
    {
        $item->loadMissing('item_unit_types');

        return [
            'id' => $item->id,
            'description' => $item->description,
            'internal_id' => $item->internal_id,
            'full_description' => ($item->internal_id ? "{$item->internal_id} - " : '') . $item->description,
            'unit_type_id' => $item->unit_type_id,
            'item_unit_types' => $item->item_unit_types->map(function ($unit) {
                return [
                    'id' => $unit->id,
                    'description' => $unit->description,
                    'unit_type_id' => $unit->unit_type_id,
                    'quantity_unit' => (float) $unit->quantity_unit,
                ];
            })->values(),
            'blocked_reason' => $this->blockedReason($item),
        ];
    }

    /**
     * Productos que no se pueden importar en automático: necesitan datos que el XML no trae.
     */
    protected function blockedReason(Item $item): ?string
    {
        if ($item->series_enabled) {
            return 'maneja series: regístralo desde "Nueva compra" para ingresar los números de serie';
        }
        if ($item->lots_enabled) {
            return 'maneja lotes: regístralo desde "Nueva compra" para ingresar el lote y vencimiento';
        }
        if ($item->variations()->exists()) {
            return 'tiene variaciones: elige la variación que corresponde';
        }

        return null;
    }

    /**
     * Producto con descripción parecida. Se buscan candidatos que contengan las dos palabras
     * más largas y se elige el de mayor similitud.
     */
    protected function findSimilar(string $description): ?array
    {
        $normalized = $this->normalize($description);
        $words = collect(explode(' ', $normalized))
            ->filter(function ($word) {
                return mb_strlen($word) >= 3;
            })
            ->sortByDesc(function ($word) {
                return mb_strlen($word);
            })
            ->take(2)
            ->values();

        if ($words->isEmpty()) {
            return null;
        }

        $query = Item::query()->where('active', true)->whereDoesntHave('variations');
        foreach ($words as $word) {
            $query->where('description', 'like', '%' . $word . '%');
        }

        $best = null;
        foreach ($query->limit(30)->get() as $candidate) {
            $percent = $this->similarity($description, $candidate->description);
            if ($percent >= self::MIN_SIMILARITY && (!$best || $percent > $best['score'])) {
                $best = ['item' => $candidate, 'score' => $percent];
            }
        }

        return $best;
    }

    /**
     * Similitud (0-100) entre dos descripciones, sin importar mayúsculas, tildes ni signos.
     */
    protected function similarity(string $a, string $b): int
    {
        similar_text($this->normalize($a), $this->normalize($b), $percent);

        return (int) round($percent);
    }

    protected function compareTotals(array $invoice): array
    {
        $totals = $invoice['totals'];
        $paid_lines = collect($invoice['lines'])->where('is_free', false);

        $lines = [
            'total_value' => round($paid_lines->sum('total_value'), 2),
            'total_taxes' => round($paid_lines->sum('total_taxes'), 2),
            'total' => round($paid_lines->sum('total'), 2),
        ];

        // Un descuento global que afecta la base (02/04) baja el valor y el IGV de toda la
        // factura: la suma de las líneas solo se compara contra el valor de venta.
        $base_allowance = collect($invoice['allowances'])
            ->where('is_charge', false)
            ->whereIn('code', ['02', '04'])
            ->sum('amount');

        if ($base_allowance > 0) {
            $expected = round($lines['total_value'] - $base_allowance, 2);
            $xml = $totals['total_value'];
        } else {
            $expected = $lines['total'];
            $xml = $totals['total_tax_inclusive'] !== null
                ? $totals['total_tax_inclusive']
                : round($totals['total'] + $totals['total_discount'] - $totals['total_charge'] + $totals['total_prepayment'], 2);
        }

        $difference = round($xml - $expected, 2);

        return [
            'xml' => $totals,
            'lines' => $lines,
            'difference' => $difference,
            'matches' => abs($difference) <= self::TOLERANCE,
        ];
    }

    // ================================================================ guardar

    /**
     * Registra la compra. Debe llamarse dentro de una transacción de la conexión tenant.
     *
     * $input:
     *  - xml: contenido del XML
     *  - warehouse_id
     *  - payment_condition_id: '01' contado | '02' crédito
     *  - payment_method_type_id, payment_destination_id: solo contado
     *  - exchange_rate_sale: obligatorio si la factura no es en soles
     *  - lines: [index => ['item_id' => ?int, 'item_unit_type_id' => ?int, 'create' => bool, 'sale_unit_price' => ?float]]
     *
     * @return array ['purchase' => Purchase, 'created_items' => Item[], 'supplier_created' => bool]
     * @throws Exception
     */
    public function import(array $input): array
    {
        $invoice = $this->parser->parse((string) ($input['xml'] ?? ''));

        if ($duplicate = $this->findDuplicate($invoice)) {
            throw new Exception("La compra {$duplicate->series}-{$duplicate->number} de este proveedor ya fue registrada.");
        }

        $warehouse = Warehouse::find($input['warehouse_id'] ?? null);
        if (!$warehouse) {
            throw new Exception('Selecciona el almacén donde ingresará la mercadería.');
        }

        $currency_type_id = $invoice['currency_type_id'];
        $exchange_rate = $currency_type_id === 'PEN' ? 1 : (float) ($input['exchange_rate_sale'] ?? 0);
        if ($exchange_rate <= 0) {
            throw new Exception("Ingresa el tipo de cambio: la factura está en {$currency_type_id}.");
        }

        $decisions = collect($input['lines'] ?? [])->keyBy(function ($row, $key) {
            return (int) ($row['index'] ?? $key);
        });

        // Se valida todo antes de crear nada
        $resolved = [];
        foreach ($invoice['lines'] as $line) {
            $decision = $decisions->get($line['index'], []);
            $item_id = $decision['item_id'] ?? null;

            if ($item_id) {
                $item = Item::find($item_id);
                if (!$item) {
                    throw new Exception("Línea " . ($line['index'] + 1) . ": el producto elegido no existe.");
                }
                if ($reason = $this->blockedReason($item)) {
                    throw new Exception("Línea " . ($line['index'] + 1) . ": \"{$item->description}\" {$reason}.");
                }

                $unit = null;
                if (!empty($decision['item_unit_type_id'])) {
                    $unit = ItemUnitType::where('item_id', $item->id)->find($decision['item_unit_type_id']);
                }

                $resolved[] = ['line' => $line, 'item' => $item, 'unit' => $unit, 'create' => false, 'decision' => $decision];
            } elseif (!empty($decision['create'])) {
                $resolved[] = ['line' => $line, 'item' => null, 'unit' => null, 'create' => true, 'decision' => $decision];
            } else {
                throw new Exception("Línea " . ($line['index'] + 1) . " ({$line['description']}): elige un producto o márcala para crear.");
            }
        }

        [$supplier, $supplier_created] = $this->resolveSupplier($invoice['supplier']);

        $created_items = [];
        foreach ($resolved as &$row) {
            if ($row['create']) {
                $row['item'] = $this->createItem($row['line'], $row['decision'], $warehouse, $currency_type_id, $exchange_rate);
                $created_items[] = $row['item'];
            }

            $this->rememberCode($supplier->id, $row['line'], $row['item'], $row['unit']);
        }
        unset($row);

        $purchase = $this->createPurchase($invoice, $input, $supplier, $warehouse, $exchange_rate, $resolved);

        return [
            'purchase' => $purchase,
            'created_items' => $created_items,
            'supplier_created' => $supplier_created,
        ];
    }

    protected function createPurchase(array $invoice, array $input, Person $supplier, Warehouse $warehouse, float $exchange_rate, array $resolved): Purchase
    {
        $totals = $invoice['totals'];
        $is_credit = ($input['payment_condition_id'] ?? '01') === '02';

        $purchase = Purchase::create([
            'user_id' => auth()->id(),
            'external_id' => Str::uuid()->toString(),
            'establishment_id' => $warehouse->establishment_id,
            'soap_type_id' => Company::active()->soap_type_id,
            'state_type_id' => '01',
            'group_id' => $invoice['document_type_id'] === '01' ? '01' : '02',
            'document_type_id' => $invoice['document_type_id'],
            'series' => $invoice['series'],
            'number' => $invoice['number'],
            'date_of_issue' => $invoice['date_of_issue'],
            'time_of_issue' => Carbon::parse($invoice['time_of_issue'])->format('H:i:s'),
            'date_of_due' => $invoice['date_of_due'],
            'supplier_id' => $supplier->id,
            'supplier' => PersonInput::set($supplier->id),
            'currency_type_id' => $invoice['currency_type_id'],
            'exchange_rate_sale' => $exchange_rate,
            'payment_condition_id' => $is_credit ? '02' : '01',
            'total_prepayment' => $totals['total_prepayment'],
            'total_discount' => $totals['total_discount'],
            'total_charge' => $totals['total_charge'],
            'total_exportation' => $totals['total_exportation'],
            'total_free' => $totals['total_free'],
            'total_taxed' => $totals['total_taxed'],
            'total_unaffected' => $totals['total_unaffected'],
            'total_exonerated' => $totals['total_exonerated'],
            'total_igv' => $totals['total_igv'],
            'total_base_isc' => $totals['total_base_isc'],
            'total_isc' => $totals['total_isc'],
            'total_base_other_taxes' => 0,
            'total_other_taxes' => $totals['total_other_taxes'],
            'total_taxes' => $totals['total_taxes'],
            'total_value' => $totals['total_value'],
            'total' => $totals['total'],
            'discounts' => $this->globalDiscounts($invoice['allowances']),
            'charges' => [],
            'guides' => [],
            'observation' => 'Importada desde XML',
        ]);

        foreach ($resolved as $row) {
            $line = $row['line'];
            $item = $row['item'];

            $purchase_item = new PurchaseItem();
            $purchase_item->fill([
                'item_id' => $item->id,
                'item' => $this->itemJson($item, $row['unit']),
                'quantity' => $line['quantity'],
                'unit_value' => $line['unit_value'],
                'affectation_igv_type_id' => $line['affectation_igv_type_id'],
                'total_base_igv' => $line['total_base_igv'],
                'percentage_igv' => $line['percentage_igv'],
                'total_igv' => $line['total_igv'],
                'system_isc_type_id' => $line['total_isc'] > 0 ? '01' : null,
                'total_base_isc' => $line['total_base_isc'],
                'percentage_isc' => $line['percentage_isc'],
                'total_isc' => $line['total_isc'],
                'total_base_other_taxes' => 0,
                'percentage_other_taxes' => 0,
                'total_other_taxes' => $line['total_other_taxes'],
                'total_taxes' => $line['total_taxes'],
                'price_type_id' => $line['is_free'] ? '02' : '01',
                'unit_price' => $line['unit_price'],
                'total_value' => $line['total_value'],
                'total' => $line['total'],
                'attributes' => [],
                'charges' => [],
                'discounts' => [],
                'warehouse_id' => $warehouse->id,
            ]);
            $purchase_item->purchase_id = $purchase->id;
            $purchase_item->save();
        }

        if ($is_credit) {
            $this->createFees($purchase, $invoice);
        } else {
            $this->createPayment($purchase, $input);
        }

        return $purchase;
    }

    protected function createFees(Purchase $purchase, array $invoice): void
    {
        $method = PaymentMethodType::where('is_credit', true)->orderByRaw("id = '09' desc")->orderBy('id')->first();
        if (!$method) {
            throw new Exception('No hay un método de pago de tipo crédito configurado.');
        }

        $fees = $invoice['payment']['fees'] ?: [[
            'date' => $invoice['date_of_due'],
            'amount' => $invoice['totals']['total'],
        ]];

        foreach ($fees as $fee) {
            $purchase->fee()->create([
                'date' => $fee['date'],
                'currency_type_id' => $purchase->currency_type_id,
                'payment_method_type_id' => $method->id,
                'amount' => $fee['amount'],
            ]);
        }
    }

    protected function createPayment(Purchase $purchase, array $input): void
    {
        if ($purchase->total <= 0) {
            return;
        }

        $payment = $this->defaultPaymentDestination([
            'date_of_payment' => $purchase->date_of_issue->format('Y-m-d'),
            'payment_method_type_id' => $input['payment_method_type_id'] ?? '01',
            'payment_destination_id' => $input['payment_destination_id'] ?? null,
            'reference' => null,
            'payment' => $purchase->total,
        ]);

        $record_payment = $purchase->purchase_payments()->create($payment);
        $this->createGlobalPayment($record_payment, $payment + ['is_expense' => true]);
    }

    /**
     * Descuentos globales con la forma que usa el formulario de compras.
     */
    protected function globalDiscounts(array $allowances): array
    {
        return collect($allowances)->where('is_charge', false)->map(function ($row) {
            return [
                'discount_type_id' => $row['code'],
                'description' => $row['code'] === '03'
                    ? 'Descuentos globales que no afectan la base imponible del IGV/IVAP'
                    : 'Descuentos globales que afectan la base imponible del IGV/IVAP',
                'factor' => $row['factor'],
                'amount' => $row['amount'],
                'base' => $row['base'],
                'is_amount' => true,
            ];
        })->values()->all();
    }

    /**
     * Datos del producto que se guardan en la línea de compra (lo leen el PDF, el kardex y la edición).
     */
    protected function itemJson(Item $item, ?ItemUnitType $unit): array
    {
        return [
            'id' => $item->id,
            'description' => $item->description,
            'internal_id' => $item->internal_id,
            'item_code' => $item->item_code,
            'unit_type_id' => $unit ? $unit->unit_type_id : $item->unit_type_id,
            'currency_type_id' => $item->currency_type_id,
            'sale_unit_price' => $item->sale_unit_price,
            'purchase_unit_price' => $item->purchase_unit_price,
            'is_set' => (bool) $item->is_set,
            'lots_enabled' => (bool) $item->lots_enabled,
            'series_enabled' => (bool) $item->series_enabled,
            'presentation' => $unit ? [
                'id' => $unit->id,
                'description' => $unit->description,
                'item_id' => $unit->item_id,
                'unit_type_id' => $unit->unit_type_id,
                'quantity_unit' => (float) $unit->quantity_unit,
            ] : null,
        ];
    }

    protected function createItem(array $line, array $decision, Warehouse $warehouse, string $currency_type_id, float $exchange_rate): Item
    {
        $to_pen = $currency_type_id === 'PEN' ? 1 : $exchange_rate;
        $cost = round($line['unit_price'] * $to_pen, 6);

        $sale_price = isset($decision['sale_unit_price']) && is_numeric($decision['sale_unit_price']) && $decision['sale_unit_price'] > 0
            ? (float) $decision['sale_unit_price']
            : $cost;

        $affectation = $line['is_free'] ? '10' : $line['affectation_igv_type_id'];

        $internal_id = $this->freeInternalId($line['supplier_code']);

        $item = Item::create([
            'description' => mb_substr($line['description'], 0, 600),
            'item_type_id' => '01',
            'internal_id' => $internal_id,
            'item_code' => $line['sunat_code'],
            'barcode' => $line['barcode'] && !Item::where('barcode', $line['barcode'])->exists() ? $line['barcode'] : null,
            'unit_type_id' => $this->unitTypeId($line['unit_type_id']),
            'currency_type_id' => 'PEN',
            'sale_unit_price' => $sale_price,
            'purchase_unit_price' => $cost,
            'sale_affectation_igv_type_id' => $affectation,
            'purchase_affectation_igv_type_id' => $affectation,
            'has_igv' => true,
            'purchase_has_igv' => true,
            'stock' => 0,
            'stock_min' => 0,
            'warehouse_id' => $warehouse->id,
            'is_set' => false,
            'lots_enabled' => false,
            'series_enabled' => false,
            'image' => 'imagen-no-disponible.jpg',
            'image_medium' => 'imagen-no-disponible.jpg',
            'image_small' => 'imagen-no-disponible.jpg',
        ]);

        // Item::create solo deja en memoria lo asignado; los valores por defecto se cargan aquí
        return $item->refresh();
    }

    /**
     * El código del proveedor como Código Interno, si nadie lo usa. Es solo un dato de referencia:
     * la relación con el proveedor se guarda en supplier_item_codes.
     */
    protected function freeInternalId(?string $code): ?string
    {
        if (!$code) {
            return null;
        }

        $code = mb_substr($code, 0, 100);

        return Item::where('internal_id', $code)->exists() ? null : $code;
    }

    protected function unitTypeId(?string $code): string
    {
        if ($code && UnitType::where('id', $code)->where('active', true)->exists()) {
            return $code;
        }

        return 'NIU';
    }

    protected function rememberCode(int $person_id, array $line, Item $item, ?ItemUnitType $unit): void
    {
        $key = $this->mappingKey($line);
        if (!$key) {
            return;
        }

        SupplierItemCode::updateOrCreate(
            ['person_id' => $person_id, 'supplier_code' => $key],
            ['item_id' => $item->id, 'item_unit_type_id' => $unit ? $unit->id : null]
        );
    }

    /**
     * Clave con la que se recuerda la línea: el código del proveedor o, si no manda código,
     * su descripción normalizada.
     */
    public function mappingKey(array $line): ?string
    {
        if (!empty($line['supplier_code'])) {
            return mb_substr(trim($line['supplier_code']), 0, 100);
        }

        $description = $this->normalize($line['description'] ?? '');

        return $description === '' ? null : mb_substr('DESC:' . $description, 0, 100);
    }

    // ================================================================ proveedor

    protected function findSupplier(string $number): ?Person
    {
        return Person::where('type', 'suppliers')->where('number', $number)->orderBy('id')->first();
    }

    /**
     * Todas las fichas con ese RUC: las relaciones se recuerdan aunque el proveedor
     * se haya registrado dos veces.
     */
    protected function personIds(string $number): array
    {
        return Person::where('type', 'suppliers')->where('number', $number)->pluck('id')->all();
    }

    /**
     * @return array [Person, bool creado]
     */
    protected function resolveSupplier(array $data): array
    {
        if ($supplier = $this->findSupplier($data['number'])) {
            return [$supplier, false];
        }

        // Si ya está registrado como cliente se copian sus datos de ubicación y contacto
        $customer = Person::where('number', $data['number'])->orderBy('id')->first();

        $ubigeo = $data['ubigeo'] && District::where('id', $data['ubigeo'])->exists() ? $data['ubigeo'] : null;

        $supplier = Person::create([
            'type' => 'suppliers',
            'identity_document_type_id' => $data['identity_document_type_id'],
            'number' => $data['number'],
            'name' => $data['name'],
            'trade_name' => $data['trade_name'] !== $data['name'] ? $data['trade_name'] : null,
            'country_id' => 'PE',
            'department_id' => $ubigeo ? substr($ubigeo, 0, 2) : optional($customer)->department_id,
            'province_id' => $ubigeo ? substr($ubigeo, 0, 4) : optional($customer)->province_id,
            'district_id' => $ubigeo ?: optional($customer)->district_id,
            'address' => $data['address'] ?: optional($customer)->address,
            'email' => optional($customer)->email,
            'telephone' => optional($customer)->telephone,
        ]);

        return [$supplier, true];
    }

    // ================================================================ utilidades

    protected function findDuplicate(array $invoice): ?Purchase
    {
        $person_ids = Person::where('number', $invoice['supplier']['number'])->pluck('id');
        if ($person_ids->isEmpty()) {
            return null;
        }

        return Purchase::whereIn('supplier_id', $person_ids)
            ->where('document_type_id', $invoice['document_type_id'])
            ->where('series', $invoice['series'])
            ->where('number', $invoice['number'])
            ->whereNotIn('state_type_id', Purchase::VOIDED_REJECTED_IDS)
            ->first();
    }

    protected function defaultWarehouseId(): ?int
    {
        $establishment_id = optional(auth()->user())->establishment_id;

        $warehouse = $establishment_id
            ? Warehouse::where('establishment_id', $establishment_id)->orderBy('id')->first()
            : null;

        return optional($warehouse ?: Warehouse::orderBy('id')->first())->id;
    }

    protected function normalize(string $text): string
    {
        $text = mb_strtoupper(Str::ascii($text));
        $text = preg_replace('/[^A-Z0-9]+/', ' ', $text);

        return trim(preg_replace('/\s+/', ' ', $text));
    }
}
