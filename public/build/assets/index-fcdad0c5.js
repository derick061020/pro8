import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  data() {
    return {
      form: {
        theme_color: null,
        primary_color: null
      },
      loadingConfig: false,
      loadingSubmit: false
    };
  },
  created() {
    this.getData();
  },
  methods: {
    getData() {
      this.loadingConfig = true;
      this.$http.get("/app/configurations").then((response) => {
        this.form = response.data.data;
      }).finally(() => {
        this.loadingConfig = false;
      });
    },
    submit() {
      this.loadingSubmit = true;
      this.$http.post("/app/configurations", this.form).then((response) => {
        if (response.data.success) {
          this.$message.success("Configuración guardada correctamente");
        }
      }).catch(() => {
        this.$message.error("Error al guardar la configuración");
      }).finally(() => {
        this.loadingSubmit = false;
      });
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingConfig || _vm.loadingSubmit, expression: "loadingConfig || loadingSubmit" }] }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label d-block mb-1" }, [_vm._v("Tema de color")]), _c("el-select", { attrs: { "filterable": "", "clearable": "", "disabled": _vm.loadingSubmit, "popper-class": "el-select-currency" }, on: { "change": _vm.submit }, model: { value: _vm.form.theme_color, callback: function($$v) {
    _vm.$set(_vm.form, "theme_color", $$v);
  }, expression: "form.theme_color" } }, _vm._l([
    { id: "blue", description: "Predeterminado" },
    { id: "dark", description: "Oscuro" },
    { id: "red", description: "Rojizo" }
  ], function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-12 pt-3" }, [_vm._m(0), _c("el-color-picker", { staticClass: "w-100", attrs: { "size": "medium", "disabled": _vm.loadingSubmit }, on: { "change": _vm.submit }, model: { value: _vm.form.primary_color, callback: function($$v) {
    _vm.$set(_vm.form, "primary_color", $$v);
  }, expression: "form.primary_color" } })], 1)])]);
};
var _sfc_staticRenderFns$1 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label d-block mb-1" }, [_vm._v("Color principal "), _c("small", { staticClass: "badge badge-info" }, [_vm._v("Nueva versión")])]);
}];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const AppColorConfig = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_5fb3a118_lang = "";
const _sfc_main = {
  components: { AppColorConfig },
  data() {
    return {
      form: {},
      loading_submit: false,
      resource: "app/configurations",
      loading: false,
      showColorDialog: false,
      // Se sirve desde public/, no pasa por el bundle de Vite
      previewImage: "/images/mobile-app/preview.png"
    };
  },
  async created() {
    await this.initForm();
    await this.getRecord();
  },
  methods: {
    async getRecord() {
      this.loading = true;
      await this.$http.get(`/${this.resource}`).then((response) => {
        this.form = response.data.data;
      }).then(() => {
        this.loading = false;
      });
    },
    initForm() {
      this.form = {
        theme_color: "blue",
        card_color: "multicolored",
        header_waves: false,
        app_mode: "default",
        direct_send_documents_whatsapp: false
      };
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error);
        this.$message.error("Error al guardar la configuración");
        this.getRecord();
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/app/configuration" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-device-mobile", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14z" } }), _c("path", { attrs: { "d": "M11 4h2" } }), _c("path", { attrs: { "d": "M12 17v.01" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-sm btn-primary mt-2 me-2", on: { "click": function($event) {
    _vm.showColorDialog = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })])])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "short-div col-md-8" }, [_c("tenant-mobile-app-permissions"), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("h4", [_vm._v("Opciones de la app")]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label me-3" }, [_vm._v("Enviar comprobantes por WhatsApp")]), _c("el-switch", { attrs: { "active-text": "Sí", "inactive-text": "No", "disabled": _vm.loading_submit }, on: { "change": _vm.submit }, model: { value: _vm.form.direct_send_documents_whatsapp, callback: function($$v) {
    _vm.$set(_vm.form, "direct_send_documents_whatsapp", $$v);
  }, expression: "form.direct_send_documents_whatsapp" } }), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Muestra el botón de WhatsApp en los comprobantes de la app. Requiere QR Api habilitado y con un número conectado (Configuración → QR Api). Los usuarios verán el cambio al volver a iniciar sesión en la app. ")])], 1)])])], 1), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body text-center" }, [_c("img", { staticClass: "img-fluid app-preview-img", attrs: { "src": _vm.previewImage, "alt": "Vista previa de la app móvil" } })])])])]), _c("el-dialog", { attrs: { "title": "Gestionar color de la app", "visible": _vm.showColorDialog, "close-on-click-modal": false, "width": "420px" }, on: { "update:visible": function($event) {
    _vm.showColorDialog = $event;
  }, "close": _vm.getRecord } }, [_vm.showColorDialog ? _c("app-color-config") : _vm._e()], 1)], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" App Móvil")])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Configuración")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "5fb3a118",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
