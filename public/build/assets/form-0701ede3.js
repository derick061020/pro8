import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      loading_submit: false,
      resource: "company_accounts",
      errors: {},
      form: {}
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "")
        this.form = response.data.data;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        send_auto: true,
        stock: true,
        cron: true,
        id: null,
        subtotal_account: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total Soles")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_pen } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.total_pen, callback: function($$v) {
    _vm.$set(_vm.form, "total_pen", $$v);
  }, expression: "form.total_pen" } }), _vm.errors.total_pen ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_pen[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("IGV Soles")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.igv_pen } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.igv_pen, callback: function($$v) {
    _vm.$set(_vm.form, "igv_pen", $$v);
  }, expression: "form.igv_pen" } }), _vm.errors.igv_pen ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.igv_pen[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Subtotal Soles")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.subtotal_pen } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.subtotal_pen, callback: function($$v) {
    _vm.$set(_vm.form, "subtotal_pen", $$v);
  }, expression: "form.subtotal_pen" } }), _vm.errors.subtotal_pen ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.subtotal_pen[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total Dólares")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_usd } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.total_usd, callback: function($$v) {
    _vm.$set(_vm.form, "total_usd", $$v);
  }, expression: "form.total_usd" } }), _vm.errors.total_usd ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_usd[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("IGV Dólares")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.igv_usd } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.igv_usd, callback: function($$v) {
    _vm.$set(_vm.form, "igv_usd", $$v);
  }, expression: "form.igv_usd" } }), _vm.errors.igv_usd ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.igv_usd[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Subtotal Dólares")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.subtotal_usd } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.subtotal_usd, callback: function($$v) {
    _vm.$set(_vm.form, "subtotal_usd", $$v);
  }, expression: "form.subtotal_usd" } }), _vm.errors.subtotal_usd ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.subtotal_usd[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Exonerado")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exonerated } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.exonerated, callback: function($$v) {
    _vm.$set(_vm.form, "exonerated", $$v);
  }, expression: "form.exonerated" } }), _vm.errors.exonerated ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exonerated[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Inafecto")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unaffected } }, [_c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.unaffected, callback: function($$v) {
    _vm.$set(_vm.form, "unaffected", $$v);
  }, expression: "form.unaffected" } }), _vm.errors.unaffected ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unaffected[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Cuentas contables (Ventas) ")])])])]);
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
