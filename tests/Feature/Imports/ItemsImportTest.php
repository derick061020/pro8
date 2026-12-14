<?php

namespace Tests\Feature\Imports;

use App\Imports\ItemsImport;
use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use App\Models\Tenant\Item;
use Modules\Item\Models\ItemLotsGroup;

/**
 * Formato clásico de productos (/items/import), que comparte las dos
 * correcciones de la importación unificada: afectación de compra por
 * defecto y fechas en texto día/mes/año.
 */
class ItemsImportTest extends ImportTestCase
{
    private const FORMAT = ImportColumnCatalog::FORMAT_ITEMS;

    public function test_crear_solo_con_las_columnas_obligatorias_usa_la_afectacion_de_venta_para_compra(): void
    {
        $code = $this->uniqueCode();

        $this->importItems([[
            'internal_id' => $code,
            'description' => 'Clásico mínimo',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '20',
        ]]);

        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('20', (string) $item->sale_affectation_igv_type_id);
        $this->assertSame('20', (string) $item->purchase_affectation_igv_type_id);

        // Sin columna de stock mínimo queda en 0 (la tabla no admite null)
        $this->assertEquals(0, (float) $item->stock_min);
    }

    public function test_celda_vacia_de_afectacion_de_compra_no_rompe_la_actualizacion(): void
    {
        $code = $this->uniqueCode();
        $row = [
            'internal_id' => $code,
            'description' => 'Clásico con compra',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '10',
            'purchase_affectation_igv_type_id' => '30',
        ];
        $this->importItems([$row]);

        // Misma columna en el archivo, pero vacía: conserva lo guardado
        $row['purchase_affectation_igv_type_id'] = null;
        $row['description'] = 'Clásico actualizado';
        $data = $this->importItems([$row]);

        $this->assertSame(1, $data['updated']);

        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertSame('Clásico actualizado', $item->description);
        $this->assertSame('30', (string) $item->purchase_affectation_igv_type_id);
    }

    public function test_fecha_de_vencimiento_en_texto_dd_mm_yyyy(): void
    {
        $code = $this->uniqueCode();
        $lot_code = 'L-' . $code;

        $this->importItems([[
            'internal_id' => $code,
            'description' => 'Clásico con lote',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '10',
            'stock' => 7,
            'lot_code' => $lot_code,
            'date_of_due' => '05/03/2027',
        ]]);

        $item = Item::where('internal_id', $code)->firstOrFail();
        $lot = ItemLotsGroup::where('item_id', $item->id)->where('code', $lot_code)->firstOrFail();

        $this->assertSame('2027-03-05', substr((string) $item->date_of_due, 0, 10));
        $this->assertSame('2027-03-05', substr((string) $lot->date_of_due, 0, 10));
        $this->assertEquals(7, (float) $lot->quantity);
        $this->assertEquals(7, $this->stock($item->id));
    }

    /**
     * En el formato clásico el stock de un producto existente se suma al actual
     * (ingreso de inventario); alta y suma deben cuadrar con el ledger.
     */
    public function test_stock_del_formato_clasico_cuadra_con_el_ledger_de_stock(): void
    {
        $code = $this->uniqueCode();
        $row = [
            'internal_id' => $code,
            'description' => 'Clásico ledger',
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '10',
            'stock' => 5,
        ];

        $this->importItems([$row]);
        $item = Item::where('internal_id', $code)->firstOrFail();
        $this->assertEquals(5, $this->stock($item->id));
        $this->assertLedgerMatchesStock($item->id);

        $row['stock'] = 3;
        $this->importItems([$row]);
        $this->assertEquals(8, $this->stock($item->id));
        $this->assertLedgerMatchesStock($item->id);
    }

    public function test_fila_sin_codigo_interno_crea_producto_con_codigo_autogenerado(): void
    {
        $description = $this->uniqueCode('SINCOD');

        $this->importItems([[
            'internal_id' => null,
            'description' => $description,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '10',
        ]]);

        $item = Item::where('description', $description)->firstOrFail();
        $this->assertSame(str_pad((string) $item->id, 5, '0', STR_PAD_LEFT), $item->internal_id);
    }

    public function test_fila_sin_codigo_con_descripcion_existente_rechaza_el_archivo(): void
    {
        $description = $this->uniqueCode('SINCOD');
        $row = [
            'internal_id' => null,
            'description' => $description,
            'unit_type_id' => 'NIU',
            'currency_type_id' => 'PEN',
            'sale_unit_price' => 15,
            'sale_affectation_igv_type_id' => '10',
        ];

        $this->importItems([$row]);
        $before = Item::count();

        try {
            $this->importItems([$row]);
            $this->fail('Se aceptó una fila que duplicaría el producto');
        } catch (\Exception $e) {
            $this->assertStringContainsString('ya existe un producto con la descripción', $e->getMessage());
        }

        $this->assertSame($before, Item::count());
    }

    private function importItems(array $rows): array
    {
        $keys = array_keys($rows[0]);
        $map = ImportColumnMap::make(self::FORMAT, $keys);

        return $this->runImport(new ItemsImport($map, $this->warehouse->id), $this->buildFile(self::FORMAT, $map, $rows));
    }
}
