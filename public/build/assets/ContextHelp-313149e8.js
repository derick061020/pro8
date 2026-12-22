import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const locale = "es";
const version = 1;
const topics = [
  {
    id: "productos-servicios-listado-y-alta",
    path_patterns: [
      "/items"
    ],
    title: "Productos y servicios",
    summary_lines: [
      "En el listado puedes buscar y filtrar ítems, revisar precios, stock (si aplica) y si están habilitados para ventas.",
      "Desde aquí suelen estar las acciones masivas: importación/exportación, etiquetas o códigos de barras según tu configuración.",
      "Para dar de alta un producto o servicio abre el formulario nuevo registro: completa datos base (descripción, unidad, tipo de ítem), tributación IGV y precios antes de usarlo en facturación o POS.",
      "Si tu rubro exige códigos de producto SUNAT u otros datos regulatorios, complétalos para evitar rechazos al emitir comprobantes."
    ],
    source_doc_repo_relative: "resources/docs/tenant/esenciales/productos-servicios",
    manual_full_url: null
  },
  {
    id: "ventas-lista-comprobantes",
    path_patterns: [
      "/documents"
    ],
    title: "Lista de comprobantes",
    summary_lines: [
      "Consulta todos los CPE emitidos con filtros por fecha, cliente, tipo y estado (registrado, envío pendiente, anulado, etc.).",
      "Desde la grilla puedes abrir el PDF/XML, reintentar envío a SUNAT/OSE o acciones permitidas según permisos.",
      "Usa la búsqueda y columnas configurables para auditar ventas sin entrar documento por documento.",
      "Si necesitas corregir un comprobante ya emitido, revisa en el manual el flujo de notas o anulaciones según el caso."
    ],
    source_doc_repo_relative: "resources/docs/tenant/ventas/lista-de-boletas-y-facturas.md",
    manual_full_url: null
  },
  {
    id: "ventas-punto-de-venta",
    path_patterns: [
      "/pos_full",
      "/pos/fast",
      "/pos/garage",
      "/pos"
    ],
    title: "Punto de venta (POS)",
    summary_lines: [
      "El POS agiliza ventas en mostrador: selección de ítems, cliente opcional, medios de pago y emisión del comprobante.",
      "Verifica serie/correlativo, tipo de documento y ambiente (demo/producción) antes de cobrar.",
      "Si manejas stock, confirma que los descuentos y cantidades respetan la configuración de inventario.",
      "Las variantes rápidas o taller tienen la misma base POS con flujos adaptados; revisa permisos del usuario si falta alguna opción."
    ],
    source_doc_repo_relative: "resources/docs/tenant/ventas/punto-de-venta.md",
    manual_full_url: null
  },
  {
    id: "clientes-listado-y-alta",
    path_patterns: [
      "/persons/customers"
    ],
    title: "Clientes",
    summary_lines: [
      "Aquí registras y mantienes clientes (personas jurídicas y naturales) que usarás en facturación y cobranzas.",
      "Para alta individual completa documento de identidad, razón social o nombres, dirección fiscal y correo si envías PDF/XML.",
      "Los datos deben coincidir con SUNAT para el tipo de comprobante (ej. RUC para factura a empresa).",
      "El listado permite filtrar, exportar y editar; revisa límites de crédito o observaciones si tu proceso los usa."
    ],
    source_doc_repo_relative: "resources/docs/tenant/esenciales/clientes/clientes-creacion-individual.md",
    manual_full_url: null
  },
  {
    id: "dashboard-resumen",
    path_patterns: [
      "/dashboard"
    ],
    title: "Dashboard",
    summary_lines: [
      "Vista general de ventas, comprobantes y notas de venta.",
      "Los gráficos y totales respetan los filtros de fecha y permisos del usuario.",
      "Usa esta pantalla para detectar tendencias rápidas antes de entrar al detalle en cada módulo."
    ],
    source_doc_repo_relative: "resources/docs/tenant/empieza-aqui/dashboard.md",
    manual_full_url: null
  },
  {
    id: "ventas-nuevo-comprobante",
    path_patterns: [
      "/documents/create",
      "/documents/create_tensu"
    ],
    title: "Nuevo comprobante",
    summary_lines: [
      "Emisión de comprobantes electrónicos (factura, boleta, etc.) ante SUNAT/OSE según tu configuración.",
      "Define cliente, tipo de documento, serie, moneda, fecha y condición de pago.",
      "Agrega ítems con cantidades, precios y afectación IGV; luego genera el XML/PDF y envía según tu flujo.",
      "Retenciones, detracciones y campos SUNAT aparecen solo cuando aplican al tipo de operación."
    ],
    source_doc_repo_relative: "resources/docs/tenant/ventas/emitir-boleta-o-factura.md",
    manual_full_url: null
  },
  {
    id: "nota-electronica",
    path_patterns: [
      "/documents/note"
    ],
    title: "Nota electrónica",
    summary_lines: [
      "Documentos que modifican o referencian un comprobante ya emitido (notas de crédito/débito según corresponda).",
      "Normalmente debes asociar la nota al documento de origen y respetar las reglas de SUNAT para el tipo de nota.",
      "Revisa montos, motivos y series antes de generar y enviar."
    ],
    source_doc_repo_relative: "resources/docs/tenant/ventas/corregir-o-anular/notas-de-credito-y-debito.md",
    manual_full_url: null
  },
  {
    id: "configuracion-avanzada",
    path_patterns: [
      "/advanced"
    ],
    title: "Configuración avanzada",
    summary_lines: [
      "Opciones globales de la empresa y del sistema: formato de PDF, correo, POS, reportes, comportamiento de usuarios, etc.",
      "Los cambios se aplican de inmediato y pueden afectar a todos los establecimientos y usuarios.",
      "Consulta y edita los campos según los requerimientos operativos de tu negocio."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuracion/configuracion-avanzada.md",
    manual_full_url: null
  },
  {
    id: "general-listado-bancos",
    path_patterns: [
      "/list-banks"
    ],
    title: "Listado de bancos",
    summary_lines: [
      "Permite registrar y administrar las entidades bancarias asociadas al sistema.",
      "Para agregar un nuevo banco, selecciona el botón 'Nuevo', introduce el nombre o descripción del banco y guarda.",
      "Los bancos creados se mostrarán en la lista y estarán disponibles para asociarse a las cuentas bancarias."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/general/listado-de-bancos.md",
    manual_full_url: null
  },
  {
    id: "general-listado-cuentas-bancarias",
    path_patterns: [
      "/list-bank-accounts"
    ],
    title: "Listado de cuentas bancarias",
    summary_lines: [
      "Permite agregar y configurar las cuentas bancarias de la empresa.",
      "Completa la información requerida: banco, descripción, número de cuenta, moneda, CCI, saldo inicial y si se debe mostrar en los reportes de comprobantes.",
      "Asegúrate de registrar previamente el banco si no se encuentra en el listado."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/general/listado-de-cuentas-bancarias.md",
    manual_full_url: null
  },
  {
    id: "general-lista-monedas",
    path_patterns: [
      "/list-currencies"
    ],
    title: "Lista de monedas",
    summary_lines: [
      "Visualiza y administra las monedas habilitadas en tu sistema de facturación (normalmente Soles PEN y Dólares USD).",
      "Puedes editar la descripción, el símbolo de la moneda, y activar o desactivar su uso en la plataforma."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/general/lista-de-monedas.md",
    manual_full_url: null
  },
  {
    id: "general-listado-tarjetas",
    path_patterns: [
      "/list-cards"
    ],
    title: "Listado de tarjetas",
    summary_lines: [
      "Administra las tarjetas de crédito o débito aceptadas como medio de pago en tu establecimiento.",
      "Registra tarjetas asignándoles un código interno y una descripción (por ejemplo, Visa, Mastercard).",
      "Puedes editar o eliminar las tarjetas registradas según los requerimientos de tu negocio."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/general/listado-de-tarjetas.md",
    manual_full_url: null
  },
  {
    id: "general-plataforma",
    path_patterns: [
      "/list-platforms"
    ],
    title: "Plataformas",
    summary_lines: [
      "Gestiona las plataformas o canales digitales asociados a tus productos o ventas.",
      "Permite registrar el nombre de la plataforma (por ejemplo, Web, App, Marketplace) para categorizar tus operaciones."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/general/plataforma.md",
    manual_full_url: null
  },
  {
    id: "empresa-empresa",
    path_patterns: [
      "/companies/create"
    ],
    title: "Empresa",
    summary_lines: [
      "Configuración de los datos principales de la empresa: RUC, Razón Social, Nombre Comercial y Logos.",
      "Configura el entorno de conexión con SUNAT (Demo / Producción), credenciales del usuario secundario y sube tu Certificado Digital (.pfx).",
      "También incluye configuraciones de pagos (Yape, Mercado Pago) y envío de mensajes vía QR API."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuracion/empresa.md",
    manual_full_url: null
  },
  {
    id: "empresa-giro-de-negocio",
    path_patterns: [
      "/bussiness_turns"
    ],
    title: "Giro de negocio",
    summary_lines: [
      "Configura los sectores o giros de negocio activos en tu plataforma (por ejemplo, Hoteles, Trámite Documentario, Farmacia).",
      "Habilita o deshabilita los módulos específicos según los servicios de tu empresa."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuracion/giro-de-negocio.md",
    manual_full_url: null
  },
  {
    id: "empresa-link-pagos",
    path_patterns: [
      "/payment-links"
    ],
    title: "Generador de link de pago",
    summary_lines: [
      "Crea y administra links de pago virtuales para cobrar a tus clientes de manera remota.",
      "Permite asociar links de pago a comprobantes específicos y consultar el estado de cada transacción.",
      "Asegúrate de configurar previamente Yape o Mercado Pago en los Datos de la Empresa."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/empresa/generador-link-pagos/Genera-el-link.md",
    manual_full_url: null
  },
  {
    id: "empresa-whatsapp",
    path_patterns: [
      "/whatsapp-bot/configuration"
    ],
    title: "WhatsApp",
    summary_lines: [
      "Configura el bot de WhatsApp y las credenciales necesarias para interactuar y enviar comprobantes automáticos a tus clientes."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/whatsapp-bot/manual.md",
    manual_full_url: null
  },
  {
    id: "sunat-listado-atributos",
    path_patterns: [
      "/list-attributes"
    ],
    title: "Listado de Atributos",
    summary_lines: [
      "El Listado de Atributos contiene códigos para especificar información adicional sobre productos o servicios (detracciones, hospedaje, placa de vehículo, etc.).",
      "Cada atributo está identificado por un código único exigido por SUNAT en la facturación electrónica.",
      "Puedes agregar más atributos haciendo clic en 'Nuevo', asegurándote de usar el código reglamentario."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/sunat/Listado-de-atributos.md",
    manual_full_url: null
  },
  {
    id: "sunat-listado-detracciones",
    path_patterns: [
      "/list-detractions"
    ],
    title: "Listado de tipos de detracciones",
    summary_lines: [
      "Permite configurar los códigos y porcentajes de detracción que aplican a tus productos o servicios según la tabla de SUNAT.",
      "Puedes registrar nuevos tipos de detracciones ingresando el código correspondiente, descripción y porcentaje respectivo."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuracion/tipos-de-detracciones.md",
    manual_full_url: null
  },
  {
    id: "sunat-listado-unidades",
    path_patterns: [
      "/list-units"
    ],
    title: "Listado de unidades",
    summary_lines: [
      "Muestra y administra las unidades de medida oficiales de la SUNAT utilizadas en tus comprobantes (por ejemplo, NIU para Unidad, ZZ para Servicio, BG para Bolsa).",
      "Asegúrate de registrar códigos correctos para cumplir con las normativas y evitar rechazos de comprobantes."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/sunat/listado-de-unidades.md",
    manual_full_url: null
  },
  {
    id: "sunat-motivos-transferencia",
    path_patterns: [
      "/list-transfer-reason-types"
    ],
    title: "Tipos de motivos de transferencias",
    summary_lines: [
      "Muestra la lista de motivos de traslado oficiales de SUNAT para guías de remisión (por ejemplo, Venta, Compra, Traslado entre establecimientos).",
      "Puedes editar y administrar el estado activo de cada motivo en el facturador."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/sunat/Tipos-de-motivos-de-trasferencias.md",
    manual_full_url: null
  },
  {
    id: "sunat-afectaciones",
    path_patterns: [
      "/list-item-affectations"
    ],
    title: "Listado de afectación por producto",
    summary_lines: [
      "Permite gestionar los tipos de afectación al IGV (Gravado, Exonerado, Inafecto) disponibles para tus productos o servicios en el facturador."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/sunat/listado-de-unidades.md",
    manual_full_url: null
  },
  {
    id: "ingresos-egresos-metodos",
    path_patterns: [
      "/list-payment-methods"
    ],
    title: "Métodos de pago - ingreso / gastos",
    summary_lines: [
      "Define los métodos de pago para los registros internos de ingresos y gastos de caja.",
      "Puedes agregar opciones como Efectivo, Tarjeta, Yape o Transferencia para clasificar tus movimientos de dinero."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/ingresos-egresos/metodos-de-pago-ingreso-gasto.md",
    manual_full_url: null
  },
  {
    id: "ingresos-egresos-motivos",
    path_patterns: [
      "/list-incomes"
    ],
    title: "Motivos de ingresos / Gastos",
    summary_lines: [
      "Permite registrar los conceptos o motivos por los cuales se realiza un ingreso o egreso de caja (por ejemplo, Compra de suministros, Pago de servicios, Ajuste de caja).",
      "Clasifica los motivos para obtener reportes de gastos e ingresos detallados."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/ingresos-egresos/motivos-de-ingresos-gastos.md",
    manual_full_url: null
  },
  {
    id: "ingresos-egresos-pagos",
    path_patterns: [
      "/list-payments"
    ],
    title: "Listado de métodos de pago",
    summary_lines: [
      "Configura las opciones de pago que tus clientes pueden utilizar en los comprobantes de venta (Contado, Crédito, etc.).",
      "Permite definir plazos, descripciones y comportamientos asociados al flujo de cobranza."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/ingresos-egresos/listado-de-metodos-de-pago.md",
    manual_full_url: null
  },
  {
    id: "ingresos-egresos-comprobantes",
    path_patterns: [
      "/list-vouchers-type"
    ],
    title: "Tipos de comprobantes INGRESOS Y GASTOS",
    summary_lines: [
      "Administra los tipos de documentos válidos para registrar transacciones de ingresos y egresos (por ejemplo, Recibo, Factura de compra, Boleta de compra)."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/ingresos-egresos/tipos-de-comprobantes-ingresos-y-gastos.md",
    manual_full_url: null
  },
  {
    id: "plantillas-pdf",
    path_patterns: [
      "/configurations/pdf_templates"
    ],
    title: "Plantillas PDF",
    summary_lines: [
      "Personaliza el formato visual de los comprobantes electrónicos (A4, A5, formato ticket).",
      "Selecciona el diseño de plantilla de tu preferencia para la presentación física o digital de tus facturas."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/plantillas/Plantillas-pdf.md",
    manual_full_url: null
  },
  {
    id: "plantillas-pdf-ticket",
    path_patterns: [
      "/configurations/pdf_templates/ticket"
    ],
    title: "Plantillas PDF - Ticket",
    summary_lines: [
      "Configura los diseños de impresión en formato de ticketera (80mm o 58mm).",
      "Elige qué campos mostrar, alineación del logo y datos del pie de página."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/plantillas/Plantillas-pdf-ticket.md",
    manual_full_url: null
  },
  {
    id: "plantillas-preimpresos",
    path_patterns: [
      "/configurations/pdf_preprinted_templates"
    ],
    title: "Pre Impresos",
    summary_lines: [
      "Configura formatos especiales para hojas con plantillas previamente impresas en tu imprenta local."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/plantillas/Plantillas-pdf-pre-impresas.md",
    manual_full_url: null
  },
  {
    id: "avanzado-tareas",
    path_patterns: [
      "/tasks"
    ],
    title: "Tareas programadas",
    summary_lines: [
      "Las tareas programadas automatizan procesos como copias de seguridad (backups), validación de certificados y envíos masivos pendientes a SUNAT.",
      "Configura las horas de ejecución para evitar picos de uso del servidor."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuracion/tareas-programadas.md",
    manual_full_url: null
  },
  {
    id: "avanzado-offline",
    path_patterns: [
      "/offline-configurations"
    ],
    title: "Modo offline",
    summary_lines: [
      "Permite la facturación sin conexión activa configurando una URL de servidor local o de contingencia y su respectivo Token."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/avanzado/modo-offline.md",
    manual_full_url: null
  },
  {
    id: "avanzado-inventarios",
    path_patterns: [
      "/inventories/configuration"
    ],
    title: "Inventarios",
    summary_lines: [
      "Parámetros globales de almacén y stock: control de stock mínimo, permitir ventas sin stock, valorización de inventario, etc."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/avanzado/inventarios.md",
    manual_full_url: null
  },
  {
    id: "avanzado-numeracion",
    path_patterns: [
      "/establishments"
    ],
    title: "Numeración de facturación",
    summary_lines: [
      "La configuración de numeración y correlativos de tus comprobantes electrónicos ahora se gestiona directamente en la sección 'Series' de cada establecimiento."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/establishments",
    manual_full_url: null
  },
  {
    id: "visual-login",
    path_patterns: [
      "/login-page"
    ],
    title: "Visual: Login",
    summary_lines: [
      "Personaliza el diseño de la pantalla de inicio de sesión de tus usuarios.",
      "Cambia la posición del formulario, decide si mostrar el logo, agrega enlaces a redes sociales y sube una imagen de fondo a tu gusto."
    ],
    source_doc_repo_relative: "resources/docs/tenant/configuraciones/list-settings/visual/24-Visual-Login.md",
    manual_full_url: null
  },
  {
    id: "system-mozo-vendeya",
    path_patterns: [
      "/configurations/mozo",
      "/configurations/vendeya"
    ],
    title: "Configuración de Mozo y Vendeya",
    summary_lines: [
      "Personaliza el nombre de marca, logotipo y paleta de colores de las aplicaciones móviles Mozo (Restaurante) y Vendeya (Punto de Venta).",
      "Puedes alternar entre modo Claro/Oscuro y elegir entre paletas predeterminadas o códigos de color hexadecimales personalizados.",
      "Los cambios se sincronizan en tiempo real con las aplicaciones instaladas en los dispositivos móviles."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/configuracion/mozo.md",
    manual_full_url: null
  },
  {
    id: "system-extra-services",
    path_patterns: [
      "/extra-services"
    ],
    title: "Servicios Extras",
    summary_lines: [
      "Administra servicios y extensiones complementarias del sistema como el explorador interactivo de ApiDocs (Swagger / OpenAPI).",
      "Habilita o deshabilita la documentación de API para los clientes finales y solicita nuevos servicios adicionales."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/servicios-extra.md",
    manual_full_url: null
  },
  {
    id: "system-reports",
    path_patterns: [
      "/reports/list",
      "/reports/report-login-lockout",
      "/reports/user-not-change-password",
      "/accounting"
    ],
    title: "Reportes del Sistema",
    summary_lines: [
      "Centraliza los reportes de auditoría de seguridad y contabilidad de todas las empresas alojadas.",
      "Supervisa cuentas bloqueadas por intentos fallidos de login, usuarios con contraseñas desactualizadas y accede a la Vista Contable consolidada."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/reportes.md",
    manual_full_url: null
  },
  {
    id: "system-auto-update",
    path_patterns: [
      "/auto-update"
    ],
    title: "Actualización del Sistema",
    summary_lines: [
      "Actualizador guiado en dos pasos para mantener Facturador PRO 9 al día con las últimas mejoras y normativas de SUNAT.",
      "Paso 1: Valida tokens, conexión Git, permisos de escritura y repositorio.",
      "Paso 2: Permite seleccionar la rama o versión a desplegar y ejecutar migraciones automáticas para el Administrador y todas las empresas (tenants)."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/actualizacion.md",
    manual_full_url: null
  },
  {
    id: "system-storage-management",
    path_patterns: [
      "/storage-management"
    ],
    title: "Manejo de Almacenamiento",
    summary_lines: [
      "Monitorea el espacio en disco duro del servidor y el consumo de almacenamiento individual por cada empresa.",
      "Configura programaciones de limpieza automática (diaria, semanal o mensual) para depurar logs, archivos temporales y comprobantes antiguos."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/gestion-almacenamiento.md",
    manual_full_url: null
  },
  {
    id: "system-massive-invoice",
    path_patterns: [
      "/massive-invoice"
    ],
    title: "Facturación Masiva",
    summary_lines: [
      "Emisión de comprobantes de pago electrónicos en lote mediante carga de hojas de cálculo Excel.",
      "Descarga la plantilla estándar en Excel, completa los comprobantes y cárgalos para emitirlos masivamente ante SUNAT.",
      "Monitorea el estado de emisión y exporta los registros en cualquier momento."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/facturacion-masiva.md",
    manual_full_url: null
  },
  {
    id: "system-business-turns",
    path_patterns: [
      "/business-turns"
    ],
    title: "Giros de Negocio",
    summary_lines: [
      "Administra plantillas y perfiles comerciales por industria (Restaurante, Farmacia, Hotel, Comercio Básico, NRUS, etc.).",
      "Define qué módulos y aplicaciones especializadas se activan automáticamente al crear una nueva empresa según su giro comercial."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/giros-de-negocio.md",
    manual_full_url: null
  },
  {
    id: "system-plans",
    path_patterns: [
      "/plans"
    ],
    title: "Planes de Suscripción",
    summary_lines: [
      "Crea y administra los planes tarifarios para tus clientes.",
      "Configura límites de usuarios, comprobantes, sucursales, ventas mensuales y cupo de mensajes de WhatsApp.",
      "Preconfigura qué módulos y giros de negocio se asignan por defecto a cada plan."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/planes.md",
    manual_full_url: null
  },
  {
    id: "system-administrators",
    path_patterns: [
      "/admin-reseller/administrators",
      "/administrators"
    ],
    title: "Administradores y Resellers",
    summary_lines: [
      "Gestiona los usuarios que tienen acceso al Panel Central / Reseller.",
      "Configura permisos granulares por módulo, asigna empresas específicas y activa/desactiva el permiso de crear nuevos clientes."
    ],
    source_doc_repo_relative: "resources/docs/system/panel-admin/administradores.md",
    manual_full_url: null
  }
];
const manifest = {
  locale,
  version,
  topics
};
const ContextHelp_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  name: "ContextHelp",
  props: {
    configuration: {
      type: Object,
      required: false,
      default: () => ({})
    }
  },
  data() {
    return {
      manifest,
      popoverWidth: 340
    };
  },
  computed: {
    topic() {
      if (this.configuration && !this.configuration.enable_interactive_tours) {
        return null;
      }
      return this.resolveTopic(typeof window !== "undefined" ? window.location.pathname : "");
    }
  },
  methods: {
    normalizePath(pathname) {
      if (!pathname) {
        return "/";
      }
      const trimmed = pathname.replace(/\/+$/, "");
      return trimmed || "/";
    },
    resolveTopic(pathname) {
      const path = this.normalizePath(pathname);
      const topics2 = this.manifest.topics || [];
      let best = null;
      let bestLen = -1;
      topics2.forEach((topic) => {
        const patterns = topic.path_patterns || [];
        patterns.forEach((pattern) => {
          const pat = this.normalizePath(pattern);
          if (path === pat || path.startsWith(`${pat}/`)) {
            if (pat.length > bestLen) {
              best = topic;
              bestLen = pat.length;
            }
          }
        });
      });
      return best;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.topic ? _c("span", { staticClass: "context-help-wrap" }, [_c("el-popover", { attrs: { "placement": "bottom-end", "trigger": "click", "width": _vm.popoverWidth, "popper-class": "context-help-popover-wrap" } }, [_c("div", { staticClass: "context-help-popover" }, [_c("div", { staticClass: "context-help-popover__title" }, [_vm._v(_vm._s(_vm.topic.title))]), _c("ul", { staticClass: "context-help-popover__list" }, _vm._l(_vm.topic.summary_lines, function(line, idx) {
    return _c("li", { key: idx }, [_vm._v(_vm._s(line))]);
  }), 0), _vm.topic.source_doc_repo_relative && _vm.topic.source_doc_repo_relative.indexOf("(") !== 0 ? _c("p", { staticClass: "context-help-popover__source small text-muted mb-2" }, [_vm._v(" Fuente en repo de docs: " + _vm._s(_vm.topic.source_doc_repo_relative) + " ")]) : _vm._e(), _vm.topic.manual_full_url ? _c("a", { staticClass: "context-help-popover__link small", attrs: { "href": _vm.topic.manual_full_url, "target": "_blank", "rel": "noopener noreferrer" } }, [_vm._v(" Ver documentación completa ")]) : _vm._e()]), _c("button", { staticClass: "btn btn-link btn-sm context-help-trigger p-0 align-baseline", attrs: { "slot": "reference", "type": "button" }, slot: "reference" }, [_vm._v(" ¿Ayuda? ")])])], 1) : _vm._e();
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  null,
  null,
  null
);
const ContextHelp = __component__.exports;
export {
  ContextHelp as default
};
