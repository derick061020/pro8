import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      isVisible: false,
      loading_submit: false,
      records: [],
      establishments: [],
      pagination: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  async mounted() {
    await this.$http.get("/reports/stock-running-out/filter").then((response) => {
      this.establishments = response.data.establishments;
    });
    await this.getRecords();
  },
  methods: {
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    initForm() {
      this.form = {
        establishment_id: null
      };
    },
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    async getRecordsByFilter() {
      this.loading_submit = true;
      await this.getRecords();
      this.loading_submit = false;
    },
    getRecords() {
      return this.$http.get(`/reports/stock-running-out/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        ...this.form
      });
    },
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/reports/stock-running-out/${type}?${query}`, "_blank");
    },
    clickProvision() {
      window.open("/purchases/create");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_c("i", { staticClass: "fa fa-file-pdf" }), _vm._v(" Exportar PDF ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")])])]), _c("div", { staticClass: "card mb-0 pt-2 pt-md-0 tab-content-default row-new" }, [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { attrs: { "clearable": "" }, on: { "change": _vm.getRecords }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar")])], 1)]) : _vm._e(), _c("div", { staticClass: "table-responsive mt-3" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(_vm.customIndex(index2)))]), _c("td", [_vm._v(_vm._s(row.internal_id))]), _c("td", [_vm._v(_vm._s(row.product))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.stock))]), _c("td", [row.state_code == "01" ? _c("span", { staticClass: "badge bg-danger text-white" }, [_vm._v("Agotado")]) : _vm._e(), row.state_code == "02" ? _c("span", { staticClass: "badge bg-warning text-white" }, [_vm._v("Pocas unidades")]) : _vm._e()]), _c("td", [_vm._v(_vm._s(row.warehouse))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad m-1__2", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickProvision();
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17h-11v-14h-2" } }), _c("path", { attrs: { "d": "M6 5l14 1l-1 7h-13" } })])])])]);
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center", attrs: { "colspan": "7" } }, [_vm._v("No se encontraron registros.")])]) : _vm._e()], 2)]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Productos por Agotarse ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Cód. Interno")]), _c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Stock")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Almacén")]), _c("th", { staticClass: "text-center" }, [_vm._v("Aprovisionar")])])]);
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
