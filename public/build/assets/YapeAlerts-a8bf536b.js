import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const _sfc_main = {
  name: "HotelYapeAlerts",
  data() {
    return {
      loading: false,
      ready: true,
      enabled: true,
      isAdmin: false,
      date: hooks().format("YYYY-MM-DD"),
      records: [],
      total: 0,
      pending: 0,
      webhook: "",
      timer: null
    };
  },
  mounted() {
    this.load();
    this.timer = setInterval(() => {
      if (!document.hidden && this.date === hooks().format("YYYY-MM-DD"))
        this.load(true);
    }, 15e3);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    async load(silent = false) {
      if (!silent)
        this.loading = true;
      try {
        const { data } = await this.$http.get("/hotels/yape/data", { params: { date: this.date } });
        this.ready = data.ready !== false;
        this.enabled = data.enabled !== false;
        this.records = data.records || [];
        this.total = data.total || 0;
        this.pending = data.pending || 0;
        this.isAdmin = !!data.is_admin;
        if (data.webhook)
          this.webhook = data.webhook;
      } catch (e) {
        if (!silent)
          this.$message.error("No se pudieron cargar los avisos.");
      } finally {
        this.loading = false;
      }
    },
    async check(row) {
      const { data } = await this.$http.post(`/hotels/yape/${row.id}/check`);
      if (data.success)
        this.load(true);
      else
        this.$message.error(data.message || "No se pudo marcar.");
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(this.webhook);
        this.$message.success("URL copiada");
      } catch (e) {
        this.$message.info(this.webhook);
      }
    },
    async test() {
      const { data } = await this.$http.post("/hotels/yape/test");
      if (data.success) {
        this.$message.success("Aviso de prueba creado: en unos segundos sale la notificación con sonido.");
        this.load(true);
      } else {
        this.$message.error(data.message || "No se pudo crear la prueba.");
      }
    },
    async regenerate() {
      try {
        await this.$confirm("La URL actual dejará de funcionar y tendrás que poner la nueva en MacroDroid. ¿Continuar?", "Cambiar URL", {
          confirmButtonText: "Sí, cambiar",
          cancelButtonText: "Cancelar",
          type: "warning"
        });
      } catch (e) {
        return;
      }
      const { data } = await this.$http.post("/hotels/yape/regenerate");
      if (data.success) {
        this.webhook = data.webhook;
        this.$message.success("URL cambiada. Ponla en MacroDroid.");
      } else {
        this.$message.error(data.message || "No se pudo cambiar.");
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card mb-3" }, [_c("div", { staticClass: "card-body" }, [!_vm.ready ? _c("div", { staticClass: "alert alert-warning mb-0" }, [_vm._v("Falta actualizar la base de datos de esta empresa.")]) : [!_vm.enabled ? _c("div", { staticClass: "alert alert-info" }, [_vm._v(" Los avisos están apagados en Configuración → Hotel → Avisos de Yape. Se siguen guardando, pero no suena el aviso. ")]) : _vm._e(), _c("div", { staticClass: "d-flex flex-wrap align-items-center mb-3", staticStyle: { "gap": "12px" } }, [_c("el-date-picker", { staticStyle: { "width": "170px" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.load }, model: { value: _vm.date, callback: function($$v) {
    _vm.date = $$v;
  }, expression: "date" } }), _c("el-button", { attrs: { "icon": "el-icon-refresh", "loading": _vm.loading }, on: { "click": _vm.load } }, [_vm._v("Actualizar")]), _c("div", { staticClass: "ms-auto text-end" }, [_c("div", { staticClass: "text-muted small" }, [_vm._v("Total recibido")]), _c("div", { staticClass: "h4 mb-0 text-success" }, [_vm._v("S/ " + _vm._s(Number(_vm.total).toFixed(2)))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.records.length) + " aviso(s) · " + _vm._s(_vm.pending) + " sin revisar")])])], 1), _c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "data": _vm.records, "empty-text": "Sin avisos este día", "size": "small" } }, [_c("el-table-column", { attrs: { "label": "Hora", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s((row.received_at || "").slice(11, 16)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Medio", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.app === "plin" ? "warning" : row.app === "prueba" ? "info" : "success" } }, [_vm._v(_vm._s(row.app === "plin" ? "Plin" : row.app === "prueba" ? "Prueba" : "Yape"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "De", "min-width": "180" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", [_vm._v(_vm._s(row.payer_name || "—"))]), _c("div", { staticClass: "text-muted small", attrs: { "title": row.text } }, [_vm._v(_vm._s(row.text))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Cód.", "width": "80", "prop": "code" } }), _c("el-table-column", { attrs: { "label": "Monto", "width": "110", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", [_vm._v("S/ " + _vm._s(Number(row.amount || 0).toFixed(2)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Revisado", "width": "190" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [row.checked ? _c("span", { staticClass: "text-success small" }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" " + _vm._s(row.checked_by || "") + " " + _vm._s(row.checked_at || ""))]) : _c("el-button", { attrs: { "size": "mini", "type": "primary", "plain": "" }, on: { "click": function($event) {
      return _vm.check(row);
    } } }, [_vm._v("Marcar revisado")])];
  } }]) })], 1)]], 2)]), _vm.isAdmin && _vm.ready ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("h5", { staticClass: "mb-2" }, [_vm._v("Configurar el celular que recibe los Yape")]), _vm._m(1), _c("div", { staticClass: "d-flex flex-wrap align-items-center", staticStyle: { "gap": "8px" } }, [_c("el-input", { staticStyle: { "max-width": "620px" }, attrs: { "value": _vm.webhook, "readonly": "" } }), _c("el-button", { attrs: { "icon": "el-icon-document-copy" }, on: { "click": _vm.copy } }, [_vm._v("Copiar URL")]), _c("el-button", { attrs: { "icon": "el-icon-bell" }, on: { "click": _vm.test } }, [_vm._v("Probar aviso")]), _c("el-button", { attrs: { "icon": "el-icon-refresh-right", "type": "danger", "plain": "" }, on: { "click": _vm.regenerate } }, [_vm._v("Cambiar URL")])], 1), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v('La URL es secreta: quien la tenga puede registrar avisos. Si se filtra, usa "Cambiar URL" y pon la nueva en MacroDroid. El aviso solo lee la notificación: no necesita tu clave de Yape.')])])]) : _vm._e()]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_vm._v("Avisos de Yape")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "mb-3 ps-3" }, [_c("li", [_vm._v("En el celular "), _c("b", [_vm._v("Android")]), _vm._v(" donde llegan los Yape, instala "), _c("b", [_vm._v("MacroDroid")]), _vm._v(" (gratis, Play Store).")]), _c("li", [_vm._v("Crea una macro → "), _c("b", [_vm._v("Disparador")]), _vm._v(": "), _c("i", [_vm._v("Notificación recibida")]), _vm._v(" → elige las apps "), _c("b", [_vm._v("Yape")]), _vm._v(' (y la del banco si usas Plin) → "Cualquier contenido".')]), _c("li", [_c("b", [_vm._v("Acción")]), _vm._v(": "), _c("i", [_vm._v("Solicitud HTTP")]), _vm._v(" → método "), _c("b", [_vm._v("POST")]), _vm._v(" → URL: la de abajo → Contenido (cuerpo) tipo "), _c("b", [_vm._v("JSON")]), _vm._v(": "), _c("pre", { staticClass: "mt-1 mb-1 p-2 bg-light border rounded small" }, [_vm._v('{"title": "[not_title]", "text": "[notification]", "app": "[not_app_name]"}')])]), _c("li", [_vm._v("Guarda la macro y en MacroDroid dale permiso de "), _c("b", [_vm._v("Acceso a notificaciones")]), _vm._v(" y quítale la optimización de batería.")]), _c("li", [_vm._v("Pide un Yape de prueba de S/ 1: aquí debe salir el aviso con sonido.")])]);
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
const YapeAlerts = __component__.exports;
export {
  YapeAlerts as default
};
