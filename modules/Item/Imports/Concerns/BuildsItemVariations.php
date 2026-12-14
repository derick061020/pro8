<?php

namespace Modules\Item\Imports\Concerns;

use App\Models\Tenant\Item;
use Exception;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Modules\Item\Models\ProductVariable;
use Modules\Item\Models\ProductVariableValue;
use Modules\Item\Services\ItemVariationImportParser;

/**
 * Resolución del catálogo de variables y armado de combinaciones a partir del
 * texto de la columna "Variaciones".
 *
 * Compartido por el importador dedicado de variaciones y por el importador
 * unificado de precios y variaciones.
 */
trait BuildsItemVariations
{
    /**
     * @param array $parsedVariables
     * @return array<int, array{variable: ProductVariable, values: Collection}>
     *
     * @throws Exception
     */
    protected function resolveCatalog(array $parsedVariables): array
    {
        $resolved = [];

        foreach ($parsedVariables as $variableData) {
            $variable = ProductVariable::firstOrCreate(
                ['name' => $variableData['name']],
                [
                    'value_type' => $variableData['value_type'],
                    'active' => true,
                ]
            );

            if ($variable->value_type !== $variableData['value_type']) {
                $expected = $variableData['value_type'] === ProductVariable::VALUE_TYPE_COLOR
                    ? 'Lista con color'
                    : 'Lista simple';
                $current = $variable->value_type === ProductVariable::VALUE_TYPE_COLOR
                    ? 'Lista con color'
                    : 'Lista simple';
                throw new Exception(
                    "La variable \"{$variable->name}\" ya existe como {$current}; el Excel pide {$expected}"
                );
            }

            if (!$variable->active) {
                $variable->active = true;
                $variable->save();
            }

            $position = (int) ProductVariableValue::where('product_variable_id', $variable->id)->max('position');
            $valueModels = collect();

            foreach ($variableData['values'] as $valueData) {
                $existing = ProductVariableValue::where('product_variable_id', $variable->id)
                    ->where('value', $valueData['value'])
                    ->first();

                if ($existing) {
                    if ($valueData['color'] && $existing->color !== $valueData['color']) {
                        $existing->color = $valueData['color'];
                    }
                    if (!$existing->active) {
                        $existing->active = true;
                    }
                    $existing->save();
                    $valueModels->push($existing);
                    continue;
                }

                $position++;
                $valueModels->push(ProductVariableValue::create([
                    'product_variable_id' => $variable->id,
                    'value' => $valueData['value'],
                    'color' => $valueData['color'],
                    'position' => $position,
                    'active' => true,
                ]));
            }

            $resolved[] = [
                'variable' => $variable,
                'values' => $valueModels,
            ];
        }

        return $resolved;
    }

    /**
     * Combinaciones descritas por el texto de la columna "Variaciones".
     *
     * Cada grupo separado por "|" es un producto cartesiano propio, así se
     * pueden describir combinaciones sueltas sin inventar otras:
     * "Color: Negro; Talla: S, M | Talla: L" = Negro-S, Negro-M y L.
     * Sin "|" es el formato de siempre (todas las combinaciones).
     *
     * @return array<int, array<int, ProductVariableValue>> sin combinaciones repetidas
     *
     * @throws Exception
     */
    protected function combosFromText(string $raw, ItemVariationImportParser $parser): array
    {
        // Un "|" escapado (\|) es parte de un valor, no separa grupos
        $groups = array_values(array_filter(array_map('trim', ItemVariationImportParser::splitEscaped($raw, '|')), function ($group) {
            return $group !== '';
        }));

        if (count($groups) === 0) {
            throw new Exception('La columna Variaciones está vacía');
        }

        $combos = [];
        foreach ($groups as $group) {
            foreach ($this->buildCombos($this->resolveCatalog($parser->parse($group))) as $combo) {
                $combos[$this->comboKey($combo)] = $combo;
            }
        }

        if (count($combos) > ItemVariationImportParser::MAX_COMBINATIONS) {
            throw new Exception(
                'Se superarían ' . ItemVariationImportParser::MAX_COMBINATIONS . ' combinaciones'
            );
        }

        return array_values($combos);
    }

    /**
     * Producto cartesiano de los valores de cada variable.
     *
     * @param array $resolvedVariables
     * @return array<int, array<int, ProductVariableValue>>
     *
     * @throws Exception
     */
    protected function buildCombos(array $resolvedVariables): array
    {
        $combos = [[]];
        foreach ($resolvedVariables as $resolved) {
            $values = $resolved['values'];
            $combos = collect($combos)->flatMap(function ($combo) use ($values) {
                return $values->map(function ($value) use ($combo) {
                    return array_merge($combo, [$value]);
                });
            })->values()->all();
        }

        if (count($combos) > ItemVariationImportParser::MAX_COMBINATIONS) {
            throw new Exception(
                'Se superarían ' . ItemVariationImportParser::MAX_COMBINATIONS . ' combinaciones'
            );
        }

        return $combos;
    }

    /**
     * Clave estable de una combinación: ids de sus valores ordenados.
     *
     * @param array<int, ProductVariableValue> $combo
     */
    protected function comboKey(array $combo): string
    {
        return collect($combo)->pluck('id')->sort()->values()->implode('-');
    }

    /**
     * Variaciones ya registradas del producto, indexadas por clave de combinación.
     *
     * @return Collection<string, Item>
     */
    protected function existingVariationsByCombo(Item $parent): Collection
    {
        return $parent->variations()
            ->with('variationValues')
            ->get()
            ->keyBy(function ($variation) {
                return $variation->variationValues
                    ->pluck('product_variable_value_id')
                    ->sort()
                    ->values()
                    ->implode('-');
            });
    }

    /**
     * @param Item  $parent
     * @param array<int, array<int, ProductVariableValue>> $combos combinaciones a crear
     * @param array $overrides
     * @return array
     *
     * @throws Exception
     */
    protected function buildRowsForCombos(Item $parent, array $combos, array $overrides = []): array
    {
        $rows = [];
        $usedInternalIds = Item::whereIn(
            'internal_id',
            collect($combos)->map(function ($combo) use ($parent) {
                return $this->buildInternalId($parent->internal_id, $combo);
            })->all()
        )->pluck('internal_id');

        foreach ($combos as $combo) {
            $valueIds = collect($combo)->pluck('id')->values();

            $internalId = $this->buildInternalId($parent->internal_id, $combo);
            if ($usedInternalIds->contains($internalId)) {
                throw new Exception(
                    "El código interno sugerido \"{$internalId}\" ya existe. Ajusta valores o el código del padre."
                );
            }

            // Evitar colisión entre filas nuevas del mismo lote
            $usedInternalIds->push($internalId);

            $rows[] = [
                'internal_id' => $internalId,
                'barcode' => null,
                'sale_unit_price' => !is_null($overrides['sale_unit_price'] ?? null)
                    ? $overrides['sale_unit_price']
                    : $parent->sale_unit_price,
                'stock' => !is_null($overrides['stock'] ?? null) ? $overrides['stock'] : 0,
                'variable_value_ids' => $valueIds->all(),
            ];
        }

        return $rows;
    }

    /**
     * @param string $parentInternalId
     * @param array<int, ProductVariableValue> $combo
     */
    protected function buildInternalId(string $parentInternalId, array $combo): string
    {
        $suffix = collect($combo)
            ->map(function ($value) {
                return $this->abbreviate($value->value);
            })
            ->implode('-');

        return Str::limit($parentInternalId . '-' . $suffix, 30, '');
    }

    protected function abbreviate(string $text): string
    {
        $clean = Str::ascii($text);
        $clean = preg_replace('/[^a-zA-Z0-9]/', '', $clean) ?? '';
        $clean = strtoupper($clean);

        return strlen($clean) <= 3 ? $clean : substr($clean, 0, 3);
    }
}
