<?php

namespace App\Console\Commands;

use Hyn\Tenancy\Environment;
use Hyn\Tenancy\Models\Website;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Reporte de metodos de pago repetidos (mismo nombre, distinto codigo).
 *
 * Por defecto solo lee. Para cada nombre repetido indica cual se
 * conservaria, si cada copia se puede borrar directo o hay que migrar antes
 * sus registros, y las sentencias SQL que haria esa migracion.
 *
 * Con --fix borra UNICAMENTE las filas que repiten el mismo codigo y que el
 * reporte marca "SE PUEDE BORRAR". No toca los metodos con otro codigo (los
 * que creo el cliente, aunque tengan el mismo nombre) ni los "REVISAR".
 *
 *   php artisan payment-methods:duplicates --tenant=1 --sql
 *   php artisan payment-methods:duplicates                  (todos)
 *   php artisan payment-methods:duplicates --tenant=1 --fix
 *
 * Tambien funciona con tenancy:run, pero ahi cada opcion va como clave=valor
 * (--option=sql=1); "--option=sql" a secas revienta dentro de hyn.
 *
 * Las tablas que usan el metodo se leen de information_schema, asi que
 * cubre tambien las columnas sin clave foranea (cash_movements, cuotas,
 * configurations.pos_default_payment_method_type_id, etc.).
 */
class PaymentMethodDuplicatesCommand extends Command
{
    protected $signature = 'payment-methods:duplicates
                            {--tenant= : id(s) de website o base (tenancy_x) separados por coma. Vacío = todos}
                            {--sql : Imprimir las sentencias SQL de la migracion}
                            {--all : Mostrar tambien los tenants sin repetidos}
                            {--fix : Borrar las filas que repiten el mismo codigo (solo las marcadas SE PUEDE BORRAR)}';

    protected $description = 'Muestra los metodos de pago repetidos; con --fix borra solo las filas con el mismo codigo';

    /** Codigos de fabrica: no se borran (ver PaymentMethodTypeCrudService::SYSTEM_IDS). */
    private const SYSTEM_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];

    /**
     * Campos que deben coincidir para que fusionar no cambie el comportamiento.
     * Si difieren, los pagos de la copia se cobraban con otras reglas.
     */
    private const CRITICAL_FIELDS = [
        'is_credit' => 'crédito/contado',
        'goes_to_cash_drawer' => 'entra al cajón',
        'is_payment_medium' => 'medio de pago',
    ];

    /** Campos que conviene revisar, pero no impiden fusionar. */
    private const SOFT_FIELDS = [
        'number_days' => 'días',
        'use_for_income' => 'sirve para cobrar',
        'use_for_expense' => 'sirve para pagar',
        'default_destination_id' => 'destino por defecto',
        'allowed_destination_type' => 'tipo de destino',
        'has_card' => 'pide tarjeta',
        'charge' => 'recargo',
    ];

    public function handle()
    {
        $tenancy = app(Environment::class);
        $filter = array_filter(array_map('trim', explode(',', (string) $this->option('tenant'))));

        // Bajo tenancy:run el tenant ya viene fijado: se procesa solo ese.
        if (!$filter && $tenancy->tenant()) {
            return $this->handleTenant();
        }

        $websites = $filter
            ? Website::whereIn('id', $filter)->orWhereIn('uuid', $filter)->orderBy('id')->get()
            : Website::orderBy('id')->get();

        if ($websites->isEmpty()) {
            $this->error('No se encontró el tenant: '.implode(', ', $filter));

            return self::FAILURE;
        }

        foreach ($websites as $website) {
            try {
                $tenancy->tenant($website);
                $this->handleTenant();
            } catch (\Throwable $e) {
                $this->error("[{$website->id} · {$website->uuid}] {$e->getMessage()}");
            }
        }

        return self::SUCCESS;
    }

    private function handleTenant()
    {
        $db = DB::connection('tenant');
        $database = $db->getDatabaseName();

        if (!$db->getSchemaBuilder()->hasTable('payment_method_types')) {
            return self::SUCCESS;
        }

        $methods = collect($db->table('payment_method_types')->get())
            ->map(fn ($row) => (array) $row);

        // Mismo codigo en dos o mas filas: la tabla no tiene clave unica en id.
        $same_id = $methods
            ->groupBy(fn ($row) => (string) $row['id'])
            ->filter(fn ($group) => $group->count() > 1)
            ->sortKeys();

        // Para los nombres repetidos se toma una fila por codigo.
        $groups = $methods
            ->unique(fn ($row) => (string) $row['id'])
            ->groupBy(fn ($row) => $this->normalize($row['description']))
            ->filter(fn ($group) => $group->count() > 1);

        if ($groups->isEmpty() && $same_id->isEmpty()) {
            if ($this->option('all')) {
                $this->line("<info>[{$this->tenantLabel($database)}]</info> sin métodos repetidos.");
            }

            return self::SUCCESS;
        }

        $references = $this->references($db, $database);
        $usage = $this->usage($db, $references);

        $this->newLine();
        $this->line("<info>════ {$this->tenantLabel($database)} ════</info>  "
            ."{$same_id->count()} código(s) repetido(s), {$groups->count()} nombre(s) repetido(s)");
        $this->line('Columnas que usan el método: '.count($references)
            .' ('.collect($references)->where('fk', true)->count().' con clave foránea)');

        $unique_conflicts = $this->uniqueIndexes($db, $database, $references);

        if ($unique_conflicts) {
            $this->warn('  Índices únicos que incluyen el método (la migración podría chocar): '.implode(', ', $unique_conflicts));
        }

        $all_sql = [];
        $summary = ['delete' => 0, 'migrate' => 0, 'review' => 0, 'keep' => 0];
        $same_id_summary = ['delete' => 0, 'review' => 0];
        $to_delete = [];

        foreach ($same_id as $id => $rows) {
            $rows = $rows->values();
            $keep_index = $this->chooseRowToKeep($rows);
            $keeper = $rows[$keep_index];

            $this->newLine();
            $this->line("<comment>▸ Código {$id} \"".trim($keeper['description'])."\"</comment>  {$rows->count()} filas con el mismo código"
                .' — '.$this->usageLabel($usage[$id] ?? []).' vinculados al código');
            $this->line('  Los pagos guardan solo el código: siguen funcionando con la fila que se conserva.');
            $this->line('  Fila '.($keep_index + 1).' ('.$this->rowLabel($keeper).'): <info>SE CONSERVA</info>');

            foreach ($rows as $index => $row) {
                if ($index === $keep_index) {
                    continue;
                }

                $different = $this->differingColumns(collect([$keeper, $row]));
                [$critical, $soft] = $this->differences($keeper, $row);
                $label = '  Fila '.($index + 1).' ('.$this->rowLabel($row).'): ';

                if ($critical) {
                    $same_id_summary['review']++;
                    $this->line($label.'<fg=red>REVISAR ANTES DE BORRAR</>: cambia cómo se cobra con este código.');

                    foreach ($critical as $text) {
                        $this->line("      <fg=red>✗ distinto: {$text}</>");
                    }
                } else {
                    $same_id_summary['delete']++;
                    $to_delete[] = ['id' => (string) $id, 'row' => $row];
                    $this->line($label.'<info>SE PUEDE BORRAR</info>'
                        .($different ? ': difiere solo en '.implode(', ', $different) : ': idéntica a la que se conserva'));
                }

                foreach ($soft as $text) {
                    $this->line("      <fg=yellow>• distinto: {$text}</>");
                }

                // InnoDB rechaza borrar una fila padre con hijos aunque quede
                // otra con el mismo codigo, por eso se apagan las FK un momento.
                $delete = $this->deleteExactRowSql($db, $row);
                $prefix = $critical ? '-- ' : '';
                $all_sql[] = "-- Código {$id}, fila ".($index + 1).($critical ? ' (REVISAR: descomentar si se decide borrar)' : '');
                $all_sql[] = $prefix.'SET FOREIGN_KEY_CHECKS = 0;';
                $all_sql[] = $prefix.$delete;
                $all_sql[] = $prefix.'SET FOREIGN_KEY_CHECKS = 1;';
            }
        }

        foreach ($groups as $group) {
            $keeper = $this->chooseKeeper($group, $usage);

            $this->newLine();
            $this->line('<comment>▸ "'.trim($keeper['description']).'"</comment>  '
                .$group->map(fn ($m) => $m['id'].($m['is_active'] ? '' : ' (inactivo)'))->implode(', '));
            $this->line("  Se conserva: <info>{$keeper['id']}</info> — ".$this->usageLabel($usage[$keeper['id']] ?? []));

            foreach ($group as $copy) {
                if ($copy['id'] === $keeper['id']) {
                    continue;
                }

                $copy_usage = $usage[$copy['id']] ?? [];
                $total = array_sum($copy_usage);
                [$critical, $soft] = $this->differences($keeper, $copy);

                $this->line("  Copia {$copy['id']} \"".trim($copy['description']).'" — '.$this->usageLabel($copy_usage));

                foreach ($critical as $label) {
                    $this->line("      <fg=red>✗ distinto: {$label}</>");
                }

                foreach ($soft as $label) {
                    $this->line("      <fg=yellow>• distinto: {$label}</>");
                }

                if (in_array((string) $copy['id'], self::SYSTEM_IDS, true)) {
                    $summary['keep']++;
                    $this->line('      <fg=red>NO SE PUEDE BORRAR</>: es código de sistema (01–10). Opción: desactivarlo'
                        .($total ? ' y migrar sus registros.' : '.'));
                } elseif ($critical) {
                    $summary['review']++;
                    $this->line('      <fg=red>REVISAR A MANO</>: no son el mismo método (cambia cómo se cobró). No se fusiona automáticamente.');
                } elseif ($total === 0) {
                    $summary['delete']++;
                    $this->line('      <info>SE PUEDE BORRAR DIRECTO</info>: no tiene registros.');
                } else {
                    $summary['migrate']++;
                    $this->line("      <fg=cyan>SE PUEDE BORRAR MIGRANDO</> {$total} registro(s) a {$keeper['id']}:");

                    foreach ($copy_usage as $column => $count) {
                        $this->line("        {$column}: {$count}");
                    }
                }

                if (!in_array((string) $copy['id'], self::SYSTEM_IDS, true) && !$critical) {
                    $all_sql = array_merge($all_sql, $this->migrationSql($keeper, $copy, $copy_usage, $references));
                }
            }
        }

        $this->newLine();
        if ($same_id->isNotEmpty()) {
            $this->line("Códigos repetidos {$database}: {$same_id_summary['delete']} fila(s) se pueden borrar, "
                ."{$same_id_summary['review']} a revisar.");
        }

        $this->line("Resumen {$database}: {$summary['delete']} borrables directo, {$summary['migrate']} borrables migrando, "
            ."{$summary['review']} a revisar, {$summary['keep']} de sistema.");

        if ($this->option('sql') && $all_sql) {
            $this->newLine();
            $this->line('-- Migración propuesta (NO se ejecutó). Revisar antes de correr.');
            $this->line('START TRANSACTION;');

            foreach ($all_sql as $statement) {
                $this->line($statement);
            }

            $this->line('COMMIT;');
        } elseif ($all_sql) {
            $this->line('Usa --sql para ver las sentencias de la migración.');
        }

        if ($this->option('fix')) {
            return $this->deleteSameIdCopies($db, $database, $to_delete, $same_id);
        }

        if ($to_delete) {
            $this->line('Usa --fix para borrar las '.count($to_delete).' fila(s) con código repetido marcadas SE PUEDE BORRAR.');
        }

        return self::SUCCESS;
    }

    /**
     * Borra las copias con el mismo codigo, un codigo por transaccion. Cada
     * DELETE compara todas las columnas y lleva LIMIT 1, y al final se exige
     * que el codigo siga existiendo; si algo no cuadra se deshace ese codigo.
     */
    private function deleteSameIdCopies($db, $database, array $to_delete, $same_id)
    {
        $this->newLine();

        if (!$to_delete) {
            $this->line("<info>[{$database}]</info> --fix: no hay filas con código repetido para borrar.");

            return self::SUCCESS;
        }

        $by_code = collect($to_delete)->groupBy('id');
        $deleted = 0;
        $failed = 0;

        // InnoDB rechaza borrar una fila padre con hijos aunque quede otra con
        // el mismo codigo. Es por sesion: se restaura siempre en el finally.
        $db->statement('SET FOREIGN_KEY_CHECKS = 0');

        try {
            foreach ($by_code as $code => $items) {
                $before = $same_id[$code]->count();

                try {
                    $db->transaction(function () use ($db, $code, $items, $before) {
                        foreach ($items as $item) {
                            $columns = array_keys($item['row']);
                            $where = implode(' AND ', array_map(fn ($column) => "`{$column}` <=> ?", $columns));
                            $affected = $db->delete(
                                "DELETE FROM `payment_method_types` WHERE {$where} LIMIT 1",
                                array_values($item['row'])
                            );

                            if ($affected !== 1) {
                                throw new \RuntimeException('la fila ya no está igual que en el reporte');
                            }
                        }

                        $left = $db->table('payment_method_types')->where('id', $code)->count();

                        if ($left !== $before - $items->count() || $left < 1) {
                            throw new \RuntimeException("quedarían {$left} fila(s)");
                        }
                    });

                    $deleted += $items->count();
                    $this->line("  <info>✓</info> Código {$code}: borrada(s) {$items->count()} copia(s), queda 1.");
                } catch (\Throwable $e) {
                    $failed++;
                    $this->line("  <fg=red>✗ Código {$code}: no se borró nada ({$e->getMessage()}).</>");
                }
            }
        } finally {
            $db->statement('SET FOREIGN_KEY_CHECKS = 1');
        }

        $this->line("<info>[{$database}]</info> --fix: {$deleted} fila(s) borrada(s)"
            .($failed ? ", {$failed} código(s) sin cambios por error" : '').'.');

        return $failed ? self::FAILURE : self::SUCCESS;
    }

    /**
     * "tenant 12 · empresa.dominio.com · tenancy_xxx" para saber a quien
     * corresponde y poder volver a correrlo con --tenant=12.
     */
    private function tenantLabel($database)
    {
        $website = app(\Hyn\Tenancy\Environment::class)->tenant();

        if (!$website) {
            return $database;
        }

        $fqdn = DB::connection('system')->table('hostnames')
            ->where('website_id', $website->id)
            ->orderBy('id')
            ->value('fqdn');

        return "tenant {$website->id}".($fqdn ? " · {$fqdn}" : '')." · {$database}";
    }

    /**
     * Entre filas con el mismo codigo se conserva la activa y visible, la que
     * tiene destino por defecto y la mas completa; a igualdad, la primera.
     */
    private function chooseRowToKeep($rows)
    {
        $score = fn ($row) => [
            (int) ($row['is_active'] ?? 0),
            (int) ($row['is_visible'] ?? 0),
            (int) !empty($row['default_destination_id']),
            count(array_filter($row, fn ($value) => $value !== null && $value !== '')),
        ];

        $best = 0;

        foreach ($rows as $index => $row) {
            if ($score($row) > $score($rows[$best])) {
                $best = $index;
            }
        }

        return $best;
    }

    private function rowLabel(array $row)
    {
        $parts = [!empty($row['is_active']) ? 'activa' : 'inactiva'];

        if (array_key_exists('is_visible', $row)) {
            $parts[] = !empty($row['is_visible']) ? 'visible' : 'oculta';
        }

        if (array_key_exists('default_destination_id', $row)) {
            $parts[] = empty($row['default_destination_id']) ? 'sin destino' : "destino {$row['default_destination_id']}";
        }

        return implode(', ', $parts);
    }

    /**
     * DELETE que solo puede tocar esa fila: compara todas sus columnas.
     */
    private function deleteExactRowSql($db, array $row)
    {
        $conditions = [];

        foreach ($row as $column => $value) {
            $conditions[] = "`{$column}` <=> ".($value === null ? 'NULL' : $db->getPdo()->quote((string) $value));
        }

        return 'DELETE FROM `payment_method_types` WHERE '.implode(' AND ', $conditions).' LIMIT 1;';
    }

    /**
     * Columnas en que difieren las filas que comparten codigo.
     *
     * @return string[]
     */
    private function differingColumns($rows)
    {
        $first = $rows->first();

        return collect(array_keys($first))
            ->filter(fn ($column) => $rows->contains(
                fn ($row) => $this->value($row[$column] ?? null) !== $this->value($first[$column])
            ))
            ->values()
            ->all();
    }

    /**
     * "Crédito", "CREDITO " y "credito" son el mismo nombre.
     */
    private function normalize($description)
    {
        return preg_replace('/\s+/', ' ', Str::lower(Str::ascii(trim((string) $description))));
    }

    /**
     * Todas las columnas del tenant que guardan un codigo de metodo de pago.
     *
     * @return array<int, array{table: string, column: string, fk: bool}>
     */
    private function references($db, $database)
    {
        $columns = $db->select("
            SELECT c.TABLE_NAME AS table_name, c.COLUMN_NAME AS column_name,
                   MAX(k.REFERENCED_TABLE_NAME IS NOT NULL) AS fk
            FROM information_schema.COLUMNS c
            JOIN information_schema.TABLES t
              ON t.TABLE_SCHEMA = c.TABLE_SCHEMA AND t.TABLE_NAME = c.TABLE_NAME AND t.TABLE_TYPE = 'BASE TABLE'
            LEFT JOIN information_schema.KEY_COLUMN_USAGE k
              ON k.TABLE_SCHEMA = c.TABLE_SCHEMA AND k.TABLE_NAME = c.TABLE_NAME
             AND k.COLUMN_NAME = c.COLUMN_NAME AND k.REFERENCED_TABLE_NAME = 'payment_method_types'
            WHERE c.TABLE_SCHEMA = ?
              AND c.TABLE_NAME <> 'payment_method_types'
              AND c.COLUMN_NAME LIKE '%payment_method_type_id'
            GROUP BY c.TABLE_NAME, c.COLUMN_NAME
            ORDER BY c.TABLE_NAME
        ", [$database]);

        return array_map(fn ($row) => [
            'table' => $row->table_name,
            'column' => $row->column_name,
            'fk' => (bool) $row->fk,
        ], $columns);
    }

    /**
     * Cuantos registros usan cada codigo, por columna. Una consulta por columna.
     *
     * @return array<string, array<string, int>> codigo => ["tabla.columna" => n]
     */
    private function usage($db, array $references)
    {
        $usage = [];

        foreach ($references as $ref) {
            $rows = $db->table($ref['table'])
                ->select($ref['column'].' as method_id', DB::raw('COUNT(*) as total'))
                ->whereNotNull($ref['column'])
                ->groupBy($ref['column'])
                ->get();

            foreach ($rows as $row) {
                $usage[(string) $row->method_id]["{$ref['table']}.{$ref['column']}"] = (int) $row->total;
            }
        }

        return $usage;
    }

    /**
     * Indices unicos que contienen la columna: un UPDATE podria duplicar la clave.
     */
    private function uniqueIndexes($db, $database, array $references)
    {
        $rows = $db->select("
            SELECT DISTINCT CONCAT(TABLE_NAME, '.', INDEX_NAME) AS name
            FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = ? AND NON_UNIQUE = 0
              AND COLUMN_NAME LIKE '%payment_method_type_id'
              AND TABLE_NAME <> 'payment_method_types'
        ", [$database]);

        return array_map(fn ($row) => $row->name, $rows);
    }

    /**
     * Se conserva un codigo de sistema si lo hay; si no, el mas usado; a
     * igualdad, el codigo mas bajo.
     */
    private function chooseKeeper($group, array $usage)
    {
        return $group->sort(function ($a, $b) use ($usage) {
            $a_system = in_array((string) $a['id'], self::SYSTEM_IDS, true);
            $b_system = in_array((string) $b['id'], self::SYSTEM_IDS, true);

            if ($a_system !== $b_system) {
                return $a_system ? -1 : 1;
            }

            $a_used = array_sum($usage[$a['id']] ?? []);
            $b_used = array_sum($usage[$b['id']] ?? []);

            if ($a_used !== $b_used) {
                return $b_used <=> $a_used;
            }

            return strcmp((string) $a['id'], (string) $b['id']);
        })->first();
    }

    /**
     * @return array{0: string[], 1: string[]}
     */
    private function differences(array $keeper, array $copy)
    {
        $critical = [];
        $soft = [];

        foreach (self::CRITICAL_FIELDS as $field => $label) {
            if (array_key_exists($field, $keeper) && $this->value($keeper[$field]) !== $this->value($copy[$field])) {
                $critical[] = "{$label} ({$keeper['id']}={$this->show($keeper[$field])}, {$copy['id']}={$this->show($copy[$field])})";
            }
        }

        foreach (self::SOFT_FIELDS as $field => $label) {
            if (array_key_exists($field, $keeper) && $this->value($keeper[$field]) !== $this->value($copy[$field])) {
                $soft[] = "{$label} ({$keeper['id']}={$this->show($keeper[$field])}, {$copy['id']}={$this->show($copy[$field])})";
            }
        }

        return [$critical, $soft];
    }

    private function value($value)
    {
        if ($value === null || $value === '') {
            return null;
        }

        return is_numeric($value) ? (string) (float) $value : (string) $value;
    }

    private function show($value)
    {
        return $value === null || $value === '' ? 'vacío' : (string) $value;
    }

    private function usageLabel(array $usage)
    {
        $total = array_sum($usage);

        return $total ? "{$total} registro(s) en ".count($usage).' columna(s)' : 'sin registros';
    }

    /**
     * Sentencias que moverian los registros de la copia al metodo conservado
     * y luego la borrarian. Incluye las columnas sin uso actual por si entran
     * registros entre el reporte y la ejecucion.
     */
    private function migrationSql(array $keeper, array $copy, array $copy_usage, array $references)
    {
        $from = addslashes((string) $copy['id']);
        $to = addslashes((string) $keeper['id']);
        $sql = ["-- {$copy['id']} \"".trim($copy['description'])."\" → {$keeper['id']}"];

        foreach ($references as $ref) {
            $key = "{$ref['table']}.{$ref['column']}";
            $note = isset($copy_usage[$key]) ? " -- {$copy_usage[$key]} fila(s)" : '';
            $sql[] = "UPDATE `{$ref['table']}` SET `{$ref['column']}` = '{$to}' WHERE `{$ref['column']}` = '{$from}';{$note}";
        }

        // Si la copia tenia un destino por defecto y el original no, se hereda.
        if (array_key_exists('default_destination_id', $keeper)
            && empty($keeper['default_destination_id']) && !empty($copy['default_destination_id'])) {
            $sql[] = "UPDATE `payment_method_types` SET `default_destination_id` = {$copy['default_destination_id']} WHERE `id` = '{$to}';";
        }

        // El original queda activo si la copia lo estaba.
        if (!$keeper['is_active'] && $copy['is_active']) {
            $sql[] = "UPDATE `payment_method_types` SET `is_active` = 1 WHERE `id` = '{$to}';";
        }

        $sql[] = "DELETE FROM `payment_method_types` WHERE `id` = '{$from}';";

        return $sql;
    }
}
