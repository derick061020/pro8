<?php

namespace App\Imports\Support;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\PriceLabel;
use Exception;

/**
 * Catálogo de columnas disponibles para cada formato de importación de productos.
 *
 * Cada formato expone la lista de columnas que el usuario puede incluir en su
 * Excel (y en qué orden). El orden que el usuario elige es el que se envía al
 * importador, de modo que la posición de cada columna deja de estar fija.
 *
 * El orden del arreglo de columnas define el formato por defecto, así que debe
 * mantenerse igual al formato histórico del sistema. La agrupación es solo
 * metadata para la interfaz y no altera ese orden.
 *
 * El formato "products" además se organiza en ámbitos (producto, listas de
 * precios, variaciones): el usuario elige qué ámbitos importa y cada uno trae
 * sus propias reglas obligatorias.
 */
class ImportColumnCatalog
{
    /** Importación unificada de productos por ámbitos */
    public const FORMAT_PRODUCTS = 'products';

    /** Formatos históricos, usados por endpoints y vistas existentes */
    public const FORMAT_ITEMS = 'items';
    public const FORMAT_ITEM_PRICE_LISTS = 'item_price_lists';
    public const FORMAT_ITEMS_UPDATE_PRICES = 'items_update_prices';
    public const FORMAT_ITEM_VARIATIONS = 'item_variations';

    /**
     * Prefijo de las columnas dinámicas de listas de precios.
     */
    public const PRICE_LABEL_PREFIX = 'price_label_';

    /** Grupo de la columna llave (siempre presente) */
    public const GROUP_KEY = 'key';

    /** Ámbitos del formato unificado */
    public const SCOPE_PRODUCT = 'product';
    public const SCOPE_PRICE_LISTS = 'price_lists';
    public const SCOPE_VARIATIONS = 'variations';

    /** Datos que exige una fila para crear un producto que no existe */
    public const PRODUCT_CREATE_KEYS = ['description', 'unit_type_id', 'currency_type_id', 'sale_unit_price', 'sale_affectation_igv_type_id'];

    /** @var bool|null */
    private static $enable_list_product;

    /** @var mixed|null */
    private static $active_price_labels;

    /** @var string|null tenant al que pertenecen los datos guardados en los estáticos */
    private static $cache_tenant;

    /**
     * @return array<int, string>
     */
    public static function formats(): array
    {
        return [
            self::FORMAT_PRODUCTS,
            self::FORMAT_ITEMS,
            self::FORMAT_ITEM_PRICE_LISTS,
            self::FORMAT_ITEMS_UPDATE_PRICES,
            self::FORMAT_ITEM_VARIATIONS,
        ];
    }

    public static function exists(string $format): bool
    {
        return in_array($format, self::formats(), true);
    }

    /**
     * Nombre del archivo sugerido al descargar el formato.
     */
    public static function fileName(string $format): string
    {
        $names = [
            self::FORMAT_PRODUCTS => 'formato_productos.xlsx',
            self::FORMAT_ITEMS => 'formato_productos.xlsx',
            self::FORMAT_ITEM_PRICE_LISTS => 'formato_lista_precios.xlsx',
            self::FORMAT_ITEMS_UPDATE_PRICES => 'formato_actualizar_precios.xlsx',
            self::FORMAT_ITEM_VARIATIONS => 'formato_variaciones.xlsx',
        ];

        return $names[$format] ?? 'formato_importacion.xlsx';
    }

    /**
     * Definición completa de columnas de un formato.
     *
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    public static function columns(string $format): array
    {
        switch ($format) {
            case self::FORMAT_PRODUCTS:
                return self::productColumns();
            case self::FORMAT_ITEMS:
                return self::itemColumns();
            case self::FORMAT_ITEM_PRICE_LISTS:
                return self::itemPriceListColumns();
            case self::FORMAT_ITEMS_UPDATE_PRICES:
                return self::itemUpdatePriceColumns();
            case self::FORMAT_ITEM_VARIATIONS:
                return self::itemVariationColumns();
            default:
                return [];
        }
    }

    /**
     * Grupos en que se presentan las columnas, en orden de aparición.
     *
     * @return array<int, array{key: string, label: string, hint: string|null}>
     */
    public static function groups(string $format): array
    {
        if (!self::hasScopes($format)) {
            return [];
        }

        $groups = [
            ['key' => self::GROUP_KEY, 'label' => 'Identificación', 'hint' => 'El código interno decide si el producto se crea o se actualiza'],
        ];

        foreach (self::scopes($format) as $scope) {
            $groups[] = ['key' => $scope['key'], 'label' => $scope['label'], 'hint' => null];
        }

        return $groups;
    }

    /**
     * Ámbitos que el usuario puede elegir importar.
     *
     * - required: columnas que el ámbito exige al activarse
     * - at_least_one: grupos de columnas de los que debe elegirse al menos una
     * - create_required: columnas sin las cuales no se pueden crear registros nuevos (aviso)
     * - available: false si el ámbito no puede usarse con la configuración actual
     *
     * @return array<int, array{key: string, label: string, hint: string, required: array, at_least_one: array, default: bool, available: bool, unavailable_reason: string|null}>
     */
    public static function scopes(string $format): array
    {
        if ($format !== self::FORMAT_PRODUCTS) {
            return [];
        }

        $price_label_keys = array_map(function ($label) {
            return self::PRICE_LABEL_PREFIX . $label->id;
        }, self::activePriceLabelsArray());

        $product_keys = array_values(array_map(
            function ($column) {
                return $column['key'];
            },
            array_filter(self::productColumns(), function ($column) {
                return $column['group'] === self::SCOPE_PRODUCT;
            })
        ));

        return [
            [
                'key' => self::SCOPE_PRODUCT,
                'label' => 'Productos',
                'hint' => 'Si el código interno no existe crea el producto; si existe, actualiza sus datos, precios y stock. Las celdas vacías no borran datos.',
                'required' => [],
                'at_least_one' => [
                    [
                        'keys' => $product_keys,
                        'message' => 'Productos: incluya al menos un dato del producto además del código interno.',
                    ],
                ],
                // Aviso (no bloquea): sin estas columnas solo se actualizan existentes
                'create_required' => self::PRODUCT_CREATE_KEYS,
                'default' => true,
                'available' => true,
                'unavailable_reason' => null,
            ],
            [
                'key' => self::SCOPE_PRICE_LISTS,
                'label' => 'Listas de precios',
                'hint' => 'Crea la presentación y el precio de cada lista si no existen; si existen, los actualiza.',
                'required' => self::enableListProduct()
                    ? ['presentation_unit_type_id', 'presentation_factor', 'presentation_description']
                    : [],
                'at_least_one' => [
                    [
                        'keys' => $price_label_keys,
                        'message' => 'Listas de precios: incluya al menos una lista de precios.',
                    ],
                ],
                'create_required' => [],
                'default' => false,
                'available' => count($price_label_keys) > 0,
                'unavailable_reason' => count($price_label_keys) > 0 ? null : 'No hay listas de precios activas',
            ],
            [
                'key' => self::SCOPE_VARIATIONS,
                'label' => 'Variaciones',
                'hint' => 'Crea las combinaciones que falten y actualiza precio y stock de las existentes. Nunca elimina variaciones.',
                'required' => ['variations'],
                'at_least_one' => [],
                'create_required' => [],
                'default' => false,
                'available' => true,
                'unavailable_reason' => null,
            ],
        ];
    }

    public static function hasScopes(string $format): bool
    {
        return count(self::scopes($format)) > 0;
    }

    /**
     * @return array<int, string>
     */
    public static function scopeKeys(string $format): array
    {
        return array_column(self::scopes($format), 'key');
    }

    /**
     * @return array<int, string>
     */
    public static function defaultScopes(string $format): array
    {
        return array_values(array_map(
            function ($scope) {
                return $scope['key'];
            },
            array_filter(self::scopes($format), function ($scope) {
                return $scope['default'] && $scope['available'];
            })
        ));
    }

    /**
     * Columnas que obligan a indicar establecimiento de destino.
     *
     * @return array<int, string>
     */
    public static function establishmentColumns(string $format): array
    {
        if ($format !== self::FORMAT_PRODUCTS) {
            return [];
        }

        return ['stock', 'warehouse_price', 'variation_stock'];
    }

    /**
     * @param array<int, string> $keys
     */
    public static function requiresEstablishment(string $format, array $keys): bool
    {
        return count(array_intersect(self::establishmentColumns($format), $keys)) > 0;
    }

    /**
     * @return array<int, string>
     */
    public static function columnKeys(string $format): array
    {
        return array_column(self::columns($format), 'key');
    }

    /**
     * Columnas obligatorias del formato, sin importar el ámbito.
     *
     * @return array<int, string>
     */
    public static function requiredKeys(string $format): array
    {
        return array_values(array_map(
            function ($column) {
                return $column['key'];
            },
            array_filter(self::columns($format), function ($column) {
                return $column['required'];
            })
        ));
    }

    /**
     * Obligatorias del formato más las de los ámbitos activos.
     *
     * @param array<int, string> $scopes
     * @return array<int, string>
     */
    public static function requiredKeysForScopes(string $format, array $scopes): array
    {
        $keys = self::requiredKeys($format);

        foreach (self::scopes($format) as $scope) {
            if (in_array($scope['key'], $scopes, true)) {
                $keys = array_merge($keys, $scope['required']);
            }
        }

        return array_values(array_unique($keys));
    }

    /**
     * Columnas que pueden aparecer en el archivo con los ámbitos activos.
     *
     * @param array<int, string> $scopes
     * @return array<int, string>
     */
    public static function allowedKeysForScopes(string $format, array $scopes): array
    {
        $groups = array_merge([self::GROUP_KEY], $scopes);

        $keys = array_values(array_map(
            function ($column) {
                return $column['key'];
            },
            array_filter(self::columns($format), function ($column) use ($groups) {
                return in_array($column['group'], $groups, true);
            })
        ));

        return array_values(array_unique(array_merge($keys, self::requiredKeysForScopes($format, $scopes))));
    }

    /**
     * Selección inicial de columnas.
     *
     * @return array<int, string>
     */
    public static function defaultKeys(string $format): array
    {
        if (self::hasScopes($format)) {
            return self::defaultKeysForScopes($format, self::defaultScopes($format));
        }

        return array_values(array_map(
            function ($column) {
                return $column['key'];
            },
            array_filter(self::columns($format), function ($column) {
                return $column['default'];
            })
        ));
    }

    /**
     * Columnas sugeridas para un conjunto de ámbitos, en orden de catálogo.
     *
     * @param array<int, string> $scopes
     * @return array<int, string>
     */
    public static function defaultKeysForScopes(string $format, array $scopes): array
    {
        $required = self::requiredKeysForScopes($format, $scopes);
        $groups = array_merge([self::GROUP_KEY], $scopes);

        return array_values(array_map(
            function ($column) {
                return $column['key'];
            },
            array_filter(self::columns($format), function ($column) use ($required, $groups) {
                return in_array($column['key'], $required, true)
                    || ($column['default'] && in_array($column['group'], $groups, true));
            })
        ));
    }

    /**
     * @return array<string, string> key => label
     */
    public static function labels(string $format): array
    {
        return array_column(self::columns($format), 'label', 'key');
    }

    /**
     * Reglas que dependen de los ámbitos elegidos.
     *
     * @param array<int, string> $keys
     * @param array<int, string> $scopes
     *
     * @throws Exception
     */
    public static function validateSelection(string $format, array $keys, array $scopes = []): void
    {
        if (!self::hasScopes($format)) {
            return;
        }

        $labels = self::labels($format);
        $name = function ($key) use ($labels) {
            return $labels[$key] ?? $key;
        };

        if (count($scopes) === 0) {
            throw new Exception('Elija qué va a importar: productos, listas de precios o variaciones.');
        }

        $definitions = [];
        foreach (self::scopes($format) as $scope) {
            $definitions[$scope['key']] = $scope;
        }

        $unknown = array_diff($scopes, array_keys($definitions));
        if (!empty($unknown)) {
            throw new Exception('Ámbitos de importación no reconocidos: ' . implode(', ', $unknown) . '.');
        }

        foreach ($scopes as $scope_key) {
            $scope = $definitions[$scope_key];

            if (!$scope['available']) {
                throw new Exception("{$scope['label']}: {$scope['unavailable_reason']}.");
            }

            $missing = array_diff($scope['required'], $keys);
            if (!empty($missing)) {
                throw new Exception(
                    "{$scope['label']}: faltan columnas obligatorias: " . implode(', ', array_map($name, $missing)) . '.'
                );
            }

            foreach ($scope['at_least_one'] as $rule) {
                if (count(array_intersect($rule['keys'], $keys)) === 0) {
                    throw new Exception($rule['message']);
                }
            }
        }

        $outside = array_diff($keys, self::allowedKeysForScopes($format, $scopes));
        if (!empty($outside)) {
            throw new Exception(
                'Estas columnas pertenecen a un ámbito que no eligió: ' . implode(', ', array_map($name, $outside)) . '.'
            );
        }
    }

    /**
     * Encabezados de las plantillas anteriores a la selección de columnas
     * (public/formats/*.xlsx y la descarga dinámica de listas de precios),
     * para seguir aceptando los Excel que los usuarios ya tienen.
     *
     * Ojo: en la plantilla antigua de productos "Nombre" era la descripción y
     * "Descripcion" el nombre; por eso un archivo se lee como antiguo o como
     * nuevo completo, nunca mezclando ambos (ver ImportColumnMap::assertHeadings).
     *
     * @return array<string, array<int, string>> key => encabezados aceptados
     */
    public static function legacyLabels(string $format): array
    {
        $products = [
            'description' => ['Nombre'],
            'internal_id' => ['Código Interno'],
            'model' => ['Modelo'],
            'item_code' => ['Código Sunat'],
            'unit_type_id' => ['Código Tipo de Unidad'],
            'currency_type_id' => ['Código Tipo de Moneda'],
            'sale_unit_price' => ['Precio Unitario Venta'],
            'sale_affectation_igv_type_id' => ['Codigo Tipo de Afectación del Igv Venta'],
            'has_igv' => ['Tiene Igv'],
            'purchase_unit_price' => ['Precio Unitario Compra'],
            'purchase_affectation_igv_type_id' => ['Codigo Tipo de Afectación del Igv Compra'],
            'stock' => ['Stock'],
            'stock_min' => ['Stock Mínimo'],
            'category_name' => ['Categoria'],
            'brand_name' => ['Marca'],
            'name' => ['Descripcion'],
            'second_name' => ['Nombre secundario'],
            'lot_code' => ['Código lote'],
            'date_of_due' => ['Fec. Vencimiento'],
            'barcode' => ['Cód barras'],
        ];

        switch ($format) {
            case self::FORMAT_PRODUCTS:
            case self::FORMAT_ITEMS:
                return $products;
            case self::FORMAT_ITEMS_UPDATE_PRICES:
                return [
                    'internal_id' => ['Código Interno'],
                    'sale_unit_price' => ['Precio Unitario Venta'],
                    'purchase_unit_price' => ['Precio Unitario Compra (Opcional)', 'Precio Unitario Compra'],
                ];
            case self::FORMAT_ITEM_PRICE_LISTS:
                return [
                    'internal_id' => ['Codigo interno', 'Código Interno (Producto)'],
                    'unit_type_id' => ['Unidad', 'Código Tipo de Unidad'],
                    'factor' => ['Factor'],
                    'presentation_description' => ['Descripción'],
                ];
            case self::FORMAT_ITEM_VARIATIONS:
                return [
                    'internal_id' => ['Código Interno'],
                    'variations' => ['Variaciones'],
                ];
            default:
                return [];
        }
    }

    /**
     * Forma comparable de un encabezado: sin tildes, mayúsculas, signos ni
     * espacios repetidos. Los paréntesis se conservan como texto porque
     * distinguen columnas ("... IGV (venta)" / "... IGV (compra)").
     */
    public static function normalizeHeading($text): string
    {
        $text = mb_strtolower(trim((string) $text), 'UTF-8');
        $text = strtr($text, [
            'á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u',
            'à' => 'a', 'è' => 'e', 'ì' => 'i', 'ò' => 'o', 'ù' => 'u',
            'ä' => 'a', 'ë' => 'e', 'ï' => 'i', 'ö' => 'o', 'ü' => 'u',
            'ñ' => 'n',
        ]);
        $text = preg_replace('/[^a-z0-9]+/', ' ', $text);

        return trim(preg_replace('/\s+/', ' ', $text));
    }

    /**
     * Id de la etiqueta de precio a partir de la clave de columna dinámica.
     */
    public static function priceLabelId(string $key): ?int
    {
        if (strpos($key, self::PRICE_LABEL_PREFIX) !== 0) {
            return null;
        }

        return (int) substr($key, strlen(self::PRICE_LABEL_PREFIX));
    }

    /**
     * Formato unificado. Las 21 primeras columnas conservan el orden histórico
     * del Excel de productos (A…U) para que los archivos existentes sigan
     * sirviendo con los ámbitos por defecto.
     *
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function productColumns(): array
    {
        $columns = [
            ['description', 'Descripción', false, true, 'Nombre con el que se emite el producto', self::SCOPE_PRODUCT],
            ['internal_id', 'Código interno', true, true, 'Si existe se actualiza el producto; si no existe se crea; vacío: se crea un producto nuevo con código autogenerado', self::GROUP_KEY],
            ['model', 'Modelo', false, true, null, self::SCOPE_PRODUCT],
            ['item_code', 'Código SUNAT', false, true, 'Código de producto SUNAT (8 dígitos)', self::SCOPE_PRODUCT],
            ['unit_type_id', 'Unidad de medida', false, true, 'Ejemplo: NIU, KGM, ZZ', self::SCOPE_PRODUCT],
            ['currency_type_id', 'Moneda', false, true, 'PEN o USD', self::SCOPE_PRODUCT],
            ['sale_unit_price', 'Precio de venta unitario', false, true, 'Precio general del producto', self::SCOPE_PRODUCT],
            ['sale_affectation_igv_type_id', 'Tipo de afectación IGV (venta)', false, true, 'Ejemplo: 10 gravado, 20 exonerado, 30 inafecto', self::SCOPE_PRODUCT],
            ['has_igv', 'Precio incluye IGV', false, true, 'SI / NO', self::SCOPE_PRODUCT],
            ['purchase_unit_price', 'Precio de compra unitario', false, true, null, self::SCOPE_PRODUCT],
            ['purchase_affectation_igv_type_id', 'Tipo de afectación IGV (compra)', false, true, null, self::SCOPE_PRODUCT],
            ['stock', 'Stock', false, true, 'Nuevo: stock inicial. Existente: se ajusta al valor del Excel', self::SCOPE_PRODUCT],
            ['stock_min', 'Stock mínimo', false, true, null, self::SCOPE_PRODUCT],
            ['category_name', 'Categoría', false, true, 'Se crea si no existe', self::SCOPE_PRODUCT],
            ['brand_name', 'Marca', false, true, 'Se crea si no existe', self::SCOPE_PRODUCT],
            ['name', 'Nombre', false, true, null, self::SCOPE_PRODUCT],
            ['second_name', 'Segundo nombre', false, true, null, self::SCOPE_PRODUCT],
            ['lot_code', 'Código de lote', false, true, 'El stock de la fila se aplica a ese lote', self::SCOPE_PRODUCT],
            ['date_of_due', 'Fecha de vencimiento', false, true, 'Obligatoria al crear un lote', self::SCOPE_PRODUCT],
            ['barcode', 'Código de barras', false, true, null, self::SCOPE_PRODUCT],
            ['image_url', 'URL de imagen', false, true, 'La imagen se descarga y se asocia al producto', self::SCOPE_PRODUCT],
            ['warehouse_price', 'Precio en el establecimiento', false, false, 'Precio de venta propio del establecimiento elegido', self::SCOPE_PRODUCT],
        ];

        if (self::enableListProduct()) {
            $columns[] = ['presentation_unit_type_id', 'Unidad de la presentación', false, true, 'Ejemplo: NIU, CJ, BX', self::SCOPE_PRICE_LISTS];
            $columns[] = ['presentation_factor', 'Factor de la presentación', false, true, 'Unidades que contiene la presentación', self::SCOPE_PRICE_LISTS];
            $columns[] = ['presentation_description', 'Descripción de la presentación', false, true, 'Se crea si no existe', self::SCOPE_PRICE_LISTS];
        }

        foreach (self::activePriceLabelsArray() as $label) {
            $columns[] = [
                self::PRICE_LABEL_PREFIX . $label->id,
                $label->label,
                false,
                true,
                'Lista de precios',
                self::SCOPE_PRICE_LISTS,
            ];
        }

        $columns[] = ['variations', 'Variaciones', false, true, 'Ejemplo: Talla: S, M, L; Color: Rojo#FF0000, Azul#0000FF. Para combinaciones sueltas sepárelas con |: Color: Negro; Talla: S, M | Talla: L. Si un valor lleva , ; : o | anteponga \\ (Talla: 38\\,5)', self::SCOPE_VARIATIONS];
        $columns[] = ['variation_sale_unit_price', 'Precio de venta de las variaciones', false, false, 'Nuevas: si se omite heredan el precio del producto. Existentes: se actualiza', self::SCOPE_VARIATIONS];
        $columns[] = ['variation_stock', 'Stock de las variaciones', false, false, 'Nuevas: stock inicial. Existentes: se ajusta al valor del Excel', self::SCOPE_VARIATIONS];

        return self::build($columns);
    }

    /**
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function itemColumns(): array
    {
        return self::build([
            ['description', 'Descripción', true, true, 'Nombre con el que se emite el producto'],
            ['internal_id', 'Código interno', false, true, 'Si coincide con un producto existente, se actualiza en lugar de crearse; vacío: se crea con código autogenerado'],
            ['model', 'Modelo', false, true, null],
            ['item_code', 'Código SUNAT', false, true, 'Código de producto SUNAT (8 dígitos)'],
            ['unit_type_id', 'Unidad de medida', true, true, 'Ejemplo: NIU, KGM, ZZ'],
            ['currency_type_id', 'Moneda', true, true, 'PEN o USD'],
            ['sale_unit_price', 'Precio de venta unitario', true, true, null],
            ['sale_affectation_igv_type_id', 'Tipo de afectación IGV (venta)', true, true, 'Ejemplo: 10 gravado, 20 exonerado, 30 inafecto'],
            ['has_igv', 'Precio incluye IGV', false, true, 'SI / NO'],
            ['purchase_unit_price', 'Precio de compra unitario', false, true, null],
            ['purchase_affectation_igv_type_id', 'Tipo de afectación IGV (compra)', false, true, null],
            ['stock', 'Stock', false, true, 'Cantidad que ingresa al almacén del establecimiento elegido'],
            ['stock_min', 'Stock mínimo', false, true, null],
            ['category_name', 'Categoría', false, true, 'Se crea si no existe'],
            ['brand_name', 'Marca', false, true, 'Se crea si no existe'],
            ['name', 'Nombre', false, true, null],
            ['second_name', 'Segundo nombre', false, true, null],
            ['lot_code', 'Código de lote', false, true, 'Requiere fecha de vencimiento'],
            ['date_of_due', 'Fecha de vencimiento', false, true, 'Celda con formato fecha'],
            ['barcode', 'Código de barras', false, true, null],
            ['image_url', 'URL de imagen', false, true, 'La imagen se descarga y se asocia al producto'],
        ]);
    }

    /**
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function itemPriceListColumns(): array
    {
        $columns = [
            ['internal_id', 'Código interno', true, true, 'Identifica el producto a actualizar'],
        ];

        if (self::enableListProduct()) {
            $columns[] = ['unit_type_id', 'Unidad de la presentación', true, true, 'Ejemplo: NIU, CJ, BX'];
            $columns[] = ['factor', 'Factor de la presentación', true, true, 'Unidades que contiene la presentación'];
            $columns[] = ['presentation_description', 'Descripción de la presentación', true, true, 'Se crea si no existe'];
        }

        foreach (self::activePriceLabelsArray() as $label) {
            $columns[] = [self::PRICE_LABEL_PREFIX . $label->id, $label->label, false, true, 'Lista de precios'];
        }

        return self::build($columns);
    }

    /**
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function itemUpdatePriceColumns(): array
    {
        return self::build([
            ['internal_id', 'Código interno', true, true, 'Identifica el producto a actualizar'],
            ['sale_unit_price', 'Precio de venta unitario', true, true, null],
            ['purchase_unit_price', 'Precio de compra unitario', false, true, 'Solo se aplica al precio general del producto'],
        ]);
    }

    /**
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function itemVariationColumns(): array
    {
        return self::build([
            ['internal_id', 'Código interno', true, true, 'Producto padre ya registrado'],
            ['variations', 'Variaciones', true, true, 'Ejemplo: Talla: S, M, L; Color: Rojo#FF0000, Azul#0000FF. Para combinaciones sueltas sepárelas con |: Color: Negro; Talla: S, M | Talla: L. Si un valor lleva , ; : o | anteponga \\ (Talla: 38\\,5)'],
            ['sale_unit_price', 'Precio de venta unitario', false, false, 'Si se omite, hereda el precio del producto padre'],
            ['stock', 'Stock inicial', false, false, 'Stock con el que nace cada variación'],
        ]);
    }

    /**
     * @param array<int, array> $rows
     * @return array<int, array{key: string, label: string, required: bool, default: bool, hint: string|null, group: string}>
     */
    private static function build(array $rows): array
    {
        return array_map(function ($row) {
            return [
                'key' => $row[0],
                'label' => $row[1],
                'required' => (bool) $row[2],
                'default' => (bool) $row[3],
                'hint' => $row[4] ?? null,
                'group' => $row[5] ?? 'general',
            ];
        }, $rows);
    }

    private static function enableListProduct(): bool
    {
        // El catálogo se consulta varias veces por petición (una por formato)
        self::forgetCacheOfOtherTenant();

        if (is_null(self::$enable_list_product)) {
            $configuration = Configuration::first();
            self::$enable_list_product = $configuration ? (bool) $configuration->enable_list_product : false;
        }

        return self::$enable_list_product;
    }

    /**
     * @return array<int, PriceLabel>
     */
    private static function activePriceLabelsArray(): array
    {
        self::forgetCacheOfOtherTenant();

        if (is_null(self::$active_price_labels)) {
            $labels = PriceLabel::active()->ordered()->get();
            self::$active_price_labels = is_array($labels) ? $labels : $labels->all();
        }

        return self::$active_price_labels;
    }

    /**
     * Los estáticos viven lo que dure el proceso: en un worker de colas (u
     * Octane) que atiende a varios tenants no se deben reutilizar los
     * datos de otra empresa.
     */
    private static function forgetCacheOfOtherTenant(): void
    {
        $tenant = self::currentTenantKey();

        if (self::$cache_tenant !== $tenant) {
            self::$cache_tenant = $tenant;
            self::$enable_list_product = null;
            self::$active_price_labels = null;
        }
    }

    /**
     * Identificador del tenant activo (vacío fuera de un tenant).
     */
    public static function currentTenantKey(): string
    {
        try {
            $website = app(\Hyn\Tenancy\Environment::class)->tenant();
        } catch (\Throwable $e) {
            return '';
        }

        return $website ? (string) $website->uuid : '';
    }
}
