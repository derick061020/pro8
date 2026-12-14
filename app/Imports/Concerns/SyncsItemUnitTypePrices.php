<?php

namespace App\Imports\Concerns;

use App\Models\Tenant\Item;
use App\Models\Tenant\ItemUnitType;
use App\Models\Tenant\ItemUnitTypePrice;
use App\Models\Tenant\PriceLabel;
use Exception;
use Illuminate\Support\Collection;

/**
 * Escritura de precios por etiqueta (price_labels) sobre la presentación de un
 * producto, con el mismo criterio que ItemController::store y el comando
 * items:fill-price-labels:
 *
 * - El precio real vive en item_unit_type_prices, uno por etiqueta, activo.
 * - price1/price2/price3 se mantienen por compatibilidad: comprobantes y POS
 *   todavía los leen según price_default. Las etiquetas 1, 2 y 3 son las
 *   originales migradas desde esas columnas.
 * - Presentación nueva: código de barras id + unidad + cantidad.
 */
trait SyncsItemUnitTypePrices
{
    /** @var int|null */
    protected $legacy_price_default;

    /**
     * Presentación sobre la que se escriben las listas.
     *
     * Con presentaciones activas se busca por unidad + descripción; sin ellas
     * se usa la única presentación del producto, como en el formulario.
     *
     * @return array{0: ItemUnitType, 1: bool} presentación y si fue creada
     *
     * @throws Exception
     */
    protected function resolveItemUnitType(Item $item, bool $enable_list_product, $unit_type_id = null, $description = null, $factor = null): array
    {
        if ($enable_list_product) {
            if (is_null($unit_type_id) || is_null($description)) {
                throw new Exception('Para las listas de precios debe indicar la unidad y la descripción de la presentación');
            }

            $unit_type_id = strtoupper(trim((string) $unit_type_id));
            $description = $this->normalizePresentationText($description);

            // Presentación existente sin distinguir espacios ni mayúsculas: se edita, no se duplica
            $itemUnitType = $item->item_unit_types()->get()->first(function ($presentation) use ($unit_type_id, $description) {
                return strtoupper(trim((string) $presentation->unit_type_id)) === $unit_type_id
                    && mb_strtolower($this->normalizePresentationText($presentation->description)) === mb_strtolower($description);
            });

            if ($itemUnitType) {
                // El factor del Excel también se edita
                if (is_numeric($factor) && (float) $factor > 0 && (float) $itemUnitType->quantity_unit != (float) $factor) {
                    $itemUnitType->quantity_unit = $factor;
                    $itemUnitType->save();
                }

                return [$itemUnitType, false];
            }

            return [$this->createItemUnitType($item, $description, $unit_type_id, $factor ?: 1), true];
        }

        $itemUnitType = $item->item_unit_types()->first();

        if ($itemUnitType) {
            return [$itemUnitType, false];
        }

        // Igual que el formulario sin presentaciones: descripción de la unidad, cantidad 1
        $description = optional($item->unit_type)->description ?: $item->description;

        return [$this->createItemUnitType($item, $description, $item->unit_type_id, 1), true];
    }

    /**
     * Quita espacios al inicio/fin y deja uno solo entre palabras.
     */
    protected function normalizePresentationText($value): string
    {
        return trim(preg_replace('/\s+/u', ' ', (string) $value));
    }

    protected function createItemUnitType(Item $item, $description, $unit_type_id, $quantity_unit): ItemUnitType
    {
        $itemUnitType = $item->item_unit_types()->create([
            'description' => $description,
            'unit_type_id' => $unit_type_id,
            'quantity_unit' => $quantity_unit,
            'price1' => 0,
            'price2' => 0,
            'price3' => 0,
            'price_default' => $this->legacyPriceDefault(),
        ]);

        // Mismo criterio de código de barras que ItemController::store
        $itemUnitType->barcode = $itemUnitType->id . $itemUnitType->unit_type_id . $itemUnitType->quantity_unit;
        $itemUnitType->save();

        return $itemUnitType;
    }

    /**
     * Crea o actualiza el precio de cada etiqueta indicada y lo deja activo.
     *
     * @param array<int, float> $prices price_label_id => precio
     * @param Collection        $active_labels etiquetas activas (para completar presentaciones nuevas)
     * @param float|null        $fill precio para las etiquetas activas no indicadas; null = no completar
     */
    protected function writeLabelPrices(ItemUnitType $itemUnitType, array $prices, Collection $active_labels, ?float $fill = null): void
    {
        if (!is_null($fill)) {
            foreach ($active_labels as $label) {
                if (!array_key_exists($label->id, $prices)) {
                    $prices[$label->id] = $fill;
                }
            }
        }

        foreach ($prices as $label_id => $price) {
            ItemUnitTypePrice::updateOrCreate(
                [
                    'item_unit_type_id' => $itemUnitType->id,
                    'price_label_id' => $label_id,
                ],
                [
                    'price' => $price,
                    'is_active' => true,
                ]
            );

            // Compatibilidad: price1/2/3 corresponden a las etiquetas originales 1, 2 y 3
            if (in_array((int) $label_id, [1, 2, 3], true)) {
                $itemUnitType->{'price' . (int) $label_id} = $price;
            }
        }

        if ($itemUnitType->isDirty()) {
            $itemUnitType->save();
        }
    }

    /**
     * price_default es un selector legacy (1/2/3), no un monto: apunta a la
     * etiqueta marcada por defecto si es una de las originales.
     */
    protected function legacyPriceDefault(): int
    {
        if (is_null($this->legacy_price_default)) {
            $default = (int) PriceLabel::where('is_default', true)->value('id');
            $this->legacy_price_default = in_array($default, [1, 2, 3], true) ? $default : 1;
        }

        return $this->legacy_price_default;
    }
}
