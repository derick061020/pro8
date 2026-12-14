<?php

namespace App\Http\Controllers;

use App\CoreFacturalo\Helpers\Storage\StoragePermission;
use App\Services\Docs\DocsBranding;
use App\Services\Docs\DocsRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

class PublicDocsController extends Controller
{
    private const SCOPE_META = [
        'admin' => [
            'label' => 'Admin',
            'title' => 'Panel de administración',
            'description' => 'Guías para operar el panel reseller: empresas, planes, pagos y configuración.',
        ],
        'app' => [
            'label' => 'Facturador',
            'title' => 'Manual del facturador',
            'description' => 'Guía completa del facturador para la empresa: ventas, compras, inventario, reportes y configuración.',
        ],
        'usuario' => [
            'label' => 'Usuario',
            'title' => 'Manual de usuario',
            'description' => 'Guías paso a paso para cajeros y vendedores: caja, ventas y cobros del día a día.',
        ],
        'mozo' => [
            'label' => 'Mozo',
            'title' => 'Manual de mozo',
            'description' => 'Guías paso a paso para mozos, caja y cocina/bar con Mozo: mesas, comandas, cobro y cierre de caja.',
        ],
        'vendeya' => [
            'label' => 'Vendeya',
            'title' => 'Manual de Vendeya',
            'description' => 'Guías paso a paso para vender rápido con Vendeya: productos, carrito, cobro y ajustes.',
        ],
        'movil' => [
            'label' => 'App Búho',
            'title' => 'Manual de la app Búho',
            'description' => 'Guías paso a paso para vender desde el celular con la app Búho, en sus versiones Lite y Pro.',
        ],
        'api-system' => [
            'label' => 'Administrador',
            'title' => 'API Administrador',
            'description' => 'Referencia de la API central: autenticación, tenants, planes, revendedores y notificaciones.',
        ],
        'api-tenant' => [
            'label' => 'Facturador',
            'title' => 'API Facturador',
            'description' => 'Referencia de la API del facturador: comprobantes, clientes, productos e inventario.',
        ],
        'novedades' => [
            'label' => 'Novedades',
            'title' => 'Novedades de Pro 9',
            'description' => 'Todo lo nuevo, mejoras y cambios publicados en Facturador Pro 9.',
        ],
        'devs' => [
            'label' => 'Devs',
            'title' => 'Desarrolladores y DevOps',
            'description' => 'Guías técnicas, despliegue, operaciones de servidor, DevOps y plugins.',
        ],
    ];

    private const MOVED_ADMIN_RESOURCES = [
        'descargas-en-cola' => 'devops/descargas-en-cola',
        'permisos-archivos-servidor' => 'servidor/permisos-archivos-servidor',
        'cantidad-de-clientes' => 'configuracion/cantidad-de-clientes',
        'pse-ose' => '/docs/app/informate/tipos-de-conexion',
        'proceso-de-creacion-de-aab-y-publicacion' => 'app-movil/proceso-de-creacion-de-aab-y-publicacion',
        'incrementar-espacio-en-disco' => 'servidor/incrementar-espacio-disco',
        'limpiar-inodes' => 'servidor/limpiar-inodes',
        'migracion-entre-servidores' => 'despliegue/mantenimiento/migracion-server-docker',
    ];

    // "Manuales adicionales" se repartió en carpetas por tarea (servidor, docker, base de datos, configuración).
    // Un destino que empieza con /docs/ es una guía de otro manual.
    private const MOVED_DEVS_PAGES = [
        'manuales-adicionales/conexion/conexion-remota' => 'servidor/conexion-remota',
        'manuales-adicionales/conexion/conexion-ssh-putty' => 'servidor/conexion-ssh-putty',
        'manuales-adicionales/conexion/conexion-winscp' => 'servidor/conexion-winscp',
        'manuales-adicionales/conexion/montar-proyecto-home' => 'servidor/montar-proyecto-home',
        'devops/permisos-archivos-servidor' => 'servidor/permisos-archivos-servidor',
        'manuales-adicionales/servidores/habilitar-puertos' => 'servidor/habilitar-puertos',
        'manuales-adicionales/manipular-datos/recursos-servidor' => 'servidor/recursos-servidor',
        'manuales-adicionales/servidores/incrementar-espacio-disco' => 'servidor/incrementar-espacio-disco',
        'manuales-adicionales/servidores/limpiar-inodes' => 'servidor/limpiar-inodes',
        'manuales-adicionales/manipular-datos/eliminar-temporales' => 'servidor/eliminar-temporales',
        'manuales-adicionales/manipular-datos/eliminar-archivos-extension' => 'servidor/eliminar-archivos-extension',
        'devops/actualizacion-ubuntu-docker' => 'servidor/actualizacion-ubuntu-docker',
        'manuales-adicionales/docker/iniciar-servicios' => 'docker/iniciar-servicios',
        'manuales-adicionales/docker/generar-backup' => 'docker/generar-backup',
        'manuales-adicionales/docker/restauracion-mysql' => 'docker/restauracion-mysql',
        'manuales-adicionales/base-de-datos/acceso-base-datos' => 'base-de-datos/acceso-base-datos',
        'manuales-adicionales/base-de-datos/cambiar-contrasena-root' => 'base-de-datos/cambiar-contrasena-root',
        'devops/ingreso-a-la-db' => 'base-de-datos/ingreso-a-la-db',
        'manuales-adicionales/manipular-datos/archivo-env' => 'configuracion/archivo-env',
        'manuales-adicionales/manipular-datos/cambio-dominio' => 'configuracion/cambio-dominio',
        'manuales-adicionales/manipular-datos/correo-emisor-cliente' => 'configuracion/correo-emisor-cliente',
        'manuales-adicionales/manipular-datos/configuracion-api' => 'configuracion/configuracion-api',
        'manuales-adicionales/manipular-datos/servidor-alterno-sunat' => 'configuracion/servidor-alterno-sunat',
        'manuales-adicionales/manipular-datos/tareas-programadas' => 'configuracion/tareas-programadas',
        'manuales-adicionales/manipular-datos/incrementar-recursos-app' => 'configuracion/incrementar-recursos-app',
        'manuales-adicionales/manipular-datos/cantidad-de-clientes' => 'configuracion/cantidad-de-clientes',
        'manuales-adicionales/manipular-datos/habilitar-debug' => 'configuracion/habilitar-debug',
        'manuales-adicionales/manipular-datos/recreacion-documentos' => 'configuracion/recreacion-documentos',
        'manuales-adicionales/pse-ose' => '/docs/app/informate/tipos-de-conexion',
        'configuracion/pse-ose' => '/docs/app/informate/tipos-de-conexion',
        'devops/migracion-server-docker' => 'despliegue/mantenimiento/migracion-server-docker',
        'devops/migracion' => 'despliegue/mantenimiento/migracion',
        'manuales-adicionales/app-movil/proceso-de-creacion-de-aab-y-publicacion' => 'app-movil/proceso-de-creacion-de-aab-y-publicacion',
        'manuales-adicionales' => '',
        'manuales-adicionales/conexion' => 'servidor',
        'manuales-adicionales/servidores' => 'servidor',
        'manuales-adicionales/docker' => 'docker',
        'manuales-adicionales/base-de-datos' => 'base-de-datos',
        'manuales-adicionales/manipular-datos' => 'configuracion',
        'manuales-adicionales/app-movil' => 'app-movil',
    ];

    // Guías del facturador que pasaron de "Esenciales › Ventas" a la sección "Ventas"
    private const MOVED_APP_PAGES = [
        'esenciales/ventas/nuevo-cpe' => 'ventas/emitir-boleta-o-factura',
        'esenciales/ventas/nuevo-cpe/nuevo-comprobante' => 'ventas/emitir-boleta-o-factura',
        'esenciales/ventas/nuevo-cpe/informacion-adicional' => 'ventas/emitir-boleta-o-factura',
        'esenciales/ventas/nuevo-cpe/afectacion-exonerada' => 'ventas/casos-especiales/operacion-exonerada',
        'esenciales/ventas/nuevo-cpe/agente-de-detraccion' => 'ventas/casos-especiales/detraccion',
        'esenciales/ventas/nuevo-cpe/comprobante-con-descuento' => 'ventas/casos-especiales/descuentos',
        'esenciales/ventas/nuevo-cpe/comprobante-exportacion' => 'ventas/casos-especiales/exportacion',
        'esenciales/ventas/nuevo-cpe/por-anticipo-y-su-deduccion' => 'ventas/casos-especiales/anticipos',
        'esenciales/ventas/listado-cpe/lista-de-comprobantes' => 'ventas/lista-de-boletas-y-facturas',
        'esenciales/ventas/listado-cpe/emitir-notas-de-credito-y-debito' => 'ventas/corregir-o-anular/notas-de-credito-y-debito',
        'esenciales/ventas/listado-cpe/anular-comprobantes' => 'ventas/corregir-o-anular/anular-un-comprobante',
        'esenciales/ventas/notas-de-venta' => 'ventas/notas-de-venta',
        'esenciales/ventas/pos/puntos-de-venta' => 'ventas/punto-de-venta',
        'esenciales/ventas/pos/venta-rapida' => 'ventas/venta-rapida',
        'esenciales/ventas/pos/multiple-precio-producto' => 'ventas/casos-especiales/varios-precios',
        'esenciales/ventas/pos/acumular-puntos-por-compras-y-canje' => 'ventas/casos-especiales/acumular-puntos-por-compras-y-canje',
        'esenciales/ventas/pos/pos-cobros-caja-y-propinas' => 'ventas/punto-de-venta',
        'esenciales/ventas/pos/icbper' => 'ventas/casos-especiales/bolsas-plasticas-icbper',
        'esenciales/ventas/nuevo-cpe/porcentaje-retencion-igv' => 'ventas/casos-especiales/retencion-del-igv',
        'esenciales/ventas/nuevo-cpe/comprobantes-de-contingencia' => 'comprobantes-avanzados/comprobantes-de-contingencia',
        'configuraciones/list-settings/avanzado/tareas-programadas' => 'configuracion/avanzado/tareas-programadas',
        'configuraciones/list-settings/empresa/giro-de-negocio' => 'configuracion/empresa/giro-de-negocio',
        'configuraciones/list-settings/sunat/Listado-de-tipos-de-detracciones' => 'configuracion/sunat/tipos-de-detracciones',
        'configuraciones/list-settings/empresa/empresa' => 'configuracion/empresa/datos-de-tu-empresa',
        'configuraciones/list-settings/empresa/avanzado' => 'configuracion/empresa/configuracion-avanzada',
        'esenciales/pre-venta/cotizaciones' => 'preventa/cotizaciones',
        'esenciales/pre-venta/pedidos' => 'preventa/pedidos',
        'esenciales/pre-venta/oportunidad-de-venta' => 'preventa/oportunidad-de-venta',
        'esenciales/pre-venta/contratos' => 'preventa/contratos',
        'esenciales/pre-venta/servicio-tecnico' => 'preventa/servicio-de-soporte-tecnico',
        'esenciales/ventas/listado-cpe/flujos-de-ventas' => 'preventa/como-se-conectan',
        'esenciales/compras/01-nueva-compra' => 'compras/registrar-una-compra',
        'esenciales/compras/02-Lista-de-compras-Acciones' => 'compras/lista-de-compras',
        'esenciales/compras/06-Proveedores-creacion-individual' => 'compras/proveedores',
        'esenciales/compras/07-Proveedores-importacion-masiva' => 'compras/proveedores#4-importa-proveedores-desde-excel',
        'esenciales/compras/03-Ordenes-de-compra' => 'compras/ordenes-de-compra',
        'esenciales/compras/08-Solicitar-cotizacion' => 'compras/solicitar-cotizacion',
        'esenciales/compras/09-activos-fijos-items' => 'compras/activos-fijos',
        'esenciales/compras/10-Activos-Fijos-Compras' => 'compras/activos-fijos#2-registra-la-factura-de-compra',
        'esenciales/finances/00-Abrir-una-caja-y-exportar-reportes' => 'finanzas/caja-general',
        'esenciales/finances/01-Movimientos' => 'finanzas/movimientos-y-transacciones',
        'esenciales/finances/02-Transacciones' => 'finanzas/movimientos-y-transacciones#2-mira-a-donde-fue-el-dinero',
        'esenciales/compras/05-Gastos-diversos' => 'finanzas/gastos-diversos',
        'esenciales/finances/03-Ingresos' => 'finanzas/ingresos-diversos',
        'esenciales/finances/04-Cuentas-por-cobrar' => 'finanzas/cuentas-por-cobrar',
        'esenciales/finances/05-Cuentas-por-pagar' => 'finanzas/cuentas-por-pagar',
        'esenciales/finances/06-Pagos' => 'finanzas/pagos',
        'esenciales/finances/07-Balance' => 'finanzas/balance',
        'esenciales/finances/08-Ingresos-y-egresos-por-metodos-de-pago' => 'finanzas/ingresos-y-egresos-por-metodo-de-pago',
        'esenciales/finances/09-Credito-Bancario' => 'finanzas/credito-bancario',
        'esenciales/clientes/clientes-creacion-individual' => 'clientes/clientes',
        'esenciales/clientes/clientes-importacion-masiva' => 'clientes/clientes#4-importa-clientes-desde-excel',
        'esenciales/clientes/clientes-exportacion' => 'clientes/clientes#3-administra-tus-clientes',
        'esenciales/clientes/cliente-por-defecto' => 'clientes/clientes#cliente-por-defecto',
        'esenciales/clientes/tipos-de-clientes' => 'clientes/tipos-de-clientes',
        'esenciales/clientes/agentes' => 'clientes/agentes',
        'esenciales/productos-servicios/01-Lista-de-productos' => 'productos/lista-de-productos',
        'esenciales/productos-servicios/02-Productos-Creacion-avanzada' => 'productos/registrar-un-producto#3-revisa-las-otras-pestanas',
        'esenciales/productos-servicios/03-productos-creacion-basica' => 'productos/registrar-un-producto',
        'esenciales/productos-servicios/04-Productos-Importar-productos-con-imagen-masivamente' => 'productos/importar-productos#listas-de-precios-variaciones-y-series',
        'esenciales/productos-servicios/04-Productos-Listas-de-Precio-Importar-Masivamente' => 'productos/importar-productos#listas-de-precios-variaciones-y-series',
        'esenciales/productos-servicios/05-Productos-Importar-masivamente' => 'productos/importar-productos',
        'esenciales/productos-servicios/05b-Importar-productos-con-series-y-lotes' => 'productos/importar-productos#listas-de-precios-variaciones-y-series',
        'esenciales/productos-servicios/06-Productos-Actualizar-Precios-Importar-Masivamente' => 'productos/importar-productos',
        'esenciales/productos-servicios/07-Armar-packs-y-promociones' => 'productos/conjuntos-y-packs',
        'esenciales/productos-servicios/08-Productos-Exportar-masivamente' => 'productos/lista-de-productos#exporta-tus-productos',
        'esenciales/productos-servicios/09-Servicios-creacion' => 'productos/servicios',
        'esenciales/productos-servicios/10-Gestionar-mis-categorias' => 'productos/categorias-y-marcas',
        'esenciales/productos-servicios/11-Gestionar-mis-marcas' => 'productos/categorias-y-marcas#crea-una-marca',
        'esenciales/productos-servicios/12-Gestionar-mis-series' => 'productos/series',
        'esenciales/inventary/01-Movimientos-libres-de-inventario' => 'inventario/movimientos',
        'esenciales/inventary/02-Traslados-grupales-de-inventario' => 'inventario/traslados',
        'esenciales/inventary/03-Lista-de-devolucion-a-proveedor' => 'inventario/devolucion-a-proveedor',
        'esenciales/inventary/04-Reporte-Kardex' => 'inventario/reporte-kardex',
        'esenciales/inventary/05-Reporte-inventario' => 'inventario/reporte-de-inventario',
        'esenciales/inventary/06-Reporte-Kardex-valorizado' => 'inventario/kardex-valorizado',
        'complementarios/guias-de-remision/configuracion-previa-guia-remision' => 'informate/credenciales-guia-de-remision',
        'complementarios/guias-de-remision/generar-guias-de-remision' => 'guias-de-remision/guia-de-remision-remitente',
        'complementarios/guias-de-remision/generar-guias-de-transportistas' => 'guias-de-remision/guia-de-remision-transportista',
        'complementarios/guias-de-remision/creacion-de-transportistas' => 'guias-de-remision/transportistas-conductores-y-vehiculos#1-registra-un-transportista',
        'complementarios/guias-de-remision/creacion-de-conductores' => 'guias-de-remision/transportistas-conductores-y-vehiculos#2-registra-un-conductor',
        'complementarios/guias-de-remision/creacion-de-Vehiculos' => 'guias-de-remision/transportistas-conductores-y-vehiculos#3-registra-un-vehiculo',
        'complementarios/comprobantes-avanzados' => 'comprobantes-avanzados',
        'complementarios/contabilidad' => 'contabilidad',
        'complementarios/contabilidad/sire' => 'contabilidad/sire',
        'complementarios/comprobantes-avanzados/documentos-de-retencion' => 'comprobantes-avanzados/retenciones',
        'complementarios/comprobantes-avanzados/documentos-de-percepcion' => 'comprobantes-avanzados/percepciones',
        'complementarios/comprobantes-avanzados/liquidaciones-de-compra' => 'comprobantes-avanzados/liquidaciones-de-compra',
        'complementarios/comprobantes-avanzados/comprobantes-de-contingencia' => 'comprobantes-avanzados/comprobantes-de-contingencia',
        'complementarios/contabilidad/exportar-reporte' => 'contabilidad/exportar-reporte',
        'complementarios/contabilidad/exportar-formatos-sistema-contable' => 'contabilidad/exportar-a-sistema-contable',
        'complementarios/contabilidad/reporte-resumido-ventas' => 'contabilidad/reporte-resumido-de-ventas',
        'complementarios/contabilidad/libro-mayor' => 'contabilidad/libro-mayor',
        'complementarios/contabilidad/sire/que-es-sire' => 'contabilidad/sire',
        'complementarios/contabilidad/sire/configuracion-sire' => 'contabilidad/sire',
        'complementarios/contabilidad/sire/sire.modulo' => 'contabilidad/sire',
        'complementarios/reportes' => 'reportes',
        'complementarios/reportes/general' => 'reportes',
        'complementarios/reportes/compras' => 'reportes/reportes-de-compras',
        'complementarios/reportes/ventas' => 'reportes/reportes-de-ventas',
        'complementarios/reportes/ventas-comisiones' => 'reportes/comisiones-y-utilidades',
        'complementarios/reportes/pedidos' => 'reportes/pedidos-y-guias#pedidos',
        'complementarios/reportes/guias' => 'reportes/pedidos-y-guias#guias',
        'complementarios/reportes/general/actividades-del-sistema' => 'reportes/actividades-del-sistema',
        'complementarios/reportes/general/bandeja-descarga-de-reportes' => 'reportes/pantalla-de-reportes#descarga-los-reportes-grandes',
        'complementarios/reportes/general/consistencia-de-documentos' => 'reportes/consistencia-documentos',
        'complementarios/reportes/general/descarga-masiva-documentos' => 'reportes/descarga-masiva',
        'complementarios/reportes/general/validador-de-documentos' => 'reportes/validador-de-documentos',
        'reportes/revisa-tus-comprobantes-con-sunat' => 'reportes/validador-de-documentos',
        'complementarios/reportes/compras/productos-busqueda-Individual' => 'reportes/reportes-de-compras#productos-comprados',
        'complementarios/reportes/compras/productos' => 'reportes/reportes-de-compras#productos-comprados',
        'complementarios/reportes/compras/reporte-general' => 'reportes/reportes-de-compras',
        'complementarios/reportes/guias/consolidado-de-items' => 'reportes/pedidos-y-guias#guias',
        'complementarios/reportes/pedidos/consolidado-de-items' => 'reportes/pedidos-y-guias#pedidos',
        'complementarios/reportes/pedidos/general' => 'reportes/pedidos-y-guias#pedidos',
        'complementarios/reportes/ventas-comisiones/utilidad-detallado' => 'reportes/comisiones-y-utilidades#utilidad-detallado',
        'complementarios/reportes/ventas-comisiones/ventas' => 'reportes/comisiones-y-utilidades#ventas',
        'complementarios/reportes/ventas/clientes' => 'reportes/reportes-de-ventas#clientes',
        'complementarios/reportes/ventas/consolidado-de-items' => 'reportes/reportes-de-productos#consolidado-de-items',
        'complementarios/reportes/ventas/cotizaciones' => 'reportes/reportes-de-ventas#notas-de-venta-y-cotizaciones',
        'complementarios/reportes/ventas/documentos' => 'reportes/reportes-de-ventas#documentos',
        'complementarios/reportes/ventas/estado-de-cuenta' => 'reportes/estado-de-cuenta',
        'complementarios/reportes/ventas/notas-de-ventas' => 'reportes/reportes-de-ventas#notas-de-venta-y-cotizaciones',
        'complementarios/reportes/ventas/producto-busqueda-individual' => 'reportes/reportes-de-productos#producto-busqueda-individual',
        'complementarios/reportes/ventas/producto' => 'reportes/reportes-de-productos#productos',
        'complementarios/reportes/ventas/propinas' => 'reportes/reportes-de-ventas#detracciones-y-propinas',
        'complementarios/tienda-virtual' => 'tienda-virtual',
        'complementarios/tienda-virtual/armar-packs-y-promociones' => 'tienda-virtual/publica-tus-productos#3-vende-packs',
        'complementarios/tienda-virtual/como-mis-clientes-realizan-pedidos' => 'tienda-virtual/como-compra-tu-cliente',
        'complementarios/tienda-virtual/configurar-etiquetas' => 'tienda-virtual/publica-tus-productos#2-ordena-tus-productos',
        'complementarios/tienda-virtual/configurar-mi-tienda-virtual' => 'tienda-virtual/configura-tu-tienda',
        'complementarios/tienda-virtual/configurar-mis-productos-ecommerce' => 'tienda-virtual/publica-tus-productos',
        'complementarios/tienda-virtual/gestionar-pedidos' => 'tienda-virtual/gestiona-tus-pedidos',
        'complementarios/tienda-virtual/promociones-banners' => 'tienda-virtual/banners-cupones-y-campanas',
        'rubros/restaurante/configuracion-previa' => 'rubros/restaurante/configura-tu-restaurante',
        'rubros/restaurante/insumos' => 'rubros/restaurante/insumos-y-recetas',
        'rubros/restaurante/mozo' => 'rubros/restaurante/usuarios-y-acceso-a-mozo',
        'rubros/restaurante/pedidos' => 'rubros/restaurante/pedidos-delivery',
        'rubros/restaurante/productos' => 'rubros/restaurante/tu-carta',
        'rubros/hoteles/categorias' => 'rubros/hoteles/configura-tu-hotel#1-crea-las-ubicaciones-y-categorias',
        'rubros/hoteles/configuracion-inicial-hoteles' => 'rubros/hoteles/configura-tu-hotel',
        'rubros/hoteles/habitaciones' => 'rubros/hoteles/configura-tu-hotel#3-registra-tus-habitaciones',
        'rubros/hoteles/recepcion' => 'rubros/hoteles/recepcion-y-check-in',
        'rubros/hoteles/tarifas' => 'rubros/hoteles/configura-tu-hotel#2-crea-las-tarifas',
        'rubros/hoteles/ubicaciones' => 'rubros/hoteles/configura-tu-hotel#1-crea-las-ubicaciones-y-categorias',
        'rubros/farmacia/configuracion-previa' => 'rubros/farmacia/activa-el-giro-farmacia',
        'rubros/farmacia/productos-anadir-informacion-de-DIGEMID' => 'rubros/farmacia/registra-tus-medicamentos',
        'rubros/tramite-documentario/estadisticas' => 'rubros/tramite-documentario/sigue-tus-tramites#3-revisa-las-estadisticas',
        'rubros/tramite-documentario/estados' => 'rubros/tramite-documentario/prepara-tus-tramites#2-revisa-tus-estados',
        'rubros/tramite-documentario/etapas' => 'rubros/tramite-documentario/prepara-tus-tramites#1-revisa-tus-etapas',
        'rubros/tramite-documentario/requisitos' => 'rubros/tramite-documentario/prepara-tus-tramites#3-crea-los-requisitos',
        'rubros/tramite-documentario/tipos-de-tramites' => 'rubros/tramite-documentario/prepara-tus-tramites#4-crea-tus-tipos-de-tramite',
        'rubros/tramite-documentario/tramites' => 'rubros/tramite-documentario/registra-un-tramite',
        // Configuración y más se dividió por tarjetas de Configuraciones Globales
        'configuracion/configuracion-avanzada' => 'configuracion/empresa/configuracion-avanzada',
        'configuracion/giro-de-negocio' => 'configuracion/empresa/giro-de-negocio',
        'configuracion/listado-de-unidades' => 'configuracion/sunat/listado-de-unidades',
        'configuracion/tipos-de-detracciones' => 'configuracion/sunat/tipos-de-detracciones',
        'configuracion/afectaciones-y-tipos-de-operacion' => 'configuracion/sunat/afectaciones-y-tipos-de-operacion',
        'configuracion/tareas-programadas' => 'configuracion/avanzado/tareas-programadas',
        // Configuración y más: usuarios, sucursales y series
        'configuraciones/users' => 'configuracion/usuarios-y-permisos',
        'configuraciones/users/agregar-usuarios-a-mi-sistema' => 'configuracion/usuarios-y-permisos',
        'configuraciones/establishments' => 'configuracion/sucursales-y-series',
        'configuraciones/establishments/crear-sucursales-y-gestionar-series' => 'configuracion/sucursales-y-series',
        'configuraciones/establishments/configuracion-de-series-para-movimientos-libres-de-inventario' => 'configuracion/sucursales-y-series#3-crea-las-series-de-la-sucursal',
        'configuraciones/list-settings/avanzado/numeracion-de-facturacion' => 'configuracion/sucursales-y-series#3-crea-las-series-de-la-sucursal',
        'configuraciones/list-settings/empresa/generador-link-pagos' => 'configuracion/empresa/link-de-pago',
        'configuraciones/list-settings/empresa/generador-link-pagos/Configuracion-Previa' => 'configuracion/empresa/datos-de-tu-empresa#3-validador-de-documentos-y-pagos-en-linea',
        'configuraciones/list-settings/empresa/generador-link-pagos/Genera-el-link' => 'configuracion/empresa/link-de-pago',
        'configuraciones/whatsapp-bot' => 'configuracion/empresa/whatsapp',
        'configuraciones/whatsapp-bot/manual' => 'configuracion/empresa/whatsapp',
        'configuraciones/list-settings/general' => 'configuracion/general/destinos-de-cobro',
        'configuraciones/list-settings/general/listado-de-bancos' => 'configuracion/general/destinos-de-cobro#4-revisa-tus-bancos',
        'configuraciones/list-settings/general/listado-de-cuentas-bancarias' => 'configuracion/general/destinos-de-cobro',
        'configuraciones/list-settings/general/lista-de-monedas' => 'configuracion/general/monedas-tarjetas-y-plataformas#1-monedas',
        'configuraciones/list-settings/general/listado-de-tarjetas' => 'configuracion/general/monedas-tarjetas-y-plataformas#2-tarjetas',
        'configuraciones/list-settings/general/plataforma' => 'configuracion/general/monedas-tarjetas-y-plataformas#3-plataformas',
        'configuraciones/list-settings/sunat' => 'configuracion/sunat',
        'configuraciones/list-settings/sunat/Listado-de-atributos' => 'configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado#1-listado-de-atributos',
        'configuraciones/list-settings/sunat/Tipos-de-motivos-de-trasferencias' => 'configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado#3-tipos-de-motivos-de-transferencias',
        'configuraciones/list-settings/sunat/listado-de-unidades' => 'configuracion/sunat/listado-de-unidades',
        'configuraciones/list-settings/ingresos-egresos' => 'configuracion/ingresos-y-egresos/metodos-de-pago',
        'configuraciones/list-settings/ingresos-egresos/listado-de-metodos-de-pago' => 'configuracion/sunat/atributos-medios-de-pago-y-motivos-de-traslado#2-listado-de-metodos-de-pago',
        'configuraciones/list-settings/ingresos-egresos/metodos-de-pago-ingreso-gasto' => 'configuracion/ingresos-y-egresos/metodos-de-pago',
        'configuraciones/list-settings/ingresos-egresos/motivos-de-ingresos-gastos' => 'configuracion/ingresos-y-egresos/motivos-y-tipos-de-comprobante#1-motivos-de-ingresos-y-gastos',
        'configuraciones/list-settings/ingresos-egresos/tipos-de-comprobantes-ingresos-y-gastos' => 'configuracion/ingresos-y-egresos/motivos-y-tipos-de-comprobante#2-tipos-de-comprobante',
        'configuraciones/list-settings/plantillas' => 'configuracion/plantillas-pdf',
        'configuraciones/list-settings/plantillas/Plantillas-pdf' => 'configuracion/plantillas-pdf',
        'configuraciones/list-settings/plantillas/Plantillas-pdf-ticket' => 'configuracion/plantillas-pdf#2-elige-la-plantilla-del-ticket',
        'configuraciones/list-settings/plantillas/Plantillas-pdf-pre-impresas' => 'configuracion/plantillas-pdf#preguntas-frecuentes',
        'configuraciones/list-settings/avanzado' => 'configuracion/avanzado/inventarios',
        'configuraciones/list-settings/avanzado/campos-personalizados' => 'configuracion/avanzado/campos-personalizados',
        'configuraciones/list-settings/avanzado/editor-de-etiquetas' => 'configuracion/avanzado/editor-de-etiquetas',
        'configuraciones/list-settings/avanzado/inventarios' => 'configuracion/avanzado/inventarios',
        'configuraciones/list-settings/avanzado/modo-offline' => 'configuracion/avanzado/otras-opciones',
        'configuraciones/list-settings/avanzado/notas-de-venta' => 'configuracion/avanzado/otras-opciones#2-nota-de-ventas',
        'configuraciones/list-settings/avanzado/variables-productos' => 'configuracion/avanzado/atributos-de-productos',
        'configuraciones/list-settings/empresa' => 'configuracion/empresa',
        'configuraciones/list-settings/empresa/webhooks' => 'configuracion/avanzado/webhooks',
        'configuraciones' => 'configuracion',
        'configuraciones/list-settings' => 'configuracion',
        'configuraciones/list-settings/visual' => 'configuracion/inicio-de-sesion',
        'configuraciones/list-settings/visual/24-Visual-Login' => 'configuracion/inicio-de-sesion',
        'configuraciones/list-settings/comisiones' => 'configuracion/comisiones',
        'configuraciones/list-settings/comisiones/comisiones' => 'configuracion/comisiones',
        // Suscripción se reescribió en rubros/suscripcion
        'rubros/servicio-de-suscripcion' => 'rubros/suscripcion',
        'rubros/servicio-de-suscripcion/clientes' => 'rubros/suscripcion/suscribe-a-un-cliente',
        'rubros/servicio-de-suscripcion/planes' => 'rubros/suscripcion/planes',
        'rubros/servicio-de-suscripcion/suscripciones' => 'rubros/suscripcion/suscribe-a-un-cliente',
        'rubros/servicio-de-suscripcion/recibos-de-pago' => 'rubros/suscripcion/cobra-las-ordenes',
        // Restaurante, Hoteles y Farmacia volvieron a Rubros
        'restaurante' => 'rubros/restaurante',
        'restaurante/configura-tu-restaurante' => 'rubros/restaurante/configura-tu-restaurante',
        'restaurante/impresoras-y-areas-de-preparacion' => 'rubros/restaurante/impresoras-y-areas-de-preparacion',
        'restaurante/insumos-y-recetas' => 'rubros/restaurante/insumos-y-recetas',
        'restaurante/modificadores' => 'rubros/restaurante/modificadores',
        'restaurante/pedidos-delivery' => 'rubros/restaurante/pedidos-delivery',
        'restaurante/tu-carta' => 'rubros/restaurante/tu-carta',
        'restaurante/usuarios-y-acceso-a-mozo' => 'rubros/restaurante/usuarios-y-acceso-a-mozo',
        'hoteles' => 'rubros/hoteles',
        'hoteles/check-out' => 'rubros/hoteles/check-out',
        'hoteles/configura-tu-hotel' => 'rubros/hoteles/configura-tu-hotel',
        'hoteles/consumos-y-cambios-de-estadia' => 'rubros/hoteles/consumos-y-cambios-de-estadia',
        'hoteles/recepcion-y-check-in' => 'rubros/hoteles/recepcion-y-check-in',
        'farmacia' => 'rubros/farmacia',
        'farmacia/activa-el-giro-farmacia' => 'rubros/farmacia/activa-el-giro-farmacia',
        'farmacia/genera-el-archivo-de-precios-para-digemid' => 'rubros/farmacia/genera-el-archivo-de-precios-para-digemid',
        'farmacia/registra-tus-medicamentos' => 'rubros/farmacia/registra-tus-medicamentos',
    ];

    public function __construct(
        private DocsRepository $docs,
        private DocsBranding $branding
    ) {
    }

    public function robots()
    {
        $lines = [
            'User-agent: *',
            'Allow: /',
            '',
            'Disallow: /docs/search.json',
        ];
        if ($this->branding->isEnabled()) {
            $lines[] = '';
            $lines[] = 'Sitemap: ' . rtrim($this->requestBase(), '/') . '/docs/sitemap.xml';
        }

        return response(implode("\n", $lines) . "\n", 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function home()
    {
        $this->ensureEnabled();
        $branding = $this->branding->resolve();

        $seo = $this->seo(
            'Documentación',
            'Manual público del panel de administración, de la aplicación y de la API.',
            'website'
        );
        $base = rtrim($this->requestBase(), '/');
        if (!empty($seo['json_ld']['@graph'])) {
            $seo['json_ld']['@graph'][] = [
                '@type' => 'BreadcrumbList',
                'itemListElement' => [[
                    '@type' => 'ListItem',
                    'position' => 1,
                    'name' => 'Inicio',
                    'item' => $base . '/docs',
                ]],
            ];
        }

        return view('docs.home', [
            'branding' => $branding,
            'seo' => $seo,
            'showSidebar' => false,
            'scope' => null,
            'scopeUrl' => '',
            'currentPath' => '',
            'tree' => [],
            'prev' => null,
            'next' => null,
            'appEnabled' => $this->branding->isAppEnabled(),
            'userGuides' => $this->userGuides(),
            'mozoGuides' => $this->userGuides('mozo'),
            'vendeyaGuides' => $this->userGuides('vendeya', 'escritorio/'),
            'vendeyaEscritorioGuides' => $this->userGuides('vendeya', null, 'escritorio/'),
            'movilGuides' => $this->userGuides('movil'),
            'guideCounts' => $this->guideCounts(),
        ]);
    }

    /**
     * Guías del Manual de usuario en el orden del turno, para los pasos de la tarjeta del inicio.
     */
    private function userGuides(string $scope = 'usuario', ?string $excludePathPrefix = null, ?string $onlyPathPrefix = null): array
    {
        $guides = [];
        foreach ($this->docs->allPages($scope) as $item) {
            if (($item['type'] ?? '') !== 'page' || ($item['path'] ?? '') === '' || $item['path'] === 'index') {
                continue;
            }
            $path = (string) ($item['path'] ?? '');
            if ($excludePathPrefix !== null && str_starts_with($path, $excludePathPrefix)) {
                continue;
            }
            if ($onlyPathPrefix !== null && !str_starts_with($path, $onlyPathPrefix)) {
                continue;
            }
            $guides[] = [
                'label' => preg_replace('/^\d+\.\s*/', '', $item['label'] ?? $item['title'] ?? ''),
                'url' => url('/docs/' . $scope . '/' . $path),
            ];
        }

        return $guides;
    }

    /**
     * Cantidad de guías por sección para las tarjetas del inicio.
     */
    private function guideCounts(): array
    {
        return Cache::remember('docs.home.guide-counts', 600, function () {
            $counts = [];
            foreach (['app', 'admin', 'devs', 'novedades'] as $scope) {
                $counts[$scope] = $this->docs->hasScope($scope)
                    ? count(array_filter($this->docs->allPages($scope), fn ($item) => ($item['type'] ?? '') === 'page' && ($item['path'] ?? '') !== 'index'))
                    : 0;
            }

            return $counts;
        });
    }

    public function apiHome()
    {
        $this->ensureEnabled();
        $branding = $this->branding->resolve();

        $seo = $this->seo(
            'API Administrador y API Facturador',
            'Referencia de la API Administrador y de la API del facturador: autenticación, comprobantes, clientes e inventario.',
            'website'
        );
        $base = rtrim($this->requestBase(), '/');
        if (!empty($seo['json_ld']['@graph'])) {
            $seo['json_ld']['@graph'][] = [
                '@type' => 'BreadcrumbList',
                'itemListElement' => [
                    [
                        '@type' => 'ListItem',
                        'position' => 1,
                        'name' => 'Inicio',
                        'item' => $base . '/docs',
                    ],
                    [
                        '@type' => 'ListItem',
                        'position' => 2,
                        'name' => 'API',
                        'item' => $base . '/docs/api',
                    ],
                ],
            ];
        }

        return view('docs.api-home', [
            'branding' => $branding,
            'seo' => $seo,
            'showSidebar' => false,
            'scope' => null,
            'scopeUrl' => 'api',
            'currentPath' => '',
            'tree' => [],
            'prev' => null,
            'next' => null,
            'appEnabled' => $this->branding->isAppEnabled(),
        ]);
    }

    /**
     * Especificación OpenAPI de la API del facturador: la usan los bloques "Pruébalo" de cada página.
     */
    public function apiTenantOpenApi()
    {
        $this->ensureEnabled();

        return response()->file(resource_path('docs/api/tenant/openapi.json'), [
            'Content-Type' => 'application/json; charset=utf-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function showApi(string $audience, $path = null)
    {
        $scope = $audience === 'tenant' ? 'api-tenant' : 'api-system';

        return $this->show($scope, $path);
    }

    public function apiLegacyRedirect($path = null)
    {
        $this->ensureEnabled();
        $path = ltrim((string) $path, '/');
        $target = '/docs/api/system' . ($path !== '' ? '/' . $path : '');
        $query = request()->getQueryString();
        if ($query) {
            $target .= '?' . $query;
        }

        return redirect($target, 301);
    }

    public function show(string $scope, $path = null)
    {
        $this->ensureEnabled();

        if ($scope === 'admin' && ($path === 'devs' || str_starts_with((string) $path, 'devs/'))) {
            $subPath = preg_replace('#^devs/?#', '', (string) $path);
            return redirect('/docs/devs' . ($subPath !== '' ? '/' . $subPath : ''), 301);
        }

        // "Recursos adicionales" se movió de Admin a Devs; las páginas repetidas apuntan a su equivalente
        if ($scope === 'admin' && ($path === 'recursos-adicionales' || str_starts_with((string) $path, 'recursos-adicionales/'))) {
            $target = self::MOVED_ADMIN_RESOURCES[preg_replace('#^recursos-adicionales/?#', '', (string) $path)]
                ?? '';
            return redirect($this->devsUrl($target), 301);
        }

        if ($scope === 'devs' && array_key_exists(trim((string) $path, '/'), self::MOVED_DEVS_PAGES)) {
            return redirect($this->devsUrl(self::MOVED_DEVS_PAGES[trim((string) $path, '/')]), 301);
        }

        // "Errores en el servidor" se movió de Admin a Devs con la misma estructura
        if ($scope === 'admin' && ($path === 'errores-servidor' || str_starts_with((string) $path, 'errores-servidor/'))) {
            return redirect('/docs/devs/' . $path, 301);
        }

        if ($scope === 'app' && isset(self::MOVED_APP_PAGES[trim((string) $path, '/')])) {
            return redirect('/docs/app/' . self::MOVED_APP_PAGES[trim((string) $path, '/')], 301);
        }

        // La línea de tiempo de Novedades se dividió en una página por mes
        if ($scope === 'novedades' && $path === 'cronologia') {
            return redirect('/docs/novedades/meses', 301);
        }

        // "Lo más destacado" pasó a ser "Nuevas funciones"
        if ($scope === 'novedades' && $path === 'destacados') {
            return redirect('/docs/novedades/nuevas-funciones', 301);
        }

        $this->ensureScope($scope);

        $result = $this->docs->find($scope, (string) $path);
        $meta = $this->scopeMeta($scope);

        if (!$result) {
            return response()->view('docs.show', $this->pagePayload(
                $scope,
                'missing',
                'Página no encontrada',
                'No hay una guía en esta ruta.',
                $this->docs->sanitize((string) $path),
                [],
                null,
                array_merge(
                    $this->seo('No encontrado', 'Esta guía no existe.', 'website'),
                    ['robots' => 'noindex,follow']
                )
            ), 404);
        }

        if ($result['type'] === 'image') {
            StoragePermission::ensureReadable($result['path'], resource_path('docs'));

            return StoragePermission::file($result['path'], [
                'Content-Type' => File::mimeType($result['path']),
                'Cache-Control' => 'public, max-age=86400',
            ], resource_path('docs'));
        }

        if ($result['type'] === 'index') {
            return view('docs.show', $this->pagePayload(
                $scope,
                'index',
                $meta['title'],
                $meta['description'],
                '',
                $result['categories'],
                null
            ));
        }

        if ($result['type'] === 'directory') {
            return view('docs.show', $this->pagePayload(
                $scope,
                'directory',
                $result['title'],
                $result['description'],
                $result['path'] ?? '',
                [],
                null,
                null,
                $result['items']
            ));
        }

        $neighbors = $this->docs->neighbors($scope, $result['path']);

        return view('docs.show', $this->pagePayload(
            $scope,
            'page',
            $result['title'],
            $result['description'],
            $result['path'] ?? '',
            [],
            $result['html'],
            null,
            [],
            $neighbors['prev'],
            $neighbors['next']
        ));
    }

    public function sitemap()
    {
        $this->ensureEnabled();

        $base = rtrim($this->requestBase(), '/');
        $urls = [
            [
                'loc' => $base . '/docs',
                'priority' => '1.0',
                'lastmod' => $this->isoDate($this->docs->lastModified('admin')),
            ],
        ];

        $this->appendScopeUrls($urls, $base, 'admin');
        $this->appendScopeUrls($urls, $base, 'devs');
        $urls[] = [
            'loc' => $base . '/docs/api',
            'priority' => '0.95',
            'lastmod' => $this->isoDate(max(
                array_filter([
                    $this->docs->lastModified('api-system'),
                    $this->docs->lastModified('api-tenant'),
                ]) ?: [null]
            )),
        ];
        $this->appendScopeUrls($urls, $base, 'api-system');
        $this->appendScopeUrls($urls, $base, 'api-tenant');
        $this->appendScopeUrls($urls, $base, 'novedades');
        if ($this->branding->isAppEnabled()) {
            $this->appendScopeUrls($urls, $base, 'usuario');
            $this->appendScopeUrls($urls, $base, 'mozo');
            $this->appendScopeUrls($urls, $base, 'vendeya');
            $this->appendScopeUrls($urls, $base, 'movil');
            $this->appendScopeUrls($urls, $base, 'app');
        }

        return response()
            ->view('docs.sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }

    public function searchIndex()
    {
        $this->ensureEnabled();

        $pages = $this->docs->searchIndex('admin');
        $pages[] = [
            'title' => 'API',
            'path' => '',
            'url' => '/docs/api',
            'section' => 'API',
            'description' => 'Referencia de la API Administrador y de la API del facturador.',
            'text' => 'api administrador facturador tenant system',
            'type' => 'index',
        ];
        foreach (['api-system', 'api-tenant'] as $apiScope) {
            foreach ($this->docs->searchIndex($apiScope) as $entry) {
                if (($entry['type'] ?? '') === 'home') {
                    continue;
                }
                $pages[] = $entry;
            }
        }
        foreach ($this->docs->searchIndex('devs') as $entry) {
            if (($entry['type'] ?? '') === 'home') {
                continue;
            }
            $pages[] = $entry;
        }
        foreach ($this->docs->searchIndex('novedades') as $entry) {
            if (($entry['type'] ?? '') === 'home') {
                continue;
            }
            $pages[] = $entry;
        }
        if ($this->branding->isAppEnabled()) {
            foreach (['usuario', 'mozo', 'vendeya', 'movil', 'app'] as $appScope) {
                foreach ($this->docs->searchIndex($appScope) as $entry) {
                    if (($entry['type'] ?? '') === 'home') {
                        continue;
                    }
                    $pages[] = $entry;
                }
            }
        }

        return response()
            ->json(['pages' => $pages])
            ->header('Cache-Control', 'public, max-age=300')
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    public function legacyRedirect(Request $request, $page = null)
    {
        $page = ltrim((string) $page, '/');
        $target = '/legacy-docs/4.X' . ($page !== '' ? '/' . $page : '/modulo-farmacia');
        $query = $request->getQueryString();
        if ($query) {
            $target .= '?' . $query;
        }
        return redirect($target, 301);
    }

    private function appendScopeUrls(array &$urls, string $base, string $scope): void
    {
        $prefix = $this->docs->urlPrefix($scope);
        $mtime = $this->docs->lastModified($scope);
        $urls[] = [
            'loc' => $base . '/docs/' . $prefix,
            'priority' => '0.9',
            'lastmod' => $this->isoDate($mtime),
        ];

        foreach ($this->docs->allPages($scope) as $page) {
            $path = $page['path'] ?? '';
            if ($path === '') {
                continue;
            }
            $pageMtime = $this->docs->lastModified($scope, $path);
            $urls[] = [
                'loc' => $base . '/docs/' . $prefix . '/' . ltrim($path, '/'),
                'priority' => ($page['type'] ?? '') === 'page' ? '0.8' : '0.6',
                'lastmod' => $this->isoDate($pageMtime),
            ];
        }
    }

    private function pagePayload(
        string $scope,
        string $pageType,
        string $title,
        string $description,
        string $currentPath,
        array $categories = [],
        $html = null,
        $seo = null,
        array $items = [],
        $prev = null,
        $next = null
    ): array {
        $built = $this->seo(
            $title,
            $description,
            $pageType === 'page' ? 'article' : 'website',
            [
                'scope' => $scope,
                'modified' => $this->docs->lastModified($scope, $currentPath),
                'prev' => is_array($prev) ? ($prev['url'] ?? null) : null,
                'next' => is_array($next) ? ($next['url'] ?? null) : null,
            ]
        );
        if (is_array($seo) && isset($seo['robots'])) {
            $built['robots'] = $seo['robots'];
        }
        $seo = $built;
        $this->applyPageImage($seo, $pageType, $html, $title);
        if (!empty($seo['json_ld']['@graph'])) {
            $seo['json_ld']['@graph'][] = $this->breadcrumbs($scope, $currentPath, $title);
        }

        return [
            'branding' => $this->branding->resolve(),
            'seo' => $seo,
            'showSidebar' => true,
            'scope' => $scope,
            'scopeUrl' => $this->docs->urlPrefix($scope),
            'scopeLabel' => $this->scopeMeta($scope)['label'],
            'currentPath' => $currentPath,
            'tree' => $this->docs->tree($scope),
            'pageType' => $pageType,
            'title' => $title,
            'description' => $description,
            'categories' => $categories,
            'html' => $html,
            'items' => $items,
            'prev' => $prev,
            'next' => $next,
            'appEnabled' => $this->branding->isAppEnabled(),
        ];
    }

    /**
     * La primera captura de la guía (la versión clara) es la imagen al compartir el enlace
     * y en los resultados enriquecidos; sin imágenes queda el logo.
     */
    private function applyPageImage(array &$seo, string $pageType, $html, string $title): void
    {
        if ($pageType !== 'page' || !is_string($html) || $html === '') {
            return;
        }

        if (!preg_match_all('/<img\b[^>]*>/i', $html, $tags)) {
            return;
        }

        foreach ($tags[0] as $tag) {
            if (stripos($tag, 'only-dark') !== false || !preg_match('/\ssrc="([^"]+)"/i', $tag, $src)) {
                continue;
            }

            $image = $this->absoluteUrl(html_entity_decode($src[1]));
            $seo['image'] = $image;
            $seo['image_alt'] = preg_match('/\salt="([^"]*)"/i', $tag, $alt) && $alt[1] !== '' ? html_entity_decode($alt[1]) : $title;
            $seo['twitter_card'] = 'summary_large_image';
            foreach ($seo['json_ld']['@graph'] as $i => $node) {
                if (($node['@type'] ?? null) === 'TechArticle') {
                    $seo['json_ld']['@graph'][$i]['image'] = $image;
                }
            }

            return;
        }
    }

    private function devsUrl(string $target): string
    {
        if (str_starts_with($target, '/docs/')) {
            return $target;
        }

        return '/docs/devs' . ($target !== '' ? '/' . $target : '');
    }

    private function ensureEnabled(): void
    {
        if (!$this->branding->isEnabled()) {
            abort(404);
        }
    }

    private function ensureScope(string $scope): void
    {
        if (!$this->docs->hasScope($scope)) {
            abort(404);
        }
        // Los manuales del facturador y de usuario siguen la misma regla de visibilidad
        if (in_array($scope, ['app', 'usuario', 'mozo', 'vendeya', 'movil'], true) && !$this->branding->isAppEnabled()) {
            abort(404);
        }
    }

    private function scopeMeta(string $scope): array
    {
        return self::SCOPE_META[$scope] ?? self::SCOPE_META['admin'];
    }

    private function seo(string $title, string $description = '', string $ogType = 'website', array $extra = []): array
    {
        $branding = $this->branding->resolve();
        $brand = $branding['name'];
        $base = rtrim($this->requestBase(), '/');
        $scope = $extra['scope'] ?? null;
        $fullTitle = $this->documentTitle($title, $scope, $brand);
        $canonical = $base . '/' . ltrim(request()->path(), '/');
        $desc = $this->seoDescription($description, $scope, $brand);
        $logo = $this->absoluteUrl($branding['logo'] ?? null);
        $modifiedIso = $this->isoDate($extra['modified'] ?? null);

        $organization = [
            '@type' => 'Organization',
            '@id' => $base . '/#organization',
            'name' => $brand,
            'url' => $base,
        ];
        if ($logo) {
            $organization['logo'] = [
                '@type' => 'ImageObject',
                'url' => $logo,
            ];
        }

        $pageNode = [
            '@type' => $ogType === 'article' ? 'TechArticle' : 'CollectionPage',
            '@id' => $canonical . '#page',
            'headline' => $title,
            'name' => $fullTitle,
            'description' => $desc,
            'url' => $canonical,
            'inLanguage' => 'es-PE',
            'isPartOf' => ['@id' => $base . '/docs#website'],
            'publisher' => ['@id' => $base . '/#organization'],
            'author' => ['@id' => $base . '/#organization'],
            'mainEntityOfPage' => $canonical,
        ];
        if ($modifiedIso) {
            $pageNode['dateModified'] = $modifiedIso;
        }
        if ($logo) {
            $pageNode['image'] = $logo;
        }

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@graph' => [
                $organization,
                [
                    '@type' => 'WebSite',
                    '@id' => $base . '/docs#website',
                    'name' => 'Documentación ' . $brand,
                    'url' => $base . '/docs',
                    'inLanguage' => 'es-PE',
                    'publisher' => ['@id' => $base . '/#organization'],
                ],
                $pageNode,
            ],
        ];

        return [
            'title' => $fullTitle,
            'description' => $desc,
            'canonical' => $canonical,
            'robots' => 'index,follow,max-image-preview:large,max-snippet:-1',
            'og_type' => $ogType,
            'site_name' => $brand,
            'locale' => 'es_PE',
            'image' => $logo,
            'image_alt' => $brand,
            'twitter_card' => 'summary',
            'modified' => $modifiedIso,
            'prev' => $extra['prev'] ?? null,
            'next' => $extra['next'] ?? null,
            'json_ld' => $jsonLd,
        ];
    }

    private function documentTitle(string $title, ?string $scope, string $brand): string
    {
        $title = trim($title);
        if ($title === '') {
            return $brand;
        }

        $section = match ($scope) {
            'api-system' => 'API Administrador',
            'api-tenant' => 'API Facturador',
            'admin' => 'Documentación Admin',
            'app' => 'Manual',
            default => null,
        };

        if ($section && mb_stripos($title, $section) === false) {
            return $title . ' | ' . $section . ' · ' . $brand;
        }

        return $title . ' · ' . $brand;
    }

    private function seoDescription(string $description, ?string $scope, string $brand): string
    {
        $desc = trim($description);
        $tail = match ($scope) {
            'api-system' => 'Referencia de la API Administrador.',
            'api-tenant' => 'Referencia de la API del facturador.',
            'admin' => 'Guía del panel de administración.',
            'app' => 'Manual del facturador.',
            default => '',
        };

        $alreadyContextual = $desc !== '' && (
            mb_stripos($desc, 'API') !== false
            || mb_stripos($desc, 'guía') !== false
            || mb_stripos($desc, 'guia') !== false
            || mb_stripos($desc, 'manual') !== false
            || mb_stripos($desc, 'referencia') !== false
            || mb_stripos($desc, 'documentación') !== false
            || mb_stripos($desc, 'documentacion') !== false
        );

        if ($desc === '') {
            $desc = $tail !== '' ? $tail : ('Documentación de ' . $brand);
        } elseif ($tail !== '' && !$alreadyContextual && mb_strlen(rtrim($desc, '.') . '. ' . $tail) <= 160) {
            // el contexto se suma solo si cabe: una descripción propia larga no se recorta por él
            $desc = rtrim($desc, '.') . '. ' . $tail;
        }

        if (mb_strlen($desc) > 160) {
            // corta en una palabra completa, sin dejar comas o conectores colgando
            $cut = mb_substr($desc, 0, 157);
            $space = mb_strrpos($cut, ' ');
            if ($space !== false && $space > 100) {
                $cut = mb_substr($cut, 0, $space);
            }

            return rtrim($cut, " ,;:.-") . '…';
        }

        return $desc;
    }

    private function absoluteUrl(?string $url): ?string
    {
        if ($url === null || $url === '') {
            return null;
        }
        if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
            return $url;
        }

        return rtrim($this->requestBase(), '/') . '/' . ltrim($url, '/');
    }

    private function breadcrumbs(string $scope, string $currentPath, string $title): array
    {
        $base = rtrim($this->requestBase(), '/');
        $label = $this->scopeMeta($scope)['label'];
        $prefix = $this->docs->urlPrefix($scope);
        $items = [
            [
                '@type' => 'ListItem',
                'position' => 1,
                'name' => 'Inicio',
                'item' => $base . '/docs',
            ],
        ];

        if (str_starts_with($scope, 'api-')) {
            $items[] = [
                '@type' => 'ListItem',
                'position' => 2,
                'name' => 'API',
                'item' => $base . '/docs/api',
            ];
            $items[] = [
                '@type' => 'ListItem',
                'position' => 3,
                'name' => $label,
                'item' => $base . '/docs/' . $prefix,
            ];
        } else {
            $items[] = [
                '@type' => 'ListItem',
                'position' => 2,
                'name' => $label,
                'item' => $base . '/docs/' . $prefix,
            ];
        }

        if ($currentPath === '') {
            return [
                '@type' => 'BreadcrumbList',
                'itemListElement' => $items,
            ];
        }

        $parts = explode('/', $currentPath);
        $accum = '';
        foreach ($parts as $i => $part) {
            $accum = $accum === '' ? $part : $accum . '/' . $part;
            $isLast = $i === count($parts) - 1;
            $items[] = [
                '@type' => 'ListItem',
                'position' => count($items) + 1,
                'name' => $isLast ? $title : ucfirst(str_replace('-', ' ', $part)),
                'item' => $base . '/docs/' . $prefix . '/' . $accum,
            ];
        }

        return [
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ];
    }

    private function isoDate(?int $timestamp): ?string
    {
        return $timestamp ? date('c', $timestamp) : null;
    }

    private function requestBase(): string
    {
        return request()->getSchemeAndHttpHost();
    }
}
