import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { T as TotalsByItemForm } from "./totals_by_item-7790c71e.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const DataTableGuide_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  components: { TotalsByItemForm },
  props: {
    resource: String
  },
  data() {
    return {
      isVisible: false,
      filter_range: false,
      showDialog: false,
      loading_submit: false,
      items: [],
      all_items: [],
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
      web_platforms: [],
      customers: [],
      all_customers: [],
      users: [],
      all_users: [],
      form: {
        min: 1,
        max: 2
      },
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
  created() {
    this.initForm();
    this.initTotals();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
    await this.$http.post(`/${this.resource}/filter`).then((response) => {
      this.establishments = response.data.establishments;
      this.all_items = response.data.items;
      this.document_types = response.data.document_types;
      this.web_platforms = response.data.web_platforms;
      this.customers = response.data.customers || [];
      this.all_customers = this.customers;
      this.users = response.data.users || [];
      this.all_users = this.users;
    });
    await this.filterItems();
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
    clickTotalByItem() {
      this.showDialog = true;
    },
    changePersons() {
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading_search = true;
        this.$http.get(`/reports/data-table/persons/customers?input=${encodeURIComponent(input)}`).then((response) => {
          this.customers = response.data.persons || [];
          if (this.customers.length === 0) {
            this.filterCustomers();
          }
        }).catch(() => {
          this.filterCustomers();
        }).finally(() => {
          this.loading_search = false;
        });
      } else {
        this.filterCustomers();
      }
    },
    searchRemoteUsers(input) {
      if (input.length > 0) {
        const q = input.toLowerCase();
        this.users = (this.all_users || []).filter(
          (u) => (u.name || "").toLowerCase().includes(q)
        );
        if (this.users.length === 0) {
          this.filterUsers();
        }
      } else {
        this.filterUsers();
      }
    },
    searchRemoteItems(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${encodeURIComponent(input)}`;
        this.$http.get(`/reports/data-table/items/?${parameters}`).then((response) => {
          this.items = response.data.items;
          if (this.items.length == 0) {
            this.filterItems();
          }
        }).catch(() => {
          this.filterItems();
        }).finally(() => {
          this.loading_search = false;
        });
      } else {
        this.filterItems();
      }
    },
    filterCustomers() {
      this.customers = this.all_customers;
    },
    filterUsers() {
      this.users = this.all_users;
    },
    filterItems() {
      this.items = this.all_items;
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
        const contentType = response.headers && (response.headers["content-type"] || response.headers["Content-Type"]) || response.data.type || "";
        const looksLikeJsonHeader = contentType.includes("application/json") || contentType.includes("text/json");
        if (looksLikeJsonHeader || !contentType.includes("pdf") && !contentType.includes("sheet") && !contentType.includes("octet-stream")) {
          const text = await response.data.text();
          const trimmed = (text || "").trim();
          if (trimmed.startsWith("{")) {
            try {
              const data = JSON.parse(trimmed);
              if (data && (data.success !== void 0 || data.message)) {
                this.$message.success(
                  data.message || "El reporte se está procesando; revísalo en la bandeja de descargas."
                );
                return;
              }
            } catch (e) {
            }
          }
          response.data = new Blob([text], { type: mimeTypes[type] || contentType || "application/octet-stream" });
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
        establishment_id: null,
        customer_id: null,
        item_id: null,
        user_id: null,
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
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    async getRecordsByFilter() {
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getRecords() {
      let url = `/${this.resource}/records?${this.getQueryParameters()}`;
      return this.$http.get(url).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
        if (this.resource == "reports/sales")
          this.getTotals(response.data.data);
      });
    },
    getQueryParameters() {
      let param = {
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      };
      if (this.filter_range === false) {
        delete param.min;
        delete param.max;
      }
      return queryString.stringify(param);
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
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _c("div", { staticClass: "row" }, [_vm.isVisible ? _c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Clientes ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteCustomers, "clearable": "", "filterable": "", "placeholder": "Código interno o nombre", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changePersons }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Vendedores ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteUsers, "clearable": "", "filterable": "", "placeholder": "Código interno o nombre", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changePersons }, model: { value: _vm.form.user_id, callback: function($$v) {
    _vm.$set(_vm.form, "user_id", $$v);
  }, expression: "form.user_id" } }, _vm._l(_vm.users, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Productos ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "clearable": "", "filterable": "", "placeholder": "Código interno o nombre", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changePersons }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de envio")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "label": "Por mes", "value": "month" } }), _c("el-option", { key: "between_months", attrs: { "label": "Entre meses", "value": "between_months" } }), _c("el-option", { key: "date", attrs: { "label": "Por fecha", "value": "date" } }), _c("el-option", { key: "between_dates", attrs: { "label": "Entre fechas", "value": "between_dates" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsMonths, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", staticStyle: { "width": "100%" } }, [_vm._v("          ")]), _c("el-checkbox", { model: { value: _vm.filter_range, callback: function($$v) {
    _vm.filter_range = $$v;
  }, expression: "filter_range" } }, [_vm._v(" Filtra por numeración ")])], 1)]), _vm.filter_range ? _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Desde número ")]), _c("el-input-number", { attrs: { "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.min, callback: function($$v) {
    _vm.$set(_vm.form, "min", $$v);
  }, expression: "form.min" } })], 1)]) : _vm._e(), _vm.filter_range ? _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hasta número ")]), _c("el-input-number", { attrs: { "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.max, callback: function($$v) {
    _vm.$set(_vm.form, "max", $$v);
  }, expression: "form.max" } })], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12 col-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _vm.records.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")]), _c("el-button", { staticClass: "me-2", attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF ")]), _c("el-button", { attrs: { "icon": "el-icon-search", "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickTotalByItem();
  } } }, [_vm._v("Ver totales por producto ")])] : _vm._e()], 2)], 2), _c("div", { staticClass: "row mt-1 mb-4" })]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "index": _vm.customIndex(index2), "row": row });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])])]), _c("totals-by-item-form", { attrs: { "parameters": _vm.getQueryParameters(), "resource": "reports/guides", "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const DataTable = __component__$1.exports;
const _sfc_main = {
  components: { DataTable },
  props: ["configuration"],
  data() {
    return {
      resource: "reports/guides",
      form: {}
    };
  },
  async created() {
  },
  methods: {
    formatDate(date) {
      if (!date)
        return null;
      const parsedDate = moment(date);
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY") : null;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card mb-0 pt-2 pt-md-0 tab-content-default row-new" }, [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.dispatches.date_of_issue)) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.dispatches.customer_name) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.dispatches.customer_number))])]), _c("td", [_vm._v(_vm._s(row.dispatches.user_name))]), _c("td", [_vm._v(_vm._s(row.dispatches.number))]), _c("td", [_c("span", { staticClass: "badge bg-secondary text-white", class: {
      "bg-secondary": row.dispatches.state_type_id === "01",
      "bg-info": row.dispatches.state_type_id === "03",
      "bg-success": row.dispatches.state_type_id === "05",
      "bg-secondary": row.dispatches.state_type_id === "07",
      "bg-dark": row.dispatches.state_type_id === "09"
    } }, [_vm._v(" " + _vm._s(row.dispatches.state_type_description))])]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.dispatches.date_of_shipping)) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.dispatches.order_form_description) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.item.description) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.quantity) + " ")])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Vendedor")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-start" }, [_vm._v("Fecha Envío")]), _c("th", { staticClass: "text-center" }, [_vm._v("Orden de pedido")]), _c("th", { staticClass: "text-center" }, [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad")])])])], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Consulta de guías por producto ")])])]);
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
