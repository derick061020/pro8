<?php

namespace App\Exports\Support;

use App\Imports\Support\ImportColumnCatalog;
use App\Models\Tenant\Configuration;
use App\Models\Tenant\PriceLabel;
use Exception;

/**
 * Catálogo de columnas que el usuario puede elegir al exportar productos.
 *
 * Formatos:
 * - excel: las columnas que también existen en la importación unificada de
 *   productos usan la misma clave y el mismo nombre, así el Excel exportado
 *   puede editarse y volver a importarse con esas columnas en el mismo orden.
 * - woocommerce: CSV con los encabezados estándar del importador de
 *   WooCommerce (en inglés, que WooCommerce reconoce en cualquier idioma).
 */
class ItemExportColumnCatalog
{
    public const FORMAT_EXCEL = 'excel';
    public const FORMAT_WOOCOMMERCE = 'woocommerce';

    public const GROUP_KEY = 'key';
    public const GROUP_GENERAL = 'general';
    public const GROUP_PRICES = 'prices';
    public const GROUP_STOCK = 'stock';
    public const GROUP_CLASSIFICATION = 'classification';
    public const GROUP_PRICE_LISTS = 'price_lists';
    public const GROUP_VARIATIONS = 'variations';
    public const GROUP_PHARMACY = 'pharmacy';
    public const GROUP_OTHERS = 'others';

    /** @var array<string, array> */
    private static $columns = [];

    /** @var string|null tenant al que pertenece $columns */
    private static $cache_tenant;

    /**
     * @return array<int, string>
     */
    public static function formats(): array
    {
        return [self::FORMAT_EXCEL, self::FORMAT_WOOCOMMERCE];
    }

    /**
     * @throws Exception
     */
    public static function ensureFormat($format): string
    {
        if (!in_array($format, self::formats(), true)) {
            throw new Exception('Formato de exportación no reconocido.');
        }

        return $format;
    }

    /**
     * - heading: encabezado que se escribe en el archivo
     *
     * @return array<int, array{key: string, label: string, heading: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    public static function columns(string $format = self::FORMAT_EXCEL): array
    {
        // Un proceso que atiende a varios tenants (colas, Octane) no reutiliza
        // las columnas (listas de precios, farmacia) de otra empresa
        $tenant = ImportColumnCatalog::currentTenantKey();
        if (self::$cache_tenant !== $tenant) {
            self::$cache_tenant = $tenant;
            self::$columns = [];
        }

        if (!isset(self::$columns[$format])) {
            $rows = $format === self::FORMAT_WOOCOMMERCE
                ? self::wooCommerceColumns()
                : self::excelColumns();

            self::$columns[$format] = array_map(function ($row) {
                return [
                    'key' => $row[0],
                    'label' => $row[1],
                    'heading' => $row[6] ?? $row[1],
                    'required' => $row[2],
                    'default' => $row[3],
                    'hint' => $row[4],
                    'group' => $row[5],
                ];
            }, $rows);
        }

        return self::$columns[$format];
    }

    /**
     * @return array<int, array{key: string, label: string, hint: string|null}>
     */
    public static function groups(string $format = self::FORMAT_EXCEL): array
    {
        $groups = [
            ['key' => self::GROUP_KEY, 'label' => 'Identificación', 'hint' => null],
            ['key' => self::GROUP_GENERAL, 'label' => 'Datos generales', 'hint' => null],
            ['key' => self::GROUP_PRICES, 'label' => 'Precios', 'hint' => null],
            ['key' => self::GROUP_STOCK, 'label' => 'Stock', 'hint' => null],
            ['key' => self::GROUP_CLASSIFICATION, 'label' => 'Clasificación', 'hint' => null],
            ['key' => self::GROUP_PRICE_LISTS, 'label' => 'Listas de precios', 'hint' => null],
            ['key' => self::GROUP_VARIATIONS, 'label' => 'Variaciones', 'hint' => null],
            ['key' => self::GROUP_PHARMACY, 'label' => 'Farmacia', 'hint' => null],
            ['key' => self::GROUP_OTHERS, 'label' => 'Otros datos', 'hint' => null],
        ];

        $used = array_unique(array_column(self::columns($format), 'group'));

        return array_values(array_filter($groups, function ($group) use ($used) {
            return in_array($group['key'], $used, true);
        }));
    }

    /**
     * @return array<int, string>
     */
    public static function defaultKeys(string $format = self::FORMAT_EXCEL): array
    {
        return array_values(array_column(array_filter(self::columns($format), function ($column) {
            return $column['default'] || $column['required'];
        }), 'key'));
    }

    /**
     * @return array<string, string> key => encabezado del archivo
     */
    public static function headings(string $format = self::FORMAT_EXCEL): array
    {
        return array_column(self::columns($format), 'heading', 'key');
    }

    /**
     * Columnas que dependen del establecimiento elegido.
     *
     * @return array<int, string>
     */
    public static function establishmentColumns(string $format = self::FORMAT_EXCEL): array
    {
        if ($format === self::FORMAT_WOOCOMMERCE) {
            return ['wc_stock', 'wc_in_stock', 'wc_regular_price'];
        }

        return ['stock', 'warehouse_price'];
    }

    /**
     * Normaliza la selección: descarta claves desconocidas y repetidas,
     * respeta el orden del usuario y antepone las obligatorias que falten.
     *
     * @param mixed $columns arreglo o texto separado por comas
     * @return array<int, string>
     *
     * @throws Exception
     */
    public static function resolveSelection(string $format, $columns): array
    {
        if (is_string($columns)) {
            $columns = explode(',', $columns);
        }

        $available = array_column(self::columns($format), 'key');

        $keys = array_values(array_unique(array_filter(
            array_map('trim', is_array($columns) ? $columns : []),
            function ($key) use ($available) {
                return in_array($key, $available, true);
            }
        )));

        if (count($keys) === 0) {
            throw new Exception('Elija al menos una columna para exportar.');
        }

        $required = array_column(array_filter(self::columns($format), function ($column) {
            return $column['required'];
        }), 'key');

        $missing = array_values(array_diff($required, $keys));

        return array_merge($missing, $keys);
    }

    /**
     * [key, label, required, default, hint, group]
     */
    private static function excelColumns(): array
    {
        $configuration = Configuration::first();
        $enable_list_product = $configuration ? (bool) $configuration->enable_list_product : false;
        $is_pharmacy = $configuration ? $configuration->isPharmacy() : false;

        // Columnas que la importación no tiene: hay que quitarlas antes de reimportar
        $export_only = 'Solo exportación: quítela antes de volver a importar el archivo';

        $columns = [
            ['internal_id', 'Código interno', true, true, 'Permite volver a importar el archivo para actualizar los productos', self::GROUP_KEY],

            ['description', 'Descripción', false, true, null, self::GROUP_GENERAL],
            ['name', 'Nombre', false, true, null, self::GROUP_GENERAL],
            ['second_name', 'Segundo nombre', false, true, null, self::GROUP_GENERAL],
            ['model', 'Modelo', false, true, null, self::GROUP_GENERAL],
            ['item_code', 'Código SUNAT', false, false, null, self::GROUP_GENERAL],
            ['barcode', 'Código de barras', false, true, null, self::GROUP_GENERAL],
            ['factory_code', 'Código de fábrica', false, false, $export_only, self::GROUP_GENERAL],
            ['unit_type_id', 'Unidad de medida', false, true, null, self::GROUP_GENERAL],
            ['image_url', 'URL de imagen', false, false, null, self::GROUP_GENERAL],
            ['technical_specifications', 'Especificaciones técnicas', false, false, $export_only, self::GROUP_GENERAL],

            ['currency_type_id', 'Moneda', false, true, null, self::GROUP_PRICES],
            ['sale_unit_price', 'Precio de venta unitario', false, true, null, self::GROUP_PRICES],
            ['sale_affectation_igv_type_id', 'Tipo de afectación IGV (venta)', false, true, null, self::GROUP_PRICES],
            ['has_igv', 'Precio incluye IGV', false, true, 'SI / NO', self::GROUP_PRICES],
            ['purchase_unit_price', 'Precio de compra unitario', false, true, null, self::GROUP_PRICES],
            ['purchase_affectation_igv_type_id', 'Tipo de afectación IGV (compra)', false, false, null, self::GROUP_PRICES],
            ['warehouse_price', 'Precio en el establecimiento', false, false, 'Precio propio del establecimiento elegido; vacío si no tiene', self::GROUP_PRICES],

            ['stock', 'Stock', false, true, 'Del establecimiento elegido, o la suma de todos los almacenes (esa suma no se puede reimportar). Si también exporta el código de lote, es la cantidad de ese lote', self::GROUP_STOCK],
            ['stock_min', 'Stock mínimo', false, false, null, self::GROUP_STOCK],
            ['lot_code', 'Código de lote', false, false, null, self::GROUP_STOCK],
            ['date_of_due', 'Fecha de vencimiento', false, false, null, self::GROUP_STOCK],

            ['category_name', 'Categoría', false, true, null, self::GROUP_CLASSIFICATION],
            ['brand_name', 'Marca', false, true, null, self::GROUP_CLASSIFICATION],
        ];

        if ($enable_list_product) {
            $columns[] = ['presentation_unit_type_id', 'Unidad de la presentación', false, false, 'Una fila por cada presentación del producto', self::GROUP_PRICE_LISTS];
            $columns[] = ['presentation_factor', 'Factor de la presentación', false, false, 'Una fila por cada presentación del producto', self::GROUP_PRICE_LISTS];
            $columns[] = ['presentation_description', 'Descripción de la presentación', false, false, 'Una fila por cada presentación del producto', self::GROUP_PRICE_LISTS];
        }

        foreach (PriceLabel::active()->ordered()->get() as $label) {
            $columns[] = [
                ImportColumnCatalog::PRICE_LABEL_PREFIX . $label->id,
                $label->label,
                false,
                false,
                'Precio de la lista para cada presentación del producto',
                self::GROUP_PRICE_LISTS,
            ];
        }

        $columns[] = ['variations', 'Variaciones', false, false, 'Ejemplo: Talla: S, M, L; Color: Rojo#FF0000. Las combinaciones sueltas se separan con |. Una , ; : o | dentro de un valor sale como \\, (38\\,5)', self::GROUP_VARIATIONS];

        if ($is_pharmacy) {
            $columns[] = ['sanitary', 'R.S.', false, false, $export_only, self::GROUP_PHARMACY];
            $columns[] = ['cod_digemid', 'Cod: DIGEMID', false, false, $export_only, self::GROUP_PHARMACY];
        }

        $columns[] = ['active', 'Activo', false, false, 'SI / NO. ' . $export_only, self::GROUP_OTHERS];
        $columns[] = ['created_at', 'Fecha de registro', false, false, $export_only, self::GROUP_OTHERS];

        return $columns;
    }

    /**
     * [key, label, required, default, hint, group, heading]
     */
    private static function wooCommerceColumns(): array
    {
        return [
            ['wc_type', 'Tipo', false, true, 'Siempre "simple"', self::GROUP_KEY, 'Type'],
            ['wc_sku', 'SKU (código interno)', true, true, 'WooCommerce lo usa para actualizar el producto si ya existe', self::GROUP_KEY, 'SKU'],

            ['wc_name', 'Nombre (descripción)', false, true, null, self::GROUP_GENERAL, 'Name'],
            ['wc_published', 'Publicado', false, true, '1 si el producto está activo, 0 si no', self::GROUP_GENERAL, 'Published'],
            ['wc_short_description', 'Descripción corta (nombre)', false, false, null, self::GROUP_GENERAL, 'Short description'],
            ['wc_description', 'Descripción (especificaciones técnicas)', false, false, null, self::GROUP_GENERAL, 'Description'],
            ['wc_gtin', 'Código de barras (GTIN)', false, false, null, self::GROUP_GENERAL, 'GTIN, UPC, EAN, or ISBN'],
            ['wc_images', 'Imágenes', false, false, 'URL pública de la imagen del producto', self::GROUP_GENERAL, 'Images'],

            ['wc_regular_price', 'Precio normal', false, true, 'Precio del establecimiento elegido si tiene uno propio; si no, el precio de venta', self::GROUP_PRICES, 'Regular price'],
            ['wc_tax_status', 'Estado de impuesto', false, false, 'taxable si es gravado; none en otro caso', self::GROUP_PRICES, 'Tax status'],

            ['wc_manage_stock', 'Gestionar inventario', false, true, '1 para productos, 0 para servicios', self::GROUP_STOCK, 'Manage stock?'],
            ['wc_in_stock', '¿En inventario?', false, false, '1 si hay stock', self::GROUP_STOCK, 'In stock?'],
            ['wc_stock', 'Inventario', false, true, 'Del establecimiento elegido, o la suma de todos los almacenes', self::GROUP_STOCK, 'Stock'],

            ['wc_categories', 'Categorías', false, true, null, self::GROUP_CLASSIFICATION, 'Categories'],
            ['wc_brands', 'Marcas', false, false, null, self::GROUP_CLASSIFICATION, 'Brands'],
        ];
    }
}
