import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "accounting_ledger",
      errors: {},
      form: {},
      months: [],
      month_end: null
    };
  },
  async created() {
    await this.initForm();
    await this.$http.post(`/${this.resource}/record`).then((response) => {
      this.months = response.data.months;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.month_end = null;
    },
    clickDownload() {
      window.open(`${this.resource}/excel/?month_end=${this.month_end}`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/accounting_ledger" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-chart-histogram", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 3v18h18" } }), _c("path", { attrs: { "d": "M20 18v3" } }), _c("path", { attrs: { "d": "M16 16v5" } }), _c("path", { attrs: { "d": "M12 13v8" } }), _c("path", { attrs: { "d": "M8 16v5" } }), _c("path", { attrs: { "d": "M3 11c6 0 5 -5 9 -5s3 5 9 5" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 col-xs-12 col-md-6 col-lg-4 col-xl-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Consultar Registro")]), _c("el-select", { model: { value: _vm.month_end, callback: function($$v) {
    _vm.month_end = $$v;
  }, expression: "month_end" } }, _vm._l(_vm.months, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions pt-2" }, [_c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exporta Excel ")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Libro Mayor ")])])]);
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
const form = __component__.exports;
export {
  form as default
};
