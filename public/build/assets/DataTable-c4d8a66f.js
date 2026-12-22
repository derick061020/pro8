import { q as queryString } from "./base-f17dfd72.js";
import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const DataTable_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  mixins: [searchDebounce],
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
    pharmacy: Boolean,
    restaurant: Boolean,
    ecommerce: Boolean,
    sortField: {
      type: String,
      default: "id"
    },
    sortDirection: {
      type: String,
      default: "desc"
    },
    showProductFilter: {
      type: Boolean,
      default: false,
      required: false
    },
    searchPlaceholder: {
      type: String,
      default: "",
      required: false
    },
    filterLabel: {
      type: String,
      default: "Listar productos",
      required: false
    },
    filterPlaceholder: {
      type: String,
      default: "Filtrar productos",
      required: false
    },
    filterEnabledLabel: {
      type: String,
      default: "Habilitados",
      required: false
    },
    filterDisabledLabel: {
      type: String,
      default: "Inhabilitados",
      required: false
    },
    customListColumns: {
      type: Object,
      required: false,
      default: null
    },
    extraFilters: {
      type: Object,
      default: () => ({})
    },
    statusOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      search: {
        column: null,
        value: null,
        list_value: "all"
      },
      stock_filter: "all",
      columns: [],
      records: [],
      pagination: {},
      isVisible: false,
      loading_submit: false,
      fromPharmacy: false,
      fromRestaurant: false,
      fromEcommerce: false,
      list_columns: {
        all: "Todos",
        visible: "Visibles",
        hidden: "Ocultos"
      },
      currentSort: {
        field: this.sortField,
        direction: this.sortDirection
      },
      showLeftShadow: false,
      showRightShadow: false,
      showDisabledValue: "all",
      warehouse_id: "all",
      warehouses: [],
      status_order_filter: null
    };
  },
  computed: {
    hasColumnChoice() {
      return Object.keys(this.columns || {}).length > 1;
    },
    showRestaurantStock() {
      return this.search.list_value === "with_supplies";
    },
    showWarehouseFilter() {
      return this.resource === "inventory" && window.location.pathname === "/inventory";
    },
    showStockFilter() {
      return this.resource === "inventory" && window.location.pathname === "/inventory";
    },
    showStatusFilter() {
      return this.resource === "orders";
    }
  },
  created() {
    if (this.pharmacy !== void 0 && this.pharmacy === true) {
      this.fromPharmacy = true;
    }
    if (this.ecommerce !== void 0 && this.ecommerce === true) {
      this.fromEcommerce = true;
    }
    if (this.restaurant !== void 0 && this.restaurant === true) {
      this.fromRestaurant = true;
    }
    if (this.customListColumns) {
      this.list_columns = this.customListColumns;
    }
    const storedShowDisabled = localStorage.getItem(this.getShowDisabledStorageKey());
    if (["all", "enabled", "disabled"].includes(storedShowDisabled)) {
      this.showDisabledValue = storedShowDisabled;
    }
    const storedListValue = localStorage.getItem(this.getListValueStorageKey());
    if (storedListValue && Object.prototype.hasOwnProperty.call(this.list_columns, storedListValue)) {
      this.search.list_value = storedListValue;
    }
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.$root.$refs.DataTable = this;
  },
  async mounted() {
    let column_resource = _.split(this.resource, "/");
    await this.$http.get(`/${_.head(column_resource)}/columns`).then((response) => {
      this.columns = response.data;
      this.search.column = _.head(Object.keys(this.columns));
    });
    if (this.resource === "inventory" && window.location.pathname === "/inventory") {
      await this.loadWarehouses();
    }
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
    handleListValueChange() {
      localStorage.setItem(this.getListValueStorageKey(), this.search.list_value);
      this.getRecords();
    },
    handleShowDisabledChange() {
      localStorage.setItem(this.getShowDisabledStorageKey(), this.showDisabledValue);
      this.getRecords();
    },
    getShowDisabledStorageKey() {
      const resourceKey = this.resource || "resource";
      const typeKey = this.productType || "type";
      return `datatable_show_disabled:${resourceKey}:${typeKey}`;
    },
    getListValueStorageKey() {
      const resourceKey = this.resource || "resource";
      const typeKey = this.productType || "type";
      return `datatable_list_value:${resourceKey}:${typeKey}`;
    },
    async loadWarehouses() {
      try {
        const response = await this.$http.get("/inventory/tables");
        if (response.data && response.data.warehouses) {
          this.warehouses = response.data.warehouses;
        }
      } catch (error) {
        console.error("Error al cargar almacenes:", error);
      }
    },
    handleWarehouseChange() {
      this.getRecords();
    },
    handleStockChange() {
      this.getRecords();
    },
    handleStatusOrderChange() {
      this.getRecords();
    },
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
      const request_id = this.records_request_id = (this.records_request_id || 0) + 1;
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        if (request_id !== this.records_request_id)
          return;
        this.records = response.data.data;
        if (this.fromEcommerce) {
          this.records = response.data.data.filter((r) => !r.parent_item_id);
        }
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
        this.$emit("records-changed", this.records);
      }).catch((error) => {
      }).then(() => {
        if (request_id === this.records_request_id) {
          this.loading_submit = false;
        }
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
        isRestaurant: this.fromRestaurant,
        isEcommerce: this.fromEcommerce,
        sort_field: this.currentSort.field,
        sort_direction: this.currentSort.direction,
        show_disabled: this.showDisabledValue,
        warehouse_id: this.warehouse_id,
        stock_filter: this.stock_filter,
        ...this.extraFilters,
        status_order_id: this.status_order_filter || void 0,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    },
    getSearch() {
      return this.search;
    },
    async methodVisibleAllProduct() {
      let response = await this.$http.post(`/${this.resource}/visibleMassive`, {
        resource: this.fromRestaurant ? "restaurant" : "ecommerce"
      });
      if (response.status === 200 && response.data.success !== false) {
        this.$message.success(response.data.message);
        this.getRecords();
      } else {
        this.$message.error(response.data.message);
      }
    },
    handleSort(field) {
      if (this.currentSort.field === field) {
        if (this.currentSort.direction === "asc") {
          this.currentSort.direction = "desc";
        } else if (this.currentSort.direction === "desc" && field === "description") {
          this.currentSort.field = "id";
          this.currentSort.direction = "desc";
        } else {
          this.currentSort.direction = "asc";
        }
      } else {
        this.currentSort.field = field;
        this.currentSort.direction = "asc";
      }
      this.$emit("sort-change", this.currentSort);
      this.getRecords();
    }
  },
  watch: {
    // Si el componente cambia de resource/tipo, recargar preferencia
    resource() {
      const storedShowDisabled = localStorage.getItem(this.getShowDisabledStorageKey());
      this.showDisabledValue = ["all", "enabled", "disabled"].includes(storedShowDisabled) ? storedShowDisabled : "all";
      const storedListValue = localStorage.getItem(this.getListValueStorageKey());
      this.search.list_value = storedListValue && Object.prototype.hasOwnProperty.call(this.list_columns, storedListValue) ? storedListValue : "all";
    },
    productType() {
      const storedShowDisabled = localStorage.getItem(this.getShowDisabledStorageKey());
      this.showDisabledValue = ["all", "enabled", "disabled"].includes(storedShowDisabled) ? storedShowDisabled : "all";
      const storedListValue = localStorage.getItem(this.getListValueStorageKey());
      this.search.list_value = storedListValue && Object.prototype.hasOwnProperty.call(this.list_columns, storedListValue) ? storedListValue : "all";
    },
    showDisabled(newVal) {
      if (newVal) {
        this.getRecords();
      }
    },
    sortField(newVal) {
      this.currentSort.field = newVal;
    },
    sortDirection(newVal) {
      this.currentSort.direction = newVal;
    },
    extraFilters: {
      handler() {
        this.getRecords();
      },
      deep: true
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "filter-container", class: {
    "col-md-12 col-lg-12 col-xl-12": !_vm.fromEcommerce && !_vm.fromRestaurant,
    "col-md-6 col-lg-6 col-xl-6": _vm.fromEcommerce || _vm.fromRestaurant
  } }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.applyFilter && _vm.isVisible ? _c("div", { staticClass: "row filter-content m-0" }, [_vm.hasColumnChoice || !_vm.searchPlaceholder ? _c("div", { staticClass: "col-12 pb-3" }, [_vm._v("Filtrar por:")]) : _vm._e(), _vm.hasColumnChoice ? _c("div", { staticClass: "col-sm-12 pb-2", class: {
    "col-lg-3 col-md-3": !_vm.fromEcommerce && !_vm.fromRestaurant,
    "col-md-6 col-lg-6": _vm.fromEcommerce || _vm.fromRestaurant
  } }, [_c("div", { staticClass: "d-flex" }, [_c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.changeClearInput }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "col-sm-12 pb-2", class: {
    "col-lg-3 col-md-3": _vm.hasColumnChoice && !_vm.fromEcommerce && !_vm.fromRestaurant,
    "col-lg-6 col-md-6": !_vm.hasColumnChoice && !_vm.fromEcommerce && !_vm.fromRestaurant,
    "col-md-5 col-lg-5": _vm.fromEcommerce || _vm.fromRestaurant
  } }, [_vm.search.column === "date_of_issue" || _vm.search.column === "date_of_due" || _vm.search.column === "date_of_payment" || _vm.search.column === "delivery_date" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.getRecords }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticClass: "datatable-search-input", staticStyle: { "width": "100%" }, attrs: { "placeholder": _vm.searchPlaceholder || "Buscar", "prefix-icon": "el-icon-search", "maxlength": 200 }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", $event);
  } }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2), _vm.showProductFilter ? _c("div", { staticClass: "col-lg-4 col-md-5 col-sm-12 pb-2 d-flex align-items-center justify-content-lg-end ms-auto" }, [_c("div", { staticClass: "datatable-product-filter" }, [_c("span", { staticClass: "datatable-filter-label", attrs: { "title": _vm.filterLabel } }, [_vm._v(_vm._s(_vm.filterLabel))]), _c("el-select", { staticClass: "datatable-filter-select", attrs: { "placeholder": _vm.filterPlaceholder, "size": "small" }, on: { "change": _vm.handleShowDisabledChange }, model: { value: _vm.showDisabledValue, callback: function($$v) {
    _vm.showDisabledValue = $$v;
  }, expression: "showDisabledValue" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "all" } }), _c("el-option", { attrs: { "label": _vm.filterEnabledLabel, "value": "enabled" } }), _c("el-option", { attrs: { "label": _vm.filterDisabledLabel, "value": "disabled" } })], 1)], 1)]) : _vm._e(), _vm.showStockFilter ? _c("div", { staticClass: "col-lg-3 col-md-3 col-sm-12 pb-2 d-flex" }, [_c("div", { staticClass: "d-flex align-items-center me-2 text-nowrap" }, [_vm._v(" Stock: ")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "placeholder": "Seleccionar" }, on: { "change": _vm.handleStockChange }, model: { value: _vm.stock_filter, callback: function($$v) {
    _vm.stock_filter = $$v;
  }, expression: "stock_filter" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "all" } }), _c("el-option", { attrs: { "label": "Stock > 0", "value": "positive" } }), _c("el-option", { attrs: { "label": "Stock < 0", "value": "negative" } }), _c("el-option", { attrs: { "label": "Stock = 0", "value": "zero" } }), _c("el-option", { attrs: { "label": "0 < Stock <= Stock min", "value": "min_alert" } }), _c("el-option", { attrs: { "label": "Stock > Stock min", "value": "safe" } })], 1)], 1) : _vm._e(), _vm.showStatusFilter ? _c("div", { staticClass: "col-lg-3 col-md-3 col-sm-12 pb-2 d-flex" }, [_c("div", { staticClass: "d-flex align-items-center me-2 text-nowrap" }, [_vm._v(" Estado: ")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, on: { "change": _vm.handleStatusOrderChange }, model: { value: _vm.status_order_filter, callback: function($$v) {
    _vm.status_order_filter = $$v;
  }, expression: "status_order_filter" } }, _vm._l(_vm.statusOptions, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.description, "value": item.id } });
  }), 1)], 1) : _vm._e(), _vm.showWarehouseFilter ? _c("div", { staticClass: "col-lg-3 col-md-3 col-sm-12 pb-2 d-flex ms-auto" }, [_c("div", { staticClass: "d-flex align-items-center me-2 text-nowrap" }, [_vm._v(" Almacén: ")]), _c("el-select", { attrs: { "size": "small", "placeholder": "Seleccionar" }, on: { "change": _vm.handleWarehouseChange }, model: { value: _vm.warehouse_id, callback: function($$v) {
    _vm.warehouse_id = $$v;
  }, expression: "warehouse_id" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "all" } }), _vm._l(_vm.warehouses, function(warehouse) {
    return _c("el-option", { key: warehouse.id, attrs: { "label": warehouse.description, "value": warehouse.id } });
  })], 2)], 1) : _vm._e()]) : _vm._e()]), _c("div", { staticClass: "col-md-6 col-lg-6 col-xl-6" }, [_vm.fromRestaurant || _vm.fromEcommerce ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 pb-2 d-flex flex-wrap justify-content-end align-items-center" }, [_vm.fromRestaurant || _vm.fromEcommerce ? _c("div", { staticClass: "d-flex col-12 col-md-6 mb-2 mb-md-0 px-0" }, [_c("div", { staticClass: "my-auto w-100 text-end" }, [_c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "title": "Mostrar todos los productos" }, on: { "click": _vm.methodVisibleAllProduct } }, [_c("span", { staticClass: "d-inline d-lg-none" }, [_vm._v("Mostrar todos")]), _c("span", { staticClass: "d-none d-lg-inline" }, [_vm._v("Mostrar todos los productos")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Solo se mostrarán productos con código interno registrado. Esta opción aplica para el canal actual.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle ms-1" })])], 1)])]) : _vm._e(), _c("div", { staticClass: "d-flex col-12 col-md-6 ps-0 ps-md-2 pe-0" }, [_c("el-select", { staticClass: "pe-0", attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.handleListValueChange }, model: { value: _vm.search.list_value, callback: function($$v) {
    _vm.$set(_vm.search, "list_value", $$v);
  }, expression: "search.list_value" } }, _vm._l(_vm.list_columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)])]) : _vm._e()]), _c("div", { staticClass: "col-md-12 position-relative" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive table-responsive-new" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading", null, { "sort": _vm.handleSort, "showRestaurantStock": _vm.showRestaurantStock })], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index), "showRestaurantStock": _vm.showRestaurantStock });
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticStyle: { "border": "none", "padding": "0" }, attrs: { "colspan": "100" } }, [_c("empty-state")], 1)]) : _vm._e()], 2)]), _vm.records.length > 0 ? _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1) : _vm._e()])])])]);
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
