import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { T as TotalsByItemForm } from "./totals_by_item-7790c71e.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const DataTableOrderNotesConsolidated_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  components: {
    TotalsByItemForm
  },
  props: {
    resource: String
  },
  data() {
    return {
      showDialog: false,
      loading_submit: false,
      persons: [],
      all_persons: [],
      loading_search: false,
      columns: [],
      records: [],
      date_range_types: [],
      document_types: [],
      order_state_types: [],
      sellers: [],
      pagination: {},
      search: {},
      totals: {},
      establishment: null,
      form: {},
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      totals: 0,
      totals_amount: 0
    };
  },
  computed: {},
  created() {
    this.initForm();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
    await this.$http.get(`/${this.resource}/filter`).then((response) => {
      this.all_persons = response.data.persons;
      this.order_state_types = response.data.order_state_types;
      this.date_range_types = response.data.date_range_types;
      this.sellers = response.data.sellers;
      this.document_types = response.data.document_types;
    });
    await this.filterPersons();
    this.form.type_person = "customers";
  },
  methods: {
    clickTotalByItem() {
      this.showDialog = true;
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    changePersons() {
      this.form.seller_id = null;
      this.$eventHub.$emit("changeFilterColumn", "person");
    },
    changeSellers() {
      this.form.person_id = null;
      this.$eventHub.$emit("changeFilterColumn", "seller");
    },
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
    async clickDownload(type) {
      const mimeTypes = {
        excel: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        pdf: "application/pdf"
      };
      const extensions = {
        excel: "xlsx",
        pdf: "pdf"
      };
      const query = queryString.stringify({
        ...this.form
      });
      try {
        const response = await this.$http.get(
          `/${this.resource}/${type}/?${query}`,
          { responseType: "blob" }
        );
        if (response.data.type === "application/json") {
          const text = await response.data.text();
          const data = JSON.parse(text);
          this.$message.success(
            data.message || "El reporte se está procesando; revísalo en la bandeja de descargas."
          );
          return;
        }
        const blob = new Blob([response.data], { type: mimeTypes[type] || response.data.type });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Reporte_Consolidado_Items_${Date.now()}.${extensions[type] || "bin"}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => window.URL.revokeObjectURL(url), 1e4);
      } catch (error) {
        console.log(error);
        this.$message.error("Ocurrió un error al generar el reporte");
      }
    },
    initForm() {
      this.form = {
        person_id: null,
        document_type_id: null,
        date_range_type_id: "date_of_issue",
        order_state_type_id: "all_states",
        type_person: null,
        seller_id: null,
        date_start: hooks().startOf("month").format("YYYY-MM-DD"),
        date_end: hooks().endOf("month").format("YYYY-MM-DD")
      };
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    async getRecordsByFilter() {
      if (!this.form.person_id && !this.form.seller_id) {
        return this.$message.error("Debe seleccionar un cliente o vendedor");
      }
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getTotals() {
      this.totals = _.sumBy(this.records, (it) => parseFloat(it.item_quantity));
      this.totals_amount = _.sumBy(this.records, (it) => parseFloat(it.total));
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        if (this.resource == "reports/order-notes-consolidated") {
          this.records = _.orderBy(response.data.data, ["user"], ["asc"]);
        } else {
          this.records = response.data.data;
        }
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        if (response.data.totals !== void 0) {
          this.totals = response.data.totals;
          this.totals_amount = response.data.totals_amount;
        } else {
          this.getTotals();
        }
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-3 col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de rango ")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.date_range_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "date_range_type_id", $$v);
  }, expression: "form.date_range_type_id" } }, _vm._l(_vm.date_range_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1), _vm.resource != "reports/sales-consolidated" ? [_c("div", { staticClass: "col-lg-3 col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado ")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.order_state_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "order_state_type_id", $$v);
  }, expression: "form.order_state_type_id" } }, _vm._l(_vm.order_state_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)])] : [_c("div", { staticClass: "col-lg-3 col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo documento ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)])], _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cliente ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemotePersons, "clearable": "", "filterable": "", "placeholder": "Nombre o número de documento", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changePersons }, model: { value: _vm.form.person_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_id", $$v);
  }, expression: "form.person_id" } }, _vm._l(_vm.persons, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor ")]), _c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Nombre", "popper-class": "el-select-customers" }, on: { "change": _vm.changeSellers }, model: { value: _vm.form.seller_id, callback: function($$v) {
    _vm.$set(_vm.form, "seller_id", $$v);
  }, expression: "form.seller_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _vm.resource == "reports/order-notes-general" ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")])] : _vm._e(), _vm.records.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF ")])] : _vm._e(), _vm.resource == "reports/order-notes-consolidated" && _vm.records.length > 0 ? [_c("el-button", { attrs: { "icon": "el-icon-search", "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickTotalByItem();
  } } }, [_vm._v("Ver totales por producto ")])] : _vm._e()], 2)], 2), _c("div", { staticClass: "row mt-1 mb-4" })]), _vm.records.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "index": _vm.customIndex(index), "row": row });
  })], 2), _vm.resource == "reports/order-notes-consolidated" || _vm.resource == "reports/sales-consolidated" ? _c("tfoot", [_c("tr", [_c("td", { attrs: { "colspan": _vm.resource == "reports/order-notes-consolidated" ? 3 : 0 } }), _vm._m(0), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.totals))]), _c("td", { staticClass: "text-center" }, [_vm._v("S/ " + _vm._s(_vm.totals_amount))])])]) : _vm._e()]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])]) : _vm._e()]), _c("totals-by-item-form", { attrs: { "parameters": _vm.getQueryParameters(), "resource": "reports/order-notes-consolidated", "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("td", [_c("strong", [_vm._v("Total")])]);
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
const DataTable = __component__.exports;
export {
  DataTable as D
};
