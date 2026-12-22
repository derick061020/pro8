import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const manual_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["configuration"],
  data() {
    return {
      activeName: "first",
      activeCollapses: []
    };
  },
  computed: {
    triggerCmd() {
      var _a;
      return ((_a = this.configuration) == null ? void 0 : _a.bot_trigger_command) || "/bot";
    },
    pauseCmd() {
      var _a;
      return ((_a = this.configuration) == null ? void 0 : _a.bot_pause_command) || "/p";
    },
    exitCmd() {
      var _a;
      return ((_a = this.configuration) == null ? void 0 : _a.bot_exit_command) || "/fin";
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "whatsapp-bot-manual" }, [_vm._m(0), _c("div", { staticClass: "card card-dashboard border tab-content-default row-new row-mx-0" }, [_c("div", { staticClass: "card-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Manual y alcances")])]), _c("section", { staticClass: "mt-3" }, [_c("h4", { staticClass: "manual-title" }, [_vm._v("Cómo se usa")]), _c("p", [_vm._v(" El vendedor conversa con el bot por WhatsApp desde el número conectado. Para iniciar una sesión escribe "), _c("code", [_vm._v(_vm._s(_vm.triggerCmd))]), _vm._v(". A partir de ese momento puede pedir productos, clientes, emitir comprobantes y reenviar PDFs en lenguaje natural. ")]), _c("p", [_c("strong", [_vm._v("Comandos disponibles:")])]), _c("ul", [_c("li", [_c("code", [_vm._v(_vm._s(_vm.triggerCmd))]), _vm._v(" — inicia o retoma la sesión.")]), _c("li", [_c("code", [_vm._v(_vm._s(_vm.exitCmd))]), _vm._v(" — cierra la sesión actual.")]), _c("li", [_c("code", [_vm._v(_vm._s(_vm.pauseCmd))]), _vm._v(" — pausa al bot (útil cuando el dueño quiere intervenir manualmente). Se retoma con "), _c("code", [_vm._v(_vm._s(_vm.triggerCmd))]), _vm._v(".")])]), _c("p", { staticClass: "text-muted" }, [_vm._v(" Cada sesión expira automáticamente tras 30 minutos sin actividad. Los comandos se pueden personalizar en "), _c("strong", [_vm._v("Comandos del bot")]), _vm._v(". ")])]), _c("el-collapse", { staticClass: "mt-4", model: { value: _vm.activeCollapses, callback: function($$v) {
    _vm.activeCollapses = $$v;
  }, expression: "activeCollapses" } }, [_c("el-collapse-item", { attrs: { "title": "Flujo para emitir un comprobante", "name": "flow" } }, [_c("ol", [_c("li", [_vm._v("El vendedor describe el pedido (ej. "), _c("em", [_vm._v('"hazme una boleta de 3 yogures para Juan Pérez"')]), _vm._v(").")]), _c("li", [_vm._v("El bot busca los productos en el catálogo real y arma un resumen con total e IGV.")]), _c("li", [_vm._v("Si el cliente no existe pero hay DNI, lo registra automáticamente vía RENIEC.")]), _c("li", [_vm._v("Pregunta si confirma. Solo emite si el vendedor responde afirmativamente.")]), _c("li", [_vm._v("Al confirmar, emite contra SUNAT y manda el PDF por el mismo chat.")])])]), _c("el-collapse-item", { attrs: { "name": "can" } }, [_c("template", { slot: "title" }, [_c("span", { staticClass: "text-success font-weight-bold" }, [_vm._v("Qué puede hacer")])]), _c("ul", [_c("li", [_vm._v("Consultar productos del catálogo con precio (IGV incluido) y stock.")]), _c("li", [_vm._v("Buscar clientes por nombre, DNI o RUC.")]), _c("li", [_vm._v("Registrar nuevos clientes desde RENIEC con solo el DNI.")]), _c("li", [_vm._v("Emitir boletas y facturas reales contra SUNAT.")]), _c("li", [_vm._v("Enviar el PDF del comprobante por WhatsApp después de emitir.")]), _c("li", [_vm._v("Listar comprobantes recientes y reenviar sus PDFs.")]), _c("li", [_vm._v("Consultar el estado SUNAT de cualquier comprobante.")]), _c("li", [_vm._v("Devolver datos del negocio (RUC, razón social).")])])], 2), _c("el-collapse-item", { attrs: { "name": "cannot" } }, [_c("template", { slot: "title" }, [_c("span", { staticClass: "text-danger font-weight-bold" }, [_vm._v("Qué no puede hacer")])]), _c("ul", [_c("li", [_vm._v("Atender a números que no estén en la lista de usuarios autorizados.")]), _c("li", [_vm._v("Emitir un comprobante sin que el vendedor confirme con un mensaje afirmativo.")]), _c("li", [_vm._v("Emitir si el vendedor no tiene una caja abierta (debe aperturarla primero).")]), _c("li", [_vm._v("Emitir factura si el cliente no tiene RUC.")]), _c("li", [_vm._v("Emitir boleta a consumidor final si el monto supera S/ 700 sin DNI del cliente.")]), _c("li", [_vm._v("Procesar mensajes en ráfaga del mismo usuario: solo atiende uno a la vez por número.")]), _c("li", [_vm._v("Detectar automáticamente cuando el dueño responde manualmente desde otra app: el vendedor debe escribir "), _c("code", [_vm._v(_vm._s(_vm.pauseCmd))]), _vm._v(" para pausar.")]), _c("li", [_vm._v("Modificar un comprobante después de emitido.")])])], 2), _c("el-collapse-item", { attrs: { "title": "Botones de la pantalla de configuración", "name": "buttons" } }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Cuando entras a "), _c("strong", [_vm._v("Configuración del Bot")]), _vm._v(" y la instancia ya está conectada (o desconectada), aparecen los siguientes botones de acción: ")]), _c("ul", [_c("li", [_c("strong", [_vm._v("Comprobar estado")]), _vm._v(" — consulta a la plataforma de mensajería el estado actual de la sesión y lo refresca en pantalla. No cambia nada, solo informa. Útil para verificar manualmente sin esperar el polling automático. ")]), _c("li", [_c("strong", [_vm._v("Reiniciar conexión")]), _vm._v(" "), _c("em", [_vm._v("(solo si está conectado)")]), _vm._v(" — reinicia la sesión activa de la instancia sin perder la vinculación con WhatsApp. Útil cuando el bot está abierto pero deja de responder. "), _c("strong", [_vm._v("No requiere escanear QR.")])]), _c("li", [_c("strong", [_vm._v("Reconectar instancia")]), _vm._v(" "), _c("em", [_vm._v("(solo si está desconectado)")]), _vm._v(" — vuelve a generar el código QR de la misma instancia para que escanees y recuperes la conexión con WhatsApp sin perder ni eliminar nada. ")]), _c("li", [_c("strong", [_vm._v("Renovar instancia")]), _vm._v(" — borra la instancia y la crea de nuevo con el mismo nombre y la misma configuración de webhook. Útil cuando la instancia está corrupta (por ejemplo, no manda ni recibe aunque esté en estado "), _c("code", [_vm._v("open")]), _vm._v("). "), _c("strong", [_vm._v("Requiere escanear el QR otra vez")]), _vm._v(" al final. ")]), _c("li", [_c("strong", [_vm._v("Conectar nuevo número")]), _vm._v(" — desconecta y elimina la instancia actual definitivamente. Te lleva al formulario inicial para que ingreses un nombre nuevo y escanees el QR de otro número. Úsalo cuando quieres cambiar el WhatsApp del bot a uno distinto. ")])]), _c("p", { staticClass: "text-muted small" }, [_vm._v(" Diferencia rápida: "), _c("strong", [_vm._v("Reiniciar")]), _vm._v(" no toca la sesión, "), _c("strong", [_vm._v("Reconectar")]), _vm._v(" solo regenera el QR, "), _c("strong", [_vm._v("Renovar")]), _vm._v(" recrea la instancia (mismo número), "), _c("strong", [_vm._v("Conectar nuevo número")]), _vm._v(" empieza de cero (otro número). ")])]), _c("el-collapse-item", { attrs: { "title": "Buenas prácticas", "name": "practices" } }, [_c("ul", [_c("li", [_vm._v("El vendedor debe aperturar su caja antes de empezar a emitir.")]), _c("li", [_vm._v("Al terminar el turno, cerrar la sesión con "), _c("code", [_vm._v(_vm._s(_vm.exitCmd))]), _vm._v(" para liberar recursos.")]), _c("li", [_vm._v('Si el bot responde "contacta con el administrador", revisa los logs del servidor.')]), _c("li", [_vm._v("Mantén la lista de usuarios autorizados sincronizada cuando cambien los teléfonos o se den de baja vendedores.")])])])], 1)], 1)], 1)], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Manual y alcances")])])])]);
}];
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
const manual = __component__.exports;
export {
  manual as default
};
