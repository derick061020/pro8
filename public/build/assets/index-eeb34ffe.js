import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "search",
      errors: {},
      form: {},
      record: null,
      document_types: []
    };
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.document_types = response.data.document_types;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        document_type_id: "01",
        customer_number: null,
        series: null,
        number: null,
        total: null,
        date_of_issue: moment().format("YYYY-MM-DD")
      };
    },
    submit() {
      this.loading_submit = true;
      this.record = null;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.record = response.data.data;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_vm._m(1), _c("el-select", { model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_vm._m(2), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(3), _c("el-input", { attrs: { "maxlength": 4 }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_vm._m(4), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customer_number } }, [_vm._m(5), _c("el-input", { attrs: { "maxlength": 11 }, model: { value: _vm.form.customer_number, callback: function($$v) {
    _vm.$set(_vm.form, "customer_number", $$v);
  }, expression: "form.customer_number" } }), _vm.errors.customer_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total } }, [_vm._m(6), _c("el-input", { model: { value: _vm.form.total, callback: function($$v) {
    _vm.$set(_vm.form, "total", $$v);
  }, expression: "form.total" } }), _vm.errors.total ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2 mt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Buscar")])], 1)]), _vm.record ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(7), _c("tbody", [_c("tr", [_c("td", [_vm._v(_vm._s(_vm.record.customer))]), _c("td", [_vm._v(_vm._s(_vm.record.number))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.record.total))]), _c("td", { staticClass: "text-right" }, [_c("a", { attrs: { "href": _vm.record.download_xml } }, [_vm._v("XML")]), _c("a", { attrs: { "href": _vm.record.download_pdf } }, [_vm._v("PDF")]), _c("a", { attrs: { "href": _vm.record.download_cdr } }, [_vm._v("CDR")])])])])])]) : _vm._e()])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v(" Buscar comprobante electrónico ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Tipo Documento"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Fecha de emisión"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Serie"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Número"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Número Cliente (RUC/DNI/CE)"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label mt-2" }, [_vm._v("Monto total"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Número")]), _c("th", { staticClass: "text-right" }, [_vm._v("Total")]), _c("th", { staticClass: "text-right" }, [_vm._v("Descargas")])])]);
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
const index = __component__.exports;
export {
  index as default
};
