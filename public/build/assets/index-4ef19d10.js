import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    productType: {
      type: String,
      required: false,
      default: ""
    },
    resource: String,
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    },
    pharmacy: Boolean
  },
  data() {
    return {
      search: {
        column: null,
        value: null
      },
      columns: [],
      records: [],
      pagination: {},
      loading_submit: false,
      fromPharmacy: false,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    if (this.pharmacy !== void 0 && this.pharmacy === true) {
      this.fromPharmacy = true;
    }
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.$root.$refs.DataTable = this;
  },
  async mounted() {
    await this.getRecords();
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
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    getRecords() {
      this.loading_submit = true;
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
    getQueryParameters() {
      if (this.productType == "ZZ") {
        this.search.type = "ZZ";
      }
      if (this.productType == "PRODUCTS") {
        this.search.type = this.productType;
      }
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        isPharmacy: this.fromPharmacy,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    },
    getSearch() {
      return this.search;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_vm.applyFilter ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2" })]) : _vm._e()]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index2) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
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
  data() {
    return {
      resource: "reports/download-tray",
      form: {},
      loading_workers: false
    };
  },
  async created() {
  },
  methods: {
    clickDownload(id) {
      window.open(`/reports/download-tray/download/${id}`, "_blank");
    },
    async clickExecuteWorkers() {
      this.loading_workers = true;
      this.$message.info("Iniciando la ejecución de reportes atascados, por favor espere...");
      try {
        const response = await this.$http.post(`/${this.resource}/execute-workers`);
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$refs.datatable.getRecords();
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        let message = "Error inesperado";
        if (error.response && error.response.data && error.response.data.message) {
          message = error.response.data.message;
        }
        this.$message.error(message);
      } finally {
        this.loading_workers = false;
      }
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("el-button", { attrs: { "type": "success", "size": "small", "loading": _vm.loading_workers }, on: { "click": _vm.clickExecuteWorkers } }, [!_vm.loading_workers ? _c("i", { staticClass: "fa fa-play mr-1" }) : _vm._e(), _vm._v(" Ejecutar reportes pendientes ")])], 1)]), _c("div", { staticClass: "card mb-0 pt-2 pt-md-0 tab-content-default row-new" }, [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { ref: "datatable", attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", [_vm._v(_vm._s(row.format))]), _c("td", [_vm._v(_vm._s(row.date_init))]), _c("td", [_vm._v(_vm._s(row.date_end))]), _c("td", [_c("el-tag", { attrs: { "type": row.status_tag_type || "info", "size": "small" } }, [_vm._v(" " + _vm._s(row.status_description || row.status) + " ")])], 1), _c("td", [_vm._v(_vm._s(row.user))]), _c("td", [_vm._v(_vm._s(row.type))]), _c("td", { staticClass: "text-center" }, [row.file_name ? _c("el-button", { on: { "click": function($event) {
      return _vm.clickDownload(row.id);
    } } }, [_c("i", { class: row.format == "pdf" ? "fa fa-file-pdf" : "fa fa-file-excel" }), _c("span", { staticClass: "ms-1" }, [_vm._v("Descargar archivo")])]) : _vm._e()], 1)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", {}, [_vm._v("#")]), _c("th", {}, [_vm._v("Formato")]), _c("th", {}, [_vm._v("Fecha generación")]), _c("th", {}, [_vm._v("Fecha proceso completado")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Tipo")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descarga")])])])], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Bandeja de descargas ")])])]);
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
