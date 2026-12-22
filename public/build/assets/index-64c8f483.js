import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const _sfc_main = {
  props: ["configuration", "typeUser"],
  mixins: [deletable],
  components: {},
  computed: {
    ...mapState(["config"]),
    columnsComputed: function() {
      return this.columns;
    }
  },
  data() {
    return {
      isVisible: false,
      can_add_new_product: false,
      showDialog: false,
      loading_submit: false,
      showImportSetDialog: false,
      showImportSetIndividualDialog: false,
      showWarehousesDetail: false,
      resource: "production",
      recordId: null,
      form: {},
      warehousesDetail: [],
      // config: {},
      columns: {
        description: {
          title: "Descripción",
          visible: true
        },
        item_code: {
          title: "Cód. SUNAT",
          visible: false
        },
        /*
        purchase_unit_price: {
            title: 'P.Unitario (Compra)',
            visible: false
        },
        purchase_has_igv_description: {
            title: 'Tiene Igv (Compra)',
            visible: false
        },*/
        model: {
          title: "Modelo",
          visible: false
        }
        /*
                        brand: {
                            title: 'Marca',
                            visible: false
                        },
                        sanitary: {
                            title: 'N° Sanitario',
                            visible: false
                        },
                        cod_digemid: {
                            title: 'DIGEMID',
                            visible: false
                        },
        
                         */
      },
      pagination: {},
      records: [],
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
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    if (this.config.is_pharmacy !== true)
      ;
    this.initForm();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.getRecords();
  },
  mounted() {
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
    formatDateTime(dateTime) {
      if (!dateTime)
        return null;
      const parsedDate = hooks(dateTime, "YYYY-MM-DD HH:mm:ss");
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY h:mmA") : null;
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    ...mapActions(["loadConfiguration"]),
    initForm() {
      this.form = {
        period: "month",
        date_start: hooks().format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD"),
        month_start: hooks().format("YYYY-MM"),
        month_end: hooks().format("YYYY-MM")
      };
    },
    canCreateProduct() {
      if (this.typeUser === "admin") {
        this.can_add_new_product = true;
      } else if (this.typeUser === "seller") {
        if (this.config !== void 0 && this.config.seller_can_create_product !== void 0) {
          this.can_add_new_product = this.config.seller_can_create_product;
        }
      }
      return this.can_add_new_product;
    },
    clickImportSetIndividual() {
      this.showImportSetIndividualDialog = true;
    },
    clickWarehouseDetail(warehouses) {
      this.warehousesDetail = warehouses;
      this.showWarehousesDetail = true;
    },
    clickCreate(recordId = null) {
      window.location.href = `./${this.resource}/create`;
    },
    clickImportSet() {
      this.showImportSetDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDownloadPdf() {
      window.open(
        `/${this.resource}/pdf?${this.getQueryParameters()}`,
        "_blank"
      );
    },
    clickDownloadExcel() {
      window.open(
        `/${this.resource}/excel?${this.getQueryParameters()}`,
        "_blank"
      );
    },
    clickDownloadExcel2() {
      window.open(
        `/${this.resource}/excel2?${this.getQueryParameters()}`,
        "_blank"
      );
    },
    async getRecordsByFilter() {
      this.loading_submit = await true;
      await this.getRecords();
      this.loading_submit = await false;
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        form: JSON.stringify(this.form),
        limit: this.limit
      });
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
      }).catch((error) => {
      }).then(() => {
        this.loading_submit = false;
      });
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
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/production" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [[_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])]], 2)]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content mb-1" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _c("div", { staticClass: "row" }, [_vm.isVisible ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de envio")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "label": "Por mes", "value": "month" } }), _c("el-option", { key: "between_months", attrs: { "label": "Entre meses", "value": "between_months" } }), _c("el-option", { key: "date", attrs: { "label": "Por fecha", "value": "date" } }), _c("el-option", { key: "between_dates", attrs: { "label": "Entre fechas", "value": "between_dates" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsMonths, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-12 mt-4" }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _c("el-button", { staticClass: "me-2", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownloadExcel();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel (Productos fabricados) ")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownloadExcel2();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel (Productos en proceso) ")])], 1)], 2) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "col-12 p-t-20 table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v("000" + _vm._s(row.id))]), _c("td", [_vm._v(_vm._s(row.proccess_type))]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.date_start} ${row.time_start}`)) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.date_end} ${row.time_end}`)) + " ")]), _c("td", [_vm._v(_vm._s(row.production_collaborator))]), _c("td", [_vm._v(_vm._s(row.quantity))]), _c("td", [_vm._v(_vm._s(row.agreed))]), _c("td", [_vm._v(_vm._s(row.imperfect))]), _c("td", [row.machine && row.machine.name ? _c("div", [_vm._v(" " + _vm._s(row.machine.name) + " ")]) : _vm._e()]), _c("td", [_vm._v(_vm._s(row.lot_code))]), _c("td", [_vm._v(_vm._s(row.color))]), _c("td", [_vm._v(_vm._s(row.item_name))]), _c("td", [_vm._v(_vm._s(row.production_order))]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.mix_date_start} ${row.mix_time_start}`)) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.mix_date_end} ${row.mix_time_end}`)) + " ")]), _c("td", [_vm._v(_vm._s(row.mix_collaborator))]), _c("td", [_vm._v(_vm._s(row.comment))])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Productos Fabricados ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Número de Ficha")]), _c("th", [_vm._v("Cód. Interno")]), _c("th", [_vm._v("Tipo de proceso")]), _c("th", [_vm._v("Prod. F. de inicio")]), _c("th", [_vm._v("Prod. F. de Fin")]), _c("th", [_vm._v("Colaborador de producción")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Conformes")]), _c("th", [_vm._v("Defectuosas")]), _c("th", [_vm._v("Maquinaria")]), _c("th", [_vm._v("Lote")]), _c("th", [_vm._v("Color")]), _c("th", [_vm._v("Producto")]), _c("th", [_vm._v("Orden de Producción")]), _c("th", [_vm._v("Mez. F. de inicio")]), _c("th", [_vm._v("Mez. F. de Fin")]), _c("th", [_vm._v("Colaborador de mezcla")]), _c("th", [_vm._v("Comentario")])])]);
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
