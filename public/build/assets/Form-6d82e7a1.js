import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "DispatchOriginAddressForm",
  props: ["showDialog", "recordId", "external", "establishmentId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "origin_addresses",
      errors: {},
      form: {},
      locations: []
    };
  },
  async created() {
    await this.getTables();
    this.initForm();
  },
  methods: {
    async getTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.locations = response.data.locations;
      });
    },
    filterLocation(node, keyword) {
      const label = node.label || "";
      return label.toUpperCase().indexOf(keyword.toUpperCase()) !== -1;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        country_id: "PE",
        location_id: [],
        address: null,
        is_default: 0,
        is_active: 1,
        establishment_code: "0000",
        establishment_id: this.establishmentId
      };
    },
    async create() {
      this.initForm();
      this.titleDialog = this.recordId ? "Editar dirección de partida" : "Nueva dirección de partida";
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    async submit() {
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
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { staticClass: "w-100", attrs: { "options": _vm.locations, "filterable": "", "filter-method": _vm.filterLocation }, model: { value: _vm.form.location_id, callback: function($$v) {
    _vm.$set(_vm.form, "location_id", $$v);
  }, expression: "form.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursal")]), _c("el-input", { model: { value: _vm.form.establishment_code, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_code", $$v);
  }, expression: "form.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const OriginAddressForm = __component__.exports;
export {
  OriginAddressForm as O
};
