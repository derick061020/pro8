<?php

namespace App\Imports\Support;

use App\Exports\ItemColumnsExport;
use App\Exports\Support\ItemExportColumnCatalog;
use Exception;

/**
 * Mapa entre las claves de columna elegidas por el usuario y su posición real
 * dentro del Excel. Permite que los importadores lean por nombre de campo en
 * lugar de por índice fijo.
 */
class ImportColumnMap
{
    /** @var array<int, string> claves en el orden en que aparecen en el Excel */
    private $keys;

    /** @var array<string, int> clave => índice de columna */
    private $indexes;

    /** @var array<int, string> ámbitos activos (solo formatos con ámbitos) */
    private $scopes;

    /**
     * @param array<int, string> $keys
     * @param array<int, string> $scopes
     */
    public function __construct(array $keys, array $scopes = [])
    {
        $this->keys = array_values($keys);
        $this->indexes = array_flip($this->keys);
        $this->scopes = array_values($scopes);
    }

    /**
     * Construye el mapa a partir de lo enviado por el cliente.
     *
     * @param string $format
     * @param mixed  $columns array, JSON o string separado por comas
     * @param mixed  $scopes  ámbitos elegidos (array, JSON o string separado por comas)
     *
     * @throws Exception
     */
    public static function make(string $format, $columns = null, $scopes = null): self
    {
        $available = ImportColumnCatalog::columnKeys($format);

        if (empty($available)) {
            throw new Exception("El formato de importación \"{$format}\" no existe.");
        }

        $has_scopes = ImportColumnCatalog::hasScopes($format);
        $keys = self::normalize($columns);
        $scopes = $has_scopes ? self::normalize($scopes) : [];

        if ($has_scopes && empty($scopes) && empty($keys)) {
            $scopes = ImportColumnCatalog::defaultScopes($format);
        }

        if (empty($keys)) {
            $keys = $has_scopes
                ? ImportColumnCatalog::defaultKeysForScopes($format, $scopes)
                : ImportColumnCatalog::defaultKeys($format);
        }

        $labels = ImportColumnCatalog::labels($format);
        $names = function (array $list) use ($labels) {
            return implode(', ', array_map(function ($key) use ($labels) {
                return $labels[$key] ?? $key;
            }, $list));
        };

        $unknown = array_diff($keys, $available);
        if (!empty($unknown)) {
            throw new Exception('Columnas no reconocidas en la configuración: ' . implode(', ', $unknown) . '.');
        }

        $duplicated = array_keys(array_filter(array_count_values($keys), function ($count) {
            return $count > 1;
        }));
        if (!empty($duplicated)) {
            throw new Exception('Hay columnas repetidas en la configuración: ' . $names($duplicated) . '.');
        }

        $missing = array_diff(ImportColumnCatalog::requiredKeys($format), $keys);
        if (!empty($missing)) {
            throw new Exception('Faltan columnas obligatorias: ' . $names($missing) . '.');
        }

        // Reglas de cada ámbito elegido
        ImportColumnCatalog::validateSelection($format, $keys, $scopes);

        return new self($keys, $scopes);
    }

    /**
     * @return array<int, string>
     */
    private static function normalize($columns): array
    {
        if (is_null($columns) || $columns === '') {
            return [];
        }

        if (is_string($columns)) {
            $decoded = json_decode($columns, true);
            $columns = is_array($decoded) ? $decoded : explode(',', $columns);
        }

        if (!is_array($columns)) {
            return [];
        }

        $keys = [];
        foreach ($columns as $column) {
            if (!is_scalar($column)) {
                continue;
            }
            $key = trim((string) $column);
            if ($key !== '') {
                $keys[] = $key;
            }
        }

        return $keys;
    }

    /**
     * @return array<int, string>
     */
    public function keys(): array
    {
        return $this->keys;
    }

    public function count(): int
    {
        return count($this->keys);
    }

    /**
     * @return array<int, string>
     */
    public function scopes(): array
    {
        return $this->scopes;
    }

    public function hasScope(string $scope): bool
    {
        return in_array($scope, $this->scopes, true);
    }

    public function has(string $key): bool
    {
        return array_key_exists($key, $this->indexes);
    }

    public function index(string $key): ?int
    {
        return $this->indexes[$key] ?? null;
    }

    /**
     * Claves presentes que comparten un prefijo, en el orden del Excel.
     *
     * @return array<int, string>
     */
    public function keysWithPrefix(string $prefix): array
    {
        return array_values(array_filter($this->keys, function ($key) use ($prefix) {
            return strpos($key, $prefix) === 0;
        }));
    }

    /**
     * Valor crudo de una columna dentro de la fila.
     *
     * @param mixed $row  Collection o array de la fila
     * @param mixed $default
     *
     * @return mixed
     */
    public function value($row, string $key, $default = null)
    {
        $index = $this->index($key);

        if (is_null($index)) {
            return $default;
        }

        $value = $row[$index] ?? null;

        if (is_string($value)) {
            $value = trim($value);
            if ($value === '') {
                return $default;
            }
        }

        return is_null($value) ? $default : $value;
    }

    /**
     * Verifica que la fila de encabezados del Excel coincida, posición por
     * posición, con las columnas configuradas. Sin esto, un archivo con otro
     * orden se importaría guardando cada dato en el campo equivocado.
     *
     * - Archivo nuevo: cada encabezado debe ser el nombre de su columna.
     * - Archivo de una plantilla antigua (trae algún encabezado que solo existe
     *   en ella): cada encabezado debe ser el antiguo de su columna. Nunca se
     *   mezclan, porque "Nombre"/"Descripción" significan cosas distintas.
     * - Se admiten columnas de menos al final (quedan vacías), pero no
     *   columnas de más con encabezado.
     *
     * @param mixed $heading_row Collection o array de la primera fila
     *
     * @throws Exception
     */
    public function assertHeadings(string $format, $heading_row): void
    {
        $headings = [];
        foreach ($heading_row ?? [] as $index => $value) {
            $headings[(int) $index] = is_null($value) ? '' : trim((string) $value);
        }

        $labels = ImportColumnCatalog::labels($format);
        $legacy = ImportColumnCatalog::legacyLabels($format);

        $current_known = [];
        foreach ($labels as $label) {
            $current_known[ImportColumnCatalog::normalizeHeading($label)] = true;
        }

        $legacy_known = [];
        foreach ($legacy as $aliases) {
            foreach ($aliases as $alias) {
                $legacy_known[ImportColumnCatalog::normalizeHeading($alias)] = true;
            }
        }

        // Es un archivo antiguo si trae algún encabezado que solo existe en la plantilla antigua
        $is_legacy = false;
        foreach ($headings as $heading) {
            $normalized = ImportColumnCatalog::normalizeHeading($heading);
            if ($normalized !== '' && !isset($current_known[$normalized]) && isset($legacy_known[$normalized])) {
                $is_legacy = true;
                break;
            }
        }

        $last_heading = -1;
        foreach ($headings as $index => $heading) {
            if ($heading !== '') {
                $last_heading = max($last_heading, $index);
            }
        }

        $hint = $this->exportOnlyHint($format, $current_known);
        $problems = [];

        foreach ($this->keys as $index => $key) {
            $label = $labels[$key] ?? $key;
            $expected = ($is_legacy && isset($legacy[$key])) ? $legacy[$key] : [$label];
            $heading = $headings[$index] ?? '';
            $letter = $this->letter($key);

            if ($heading === '') {
                // Columnas que faltan al final: se leen vacías sin desplazar las demás
                if ($index > $last_heading) {
                    continue;
                }

                $problems[] = "la columna {$letter} no tiene encabezado y debería ser \"{$label}\"";
                continue;
            }

            $matches = false;
            foreach ($expected as $accepted) {
                if (ImportColumnCatalog::normalizeHeading($accepted) === ImportColumnCatalog::normalizeHeading($heading)) {
                    $matches = true;
                    break;
                }
            }

            if (!$matches) {
                $problems[] = "la columna {$letter} del archivo es \"{$heading}\" pero en la configuración es \"{$label}\"" . $hint($heading);
            }
        }

        for ($index = count($this->keys); $index <= $last_heading; $index++) {
            if (($headings[$index] ?? '') !== '') {
                $problems[] = "la columna " . self::columnLetter($index) . " (\"{$headings[$index]}\") no está en la configuración" . $hint($headings[$index]);
            }
        }

        if (count($problems) === 0) {
            return;
        }

        $shown = array_slice($problems, 0, 5);
        $more = count($problems) - count($shown);

        throw new Exception(
            'Las columnas del archivo no coinciden con las columnas configuradas, así que no se importó nada: '
            . implode('; ', $shown)
            . ($more > 0 ? " y {$more} diferencia(s) más" : '')
            . '. Ordene las columnas igual que en su Excel o descargue de nuevo la plantilla.'
        );
    }

    /**
     * Explicación para encabezados que vienen de la exportación de productos y
     * que la importación no tiene (o no puede leer).
     *
     * @param array<string, bool> $current_known encabezados normalizados de la importación
     */
    private function exportOnlyHint(string $format, array $current_known): callable
    {
        $hints = null;

        // Se arma solo si hay diferencias que explicar; si el catálogo de
        // exportación no se puede leer, el mensaje sale sin la explicación
        $load = function () use ($format, $current_known) {
            $hints = [];

            if (!in_array($format, [ImportColumnCatalog::FORMAT_PRODUCTS, ImportColumnCatalog::FORMAT_ITEMS], true)) {
                return $hints;
            }

            $hints[ImportColumnCatalog::normalizeHeading(ItemColumnsExport::STOCK_TOTAL_HEADING)] =
                ' (es el stock sumado de todos los almacenes: exporte eligiendo el establecimiento para poder reimportar el stock)';

            try {
                foreach (ItemExportColumnCatalog::columns(ItemExportColumnCatalog::FORMAT_EXCEL) as $column) {
                    $normalized = ImportColumnCatalog::normalizeHeading($column['heading']);

                    if (!isset($current_known[$normalized])) {
                        $hints[$normalized] = ' (es una columna solo de exportación: quítela del archivo)';
                    }
                }
            } catch (\Throwable $e) {
                // Sin catálogo de exportación solo queda la explicación del stock total
            }

            return $hints;
        };

        return function ($heading) use (&$hints, $load) {
            if (is_null($hints)) {
                $hints = $load();
            }

            return $hints[ImportColumnCatalog::normalizeHeading($heading)] ?? '';
        };
    }

    /**
     * Letra de la columna en el Excel (A, B, C...), para mensajes de error.
     */
    public function letter(string $key): string
    {
        $index = $this->index($key);

        if (is_null($index)) {
            return '-';
        }

        return self::columnLetter($index);
    }

    /**
     * Letra de una columna a partir de su índice (0 = A).
     */
    public static function columnLetter(int $index): string
    {
        $letter = '';
        $index += 1;

        while ($index > 0) {
            $remainder = ($index - 1) % 26;
            $letter = chr(65 + $remainder) . $letter;
            $index = (int) (($index - $remainder - 1) / 26);
        }

        return $letter;
    }

    /**
     * Referencia legible de una columna: "Descripción (columna A)".
     */
    public function reference(string $format, string $key): string
    {
        $labels = ImportColumnCatalog::labels($format);
        $label = $labels[$key] ?? $key;

        return $this->has($key) ? "{$label} (columna {$this->letter($key)})" : $label;
    }
}
