import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "url",
    "apiKey",
    "configuration",
    "typeUser"
  ],
  data() {
    return {
      loading_submit: false,
      resource: "configurations/sale-notes",
      errors: {},
      form: {
        url: "",
        apiKey: "",
        send_data_to_other_server: false
      },
      activeName: "first"
    };
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  created() {
    this.$store.commit("setConfiguration", this.configuration);
    this.loadConfiguration();
    this.form.url = this.url;
    this.form.apiKey = this.apiKey;
    this.form.send_data_to_other_server = this.config.send_data_to_other_server;
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    canEdit: function() {
      return this.typeUser === "admin";
    },
    submit() {
      console.log("hola");
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.form = response.data;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card card-dashboard border tab-content-default row-new row-mx-0" }, [_c("div", { staticClass: "card-body" }, [[_vm.canEdit ? _c("div", [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Servidor De Destino")])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Url del servidor")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.url } }, [_c("el-input", { model: { value: _vm.form.url, callback: function($$v) {
    _vm.$set(_vm.form, "url", $$v);
  }, expression: "form.url" } }), _vm.errors.url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.url[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Api del servidor")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.apiKey } }, [_c("el-input", { model: { value: _vm.form.apiKey, callback: function($$v) {
    _vm.$set(_vm.form, "apiKey", $$v);
  }, expression: "form.apiKey" } }), _vm.errors.apiKey ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.apiKey[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Envio desde Nota de venta ")]), _c("div", { staticClass: "form-group transfer-data-table pt-3 ps-3 pb-2", class: { "has-danger": _vm.errors.send_data_to_other_server } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.send_data_to_other_server, callback: function($$v) {
    _vm.$set(_vm.form, "send_data_to_other_server", $$v);
  }, expression: "form.send_data_to_other_server" } }), _vm.errors.send_data_to_other_server ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.send_data_to_other_server[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("el-button", { staticClass: "pull-right btn-primary", on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)])])], 1)], 1) : _vm._e()]], 2)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Avanzado")])])])]);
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
const sale_notes = __component__.exports;
export {
  sale_notes as default
};
