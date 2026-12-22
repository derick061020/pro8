import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  mixins: [searchDebounce],
  props: {
    productType: {
      type: String,
      required: false,
      default: ""
    },
    promotionType: {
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
    pharmacy: Boolean,
    reference: {
      type: String,
      default: "restaurant",
      required: false
    }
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
      isVisible: false,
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
    if (window.location && window.location.pathname === "/restaurant/promotions") {
      this.isVisible = true;
    }
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.$root.$refs.DataTable = this;
  },
  async mounted() {
    await this.$http.get(`/${this.resource}/columns`).then((response) => {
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
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    getRecords() {
      this.loading_submit = true;
      let endpoint = `/${this.resource}/records`;
      if (this.promotionType === "spots") {
        endpoint = "/restaurant/spot-list/records";
      }
      return this.$http.get(`${endpoint}?${this.getQueryParameters()}`).then((response) => {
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
      if (this.reference != "") {
        this.search.reference_number = this.reference;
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
  },
  computed: {
    showFilterToggleButton() {
      return !(window.location && window.location.pathname === "/restaurant/promotions");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12 filter-container" }, [_vm.showFilterToggleButton ? _c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1) : _vm._e(), _vm.applyFilter && _vm.isVisible ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2" }, [_c("div", { staticClass: "d-flex" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "width": "100px" } }, [_vm._v(" Filtrar por: ")]), _c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.changeClearInput }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_vm.search.column === "date_of_issue" || _vm.search.column === "date_of_due" || _vm.search.column === "date_of_payment" || _vm.search.column === "delivery_date" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.getRecords }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", $event);
  } }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2)]) : _vm._e()]), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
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
