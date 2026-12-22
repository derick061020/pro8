import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const _sfc_main = {
  prop: ["id"],
  computed: {
    ...mapState([
      "colors",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "CatItemSize",
      "extra_colors",
      "extra_CatItemUnitsPerPackage",
      "extra_CatItemMoldProperty",
      "extra_CatItemSize",
      "extra_CatItemUnitBusiness",
      "extra_CatItemStatus",
      "extra_CatItemPackageMeasurement",
      "extra_CatItemMoldCavity",
      "extra_CatItemProductFamily",
      "deb",
      "config"
    ])
  },
  data() {
    return {
      resource: "packaging",
      loading_submit: false,
      errors: {},
      item: {},
      color: [],
      supplies: {},
      form: {
        establishment_id: null,
        user_id: null,
        item_id: null,
        quantity: 0,
        number_packages: 0,
        observation: null,
        lot_code: null,
        item_extra_data: {
          color: null
        },
        item: {},
        date_start: null,
        time_start: null,
        date_end: null,
        time_end: null
      },
      loading_search: false,
      warehouses: [],
      precision: 2,
      establishments: [],
      items: [],
      machines: []
    };
  },
  created() {
    this.getTable();
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        id: this.id,
        establishment_id: null,
        user_id: null,
        item_id: null,
        quantity: 0,
        number_packages: 0,
        observation: null,
        lot_code: null,
        item_extra_data: {
          color: null
        },
        item: {},
        date_start: null,
        time_start: null,
        date_end: null,
        time_end: null
      };
      this.supplies = {};
    },
    getTable() {
      this.$http.get(`/${this.resource}/tables`).then((response) => {
        let data = response.data;
        this.items = data.items;
        this.$store.commit("setColors", data.colors);
        this.establishments = data.establishments;
      });
    },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      await this.$http.post(`/${this.resource}/search_items`, { "input": search }).then((response) => {
        this.items = response.data.items;
      });
      this.loading_search = false;
    },
    async submit() {
      if (this.form.quantity < 1) {
        return this.$message.error("La cantidad debe ser mayor a 0");
      }
      this.loading_submit = true;
      this.form.supplies = this.supplies;
      await this.$http.post(`/${this.resource}/create`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.initForm();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    changeItem() {
      let item = _.find(this.items, { "id": this.form.item_id });
      this.form.item_extra_data = {};
      this.form.item_extra_data.color = null;
      this.item = item;
      this.color = item.color;
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/packaging" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Embalaje ")]), _c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "remote": "", "id": "select-width", "placeholder": "Buscar", "popper-class": "el-select-items", "tabindex": "1" }, on: { "change": _vm.changeItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-tooltip", { key: option.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } })], 1);
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de Ficha")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": _vm.precision }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number_packages } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad de paquetes")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": _vm.precision }, model: { value: _vm.form.number_packages, callback: function($$v) {
    _vm.$set(_vm.form, "number_packages", $$v);
  }, expression: "form.number_packages" } }), _vm.errors.number_packages ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number_packages[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Lote ")]), _c("el-input", { attrs: { "placeholder": "Lote", "type": "text" }, model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.establishment_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_extra_data } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Color ")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.item_extra_data.color, callback: function($$v) {
    _vm.$set(_vm.form.item_extra_data, "color", $$v);
  }, expression: "form.item_extra_data.color" } }, _vm._l(_vm.color, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.item_extra_data ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_extra_data[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.packaging_collaborator } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Colaborador")]), _c("el-input", { attrs: { "type": "text", "value": "Colaborador" }, model: { value: _vm.form.packaging_collaborator, callback: function($$v) {
    _vm.$set(_vm.form, "packaging_collaborator", $$v);
  }, expression: "form.packaging_collaborator" } })], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comentario")]), _c("el-input", { model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } }), _vm.errors.observation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observation[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-6" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de inicio ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } }), _vm.errors.date_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_start[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de Inicio")]), _c("el-time-picker", { attrs: { "dusk": "time_start", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.time_start, callback: function($$v) {
    _vm.$set(_vm.form, "time_start", $$v);
  }, expression: "form.time_start" } }), _vm.errors.time_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_start[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-sm-12 col-md-6" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de Finalización ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } }), _vm.errors.date_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_end[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de finalización")]), _c("el-time-picker", { attrs: { "dusk": "time_end", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.time_end, callback: function($$v) {
    _vm.$set(_vm.form, "time_end", $$v);
  }, expression: "form.time_end" } }), _vm.errors.time_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_end[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "form-actions text-end mt-4" }, [_c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar ")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Zona de embalaje ")])])]);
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
