import { q as queryString } from "./base-f17dfd72.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "currencies",
    "configuration"
  ],
  computed: {
    ...mapState([
      "config",
      "currencys"
    ])
  },
  data() {
    return {
      loading: false,
      loading_submit: false,
      title: null,
      resource: "account",
      error: {},
      form: {}
    };
  },
  created() {
    this.title = "Exportar reporte";
    this.$store.commit("setConfiguration", this.configuration);
    this.loadConfiguration();
  },
  mounted() {
    this.initForm();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    initForm() {
      this.errors = {};
      this.form = {
        month: moment().format("YYYY-MM"),
        type: "sale",
        add_state_type: false
      };
    },
    clickDownload() {
      this.loading_submit = true;
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/format/download?${query}`, "_blank");
      this.loading_submit = false;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "tab-content-default row-new" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/account/format" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-chart-histogram", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 3v18h18" } }), _c("path", { attrs: { "d": "M20 18v3" } }), _c("path", { attrs: { "d": "M16 16v5" } }), _c("path", { attrs: { "d": "M12 13v8" } }), _c("path", { attrs: { "d": "M8 16v5" } }), _c("path", { attrs: { "d": "M3 11c6 0 5 -5 9 -5s3 5 9 5" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, model: { value: _vm.form.month, callback: function($$v) {
    _vm.$set(_vm.form, "month", $$v);
  }, expression: "form.month" } })], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo")]), _c("el-select", { model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, [_c("el-option", { key: "sale", attrs: { "label": "Venta", "value": "sale" } }), _c("el-option", { key: "purchase", attrs: { "label": "Compra", "value": "purchase" } }), _c("el-option", { key: "garage-gll", attrs: { "label": "Venta (Grifo)", "value": "garage-gll" } })], 1)], 1), _vm.form.type == "sale" ? _c("div", { staticClass: "col-md-3" }, [_c("el-checkbox", { staticClass: "checkbox mt-4", model: { value: _vm.form.add_state_type, callback: function($$v) {
    _vm.$set(_vm.form, "add_state_type", $$v);
  }, expression: "form.add_state_type" } }, [_vm._v("Agregar columna estado - CPE ")])], 1) : _vm._e()])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { staticClass: "btn btn-primary btn-submit-default me-3 mb-3", attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload.apply(null, arguments);
  } } }, [_vm.loading_submit ? [_vm._v(" Generando... ")] : [_vm._v(" Generar ")]], 2)], 1)])]);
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
const format = __component__.exports;
export {
  format as default
};
