import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./payment-destinations-65fab7a6.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const form_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "configuration",
    "establishments"
  ],
  components: {},
  computed: {
    ...mapState([
      "config",
      "mi_tienda_pe"
    ])
  },
  mixins: [paymentDestinations],
  data() {
    return {
      // establishments:[],
      series_order: [],
      series_document_ft: [],
      series_document_bt: [],
      payment_destinations: [],
      currency_types: [],
      headers: headers_token,
      showDialogTermsCondition: false,
      showDialogTermsConditionSales: false,
      showDialogAllowanceCharge: false,
      loading_submit: false,
      resource: "mi_tienda_pe",
      errors: {},
      form: {
        finances: {},
        visual: {},
        dispatches_address_text: false
      },
      affectation_igv_types: [],
      placeholder: "",
      activeName: "first"
    };
  },
  created() {
    this.$store.commit("setConfiguration", this.configuration);
    this.loadConfiguration();
    this.form = this.mi_tienda_pe;
    this.getData();
    this.form = this.mi_tienda_pe;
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
      this.form = this.mi_tienda_pe;
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/save`, this.form).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          if (data.configurationMiTienda !== void 0) {
            this.$message.success("Se han guardado los datos");
            this.$store.commit("setMiTiendaPe", data.configurationMiTienda);
          } else {
            this.$message.error(data.message);
          }
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    getData() {
      this.$http.post(`/${this.resource}/getdata`).then((response) => {
        let data = response.data;
        this.$store.commit("setMiTiendaPe", data.configurationMiTienda);
        this.form = this.mi_tienda_pe;
        data = data.data;
        this.series_order = data.series_order;
        this.series_document_ft = data.series_document_ft;
        this.series_document_bt = data.series_document_bt;
        this.payment_destinations = data.payment_destinations;
        this.currency_types = data.currency_types;
        this.form = this.mi_tienda_pe;
      });
    },
    getSeries() {
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        let data = response.data.data;
        this.series_order = data.series_order;
        this.series_document_ft = data.series_document_ft;
        this.series_document_bt = data.series_document_bt;
        this.payment_destinations = data.payment_destinations;
        this.currency_types = data.currency_types;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), [_c("el-tabs", { staticClass: "rounded", attrs: { "type": "border-card" }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { staticClass: "hola", attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Pedidos")]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 text-muted" }, [_vm._v(" Al importar los pedidos, se ajustara por defecto los siguientes elementos ")]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.getSeries }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.establishment_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Serie para Factura ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.series_document_ft_id, callback: function($$v) {
    _vm.$set(_vm.form, "series_document_ft_id", $$v);
  }, expression: "form.series_document_ft_id" } }, _vm._l(_vm.series_document_ft, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Serie para Boleta ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.series_document_bt_id, callback: function($$v) {
    _vm.$set(_vm.form, "series_document_bt_id", $$v);
  }, expression: "form.series_document_bt_id" } }, _vm._l(_vm.series_document_bt, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Destino de pago ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "", "disabled": _vm.destinationLockedForRow(_vm.form) }, on: { "change": function($event) {
    return _vm.onPaymentDestinationChange(_vm.form);
  } }, model: { value: _vm.form.payment_destination_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_destination_id", $$v);
  }, expression: "form.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(_vm.form), function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Moneda por defecto ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" ¿Generar automaticamente las Boleta/Factura? "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si esta activado, se generará automaticamente el documento", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.autogenerate } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.autogenerate, callback: function($$v) {
    _vm.$set(_vm.form, "autogenerate", $$v);
  }, expression: "form.autogenerate" } }), _vm.errors.autogenerate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.autogenerate[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 form-actions text-end mt-4" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_vm._v("Guardar ")])], 1)])])], 1)]], 2);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Avanzado")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("MiTienda.Pe")])])])]);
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
