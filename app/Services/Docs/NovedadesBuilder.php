<?php

namespace App\Services\Docs;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;

/**
 * Arma la sección Novedades a partir de una sola fuente de datos:
 * resources/docs/novedades/_data/cambios.json (cada cambio con fecha, tipo y módulo) y
 * resources/docs/novedades/_data/nuevas-funciones.json (los flujos nuevos, cada uno con su guía del manual) y
 * resources/docs/novedades/_data/meses.json (los 3 cambios principales de cada mes, opcional).
 *
 * Genera la portada, Nuevas funciones, una página por mes y una página por módulo, así los
 * conteos y los listados nunca se contradicen. Las páginas generadas no se editan a mano.
 */
class NovedadesBuilder
{
    public const TYPES = [
        'new' => 'Nuevo',
        'tweak' => 'Mejora',
        'fix' => 'Corrección',
    ];

    /** Módulo => [carpeta del grupo, título, posición en el menú, guía relacionada o [título => ruta] si son varias] */
    public const MODULES = [
        'tienda-virtual' => ['ventas', 'Tienda Virtual', 1, '/docs/app/tienda-virtual/configura-tu-tienda'],
        'marketplace' => ['ventas', 'Marketplace', 2, null],
        'pagos' => ['ventas', 'Pagos en línea', 3, null],
        'pos' => ['ventas', 'POS y Venta Rápida', 4, ['Punto de venta' => '/docs/app/ventas/punto-de-venta', 'Venta rápida' => '/docs/app/ventas/venta-rapida']],
        'vendeya-mozo' => ['ventas', 'Vendeya y Mozo', 5, null],
        'app' => ['ventas', 'App móvil', 6, '/docs/movil'],
        'productos-inventario' => ['operaciones', 'Productos e inventario', 1, null],
        'comprobantes' => ['operaciones', 'Comprobantes y SUNAT', 2, null],
        'plantillas' => ['operaciones', 'Plantillas PDF y tickets', 3, null],
        'guias' => ['operaciones', 'Guías de remisión', 4, null],
        'whatsapp' => ['comunicacion', 'WhatsApp', 1, '/docs/app/configuracion/empresa/whatsapp'],
        'notificaciones' => ['comunicacion', 'Notificaciones', 2, null],
        'dashboard-reportes' => ['gestion', 'Dashboard y reportes', 1, '/docs/app/empieza-aqui/dashboard'],
        'clientes' => ['gestion', 'Clientes', 2, null],
        'finanzas' => ['gestion', 'Finanzas', 3, null],
        'compras' => ['gestion', 'Compras', 4, null],
        'interfaz' => ['gestion', 'Interfaz', 5, null],
        'administracion' => ['gestion', 'Administración', 6, null],
        'api' => ['gestion', 'API', 7, null],
        'otros-modulos' => ['gestion', 'Otros módulos', 8, null],
    ];

    /**
     * Palabras clave para asignar el módulo de un cambio nuevo (se evalúan en orden).
     * El texto se compara en minúsculas y sin tildes.
     */
    private const MODULE_RULES = [
        'app' => 'app movil|aplicacion movil|api movil|app buho|buho lite|\\bapp\\b|\\bmobile\\b',
        'whatsapp' => 'whatsapp|waha|evolution|\bqr api|chatbot|\bbot\b',
        'notificaciones' => 'notificaci|correo|email|smtp|alerta|recordatorio|push',
        'marketplace' => 'marketplace',
        'tienda-virtual' => 'tienda|ecommerce|e-commerce|checkout|carrito|cupon|campana|pedido|catalogo|reclamo',
        'vendeya-mozo' => 'vendeya|vende ya|mozo|mesa|comanda|restaurant|cocina',
        'pagos' => 'culqi|izipay|mercado ?pago|yape|plin|links? de pago|pasarela|metodos? de pago|destino|niubiz|openpay',
        'pos' => '\bpos\b|punto de venta|ventas? rapidas?|caja|arqueo|propina|escaner|codigo de barras|vuelto',
        'guias' => 'licencia de conducir|guias? de remision|\bguias?\b|transport|conductor|vehicul|traslado|\bmtc\b|despatch',
        'plantillas' => 'plantilla|ticket|pdf|formato|impresi|\ba4\b|\ba5\b|80 ?mm|58 ?mm|logo',
        'comprobantes' => 'comprobante|factura|boleta|notas? de credito|notas? de debito|notas? de venta|anulaci|sunat|xml|cdr|resumen|serie|detracci|retenci|percepci|anticipo|cotizaci|contrato|igv|isc|icbper|exportaci|facturacion',
        'productos-inventario' => 'producto|item|articulo|variante|variaci|atributo|stock|inventario|kardex|almacen(?!amiento)|lote|precio|presentaci|categoria|marca',
        'compras' => 'compra|proveedor|gasto',
        'clientes' => 'cliente|\bruc\b|\bdni\b|padron|puntos|fideliz|canje',
        'finanzas' => 'finanz|libro de caja|cuentas por cobrar|cuentas por pagar|banco|bancari|ingreso|egreso|credito|cuota|cobranza|contab|tesoreria',
        'dashboard-reportes' => 'dashboard|reporte|grafic|widget|exportar|excel|indicador|estadistic|consulta de documentos|descarga',
        'api' => '\bapi\b|apidocs|webhook|integraci|token|endpoint|credencial|sincroniz',
        'administracion' => 'admin|revendedor|reseller|\bplan(es)?\b|empresa|tenant|inquilino|backup|respaldo|almacenamiento|disco|permiso|usuario|\brol\b|licencia|dominio|seguridad|contrasena|sesion|multiusuario|modulo|demo',
        'interfaz' => 'interfaz|modo oscuro|tema|menu|diseno|visual|vista|responsive|movil|tabla|boton|modal|ayuda|tour|atajo|teclado|focus|columna|pestana|formulario|tooltip|login|buscador|busqueda',
    ];

    private const MONTHS = [1 => 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    private string $root;

    public function __construct()
    {
        $this->root = resource_path('docs/novedades');
    }

    public function dataPath(string $file = 'cambios.json'): string
    {
        return $this->root . '/_data/' . $file;
    }

    /** Cambios publicados (sin los ocultos), del más reciente al más antiguo. */
    public function changes(bool $includeHidden = false): array
    {
        $items = $this->readJson('cambios.json');
        if (!$includeHidden) {
            $items = array_values(array_filter($items, fn ($item) => empty($item['hidden'])));
        }
        usort($items, fn ($a, $b) => strcmp($b['date'], $a['date']));

        return $items;
    }

    /** Agrega cambios nuevos al archivo de datos (sin repetir fecha + texto). Devuelve cuántos agregó. */
    public function append(array $newItems): int
    {
        $items = $this->changes(true);
        $known = [];
        foreach ($items as $item) {
            $known[$item['date'] . '|' . mb_strtolower($item['text'])] = true;
        }

        $added = 0;
        foreach ($newItems as $item) {
            $key = $item['date'] . '|' . mb_strtolower($item['text']);
            if (isset($known[$key]) || trim($item['text']) === '') {
                continue;
            }
            $known[$key] = true;
            $items[] = [
                'date' => $item['date'],
                'type' => isset(self::TYPES[$item['type'] ?? '']) ? $item['type'] : 'tweak',
                'module' => isset(self::MODULES[$item['module'] ?? '']) ? $item['module'] : $this->guessModule($item['text']),
                'text' => $item['text'],
            ];
            $added++;
        }

        usort($items, fn ($a, $b) => strcmp($b['date'], $a['date']));
        File::put($this->dataPath(), json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n");

        return $added;
    }

    public function guessModule(string $text, string $scope = ''): string
    {
        $haystack = $this->normalize($scope . ' ' . $text);
        foreach (self::MODULE_RULES as $module => $pattern) {
            if (preg_match('/' . $pattern . '/u', $haystack)) {
                return $module;
            }
        }

        return 'otros-modulos';
    }

    /** Regenera todas las páginas de Novedades. */
    public function build(): array
    {
        $items = $this->changes();
        $functions = $this->functions();
        $byMonth = $this->groupBy($items, fn ($item) => substr($item['date'], 0, 7));

        File::put($this->root . '/index.md', $this->homePage($items, $byMonth, $functions));
        File::put($this->root . '/nuevas-funciones.md', $this->functionsPage($functions));
        File::delete($this->root . '/destacados.md');

        $monthsDir = $this->root . '/meses';
        File::ensureDirectoryExists($monthsDir);
        foreach (File::glob($monthsDir . '/*.md') as $old) {
            File::delete($old);
        }
        $position = 1;
        foreach ($byMonth as $month => $monthItems) {
            File::put($monthsDir . '/' . $this->monthSlug($month) . '.md', $this->monthPage($month, $monthItems, $position++));
        }

        $byModule = $this->groupBy($items, fn ($item) => $item['module']);
        foreach (self::MODULES as $module => [$group, $title, $sidebarPosition, $guide]) {
            File::ensureDirectoryExists($this->root . '/' . $group);
            File::put(
                $this->root . '/' . $group . '/' . $module . '.md',
                $this->modulePage($module, $title, $sidebarPosition, $guide, $byModule[$module] ?? [])
            );
        }

        return [
            'changes' => count($items),
            'months' => count($byMonth),
            'modules' => count(self::MODULES),
        ];
    }

    // ---------- Páginas ----------

    private function homePage(array $items, array $byMonth, array $functions): string
    {
        $total = count($items);
        $first = end($items)['date'] ?? null;
        $last = $items[0]['date'] ?? null;
        $period = $first && $last ? $this->longDate($first) . ' al ' . $this->longDate($last) : '';

        $md = $this->frontMatter([
            'title' => 'Novedades de Pro 9',
            'sidebar_label' => 'Resumen',
            'sidebar_position' => 1,
            'slug' => '/novedades',
            'description' => "Todo lo nuevo, las mejoras y las correcciones de Pro 9: {$total} cambios del {$period}.",
        ]);
        $md .= "# Novedades de Pro 9\n\n";
        // Una nueva función también actualiza Novedades, aunque sus cambios aún no estén en cambios.json
        $updated = max($last, $functions[0]['date'] ?? '');
        $md .= '<p class="nov-lead">' . $total . ' cambios desde ' . e($this->monthLabel(substr($first, 0, 7), false))
            . '. Última actualización: <strong>' . e($this->longDate($updated)) . '</strong>.</p>' . "\n\n";

        if ($functions) {
            $md .= "## Nuevas funciones\n\n";
            $md .= '<p class="nov-lead">Lo último que puedes hacer en el sistema. Cada función te lleva a su guía en el manual.</p>' . "\n\n";
            $md .= $this->functionsGrid(array_slice($functions, 0, 3), $last) . "\n\n";
            if (count($functions) > 3) {
                $md .= '<p class="nov-more"><a href="/docs/novedades/nuevas-funciones">Ver las ' . count($functions) . " nuevas funciones →</a></p>\n\n";
            }
            $md .= "## Por mes\n\n";
        }

        // Un resumen por mes: sus 3 cambios principales (de _data/meses.json o, si no están, los primeros "Nuevo")
        $highlights = $this->readJson('meses.json');
        $cards = '';
        foreach ($byMonth as $month => $monthItems) {
            $top = $highlights[$month] ?? array_column(array_slice(array_values(array_filter($monthItems, fn ($item) => $item['type'] === 'new')), 0, 3), 'text');
            $count = count($monthItems);
            $cards .= '<a class="nov-month" href="/docs/novedades/' . $this->monthSlug($month) . '">'
                . '<span class="nov-month__head"><span class="nov-month__name">' . e($this->monthLabel($month)) . '</span>'
                . ($month === array_key_first($byMonth) ? '<span class="nov-month__tag">Más reciente</span>' : '')
                . '</span>'
                . ($top ? '<ul class="nov-month__top">' . implode('', array_map(fn ($text) => '<li>' . $this->inline($text) . '</li>', $top)) . '</ul>' : '')
                . '<span class="nov-month__cta">Ver ' . ($count === 1 ? 'el cambio' : 'los ' . $count . ' cambios') . ' →</span>'
                . '</a>';
        }
        $md .= '<div class="nov-months">' . $cards . "</div>\n";

        return $md;
    }

    private function functionsPage(array $functions): string
    {
        $md = $this->frontMatter([
            'title' => 'Nuevas funciones',
            'sidebar_position' => 2,
            'slug' => '/novedades/nuevas-funciones',
            'description' => 'Los flujos nuevos de Pro 9, del más reciente al más antiguo, con la guía del manual para empezar a usarlos.',
        ]);
        $md .= "# Nuevas funciones\n\n";
        $md .= "Los flujos nuevos del sistema, del más reciente al más antiguo. Cada uno te lleva a su guía en el manual para que empieces a usarlo.\n\n";
        $md .= $this->functionsGrid($functions, $this->changes()[0]['date'] ?? null) . "\n";

        return $md;
    }

    private function monthPage(string $month, array $items, int $position): string
    {
        $label = $this->monthLabel($month);
        $md = $this->frontMatter([
            'title' => 'Novedades de ' . $this->monthLabel($month, false),
            'sidebar_label' => $label,
            'sidebar_position' => $position,
            'description' => 'Los ' . count($items) . ' cambios publicados en Pro 9 en ' . $this->monthLabel($month, false) . ', semana por semana.',
        ]);
        $md .= '# ' . $label . "\n\n";
        $md .= '<p class="nov-lead">' . count($items) . ' cambios publicados: ' . $this->typeSummary($items) . "</p>\n\n";
        $md .= $this->filters($items, true) . "\n\n";
        $md .= $this->groupedList($items, true) . "\n";

        return $md;
    }

    private function modulePage(string $module, string $title, int $position, $guide, array $items): string
    {
        $md = $this->frontMatter([
            'title' => $title,
            'sidebar_position' => $position,
            'slug' => '/novedades/' . $module,
            'description' => 'Novedades de Pro 9 en ' . $title . ': ' . count($items) . ' cambios con su fecha y tipo.',
        ]);
        $md .= '# ' . $title . "\n\n";
        if (!$items) {
            return $md . "Todavía no hay cambios publicados en este módulo.\n";
        }
        $md .= '<p class="nov-lead">' . count($items) . ' cambios: ' . $this->typeSummary($items) . "</p>\n\n";
        if (is_array($guide)) {
            $links = array_map(fn ($url, $label) => "[{$label}]({$url})", $guide, array_keys($guide));
            $last = array_pop($links);
            $md .= ":::info[Guía del módulo]\nPara aprender a usarlo paso a paso, revisa las guías de " . implode(', ', $links) . " y {$last}.\n:::\n\n";
        } elseif ($guide) {
            $md .= ":::info[Guía del módulo]\nPara aprender a usarlo paso a paso, revisa [la guía de {$title}]({$guide}).\n:::\n\n";
        }
        $md .= $this->filters($items, false) . "\n\n";

        foreach ($this->groupBy($items, fn ($item) => substr($item['date'], 0, 7)) as $month => $monthItems) {
            $md .= '<section class="nov-group" data-nov-group><h2>' . e($this->monthLabel($month)) . '</h2>'
                . '<ul class="nov-list">' . implode('', array_map(fn ($item) => $this->itemHtml($item, false, true), $monthItems)) . "</ul></section>\n\n";
        }

        return $md;
    }

    // ---------- Piezas ----------

    /** Lista agrupada por semana (lunes a domingo); el título muestra las fechas reales de los cambios. */
    private function groupedList(array $items, bool $showModule): string
    {
        $weeks = $this->groupBy($items, fn ($item) => Carbon::parse($item['date'])->startOfWeek(Carbon::MONDAY)->toDateString());
        $html = '';
        foreach ($weeks as $weekItems) {
            $html .= '<section class="nov-group" data-nov-group><h2>' . e($this->rangeLabel(end($weekItems)['date'], $weekItems[0]['date'])) . '</h2>'
                . '<ul class="nov-list">' . implode('', array_map(fn ($item) => $this->itemHtml($item, $showModule, true), $weekItems)) . "</ul></section>\n\n";
        }

        return rtrim($html);
    }

    private function itemHtml(array $item, bool $showModule, bool $showDate = false): string
    {
        $type = $item['type'];
        $meta = [];
        if ($showDate) {
            $meta[] = '<time datetime="' . $item['date'] . '">' . e($this->shortDate($item['date'])) . '</time>';
        }
        if ($showModule && isset(self::MODULES[$item['module']])) {
            $meta[] = '<a href="/docs/novedades/' . $item['module'] . '">' . e(self::MODULES[$item['module']][1]) . '</a>';
        }

        return '<li class="nov-item" data-type="' . $type . '" data-module="' . e($item['module']) . '">'
            . '<span class="nov-badge nov-badge--' . $type . '">' . self::TYPES[$type] . '</span>'
            . '<span class="nov-item__text">' . $this->inline($item['text']) . '</span>'
            . ($meta ? '<span class="nov-item__meta">' . implode(' · ', $meta) . '</span>' : '')
            . '</li>';
    }

    private function filters(array $items, bool $withModule): string
    {
        $counts = array_count_values(array_column($items, 'type'));
        $buttons = '<button type="button" class="nov-chip is-active" data-nov-type="">Todos<span>' . count($items) . '</span></button>';
        foreach (self::TYPES as $type => $label) {
            if (!empty($counts[$type])) {
                $buttons .= '<button type="button" class="nov-chip" data-nov-type="' . $type . '"><i class="nov-dot nov-dot--' . $type . '"></i>' . $label . '<span>' . $counts[$type] . '</span></button>';
            }
        }

        $select = '';
        if ($withModule) {
            $present = array_count_values(array_column($items, 'module'));
            $options = '<option value="">Todos los módulos</option>';
            foreach (self::MODULES as $module => [, $title]) {
                if (!empty($present[$module])) {
                    $options .= '<option value="' . $module . '">' . e($title) . ' (' . $present[$module] . ')</option>';
                }
            }
            $select = '<label class="nov-filters__module"><span>Módulo</span><select data-nov-module>' . $options . '</select></label>';
        }

        return '<div class="nov-filters" data-nov-filters>'
            . '<div class="nov-filters__types" role="group" aria-label="Filtrar por tipo de cambio">' . $buttons . '</div>'
            . $select
            . '</div><p class="nov-empty" data-nov-empty hidden>No hay cambios con estos filtros.</p>';
    }

    /** Nuevas funciones, de la más reciente a la más antigua. */
    public function functions(): array
    {
        $functions = $this->readJson('nuevas-funciones.json');
        usort($functions, fn ($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));

        return $functions;
    }

    /** Tarjetas de nuevas funciones; las de los últimos 30 días llevan la etiqueta "Nuevo". */
    private function functionsGrid(array $functions, ?string $latestDate): string
    {
        $recentSince = $latestDate ? Carbon::parse($latestDate)->subDays(30)->toDateString() : null;
        $cards = '';
        foreach ($functions as $item) {
            $module = $item['module'] ?? '';
            $hasGuide = !empty($item['guide']);
            $href = $hasGuide ? $item['guide'] : '/docs/novedades/' . $module;
            $isRecent = $recentSince && ($item['date'] ?? '') >= $recentSince;
            $cards .= '<a class="nov-feature" href="' . e($href) . '">'
                . $this->functionMedia($item)
                . '<span class="nov-feature__body">'
                . '<span class="nov-feature__meta">'
                . ($isRecent ? '<span class="nov-feature__new">Nuevo</span>' : '')
                . (!empty($item['date']) ? '<time datetime="' . e($item['date']) . '">' . e($this->longDate($item['date'])) . '</time>' : '')
                . '</span>'
                . '<strong>' . e($item['title']) . '</strong>'
                . '<span class="nov-feature__text">' . $this->inline($item['text']) . '</span>'
                . '<span class="nov-feature__cta">' . ($hasGuide ? 'Ver en el manual' : 'Ver los cambios') . ' →</span>'
                . '</span></a>';
        }

        return '<div class="nov-features">' . $cards . '</div>';
    }

    /**
     * Imagen de la tarjeta: "img/..." es relativa a la carpeta de Novedades y "/docs/..." apunta a la
     * captura de la guía. Sin imagen se muestra un ícono para que todas las tarjetas tengan la misma altura.
     */
    private function functionMedia(array $item): string
    {
        if (empty($item['image'])) {
            return '<span class="nov-feature__media nov-feature__media--empty" aria-hidden="true">'
                . '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
                . '<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2-2a2 2 0 0 1-2-2a2 2 0 0 1-2 2zm0-12a2 2 0 0 1 2 2a2 2 0 0 1 2-2a2 2 0 0 1-2-2a2 2 0 0 1-2 2zM9 18a6 6 0 0 1 6-6a6 6 0 0 1-6-6a6 6 0 0 1-6 6a6 6 0 0 1 6 6z"/></svg></span>';
        }

        return '<span class="nov-feature__media"><img src="' . e($item['image']) . '" alt="' . e($item['title']) . '" loading="lazy"></span>';
    }

    /** "(3 nuevos · 2 mejoras · 1 corrección)" */
    private function typeSummary(array $items): string
    {
        $counts = array_count_values(array_column($items, 'type'));
        $plural = ['new' => ['nuevo', 'nuevos'], 'tweak' => ['mejora', 'mejoras'], 'fix' => ['corrección', 'correcciones']];
        $parts = [];
        foreach ($plural as $type => [$one, $many]) {
            if (!empty($counts[$type])) {
                $parts[] = '<span class="nov-count nov-count--' . $type . '">' . $counts[$type] . ' ' . ($counts[$type] === 1 ? $one : $many) . '</span>';
            }
        }

        return '<span class="nov-summary">' . implode(' · ', $parts) . '</span>';
    }

    // ---------- Utilidades ----------

    private function readJson(string $file): array
    {
        $path = $this->dataPath($file);
        if (!File::exists($path)) {
            return [];
        }
        $data = json_decode(File::get($path), true);

        return is_array($data) ? $data : [];
    }

    /** Agrupa conservando el orden de llegada (los datos ya vienen del más reciente al más antiguo). */
    private function groupBy(array $items, callable $key): array
    {
        $groups = [];
        foreach ($items as $item) {
            $groups[$key($item)][] = $item;
        }

        return $groups;
    }

    private function frontMatter(array $meta): string
    {
        $lines = ['---'];
        foreach ($meta as $key => $value) {
            $lines[] = $key . ': ' . (is_int($value) ? $value : '"' . str_replace('"', "'", $value) . '"');
        }
        $lines[] = '---';

        return implode("\n", $lines) . "\n\n<!-- Página generada por php artisan docs:novedades-build. Edita resources/docs/novedades/_data/ y vuelve a generarla. -->\n\n";
    }

    /** Escapa el texto y convierte el formato básico de Markdown (**negrita**, *cursiva*, `código`). */
    private function inline(string $text): string
    {
        $html = e($text);
        $html = preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $html);
        $html = preg_replace('/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/u', '<em>$1</em>', $html);

        return preg_replace('/`(.+?)`/u', '<code>$1</code>', $html);
    }

    private function normalize(string $text): string
    {
        $text = mb_strtolower($text);

        return strtr($text, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
    }

    private function monthSlug(string $month): string
    {
        [$year, $number] = explode('-', $month);

        return self::MONTHS[(int) $number] . '-' . $year;
    }

    private function monthLabel(string $month, bool $capital = true): string
    {
        [$year, $number] = explode('-', $month);
        $name = self::MONTHS[(int) $number];

        return ($capital ? mb_convert_case($name, MB_CASE_TITLE) : $name) . ' ' . $year;
    }

    private function shortDate(string $date): string
    {
        $dt = Carbon::parse($date);

        return $dt->day . ' ' . mb_substr(self::MONTHS[$dt->month], 0, 3);
    }

    private function longDate(string $date, bool $withYear = true): string
    {
        $dt = Carbon::parse($date);

        return $dt->day . ' de ' . self::MONTHS[$dt->month] . ($withYear ? ' de ' . $dt->year : '');
    }

    /** "Del 26 al 30 de octubre", "Del 29 de septiembre al 2 de octubre" o "30 de octubre". */
    private function rangeLabel(string $from, string $to): string
    {
        if ($from === $to) {
            return $this->longDate($from, false);
        }
        $a = Carbon::parse($from);
        $b = Carbon::parse($to);

        return $a->month === $b->month
            ? 'Del ' . $a->day . ' al ' . $this->longDate($to, false)
            : 'Del ' . $this->longDate($from, false) . ' al ' . $this->longDate($to, false);
    }
}
