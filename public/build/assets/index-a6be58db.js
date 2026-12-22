import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const _sfc_main = {
  data() {
    return {
      resource: "reports/massive-downloads",
      loading_submit: false,
      filter_range: false,
      type: "a4",
      form: {
        min: 1,
        max: 2
      },
      persons: [],
      series: [],
      sellers: [],
      all_persons: [],
      document_types: [],
      loading_search: false,
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      total: 0,
      init_search: false
    };
  },
  async mounted() {
    await this.$http.get(`/${this.resource}/filter`).then((response) => {
      this.all_persons = response.data.persons;
      this.document_types = response.data.document_types;
      this.sellers = response.data.sellers;
      this.series = response.data.series;
    });
    await this.filterPersons();
  },
  async created() {
    this.initForm();
  },
  methods: {
    searchRemotePersons(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.form.type_person = "customers";
        this.$http.get(`/reports/data-table/persons/${this.form.type_person}?${parameters}`).then((response) => {
          this.persons = response.data.persons;
          this.loading_search = false;
          if (this.persons.length == 0) {
            this.filterPersons();
          }
        });
      } else {
        this.filterPersons();
      }
    },
    filterPersons() {
      this.persons = this.all_persons;
    },
    changeSellers() {
      this.form.person_id = null;
      this.$eventHub.$emit("changeFilterColumn", "seller");
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    clickDownload(type) {
      let temp = this.form;
      if (this.type !== "pdf") {
        temp.height = this.type;
      }
      let param = queryString.stringify({
        form: JSON.stringify(temp)
      });
      this.$http.get(`/${this.resource}/${type}/?${param}`).then((response) => {
        if (response.data.success) {
          this.$message.success({
            message: response.data.message,
            duration: 5e3
          });
        }
      });
    },
    initForm() {
      this.form = {
        date_start: hooks().format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD"),
        document_types: ["01"],
        series: [],
        sellers: [],
        person_id: null,
        type_person: null,
        record_chunk: null
      };
    },
    getRecords() {
      this.loading_submit = true;
      this.init_search = true;
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.total = response.data.total;
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      let req = this.form;
      if (this.filter_range === false) {
        delete req.min;
        delete req.max;
      }
      return queryString.stringify({
        form: JSON.stringify(req)
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card mb-0 pt-2 pt-md-0 tab-content-default row-new" }, [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Clientes ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemotePersons, "clearable": "", "filterable": "", "placeholder": "Nombre o número de documento", "popper-class": "el-select-customers", "remote": "" }, model: { value: _vm.form.person_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_id", $$v);
  }, expression: "form.person_id" } }, _vm._l(_vm.persons, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de documento")]), _c("el-select", { attrs: { "collapse-tags": "", "multiple": "" }, model: { value: _vm.form.document_types, callback: function($$v) {
    _vm.$set(_vm.form, "document_types", $$v);
  }, expression: "form.document_types" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-3 col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.number, attrs: { "label": option.number, "value": option.number } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "", "multiple": "", "placeholder": "Nombre", "popper-class": "el-select-customers" }, on: { "change": _vm.changeSellers }, model: { value: _vm.form.sellers, callback: function($$v) {
    _vm.$set(_vm.form, "sellers", $$v);
  }, expression: "form.sellers" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Exportado ")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.type, callback: function($$v) {
    _vm.type = $$v;
  }, expression: "type" } }, [_c("el-option", { attrs: { "id": "a4", "label": "PDF A4", "value": "a4" } }), _c("el-option", { attrs: { "id": "ticket", "label": "Ticket PDF", "value": "ticket" } }), _c("el-option", { attrs: { "id": "a5", "label": "PDF A5", "value": "a5" } })], 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Registros "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Cantidad de documentos por cada pdf. Máximo 100 por lote para no exceder la memoria de php. El resultado se descarga en un zip", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "clearable": "", "default-first-option": "" }, model: { value: _vm.form.record_chunk, callback: function($$v) {
    _vm.$set(_vm.form, "record_chunk", $$v);
  }, expression: "form.record_chunk" } }, _vm._l([25, 50, 75, 100], function(record) {
    return _c("el-option", { key: record, attrs: { "label": record, "value": record } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("          ")]), _c("el-checkbox", { model: { value: _vm.filter_range, callback: function($$v) {
    _vm.filter_range = $$v;
  }, expression: "filter_range" } }, [_vm._v(" Filtra por Rango de comprobantes ")])], 1)]), _vm.filter_range ? _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Desde Comprobante ")]), _c("el-input-number", { attrs: { "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.min, callback: function($$v) {
    _vm.$set(_vm.form, "min", $$v);
  }, expression: "form.min" } })], 1)]) : _vm._e(), _vm.filter_range ? _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hasta el Comprobante ")]), _c("el-input-number", { attrs: { "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.max, callback: function($$v) {
    _vm.$set(_vm.form, "max", $$v);
  }, expression: "form.max" } })], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_vm._v("   ")]), _c("div", { staticClass: "col-md-6", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecords();
  } } }, [_vm._v("Buscar ")]), _vm.total > 0 ? [_c("el-button", { attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF ")])] : _vm._e()], 2), _c("div", { staticClass: "col-md-12 mt-3" }, [_vm.init_search ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_c("strong", [_vm._v("Se encontraron " + _vm._s(_vm.total) + " documento(s)")])])]) : _vm._e()])]), _c("div", { staticClass: "row mt-1 mb-4" })])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Descarga masiva de documentos ")])])]);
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
