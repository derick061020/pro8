import "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const DataTableValidateDocuments_vue_vue_type_style_index_0_lang = "";
const _sfc_main$2 = {
  props: {
    resource: String
  },
  data() {
    return {
      loading_submit: false,
      columns: [],
      records: [],
      customers: [],
      document_types: [],
      state_types: [],
      pagination: {},
      errors: {},
      search: {},
      all_series: [],
      series: [],
      see_more: false,
      showLeftShadow: false,
      showRightShadow: false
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
    await this.$http.get(`/${this.resource}/data_table`).then((response) => {
      this.document_types = response.data.document_types;
      this.all_series = response.data.series;
      this.search.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDocumentType();
    });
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
    clickRegularizeDocuments() {
      this.$confirm("¿Desea actualizar el estado de los documentos con los ubicados en SUNAT?", "Regularizar documentos", {
        confirmButtonText: "Regularizar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.$eventHub.$emit("valueLoadingRegularize", true);
        this.$http.post(`/${this.resource}/regularize`, this.search).then((response) => {
          if (response.data.success) {
            this.$eventHub.$emit("successRegularize", response.data);
            this.getRecordsByFilter();
          } else {
            this.$message.error(response.data.message);
          }
        }).catch((error) => {
          if (error.response.status === 500) {
            this.$message.error("Error al intentar regularizar");
          } else {
            console.log(error.response.data.message);
          }
        }).then(() => {
          this.$eventHub.$emit("valueLoadingRegularize", false);
        });
      }).catch((error) => {
        console.log(error);
      });
    },
    clickSeeMore() {
      this.see_more = this.see_more ? false : true;
    },
    initForm() {
      this.search = {
        document_type_id: null,
        series: null,
        start_number: null,
        end_number: null
      };
    },
    changeDocumentType() {
      this.filterSeries();
    },
    async filterSeries() {
      this.search.series = null;
      this.series = await _.filter(this.all_series, { "document_type_id": this.search.document_type_id });
      this.search.series = this.series.length > 0 ? this.series[0].number : null;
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
      this.$eventHub.$emit("valueLoading", true);
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        if (response.data.hasOwnProperty("success")) {
          if (!response.data.success) {
            this.loading_submit = false;
            return this.$message.error(response.data.message);
          }
        }
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.loading_submit = false;
        this.$eventHub.$emit("valueLoading", false);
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
    },
    cleanInputs() {
      this.initForm();
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_vm._m(0), _c("el-select", { attrs: { "popper-class": "el-select-document_type", "filterable": "" }, on: { "change": _vm.changeDocumentType }, model: { value: _vm.search.document_type_id, callback: function($$v) {
    _vm.$set(_vm.search, "document_type_id", $$v);
  }, expression: "search.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(1), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.search.series, callback: function($$v) {
    _vm.$set(_vm.search, "series", $$v);
  }, expression: "search.series" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.number, attrs: { "value": option.number, "label": option.number } });
  }), 1), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.start_number } }, [_vm._m(2), _c("el-input", { attrs: { "placeholder": "Ingresar" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.search.start_number, callback: function($$v) {
    _vm.$set(_vm.search, "start_number", $$v);
  }, expression: "search.start_number" } }), _vm.errors.start_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.start_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-md-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número final")]), _c("el-input", { attrs: { "placeholder": "Ingresar" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.search.end_number, callback: function($$v) {
    _vm.$set(_vm.search, "end_number", $$v);
  }, expression: "search.end_number" } })], 1)]), _c("div", { staticClass: "col-12 d-flex mt-4" }, [_c("el-button", { staticClass: "me-2", attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-check" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Validar documentos")]), _c("el-button", { staticClass: "me-2", attrs: { "type": "info", "icon": "el-icon-delete" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cleanInputs.apply(null, arguments);
  } } }, [_vm._v("Limpiar ")]), _vm.records.length > 0 ? [_c("el-button", { attrs: { "type": "danger", "icon": "el-icon-edit" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickRegularizeDocuments.apply(null, arguments);
  } } }, [_vm._v("Regularizar documentos")])] : _vm._e()], 2)]), _c("div", { staticClass: "row mt-1 mb-3" })]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index2) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]);
};
var _sfc_staticRenderFns$2 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número inicial"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const DataTable = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "data"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "documents",
      form: {}
    };
  },
  created() {
  },
  mounted() {
  },
  methods: {
    create() {
    },
    clickClose() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "70%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "append-to-body": "" }, on: { "open": _vm.create } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-12" }, [void 0, _c("el-alert", { attrs: { "title": _vm.data.message, "type": "success", "show-icon": "" } })], 2)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-hover" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Comprobante")]), _c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado sistema")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado Sunat")]), _c("th", { staticClass: "text-center" }, [_vm._v("¿Estado actualizado?")])])]), _c("tbody", _vm._l(_vm.data.data, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(row.number_full))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.initial_state))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.final_state))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.updated ? "SI" : "NO"))])]);
  }), 0)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)]);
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
const DocumentResults = __component__$1.exports;
const _sfc_main = {
  components: { DataTable, DocumentResults },
  data() {
    return {
      showDialogVoided: false,
      showImportDialog: false,
      resource: "reports/validate-documents",
      recordId: null,
      showDialogOptions: false,
      showDialogPayments: false,
      loading_submit: false,
      loading_text: "Validando documentos electrónicos...",
      showDialogResults: false,
      data: {}
    };
  },
  created() {
    this.events();
  },
  methods: {
    events() {
      this.$eventHub.$on("valueLoading", (loading) => {
        this.loading_text = "Validando documentos electrónicos...";
        this.loading_submit = loading;
      });
      this.$eventHub.$on("valueLoadingRegularize", (loading) => {
        this.loading_text = "Regularizando documentos electrónicos...";
        this.loading_submit = loading;
      });
      this.$eventHub.$on("successRegularize", (data) => {
        this.openResult(data);
      });
    },
    openResult(data) {
      this.data = data;
      this.showDialogResults = true;
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Validador de documentos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Los comprobantes se deben haber generado en entorno producción", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }], staticClass: "card mb-0 tab-content-default row-new", attrs: { "element-loading-text": _vm.loading_text } }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", [_vm._v(_vm._s(row.soap_type_description))]), _c("td", [_vm._v(_vm._s(row.number)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.document_type_description) } }), _c("br"), row.affected_document ? _c("small", { domProps: { "textContent": _vm._s(row.affected_document) } }) : _vm._e()]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", [_vm._v(_vm._s(row.customer_name)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.customer_number) } })]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.code))]), _c("td", [_c("span", { staticClass: "badge bg-secondary text-white", class: { "bg-danger": row.state_type_id === "11", "bg-warning": row.state_type_id === "13", "bg-secondary": row.state_type_id === "01", "bg-info": row.state_type_id === "03", "bg-success": row.state_type_id === "05", "bg-secondary": row.state_type_id === "07", "bg-dark": row.state_type_id === "09" } }, [_vm._v(_vm._s(row.state_type_description))])]), _c("td", [_c("span", { staticClass: "badge bg-secondary text-white", class: {
      "bg-danger": row.sunat_state_type_id === "11",
      "bg-warning": row.sunat_state_type_id === "13",
      "bg-secondary": row.sunat_state_type_id === "01",
      "bg-info": row.sunat_state_type_id === "03",
      "bg-success": row.sunat_state_type_id === "05",
      "bg-secondary": row.sunat_state_type_id === "07",
      "bg-dark": row.sunat_state_type_id === "09"
    } }, [_vm._v(" " + _vm._s(row.sunat_state_type_description) + " ")]), row.cdr_in_system !== null && row.cdr_in_system !== void 0 ? [_c("br"), row.cdr_in_system ? _c("small", { staticClass: "text-success" }, [_vm._v("CDR aceptado en el sistema")]) : _c("small", { staticClass: "text-danger" }, [_vm._v("Sin CDR aceptado en el sistema")])] : _vm._e()], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Entorno")]), _c("th", [_vm._v("Comprobante")]), _c("th", { staticClass: "text-center" }, [_vm._v("F. Emisión")]), _c("th", [_vm._v("Cliente")]), _c("th", { staticClass: "text-center" }, [_vm._v("Código")]), _c("th", [_vm._v("Estado sistema")]), _c("th", [_vm._v("Estado Sunat")])]), _c("tr")])], 1), _c("document-results", { attrs: { "showDialog": _vm.showDialogResults, "data": _vm.data }, on: { "update:showDialog": function($event) {
    _vm.showDialogResults = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogResults = $event;
  } } })], 1)]);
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
const index = __component__.exports;
export {
  index as default
};
