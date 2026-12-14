<?php

namespace Tests\Unit;

use App\Imports\Support\ImportColumnCatalog;
use App\Imports\Support\ImportColumnMap;
use Exception;
use PHPUnit\Framework\TestCase;

/**
 * Comparación de la fila de encabezados con las columnas configuradas.
 * Usa formatos cuyo catálogo no depende de la base de datos.
 */
class ImportColumnHeadingsTest extends TestCase
{
    private const ITEMS = ImportColumnCatalog::FORMAT_ITEMS;
    private const PRICES = ImportColumnCatalog::FORMAT_ITEMS_UPDATE_PRICES;

    public function equivalentHeadings(): array
    {
        return [
            'mayúsculas' => ['CÓDIGO INTERNO', 'Código interno'],
            'sin tildes' => ['Codigo interno', 'Código interno'],
            'espacios de más' => ['  Código   interno ', 'Código interno'],
            'ñ' => ['Diseño', 'diseno'],
            'paréntesis con otro espaciado' => ['Tipo de afectación IGV(venta)', 'tipo de afectacion igv (venta)'],
        ];
    }

    /**
     * @dataProvider equivalentHeadings
     */
    public function test_normaliza_encabezados_equivalentes(string $a, string $b): void
    {
        $this->assertSame(ImportColumnCatalog::normalizeHeading($a), ImportColumnCatalog::normalizeHeading($b));
    }

    public function test_venta_y_compra_no_se_confunden(): void
    {
        $this->assertNotSame(
            ImportColumnCatalog::normalizeHeading('Tipo de afectación IGV (venta)'),
            ImportColumnCatalog::normalizeHeading('Tipo de afectación IGV (compra)')
        );
    }

    public function test_acepta_el_mismo_orden(): void
    {
        $this->assertHeadingsAccepted(self::PRICES, ['internal_id', 'sale_unit_price'], ['Código interno', 'Precio de venta unitario']);
    }

    public function test_rechaza_columnas_intercambiadas(): void
    {
        $error = $this->headingsError(
            self::PRICES,
            ['internal_id', 'purchase_unit_price', 'sale_unit_price'],
            ['Código interno', 'Precio de venta unitario', 'Precio de compra unitario']
        );

        $this->assertStringContainsString('la columna B del archivo es "Precio de venta unitario" pero en la configuración es "Precio de compra unitario"', $error);
        $this->assertStringContainsString('la columna C del archivo es "Precio de compra unitario" pero en la configuración es "Precio de venta unitario"', $error);
    }

    public function test_acepta_columnas_de_menos_solo_al_final(): void
    {
        $this->assertHeadingsAccepted(
            self::PRICES,
            ['internal_id', 'sale_unit_price', 'purchase_unit_price'],
            ['Código interno', 'Precio de venta unitario']
        );

        $error = $this->headingsError(
            self::PRICES,
            ['internal_id', 'sale_unit_price', 'purchase_unit_price'],
            ['Código interno', null, 'Precio de compra unitario']
        );
        $this->assertStringContainsString('la columna B no tiene encabezado', $error);
    }

    public function test_rechaza_columnas_de_mas_con_encabezado(): void
    {
        $error = $this->headingsError(
            self::PRICES,
            ['internal_id', 'sale_unit_price'],
            ['Código interno', 'Precio de venta unitario', 'Observación']
        );

        $this->assertStringContainsString('la columna C ("Observación") no está en la configuración', $error);
    }

    public function test_ignora_celdas_vacias_despues_de_la_ultima_columna(): void
    {
        $this->assertHeadingsAccepted(
            self::PRICES,
            ['internal_id', 'sale_unit_price'],
            ['Código interno', 'Precio de venta unitario', null, '  ']
        );
    }

    public function test_acepta_la_plantilla_antigua_completa(): void
    {
        $this->assertHeadingsAccepted(
            self::PRICES,
            ['internal_id', 'sale_unit_price', 'purchase_unit_price'],
            ['Código Interno', 'Precio Unitario Venta', 'Precio Unitario Compra (Opcional)']
        );
    }

    /**
     * En la plantilla antigua "Nombre" era la descripción y "Descripcion" el
     * nombre. Un archivo con los encabezados nuevos no puede validarse con
     * los antiguos: si en la pantalla se cruzaron, debe rechazarse.
     */
    public function test_encabezados_nuevos_no_se_validan_con_los_antiguos(): void
    {
        $error = $this->headingsError(self::ITEMS, ['description', 'name'], ['Nombre', 'Descripción']);

        $this->assertStringContainsString('no coinciden', $error);
    }

    public function test_plantilla_antigua_lee_nombre_como_descripcion(): void
    {
        // Archivo antiguo: lo delata "Código Tipo de Unidad", que solo existe en la plantilla antigua
        $this->assertHeadingsAccepted(
            self::ITEMS,
            ['description', 'internal_id', 'unit_type_id', 'name'],
            ['Nombre', 'Código Interno', 'Código Tipo de Unidad', 'Descripcion']
        );

        $error = $this->headingsError(
            self::ITEMS,
            ['name', 'internal_id', 'unit_type_id', 'description'],
            ['Nombre', 'Código Interno', 'Código Tipo de Unidad', 'Descripcion']
        );
        $this->assertStringContainsString('no coinciden', $error);
    }

    public function test_no_mezcla_encabezados_antiguos_y_nuevos(): void
    {
        // "Código Tipo de Unidad" marca el archivo como antiguo; "Descripción" (nuevo) ya no vale para description
        $error = $this->headingsError(
            self::ITEMS,
            ['description', 'internal_id', 'unit_type_id'],
            ['Descripción', 'Código Interno', 'Código Tipo de Unidad']
        );

        $this->assertStringContainsString('la columna A del archivo es "Descripción"', $error);
    }

    public function test_muestra_a_lo_sumo_cinco_diferencias(): void
    {
        $keys = ['description', 'internal_id', 'model', 'item_code', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];
        $labels = ImportColumnCatalog::labels(self::ITEMS);
        $headings = array_map(function ($key) use ($labels) {
            return $labels[$key];
        }, array_reverse($keys));

        $error = $this->headingsError(self::ITEMS, $keys, $headings);

        $this->assertSame(5, substr_count($error, 'la columna '));
        $this->assertStringContainsString('y 3 diferencia(s) más', $error);
    }

    private function assertHeadingsAccepted(string $format, array $keys, array $headings): void
    {
        (new ImportColumnMap($keys))->assertHeadings($format, $headings);
        $this->addToAssertionCount(1);
    }

    private function headingsError(string $format, array $keys, array $headings): string
    {
        try {
            (new ImportColumnMap($keys))->assertHeadings($format, $headings);
        } catch (Exception $e) {
            return $e->getMessage();
        }

        $this->fail('Se aceptaron encabezados que no coinciden');
    }
}
