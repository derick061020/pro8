import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const DataTableCustomers_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "resource",
    "customerId"
  ],
  data() {
    return {
      isVisible: false,
      loading_submit: false,
      persons: [],
      all_persons: [],
      loading_search: false,
      columns: [],
      records: [],
      headers: headers_token,
      document_types: [],
      pagination: {},
      search: {},
      totals: {},
      establishment: null,
      establishments: [],
      form: {},
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      pickerOptionsMonths: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM");
          return this.form.month_start > time;
        }
      },
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  computed: {},
  watch: {
    customerId: function(newVal, oldVal) {
      this.onLoadCustomer();
    }
  },
  created() {
    this.initForm();
    this.initTotals();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    if (this.customerId !== void 0) {
      this.onLoadCustomer();
    }
  },
  async mounted() {
    await this.$http.get(`/${this.resource}/filter`).then((response) => {
      this.establishments = response.data.establishments;
      this.all_persons = response.data.persons;
      this.document_types = response.data.document_types;
    });
    await this.filterPersons();
    this.form.type_person = "customers";
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    onLoadCustomer() {
      this.initForm();
      this.form.person_id = this.customerId;
      this.getRecordsByFilter();
    },
    changePersons() {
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
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/${type}/?${query}`, "_blank");
    },
    initForm() {
      this.form = {
        establishment_id: null,
        person_id: null,
        type_person: null,
        document_type_id: null,
        period: "month",
        date_start: hooks().format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD"),
        month_start: hooks().format("YYYY-MM"),
        month_end: hooks().format("YYYY-MM")
      };
    },
    initTotals() {
      this.totals = {
        acum_total_taxed: 0,
        acum_total_igv: 0,
        acum_total: 0,
        acum_total_exonerated: 0,
        acum_total_unaffected: 0,
        acum_total_free: 0,
        acum_total_taxed_usd: 0,
        acum_total_igv_usd: 0,
        acum_total_usd: 0
      };
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    async getRecordsByFilter() {
      if (!this.form.person_id) {
        return this.$message.error("Debe seleccionar un cliente");
      }
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
        if (this.resource == "reports/sales")
          this.getTotals(response.data.data);
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    changeDisabledMonths() {
      if (this.form.month_end < this.form.month_start) {
        this.form.month_end = this.form.month_start;
      }
    },
    changePeriod() {
      if (this.form.period === "month") {
        this.form.month_start = hooks().format("YYYY-MM");
        this.form.month_end = hooks().format("YYYY-MM");
      }
      if (this.form.period === "between_months") {
        this.form.month_start = hooks().startOf("year").format("YYYY-MM");
        this.form.month_end = hooks().endOf("year").format("YYYY-MM");
      }
      if (this.form.period === "date") {
        this.form.date_start = hooks().format("YYYY-MM-DD");
        this.form.date_end = hooks().format("YYYY-MM-DD");
      }
      if (this.form.period === "between_dates") {
        this.form.date_start = hooks().startOf("month").format("YYYY-MM-DD");
        this.form.date_end = hooks().endOf("month").format("YYYY-MM-DD");
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _c("div", { staticClass: "row" }, [_vm.isVisible ? _c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cliente")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "popper-class": "el-select-customers", "clearable": "", "placeholder": "Nombre o número de documento", "remote-method": _vm.searchRemotePersons, "loading": _vm.loading_search }, on: { "change": _vm.changePersons }, model: { value: _vm.form.person_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_id", $$v);
  }, expression: "form.person_id" } }, _vm._l(_vm.persons, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "value": "month", "label": "Por mes" } }), _c("el-option", { key: "between_months", attrs: { "value": "between_months", "label": "Entre meses" } }), _c("el-option", { key: "date", attrs: { "value": "date", "label": "Por fecha" } }), _c("el-option", { key: "between_dates", attrs: { "value": "between_dates", "label": "Entre fechas" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "type": "month", "picker-options": _vm.pickerOptionsMonths, "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": false }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "type": "date", "picker-options": _vm.pickerOptionsDates, "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": false }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar")]), _vm.records.length > 0 ? [_c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")])] : _vm._e()], 2)], 2), _c("div", { staticClass: "row mt-1 mb-4" })]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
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
const DataTable = __component__.exports;
export {
  DataTable as D
};
