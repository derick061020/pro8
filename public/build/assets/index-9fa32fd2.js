import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { q as queryString } from "./base-f17dfd72.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "item-lots",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        series: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar serie" : "Nueva serie";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data;
        });
      }
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-input", { model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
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
const ItemLotForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  mixins: [searchDebounce],
  components: { ItemLotForm },
  data() {
    return {
      title: null,
      showDialog: false,
      resource: "item-lots",
      recordId: null,
      search: {
        column: null,
        value: null
      },
      columns: [],
      records: [],
      pagination: {},
      isVisible: false,
      loading_submit: false,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  async mounted() {
    let column_resource = _.split(this.resource, "/");
    await this.$http.get(`/${_.head(column_resource)}/columns`).then((response) => {
      this.columns = response.data;
      this.search.column = _.head(Object.keys(this.columns));
    });
    await this.getRecords();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  created() {
    this.title = "Series";
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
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
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    getRecords() {
      this.loading_submit = true;
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
      }).catch((error) => {
      }).then(() => {
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    },
    clickExport() {
      let query = queryString.stringify({
        ...this.search
      });
      window.open(`/${this.resource}/export?${query}`, "_blank");
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/item-lots" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-category-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 4h6v6h-6z" } }), _c("path", { attrs: { "d": "M4 14h6v6h-6z" } }), _c("path", { attrs: { "d": "M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } }), _c("path", { attrs: { "d": "M7 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-success btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickExport();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12 filter-container" }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2" }, [_c("div", { staticClass: "d-flex" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "width": "100px" } }, [_vm._v(" Filtrar por: ")]), _c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.changeClearInput }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_vm.search.column == "date" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.getRecords }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", $event);
  } }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2)]) : _vm._e()]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(row.series))]), _c("td", [_vm._v(_vm._s(row.item_description))]), _c("td", [_vm._v(_vm._s(row.date))]), _c("td", [_vm._v(_vm._s(row.state))]), _c("td", [_vm._v(_vm._s(row.status))]), _c("td", { staticClass: "text-end" }, [!row.has_sale ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]) : _vm._e()])]);
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticStyle: { "border": "none", "padding": "0" }, attrs: { "colspan": "6" } }, [_c("empty-state", { attrs: { "message": "No hay series registradas" } })], 1)]) : _vm._e()], 2)]), _vm.records.length > 0 ? _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1) : _vm._e()])])])])]), _c("item-lot-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Serie")]), _c("th", [_vm._v("Producto")]), _c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Vendido")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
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
