<?php

namespace App\Http\Controllers\Tenant;

use App\CoreFacturalo\Helpers\Storage\StoragePermission;
use App\Http\Controllers\Controller;
use App\Models\System\Configuration as SystemConfiguration;
use App\Models\Tenant\Configuration;
use App\Services\Docs\DocsHelpMapper;
use App\Services\Docs\MarkdownRenderer;
use App\Services\Docs\TablerIcons;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class HelpController extends Controller
{
    public function __construct(
        private MarkdownRenderer $renderer,
        private DocsHelpMapper $mapper
    ) {
    }

    /**
     * Devuelve el contenido de la ayuda contextual renderizado en HTML.
     *
     * @param string $topic Ruta relativa al archivo Markdown (ej. "documents/create")
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Request $request, $topic)
    {
        $configuration = Configuration::first();

        if (!$configuration->enable_help_center) {
            return response()->json([
                'success' => false,
                'message' => 'El Centro de Ayuda está deshabilitado.'
            ], 403);
        }

        // Prevenir directory traversal
        $topic = str_replace('..', '', $topic);
        
        // Mapeos comunes (pueden expandirse)
        $mappings = [
            'dashboard' => 'dashboard',
            'summaries' => 'tenant/comprobantes-pendientes/resumen-diario-de-boletas',
            'documents/note' => 'tenant/ventas/corregir-o-anular/notas-de-credito-y-debito',
            'voided' => 'tenant/ventas/corregir-o-anular/anular-un-comprobante',
            'list-item-affectations' => 'tenant/configuracion/sunat/afectaciones-y-tipos-de-operacion',
            'list-operation-types' => 'tenant/configuracion/sunat/afectaciones-y-tipos-de-operacion',
            'persons/customers' => 'tenant/clientes/clientes',
            'person-types' => 'tenant/clientes/tipos-de-clientes',
            'agents' => 'tenant/clientes/agentes',
            'items' => 'tenant/productos/registrar-un-producto',
            
        // --- Mapeos agregados para Documentos y POS (Ventas) ---
            'pos/garage' => 'tenant/ventas/venta-rapida',
            'pos' => 'tenant/ventas/punto-de-venta',
            'sale-notes/create' => 'tenant/ventas/notas-de-venta',
            'sale-notes' => 'tenant/ventas/notas-de-venta',
            'documents/create' => 'tenant/ventas/emitir-boleta-o-factura',
            'documents' => 'tenant/ventas/lista-de-boletas-y-facturas',
            
            // --- Mapeos agregados para Pre-Venta ---
            'sale-opportunities' => 'tenant/preventa/oportunidad-de-venta',
            'sale-opportunities/create' => 'tenant/preventa/oportunidad-de-venta',
            'quotations' => 'tenant/preventa/cotizaciones',
            'quotations/create' => 'tenant/preventa/cotizaciones',
            'contracts' => 'tenant/preventa/contratos',
            'contracts/create' => 'tenant/preventa/contratos',
            'production-orders' => 'tenant/preventa/contratos',
            'order-notes' => 'tenant/preventa/pedidos',
            'order-notes/create' => 'tenant/preventa/pedidos',
            'technical-services' => 'tenant/preventa/servicio-de-soporte-tecnico',
            'technical-services/create' => 'tenant/preventa/servicio-de-soporte-tecnico',

            // --- Mapeos agregados para Configuración (list-settings) ---
            'list-banks' => 'tenant/configuracion/general/destinos-de-cobro',
            'list-bank-accounts' => 'tenant/configuracion/general/destinos-de-cobro',
            'list-currencies' => 'tenant/configuracion/general/monedas-tarjetas-y-plataformas',
            'list-cards' => 'tenant/configuracion/general/monedas-tarjetas-y-plataformas',
            'list-platforms' => 'tenant/configuracion/general/monedas-tarjetas-y-plataformas',
            
            'companies/create' => 'tenant/configuracion/empresa/datos-de-tu-empresa',
            'bussiness_turns' => 'tenant/configuracion/empresa/giro-de-negocio',
            'advanced' => 'tenant/configuracion/empresa/configuracion-avanzada',
            'payment-links' => 'tenant/configuracion/empresa/link-de-pago',
            'configurations/webhooks' => 'tenant/configuracion/avanzado/webhooks',
            'webhooks' => 'tenant/configuracion/avanzado/webhooks',
            
            'list-attributes' => 'tenant/configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado',
            'list-detractions' => 'tenant/configuracion/sunat/tipos-de-detracciones',
            'list-units' => 'tenant/configuracion/sunat/listado-de-unidades',
            'list-transfer-reason-types' => 'tenant/configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado',
            
            'list-payment-methods' => 'tenant/configuracion/ingresos-y-egresos/metodos-de-pago',
            'list-incomes' => 'tenant/configuracion/ingresos-y-egresos/motivos-y-tipos-de-comprobante',
            'list-payments' => 'tenant/configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado',
            'list-vouchers-type' => 'tenant/configuracion/ingresos-y-egresos/motivos-y-tipos-de-comprobante',
            
            'configurations/pdf_templates' => 'tenant/configuracion/plantillas-pdf',
            'configurations/pdf_templates/ticket' => 'tenant/configuracion/plantillas-pdf',
            'configurations/pdf_preprinted_templates' => 'tenant/configuracion/plantillas-pdf',
            
            'tasks' => 'tenant/configuracion/avanzado/tareas-programadas',
            'inventories/configuration' => 'tenant/configuracion/avanzado/inventarios',
            'configurations/sale-notes' => 'tenant/configuracion/avanzado/otras-opciones',
            'configurations/custom-fields' => 'tenant/configuracion/avanzado/campos-personalizados',
            'item-editor-tag' => 'tenant/configuracion/avanzado/editor-de-etiquetas',
            'configurations/product-variables' => 'tenant/configuracion/avanzado/atributos-de-productos',
            'company_accounts/create' => 'tenant/configuracion/avanzado/otras-opciones',
            'mi_tienda_pe' => 'tenant/configuracion/avanzado/otras-opciones',
            'sync' => 'tenant/configuracion/avanzado/otras-opciones',
            'establishments' => 'tenant/configuracion/sucursales-y-series',
            'users' => 'tenant/configuracion/usuarios-y-permisos',
            'login-page' => 'tenant/configuracion/inicio-de-sesion',
            
            // --- Mapeos agregados para Comisiones ---
            'user-commissions' => 'tenant/configuracion/comisiones',
            'incentives' => 'tenant/configuracion/comisiones',
            'pending-account-commissions' => 'tenant/configuracion/comisiones',
            'app/configuration' => 'tenant/configuracion/app-movil',
            'list-extras' => 'tenant/configuracion/apps',
            'list-settings' => 'tenant/configuracion',

            // --- Mapeos agregados para Finanzas (docs/finances) ---
            'cash' => 'tenant/finanzas/caja-general',
            'cash/index' => 'tenant/finanzas/caja-general',
            'finances/movements' => 'tenant/finanzas/movimientos-y-transacciones',
            'finances/global-payments' => 'tenant/finanzas/pagos',
            'finances/transactions' => 'tenant/finanzas/movimientos-y-transacciones',
            'finances/income' => 'tenant/finanzas/ingresos-diversos',
            'finances/income/create' => 'tenant/finanzas/ingresos-diversos',
            'finances/unpaid' => 'tenant/finanzas/cuentas-por-cobrar',
            'finances/to-pay' => 'tenant/finanzas/cuentas-por-pagar',
            'finances/payment-method-types' => 'tenant/finanzas/ingresos-y-egresos-por-metodo-de-pago',
            'finances/balance' => 'tenant/finanzas/balance',
            'bank_loan' => 'tenant/finanzas/credito-bancario',
            'bank_loan/create' => 'tenant/finanzas/credito-bancario',

            // --- Inventario (docs/tenant/inventario) ---
            'inventory' => 'tenant/inventario/movimientos',
            'inventory/moves' => 'tenant/inventario/movimientos',
            'inventory-review' => 'tenant/inventario/ajustar-el-stock',
            'transfers' => 'tenant/inventario/traslados',
            'transfers/create' => 'tenant/inventario/traslados',
            'devolutions' => 'tenant/inventario/devolucion-a-proveedor',
            'devolutions/create' => 'tenant/inventario/devolucion-a-proveedor',
            'reports/kardex' => 'tenant/inventario/reporte-kardex',
            'reports/inventory' => 'tenant/inventario/reporte-de-inventario',
            'reports/valued-kardex' => 'tenant/inventario/kardex-valorizado',

            // --- Mapeos agregados para Compras (docs/compras) ---
            'purchases/create' => 'tenant/compras/registrar-una-compra',
            'purchases' => 'tenant/compras/lista-de-compras',
            'purchase-orders' => 'tenant/compras/ordenes-de-compra',
            'purchase-orders/create' => 'tenant/compras/ordenes-de-compra',
            'expenses' => 'tenant/finanzas/gastos-diversos',
            'expenses/create' => 'tenant/finanzas/gastos-diversos',
            'persons/suppliers' => 'tenant/compras/proveedores',
            'purchase-quotations' => 'tenant/compras/solicitar-cotizacion',
            'purchase-quotations/create' => 'tenant/compras/solicitar-cotizacion',
            'fixed-asset/items' => 'tenant/compras/activos-fijos',
            'fixed-asset/items/create' => 'tenant/compras/activos-fijos',
            'fixed-asset/purchases' => 'tenant/compras/activos-fijos',
            'fixed-asset/purchases/create' => 'tenant/compras/activos-fijos',

            // --- Mapeos agregados para Productos/Servicios (docs/productos-servicios) ---
            'categories' => 'tenant/productos/categorias-y-marcas',
            'brands' => 'tenant/productos/categorias-y-marcas',
            'item-sets' => 'tenant/productos/conjuntos-y-packs',
            'services' => 'tenant/productos/servicios',
            'item-lots' => 'tenant/productos/series',

            // --- Guías de remisión (docs/tenant/guias-de-remision) ---
            'dispatches' => 'tenant/guias-de-remision/guia-de-remision-remitente',
            'dispatches/create' => 'tenant/guias-de-remision/guia-de-remision-remitente',
            'dispatches/create_new' => 'tenant/guias-de-remision/guia-de-remision-remitente',
            'dispatch_carrier' => 'tenant/guias-de-remision/guia-de-remision-transportista',
            'dispatch_carrier/create' => 'tenant/guias-de-remision/guia-de-remision-transportista',
            'dispatchers' => 'tenant/guias-de-remision/transportistas-conductores-y-vehiculos',
            'drivers' => 'tenant/guias-de-remision/transportistas-conductores-y-vehiculos',
            'transports' => 'tenant/guias-de-remision/transportistas-conductores-y-vehiculos',
            'origin_addresses' => 'tenant/guias-de-remision/transportistas-conductores-y-vehiculos',
            'dispatch_addresses' => 'tenant/guias-de-remision/transportistas-conductores-y-vehiculos',

            // --- Comprobantes avanzados (docs/tenant/comprobantes-avanzados) ---
            'retentions' => 'tenant/comprobantes-avanzados/retenciones',
            'retentions/create' => 'tenant/comprobantes-avanzados/retenciones',
            'perceptions' => 'tenant/comprobantes-avanzados/percepciones',
            'perceptions/create' => 'tenant/comprobantes-avanzados/percepciones',
            'purchase-settlements' => 'tenant/comprobantes-avanzados/liquidaciones-de-compra',
            'purchase-settlements/create' => 'tenant/comprobantes-avanzados/liquidaciones-de-compra',
            'order-forms' => 'tenant/comprobantes-avanzados/ordenes-de-pedido',
            'order-forms/create' => 'tenant/comprobantes-avanzados/ordenes-de-pedido',
            'contingencies' => 'tenant/comprobantes-avanzados/comprobantes-de-contingencia',
            'contingencies/create' => 'tenant/comprobantes-avanzados/comprobantes-de-contingencia',

            // --- Mapeos agregados para Comprobantes pendientes (docs/comprobantes-pendientes) ---
            'documents/not-sent' => 'tenant/comprobantes-pendientes/comprobantes-no-enviados',
            'documents/regularize-shipping' => 'tenant/comprobantes-pendientes/pendientes-de-rectificacion',

            // --- Contabilidad (docs/tenant/contabilidad) ---
            'account/format' => 'tenant/contabilidad/exportar-reporte',
            'account' => 'tenant/contabilidad/exportar-a-sistema-contable',
            'account/summary-report' => 'tenant/contabilidad/reporte-resumido-de-ventas',
            'accounting_ledger' => 'tenant/contabilidad/libro-mayor',
            'sire' => 'tenant/contabilidad/sire',
            'sire/sale' => 'tenant/contabilidad/sire',
            'sire/purchase' => 'tenant/contabilidad/sire',

            // --- Reportes (docs/tenant/reportes) ---
            'list-reports' => 'tenant/reportes/pantalla-de-reportes',
            'reports/download-tray' => 'tenant/reportes/bandeja-de-descargas',
            'reports/sales' => 'tenant/reportes/reportes-de-ventas',
            'reports/customers' => 'tenant/reportes/reportes-de-ventas',
            'reports/quotations' => 'tenant/reportes/reportes-de-ventas',
            'reports/sale-notes' => 'tenant/reportes/reportes-de-ventas',
            'reports/document-detractions' => 'tenant/reportes/reportes-de-ventas',
            'reports/tips' => 'tenant/reportes/reportes-de-ventas',
            'reports/commercial-analysis' => 'tenant/reportes/reportes-de-ventas',
            'reports/items' => 'tenant/reportes/reportes-de-productos',
            'reports/general-items' => 'tenant/reportes/reportes-de-productos',
            'reports/sales-consolidated' => 'tenant/reportes/reportes-de-productos',
            'reports/sales-by-brand' => 'tenant/reportes/reportes-de-productos',
            'reports/stock-running-out' => 'tenant/reportes/reportes-de-productos',
            'reports/state-account' => 'tenant/reportes/estado-de-cuenta',
            'reports/purchases' => 'tenant/reportes/reportes-de-compras',
            'reports/fixed-asset-purchases' => 'tenant/reportes/reportes-de-compras',
            'reports/purchases/items' => 'tenant/reportes/reportes-de-compras',
            'reports/purchases/general_items' => 'tenant/reportes/reportes-de-compras',
            'reports/user-commissions' => 'tenant/reportes/comisiones-y-utilidades',
            'reports/commissions' => 'tenant/reportes/comisiones-y-utilidades',
            'reports/commissions-detail' => 'tenant/reportes/comisiones-y-utilidades',
            'reports/pending-account-commissions' => 'tenant/reportes/comisiones-y-utilidades',
            'reports/order-notes-general' => 'tenant/reportes/pedidos-y-guias',
            'reports/order-notes-consolidated' => 'tenant/reportes/pedidos-y-guias',
            'reports/guides/general-items' => 'tenant/reportes/pedidos-y-guias',
            'reports/consistency-documents' => 'tenant/reportes/consistencia-documentos',
            'reports/validate-documents' => 'tenant/reportes/validador-de-documentos',
            'reports/massive-downloads' => 'tenant/reportes/descarga-masiva',
            'system-activity-logs/generals' => 'tenant/reportes/actividades-del-sistema',
            'system-activity-logs/transactions' => 'tenant/reportes/actividades-del-sistema',

            // --- Tienda Virtual (docs/tenant/tienda-virtual) ---
            'orders' => 'tenant/tienda-virtual/gestiona-tus-pedidos',
            'items_ecommerce' => 'tenant/tienda-virtual/publica-tus-productos',
            'ecommerce/item-sets' => 'tenant/tienda-virtual/publica-tus-productos',
            'tags' => 'tenant/tienda-virtual/publica-tus-productos',
            'ecommerce/configuration' => 'tenant/tienda-virtual/configura-tu-tienda',


            // --- WhatsApp (docs/tenant/configuracion/empresa/whatsapp) ---
            'whatsapp-bot/configuration' => 'tenant/configuracion/empresa/whatsapp',

            // --- Farmacia (docs/tenant/rubros/farmacia) ---
            'digemid' => 'tenant/rubros/farmacia/registra-tus-medicamentos',

            // --- Hoteles (docs/tenant/rubros/hoteles) ---
            'hotels/reception' => 'tenant/rubros/hoteles/recepcion-y-check-in',
            'hotels/rates' => 'tenant/rubros/hoteles/configura-tu-hotel',
            'hotels/categories' => 'tenant/rubros/hoteles/configura-tu-hotel',
            'hotels/floors' => 'tenant/rubros/hoteles/configura-tu-hotel',
            'hotels/rooms' => 'tenant/rubros/hoteles/configura-tu-hotel',

            // --- Restaurante (docs/tenant/rubros/restaurante) ---
            'mozo' => 'tenant/rubros/restaurante/usuarios-y-acceso-a-mozo',
            'mozo/auth/login' => 'tenant/rubros/restaurante/usuarios-y-acceso-a-mozo',
            'restaurant/configuration' => 'tenant/rubros/restaurante/configura-tu-restaurante',
            'restaurant/list/items' => 'tenant/rubros/restaurante/tu-carta',
            'restaurant/supplies' => 'tenant/rubros/restaurante/insumos-y-recetas',
            'restaurant/modifier-groups' => 'tenant/rubros/restaurante/modificadores',
            'restaurant/orders' => 'tenant/rubros/restaurante/pedidos-delivery',
            'restaurant/promotions' => 'tenant/rubros/restaurante/pedidos-delivery',
            'pedidos' => 'tenant/rubros/restaurante/pedidos-delivery',

            // --- Suscripción (docs/tenant/rubros/suscripcion); el código está en modules/FullSuscription ---
            'full_suscription' => 'tenant/rubros/suscripcion/como-funciona',
            'full_suscription/client' => 'tenant/rubros/suscripcion/como-funciona',
            'full_suscription/service' => 'tenant/rubros/suscripcion/como-funciona',
            'full_suscription/plans' => 'tenant/rubros/suscripcion/planes',
            'full_suscription/payments' => 'tenant/rubros/suscripcion/suscribe-a-un-cliente',
            'full_suscription/payment_receipt' => 'tenant/rubros/suscripcion/cobra-las-ordenes',
            'full-suscription/receipts' => 'tenant/rubros/suscripcion/cobra-las-ordenes',
            'full-suscription/pending-payments' => 'tenant/rubros/suscripcion/cobra-las-ordenes',
            'full-suscription/payment-reminders' => 'tenant/rubros/suscripcion/recordatorios-de-pago',

            // --- Suscripción Escolar (docs/tenant/rubros/suscripcion-escolar); el código está en modules/Suscription ---
            'suscription' => 'tenant/rubros/suscripcion-escolar/como-funciona',
            'suscription/service' => 'tenant/rubros/suscripcion-escolar/como-funciona',
            'suscription/client' => 'tenant/rubros/suscripcion-escolar/padres-e-hijos',
            'suscription/client/childrens' => 'tenant/rubros/suscripcion-escolar/padres-e-hijos',
            'suscription/plans' => 'tenant/rubros/suscripcion-escolar/planes',
            'suscription/payments' => 'tenant/rubros/suscripcion-escolar/matriculas',
            'suscription/payment_receipt' => 'tenant/rubros/suscripcion-escolar/recibos-de-pago',
            'suscription/grade_section' => 'tenant/rubros/suscripcion-escolar/grados-y-secciones',

            // --- Libro de Reclamaciones (docs/tenant/libro-de-reclamaciones) ---
            'claims' => 'tenant/libro-de-reclamaciones/atiende-los-reclamos',

            // --- Trámite documentario (docs/tenant/rubros/tramite-documentario) ---
            'documentary-procedure' => 'tenant/rubros/tramite-documentario/prepara-tus-tramites',
            'documentary-procedure/offices' => 'tenant/rubros/tramite-documentario/prepara-tus-tramites',
            'documentary-procedure/status' => 'tenant/rubros/tramite-documentario/prepara-tus-tramites',
            'documentary-procedure/requirements' => 'tenant/rubros/tramite-documentario/prepara-tus-tramites',
            'documentary-procedure/processes' => 'tenant/rubros/tramite-documentario/prepara-tus-tramites',
            'documentary-procedure/files' => 'tenant/rubros/tramite-documentario/sigue-tus-tramites',
            'documentary-procedure/files_simplify' => 'tenant/rubros/tramite-documentario/sigue-tus-tramites',
            'documentary-procedure/files_simplify/new' => 'tenant/rubros/tramite-documentario/registra-un-tramite',
            'documentary-procedure/stadistic' => 'tenant/rubros/tramite-documentario/sigue-tus-tramites',
        ];

        $mappedTopic = $this->mapper->resolve($mappings[$topic] ?? $topic);

        if (!$mappedTopic || str_contains($mappedTopic, '/_') || str_starts_with($mappedTopic, '_')) {
            $fallbackContent = "### ¡Hola! \n\nTodavía no hemos creado la guía para esta sección (`{$topic}`). \n\nSi necesitas asistencia urgente, por favor contacta con soporte.";

            return response()->json([
                'success' => true,
                'html' => (string) Str::markdown($fallbackContent),
                'topic' => $topic
            ]);
        }

        if (preg_match('/\.(png|jpg|jpeg|gif|svg|webp)$/i', $mappedTopic)) {
            $imgPath = resource_path("docs/{$mappedTopic}");
            if (File::exists($imgPath)) {
                StoragePermission::ensureReadable($imgPath, resource_path('docs'));
                return StoragePermission::file($imgPath, ['Content-Type' => File::mimeType($imgPath)], resource_path('docs'));
            }
            return response()->json(['success' => false, 'message' => 'Image not found'], 404);
        }

        $path = resource_path("docs/{$mappedTopic}.md");

        if (File::exists($path)) {
            if ($request->has('section')) {
                return $this->renderMarkdownSection($path, $mappedTopic, $request->input('section'));
            }
            return $this->renderMarkdown($path, $mappedTopic);
        }

        $dirPath = resource_path("docs/{$mappedTopic}");

        if (File::isDirectory($dirPath)) {
            $files = File::files($dirPath);
            $manuals = [];

            $subdirs = File::directories($dirPath);
            foreach ($subdirs as $subdir) {
                $dirName = basename($subdir);
                if ($dirName === 'img' || str_starts_with($dirName, '_')) {
                    continue;
                }

                $catTitle = ucfirst($dirName);
                $catPos = 99;
                $catJson = [];
                $catJsonPath = $subdir . '/_category_.json';
                if (File::exists($catJsonPath)) {
                    $catJson = json_decode(File::get($catJsonPath), true);
                    if (isset($catJson['label'])) {
                        $catTitle = $catJson['label'];
                    }
                    if (isset($catJson['position'])) {
                        $catPos = (int) $catJson['position'];
                    }
                }

                $manuals[] = [
                    'title' => $catTitle,
                    'label' => $catTitle,
                    'is_folder' => true,
                    'icon' => TablerIcons::svg($catJson['icon'] ?? 'folder'),
                    'description' => $catJson['link']['description'] ?? null,
                    'position' => $catPos,
                    'topic' => "{$mappedTopic}/{$dirName}"
                ];
            }

            $isProductos = str_ends_with($mappedTopic, '/productos-servicios');
            $isGuiasCreate = str_ends_with($mappedTopic, '/guias-de-remision')
                && (str_contains($topic, 'create') || str_contains($topic, 'create_new'));

            foreach ($files as $file) {
                if ($file->getExtension() !== 'md') {
                    continue;
                }

                $basename = $file->getBasename('.md');
                if (str_starts_with($basename, '_')) {
                    continue;
                }
                if ($isProductos) {
                    $allowed = [
                        '01-Lista-de-productos',
                        '02-Productos-Creacion-avanzada',
                        '03-productos-creacion-basica',
                        '04-Productos-Importar-productos-con-imagen-masivamente',
                        '05-Productos-Importar-masivamente',
                        '06-Productos-Actualizar-Precios-Importar-Masivamente',
                        '08-Productos-Exportar-masivamente',
                    ];
                    if (!in_array($basename, $allowed, true)) {
                        continue;
                    }
                }

                if ($isGuiasCreate) {
                    $allowed = [
                        'generar-guias-de-remision',
                        'generar-guias-de-transportistas',
                    ];
                    if (!in_array($basename, $allowed, true)) {
                        continue;
                    }
                }

                $content = File::get($file->getRealPath());
                $meta = $this->renderer->parseFrontMatter($content);

                $manuals[] = [
                    'title' => $meta['title'] ?? $basename,
                    'label' => $meta['sidebar_label'] ?? $meta['title'] ?? $basename,
                    'icon' => TablerIcons::svg(TablerIcons::fromMarkdown($meta, $content) ?? 'file-text'),
                    'description' => $meta['description'] ?? null,
                    'position' => (int) ($meta['sidebar_position'] ?? 99),
                    'topic' => "{$mappedTopic}/{$basename}"
                ];
            }

            usort($manuals, fn ($a, $b) => $a['position'] <=> $b['position']);

            return response()->json([
                'success' => true,
                'type' => 'directory',
                'manuals' => $manuals,
                'topic' => $topic,
                'docs_url' => $this->publicDocsUrl($mappedTopic),
            ]);
        }

        $fallbackContent = "### ¡Hola! \n\nTodavía no hemos creado la guía para esta sección (`{$topic}`). \n\nSi necesitas asistencia urgente, por favor contacta con soporte.";

        return response()->json([
            'success' => true,
            'html' => (string) Str::markdown($fallbackContent),
            'topic' => $topic
        ]);
    }

    private function renderMarkdownSection($path, $topic, $sectionTitle)
    {
        $sectionContent = $this->renderer->extractSection(File::get($path), $sectionTitle);

        if (!$sectionContent) {
            return response()->json([
                'success' => true,
                'html' => "<p>Sección no encontrada: {$sectionTitle}</p>",
                'topic' => $topic
            ]);
        }

        return response()->json([
            'success' => true,
            'type' => 'section',
            'html' => (string) Str::markdown($sectionContent),
            'topic' => $topic,
            'section' => $sectionTitle
        ]);
    }

    private function renderMarkdown($path, $topic)
    {
        $topicDir = dirname($topic);
        if ($topicDir === '.') {
            $topicDir = '';
        }

        $imageBase = '/api/help-center/' . ($topicDir !== '' ? $topicDir : rtrim($topic, '/'));

        return response()->json([
            'success' => true,
            'type' => 'file',
            'html' => $this->renderer->render(File::get($path), $imageBase),
            'topic' => $topic,
            'docs_url' => $this->publicDocsUrl($topic),
        ]);
    }

    /**
     * Enlace a la misma guía en el manual público, que solo vive en el dominio principal.
     */
    private function publicDocsUrl(string $topic): ?string
    {
        if (!SystemConfiguration::first()?->enable_public_docs || !str_starts_with($topic, 'tenant/')) {
            return null;
        }

        $request = request();
        $port = $request->getPort();
        $host = config('tenant.system_domain');
        if ($port && !in_array($port, [80, 443], true)) {
            $host .= ':' . $port;
        }

        return $request->getScheme() . '://' . $host . '/docs/app/' . substr($topic, strlen('tenant/'));
    }
}
