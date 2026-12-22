import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { V as VariationChips } from "./variation_chips-24466956.js";
import { i as itemVariations } from "./item-variations-4a4d39d0.js";
const _sfc_main$1 = {
  props: {
    warehouseId: {
      default: null,
      required: false
    }
  },
  data() {
    return {
      resource: "advanced-items-search",
      errors: {},
      item_id: null,
      loading_search: false,
      all_items: [],
      items: []
    };
  },
  created() {
    this.initData();
    this.events();
  },
  methods: {
    events() {
    },
    async initData(warehouse_id = null) {
      const parameters = warehouse_id ? `warehouse_id=${warehouse_id}` : "";
      await this.$http.get(`/${this.resource}?${parameters}`).then((response) => {
        this.all_items = response.data.items;
        this.initItems();
      });
    },
    changeItem() {
      this.setItem(this.item_id);
    },
    setItem(item_id) {
      this.$emit("eventSetItemId", item_id);
    },
    cleanItemId() {
      this.item_id = null;
    },
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        let parameters = `search_value=${input}&warehouse_id=${this.warehouseId}`;
        await this.$http.get(`/${this.resource}?${parameters}`).then((response) => {
          this.items = response.data.items;
          if (this.items.length == 0) {
            this.initItems();
          }
        }).then(() => {
          this.loading_search = false;
        });
      } else {
        await this.initItems();
      }
    },
    initItems() {
      this.items = this.all_items;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Escribir al menos 3 caracteres para iniciar la búsqueda", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "remote": "" }, on: { "change": _vm.changeItem }, model: { value: _vm.item_id, callback: function($$v) {
    _vm.item_id = $$v;
  }, expression: "item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1);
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
const AdvancedItemsSearch = __component__$1.exports;
const _sfc_main = {
  mixins: [itemVariations],
  components: { AdvancedItemsSearch, VariationChips },
  props: {
    resource: String
  },
  data() {
    return {
      loading_submit: false,
      columns: [],
      records: [],
      headers: headers_token,
      document_types: [],
      pagination: {},
      search: {},
      totals: {},
      establishment: null,
      warehouses: [],
      items: [],
      form: {},
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      load_warehouses: false,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    this.initForm();
    this.events();
  },
  computed: {
    ...mapState([
      "config"
    ]),
    isEnabledAdvancedRecordsSearch: function() {
      return !_.isEmpty(this.config) ? this.config.enabled_advanced_records_search : false;
    }
  },
  async mounted() {
    if (!this.isEnabledAdvancedRecordsSearch) {
      await this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.warehouses = response.data.warehouses;
      });
      if (this.warehouses.length > 0) {
        const war = _.find(this.warehouses, { "id": "all" });
        if (war) {
          this.form.warehouse_id = "all";
        } else {
          this.form.warehouse_id = _.head(this.warehouses).id;
        }
        await this.changeWarehouse();
      }
    } else {
      this.getFilters();
    }
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          input
        };
        await this.$http.get(`/items/search-items-kardex`, { params }).then((response) => {
          this.items = response.data.items;
          if (this.items.length == 0) {
            this.items = [];
          }
        });
      }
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
    changeWarehouseAdvancedSearch() {
      this.form.item_id = null;
      this.$refs.advanced_items_search.cleanItemId();
      this.$refs.advanced_items_search.initData(this.form.warehouse_id);
    },
    async getFilters() {
      await this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.setWarehouseId();
      }).then(() => {
        this.load_warehouses = true;
      });
    },
    setWarehouseId() {
      if (this.warehouses.length > 0) {
        const all_filter_id = "all";
        const warehouse = _.find(this.warehouses, { "id": all_filter_id });
        this.form.warehouse_id = !_.isEmpty(warehouse) ? all_filter_id : _.head(this.warehouses).id;
      }
    },
    async getCurrentWarehouse() {
      await this.$http.get(`/general-get-current-warehouse`).then((response) => {
        this.form.warehouse_id = response.data.id;
      });
    },
    initForm() {
      this.form = {
        warehouse_id: "all",
        item_id: null,
        date_start: null,
        date_end: null
      };
    },
    setItemId(item_id) {
      this.form.item_id = item_id;
    },
    changeItem(item_id) {
      const item = this.items.find((row) => row.id === item_id);
      if (item && item.variations_count > 0) {
        this.form.item_id = null;
        if (!this.expanded_parent_ids.includes(item.id)) {
          this.expanded_parent_ids.push(item.id);
        }
        this.$nextTick(() => {
          this.$refs.selectSearchNormal.visible = true;
        });
      }
    },
    events() {
      this.$eventHub.$on("reloadData", () => {
        this.getRecords();
      });
    },
    async changeWarehouse() {
      this.items = [];
      this.form.item_id = null;
      await this.$http.get(`/${this.resource}/filter_by_warehouse/${this.form.warehouse_id}`).then((response) => {
        this.items = response.data.items;
      });
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    async clickDownload(type) {
      if (!this.form.item_id) {
        return this.$message.error("El producto es obligatorio");
      }
      let query = queryString.stringify({
        ...this.form
      });
      await this.$http.get(`/${this.resource}/${type}/?${query}`, { responseType: "blob" }).then(async (response) => {
        const contentType = response.headers["content-type"] || "";
        if (contentType.includes("application/json")) {
          const json = JSON.parse(await response.data.text());
          this.$message.success(json.message);
        } else {
          const blobUrl = window.URL.createObjectURL(response.data);
          window.open(blobUrl, "_blank");
        }
      }).catch(async (error) => {
        let message = "Ocurrió un error al generar el reporte";
        if (error.response && error.response.data && typeof error.response.data.text === "function") {
          try {
            message = JSON.parse(await error.response.data.text()).message || message;
          } catch (e) {
          }
        }
        this.$message.error(message);
      });
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    async getRecordsByFilter() {
      if (!this.form.item_id) {
        return this.$message.error("El producto es obligatorio");
      }
      this.loading_submit = true;
      await this.getRecords();
      this.loading_submit = false;
    },
    async getRecords() {
      this.$eventHub.$emit("emitItemID", this.form.item_id);
      this.records = [];
      await this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        console.log(response.data.data);
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2 mx-1" }, [_vm.isEnabledAdvancedRecordsSearch ? [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { on: { "change": _vm.changeWarehouseAdvancedSearch }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1)], 1), _vm.load_warehouses ? _c("div", { staticClass: "col-md-6" }, [_c("advanced-items-search", { ref: "advanced_items_search", attrs: { "warehouse-id": _vm.form.warehouse_id }, on: { "eventSetItemId": _vm.setItemId } })], 1) : _vm._e()] : [_c("div", { staticClass: "col-md-6 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { on: { "change": _vm.changeWarehouse }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1)], 1), _c("div", { staticClass: "col-md-6 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-select", { ref: "selectSearchNormal", attrs: { "filterable": "", "remote": "", "placeholder": "Ingresar nombre del producto", "popper-class": "el-select-items", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading }, on: { "change": _vm.changeItem }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(item) {
    return [_c("el-option", { key: item.id, attrs: { "label": item.full_description, "value": item.id } }, [item.variations_count > 0 ? _c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.toggleExpandVariations(item);
    } } }, [_c("span", [_vm._v(" " + _vm._s(item.full_description) + " "), _c("el-tag", { attrs: { "type": "info" } }, [_vm._v(_vm._s(item.variations_count) + " variaciones")])], 1), _c("span", { staticClass: "d-flex align-items-center" }, [_c("small", { staticClass: "me-2" }, [_vm._v("Stock en variaciones: " + _vm._s(_vm.formatVariationStock(_vm.variationsTotalStock(item))))]), _c("i", { class: _vm.expanded_parent_ids.includes(item.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]) : _vm._e()]), item.variations_count > 0 && _vm.expanded_parent_ids.includes(item.id) ? [_vm._l(_vm.variationGroups(item), function(group) {
      return [group.name ? _c("div", { key: "variation-group-" + item.id + "-" + group.key, staticClass: "variation-group-header" }, [group.color ? _c("span", { staticClass: "variation-group-header__dot", style: { background: group.color } }) : _vm._e(), _c("span", { staticClass: "variation-group-header__name" }, [_vm._v(_vm._s(group.name))]), _c("small", [_vm._v(_vm._s(_vm.formatVariationStock(group.stock)) + " en stock")])]) : _vm._e(), _vm._l(group.variations, function(variation) {
        return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between" }, [_c("span", { staticClass: "d-flex align-items-center" }, [variation.rest_attributes.length ? _c("variation-chips", { attrs: { "attributes": variation.rest_attributes } }) : [_vm._v(_vm._s(variation.variation_label || variation.description))], _c("small", { staticClass: "text-soft ms-2" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)], 2), _c("span", { staticClass: "text-end variation-child-option__price" }, [_vm._v(" Stock: " + _vm._s(_vm.formatVariationStock(variation.stock)) + " ")])])]);
      })];
    })] : _vm._e()];
  })], 2)], 1)], _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "type": "date", "picker-options": _vm.pickerOptionsDates, "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1), _c("div", { staticClass: "col-md-6", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _vm.records.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "danger", "icon": "el-icon-tickets" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF ")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")]), _vm._m(0)] : _vm._e()], 2)], 2), _c("div", { staticClass: "row mt-1 mb-4" })]), _c("div", { staticClass: "col-md-12 position-relative" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-danger" }, [_c("b", [_vm._v("NOTA:")]), _vm._v(" Las descarga de los reportes corresponden a su almacén asignado.")]);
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
const DataTable = __component__.exports;
export {
  DataTable as D
};
