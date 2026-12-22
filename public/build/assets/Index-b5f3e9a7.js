import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
const _sfc_main = {
  props: {
    configuration: {}
  },
  components: {
    // ModalAddEdit,
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  data() {
    return {
      items: [],
      total: 0,
      loading: false,
      form: {
        period: "month",
        user_type: null,
        user_id: []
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
      basePath: "/documentary-procedure/stadistic"
    };
  },
  created() {
    this.$store.commit("setConfiguration", this.configuration);
    this.loadConfiguration();
  },
  mounted() {
  },
  methods: {
    ...mapActions([
      "loadWorkers",
      "loadConfiguration",
      "loadStatusDocumentary"
    ]),
    onFilter() {
      this.loading = true;
      this.items = [];
      this.total = 0;
      this.$http.post(this.basePath, this.form).then((response) => {
        this.items = response.data.statistic;
        this.total = response.data.total;
      }).finally(() => {
        this.loading = false;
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
    },
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      delete query.user_id;
      delete query.document_type_id;
      window.open(`${this.basePath}/${type}/?${query}&user_id=${JSON.stringify(this.form.user_id)}`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/documentary-procedure/stadistic" } }, [_c("svg", { staticClass: "feather feather-folder", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" } })])])]), _vm._m(0), _vm._m(1)]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "label": "Por mes", "value": "month" } }), _c("el-option", { key: "between_months", attrs: { "label": "Entre meses", "value": "between_months" } }), _c("el-option", { key: "date", attrs: { "label": "Por fecha", "value": "date" } }), _c("el-option", { key: "between_dates", attrs: { "label": "Entre fechas", "value": "between_dates" } })], 1)], 1), _vm.form.period === "month" || _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes de")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, on: { "change": _vm.changeDisabledMonths }, model: { value: _vm.form.month_start, callback: function($$v) {
    _vm.$set(_vm.form, "month_start", $$v);
  }, expression: "form.month_start" } })], 1)] : _vm._e(), _vm.form.period === "between_months" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsMonths, "format": "MM/yyyy", "type": "month", "value-format": "yyyy-MM" }, model: { value: _vm.form.month_end, callback: function($$v) {
    _vm.$set(_vm.form, "month_end", $$v);
  }, expression: "form.month_end" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.pickerOptionsDates, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-12 mt-3", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { staticClass: "me-2", attrs: { "loading": _vm.loading, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_vm._v(" Buscar ")]), _vm.total > 0 ? _c("el-button", { attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v(" Exportar PDF ")]) : _vm._e()], 1)], 2), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("tbody", [_c("tr", _vm._l(_vm.items, function(item, index) {
    return _c("td", [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v(_vm._s(item.month))])])]), _c("tr", [_c("td", [_vm._v("Total: " + _vm._s(item.total))])]), _c("tr", [_c("td", [_vm._v("Completados: " + _vm._s(item.complete))])]), _c("tr", [_c("td", [_vm._v("En Proceso: " + _vm._s(item.process))])]), _c("tr", [_c("td", [_vm._v("Porcentaje tramitado: " + _vm._s(_vm._f("toDecimals")(item.complete * 100 / item.total)) + " ")])])])]);
  }), 0)])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Estadísticas de Trámites ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" })]);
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
const Index = __component__.exports;
export {
  Index as default
};
