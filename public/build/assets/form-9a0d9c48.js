import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "DispatchTransportForm",
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "transports",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        plate_number: null,
        model: null,
        brand: null,
        is_default: false,
        is_active: true
      };
    },
    // Autocompleta marca y modelo con el resultado de la consulta de placa.
    searchPlate(data) {
      if (!data)
        return;
      if (data.plate_number)
        this.form.plate_number = data.plate_number;
      if (data.brand)
        this.form.brand = data.brand;
      if (data.model)
        this.form.model = data.model;
    },
    async create() {
      this.initForm();
      this.titleDialog = this.recordId ? "Editar Vehículo" : "Nuevo Vehículo";
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    async submit() {
      if (this.form.tuc) {
        this.form.tuc = this.form.tuc.toUpperCase();
        if (this.form.tuc.length < 10 || this.form.tuc.length > 15) {
          return this.$message.error("Certificado de habilitación vehicular debe ser alfanumérico de 10 a 15  caracteres");
        }
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$emit("success", response.data.id);
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.plate_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nro. de Placa "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "service_type": "placa", "dusk": "name" }, on: { "search": _vm.searchPlate }, model: { value: _vm.form.plate_number, callback: function($$v) {
    _vm.$set(_vm.form, "plate_number", $$v);
  }, expression: "form.plate_number" } }), _vm.errors.plate_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.plate_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.model } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modelo")]), _c("el-input", { model: { value: _vm.form.model, callback: function($$v) {
    _vm.$set(_vm.form, "model", $$v);
  }, expression: "form.model" } }), _vm.errors.model ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.model[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.brand } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Marca")]), _c("el-input", { model: { value: _vm.form.brand, callback: function($$v) {
    _vm.$set(_vm.form, "brand", $$v);
  }, expression: "form.brand" } }), _vm.errors.brand ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.brand[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", staticStyle: { "margin-top": "32px" } }, [_c("el-switch", { attrs: { "active-text": "Predeterminado", "inactive-text": "" }, model: { value: _vm.form.is_default, callback: function($$v) {
    _vm.$set(_vm.form, "is_default", $$v);
  }, expression: "form.is_default" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.tuc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Certificado de habilitación vehicular")]), _c("el-input", { model: { value: _vm.form.tuc, callback: function($$v) {
    _vm.$set(_vm.form, "tuc", $$v);
  }, expression: "form.tuc" } }), _vm.errors.tuc ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.tuc[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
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
const TransportForm = __component__.exports;
export {
  TransportForm as T
};
