import { m as mapActions, a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    extraquery: {
      type: Object,
      default: () => ({}),
      required: false
    },
    periods: {
      type: Array,
      default: () => [],
      required: false
    },
    productType: {
      type: String,
      required: false,
      default: ""
    },
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    },
    pharmacy: Boolean,
    hideFilter: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      planFilters: {
        q: null,
        // búsqueda por nombre/descripción
        frequency: null,
        // período/frecuencia
        status: null,
        // estado (true/false)
        trial: null
        // período de prueba (with/without)
      },
      originalFilters: {
        q: null,
        frequency: null,
        status: null,
        trial: null
      },
      records: [],
      pagination: {},
      isVisible: false,
      loading_submit: false,
      fromPharmacy: false,
      showLeftShadow: false,
      showRightShadow: false,
      searchTimeout: null
      // para el debounce
    };
  },
  created() {
    this.loadConfiguration();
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
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    getRecords() {
      this.loading_submit = true;
      let url = `/full_suscription/${this.resource}/records`;
      return this.$http.post(url, this.getQueryParameters()).then((response) => {
        this.records = response.data.data;
        this.$store.commit("setTableData", this.records);
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
      }).catch(() => {
      }).then(() => {
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      const queryParams = {
        page: this.pagination.current_page,
        limit: this.limit,
        isPharmacy: this.fromPharmacy
      };
      if (this.planFilters.q && this.planFilters.q.trim().length > 0) {
        queryParams.q = this.planFilters.q.trim();
      }
      if (this.planFilters.frequency && this.planFilters.frequency !== "") {
        queryParams.frequency = this.planFilters.frequency;
      }
      if (this.planFilters.status !== null && this.planFilters.status !== "") {
        queryParams.status = this.planFilters.status;
      }
      if (this.planFilters.trial && this.planFilters.trial !== "") {
        queryParams.trial = this.planFilters.trial;
      }
      return queryParams;
    },
    // Búsqueda con debounce (300ms)
    onSearchInput() {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
      this.searchTimeout = setTimeout(() => {
        this.applyFilters();
      }, 300);
    },
    // Aplicar filtros y recargar datos
    applyFilters() {
      this.pagination.current_page = 1;
      this.getRecords();
    },
    // Limpiar todos los filtros
    clearFilters() {
      this.planFilters = {
        q: null,
        frequency: null,
        status: null,
        trial: null
      };
      this.originalFilters = { ...this.planFilters };
      this.pagination.current_page = 1;
      this.getRecords();
    }
  },
  computed: {
    ...mapState([
      "config",
      "table_data",
      "resource"
    ]),
    hasActiveFilters() {
      return JSON.stringify(this.planFilters) !== JSON.stringify(this.originalFilters);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_vm.applyFilter && !_vm.hideFilter ? _c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12 filter-container" }, [_c("div", { staticClass: "btn-filter-content d-flex" }, [_c("el-button", { staticClass: "btn-show-filter mb-2 me-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _vm.hasActiveFilters ? _c("el-button", { staticClass: "mb-2", attrs: { "type": "secondary", "icon": "el-icon-refresh" }, on: { "click": _vm.clearFilters } }, [_vm._v(" Limpiar filtros ")]) : _vm._e()], 1), _vm.isVisible ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar plan...", "prefix-icon": "el-icon-search", "clearable": "" }, on: { "input": _vm.onSearchInput }, model: { value: _vm.planFilters.q, callback: function($$v) {
    _vm.$set(_vm.planFilters, "q", $$v);
  }, expression: "planFilters.q" } })], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Frecuencia", "clearable": "" }, on: { "change": _vm.applyFilters }, model: { value: _vm.planFilters.frequency, callback: function($$v) {
    _vm.$set(_vm.planFilters, "frequency", $$v);
  }, expression: "planFilters.frequency" } }, [_c("el-option", { attrs: { "label": "Todas", "value": "" } }), _vm._l(_vm.periods, function(period) {
    return _c("el-option", { key: period.id, attrs: { "label": period.name, "value": period.id } });
  })], 2)], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Estado", "clearable": "" }, on: { "change": _vm.applyFilters }, model: { value: _vm.planFilters.status, callback: function($$v) {
    _vm.$set(_vm.planFilters, "status", $$v);
  }, expression: "planFilters.status" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "" } }), _c("el-option", { attrs: { "label": "Activos", "value": true } }), _c("el-option", { attrs: { "label": "Inactivos", "value": false } })], 1)], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Período de Prueba", "clearable": "" }, on: { "change": _vm.applyFilters }, model: { value: _vm.planFilters.trial, callback: function($$v) {
    _vm.$set(_vm.planFilters, "trial", $$v);
  }, expression: "planFilters.trial" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "" } }), _c("el-option", { attrs: { "label": "Con Prueba", "value": "with" } }), _c("el-option", { attrs: { "label": "Sin Prueba", "value": "without" } })], 1)], 1)]) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.table_data, function(row, index) {
    return _vm._t("default", null, { "index": _vm.customIndex(index), "row": row });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])])])]);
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
