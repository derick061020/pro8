import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["configuration"],
  created() {
    if (this.configuration) {
      this.form.bot_trigger_command = this.configuration.bot_trigger_command || "/bot";
      this.form.bot_pause_command = this.configuration.bot_pause_command || "/p";
      this.form.bot_exit_command = this.configuration.bot_exit_command || "/fin";
    }
  },
  data() {
    return {
      activeName: "first",
      form: {
        bot_trigger_command: "/bot",
        bot_pause_command: "/p",
        bot_exit_command: "/fin"
      },
      loading: false
    };
  },
  methods: {
    async submit() {
      this.loading = true;
      try {
        const { data } = await this.$http.post("/whatsapp-bot/commands", this.form);
        this.$message({
          message: data.message || "Comandos actualizados",
          type: data.success ? "success" : "error"
        });
      } catch (e) {
        this.$message({ message: "Error al guardar los comandos", type: "error" });
      } finally {
        this.loading = false;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card card-dashboard border tab-content-default row-new row-mx-0" }, [_c("div", { staticClass: "card-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Comandos del Bot")])]), _c("p", { staticClass: "text-muted mb-2 mt-2" }, [_vm._v(" Palabras que el vendedor escribirá en WhatsApp para controlar al bot. Pueden ser cualquier cosa: "), _c("code", [_vm._v("/bot")]), _vm._v(", "), _c("code", [_vm._v("qwe")]), _vm._v(", "), _c("code", [_vm._v("b+")]), _vm._v(", etc. Sin espacios, máximo 20 caracteres y deben ser distintos entre sí. ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Iniciar / retomar")]), _c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "/bot" }, model: { value: _vm.form.bot_trigger_command, callback: function($$v) {
    _vm.$set(_vm.form, "bot_trigger_command", $$v);
  }, expression: "form.bot_trigger_command" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("El vendedor lo usa para abrir una sesión.")])], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Pausar")]), _c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "/p" }, model: { value: _vm.form.bot_pause_command, callback: function($$v) {
    _vm.$set(_vm.form, "bot_pause_command", $$v);
  }, expression: "form.bot_pause_command" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Detiene al bot cuando el dueño quiere intervenir.")])], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cerrar sesión")]), _c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "/fin" }, model: { value: _vm.form.bot_exit_command, callback: function($$v) {
    _vm.$set(_vm.form, "bot_exit_command", $$v);
  }, expression: "form.bot_exit_command" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Termina la sesión actual.")])], 1)]), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("el-button", { staticClass: "pull-right btn-primary", attrs: { "loading": _vm.loading }, on: { "click": _vm.submit } }, [_vm._v(" Guardar ")])], 1)])])], 1)], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Comandos del Bot")])])])]);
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
const commands = __component__.exports;
export {
  commands as default
};
