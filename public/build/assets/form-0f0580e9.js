import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  prop: ["id"],
  computed: {},
  data() {
    return {
      resource: "production",
      loading_submit: false,
      errors: {},
      item: {},
      supplies: {},
      form: {
        items: [],
        informative: false,
        item_extra_data: {
          color: null
        }
      },
      loading_search: false,
      warehouses: [],
      precision: 2,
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
        item_id: null,
        warehouse_id: null,
        quantity: 0,
        informative: false,
        agreed: 0,
        imperfect: 0,
        lot_code: null,
        item_extra_data: {
          color: null
        }
      };
      this.supplies = {};
    },
    getTable() {
      this.$http.get(`/${this.resource}/tables`).then((response) => {
        let data = response.data;
        this.warehouses = data.warehouses;
        this.items = data.items;
        this.machines = data.machines;
      });
    },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      await this.$http.post(`/${this.resource}/search_items`, { "search": search }).then((response) => {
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
          window.location.href = "/production";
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
      this.supplies = item.supplies;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/production" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "remote": "" }, on: { "change": _vm.changeItem }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": _vm.precision }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_transaction_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo traslado")]), _c("el-input", { attrs: { "readonly": "", "type": "text", "value": "Ingreso de producción" } })], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de Ficha")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.comment } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comentario")]), _c("el-input", { model: { value: _vm.form.comment, callback: function($$v) {
    _vm.$set(_vm.form, "comment", $$v);
  }, expression: "form.comment" } }), _vm.errors.comment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.comment[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.production_order } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Orden de producción")]), _c("el-input", { attrs: { "placeholder": "Orden de producción", "type": "text" }, model: { value: _vm.form.production_order, callback: function($$v) {
    _vm.$set(_vm.form, "production_order", $$v);
  }, expression: "form.production_order" } }), _vm.errors.production_order ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.production_order[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.machine_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Maquina ")]), _c("el-select", { model: { value: _vm.form.machine_id, callback: function($$v) {
    _vm.$set(_vm.form, "machine_id", $$v);
  }, expression: "form.machine_id" } }, _vm._l(_vm.machines, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.machine_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.machine_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Lote ")]), _c("el-input", { attrs: { "placeholder": "Lote", "type": "text" }, model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.agreed } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Conformes ")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": _vm.precision }, model: { value: _vm.form.agreed, callback: function($$v) {
    _vm.$set(_vm.form, "agreed", $$v);
  }, expression: "form.agreed" } }), _vm.errors.agreed ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.agreed[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.imperfect } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Defectuosos ")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": _vm.precision }, model: { value: _vm.form.imperfect, callback: function($$v) {
    _vm.$set(_vm.form, "imperfect", $$v);
  }, expression: "form.imperfect" } }), _vm.errors.imperfect ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.imperfect[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3 col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_extra_data } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Color ")]), _c("el-select", { attrs: { "disable": _vm.item === void 0 || _vm.item.colors === void 0 || _vm.item.colors.length < 1, "filterable": "" }, model: { value: _vm.form.item_extra_data.color, callback: function($$v) {
    _vm.$set(_vm.form.item_extra_data, "color", $$v);
  }, expression: "form.item_extra_data.color" } }, _vm._l(_vm.item.colors, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.color_name, "value": option.id } });
  }), 1), _vm.errors.item_extra_data ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_extra_data[0]) } }) : _vm._e()], 1)]), _vm._m(1), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de inicio ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } }), _vm.errors.date_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_start[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de Inicio")]), _c("el-time-picker", { attrs: { "dusk": "time_start", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.time_start, callback: function($$v) {
    _vm.$set(_vm.form, "time_start", $$v);
  }, expression: "form.time_start" } }), _vm.errors.time_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_start[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de Finalización ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } }), _vm.errors.date_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_end[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de finalización")]), _c("el-time-picker", { attrs: { "dusk": "time_end", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.time_end, callback: function($$v) {
    _vm.$set(_vm.form, "time_end", $$v);
  }, expression: "form.time_end" } }), _vm.errors.time_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_end[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.production_collaborator } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Colaborador de producción")]), _c("el-input", { attrs: { "type": "text", "value": "Colaborador de produccion" }, model: { value: _vm.form.production_collaborator, callback: function($$v) {
    _vm.$set(_vm.form, "production_collaborator", $$v);
  }, expression: "form.production_collaborator" } })], 1)]), _vm._m(2), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mix_date_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de inicio ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.mix_date_start, callback: function($$v) {
    _vm.$set(_vm.form, "mix_date_start", $$v);
  }, expression: "form.mix_date_start" } }), _vm.errors.mix_date_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mix_date_start[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mix_time_start } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de Inicio")]), _c("el-time-picker", { attrs: { "dusk": "time_start", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.mix_time_start, callback: function($$v) {
    _vm.$set(_vm.form, "mix_time_start", $$v);
  }, expression: "form.mix_time_start" } }), _vm.errors.mix_time_start ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mix_time_start[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mix_date_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de Finalización ")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.mix_date_end, callback: function($$v) {
    _vm.$set(_vm.form, "mix_date_end", $$v);
  }, expression: "form.mix_date_end" } }), _vm.errors.mix_date_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mix_date_end[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mix_time_end } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de finalización")]), _c("el-time-picker", { attrs: { "dusk": "time_end", "placeholder": "Seleccionar", "value-format": "HH:mm:ss" }, model: { value: _vm.form.mix_time_end, callback: function($$v) {
    _vm.$set(_vm.form, "mix_time_end", $$v);
  }, expression: "form.mix_time_end" } }), _vm.errors.mix_time_end ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.mix_time_end[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-sm-12 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.mix_collaborator } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Colaborador de Mezcla")]), _c("el-input", { attrs: { "type": "text", "value": "Colaborador de Mezcla" }, model: { value: _vm.form.mix_collaborator, callback: function($$v) {
    _vm.$set(_vm.form, "mix_collaborator", $$v);
  }, expression: "form.mix_collaborator" } })], 1)]), _c("div", { staticClass: "col-sm-12 col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ficha Informativa "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "No se contabilizará el stock", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.informative } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.informative, callback: function($$v) {
    _vm.$set(_vm.form, "informative", $$v);
  }, expression: "form.informative" } }), _vm.errors.informative ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.informative[0]) } }) : _vm._e()], 1)]), _vm.form.informative ? _c("div", { staticClass: "col-sm-12 col-md-9" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.proccess_type } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Tipo de proceso ")]), _c("el-input", { model: { value: _vm.form.proccess_type, callback: function($$v) {
    _vm.$set(_vm.form, "proccess_type", $$v);
  }, expression: "form.proccess_type" } }), _vm.errors.proccess_type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.proccess_type[0]) } }) : _vm._e()], 1)]) : _vm._e()])]), _c("div", { staticClass: "form-actions text-end mt-4" }, [_c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar ")])], 1), _vm.supplies.length > 0 ? _c("div", { staticClass: "col-12 col-md-12 mt-3" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Lista de materiales")]), _c("div", { staticClass: "col-md-12 mt-3 table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(3), _c("tbody", _vm._l(_vm.supplies, function(row) {
    return _c("tr", [_c("th", [_vm._v(_vm._s(row.individual_item.description))]), _c("th", [_c("el-input-number", { attrs: { "min": 0.01, "step": 1 }, model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1), _c("th", [_c("el-select", { attrs: { "filterable": "" }, model: { value: row.warehouse_id, callback: function($$v) {
      _vm.$set(row, "warehouse_id", $$v);
    }, expression: "row.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1)]);
  }), 0)])])]) : _vm._e()])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nuevo Producto Fabricado ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 mt-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producción ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 mt-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mezcla ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Cantidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Almacen")])])]);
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
