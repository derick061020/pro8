import { q as queryString } from "./base-f17dfd72.js";
import { d as dataTables_minExports } from "./data-tables.min-9d6522d6.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  components: {
    DataTables: dataTables_minExports.DataTables
  },
  props: ["typeUser"],
  data() {
    return {
      title: null,
      form: {},
      resource: "inventory-review",
      warehouses: [],
      categories: [],
      item_sizes: [],
      item_colors: [],
      records: [],
      errors: {},
      loading_submit: false,
      tableProps: {
        border: true
      },
      currentPage: 1,
      per_page: 20,
      loading_review: false,
      input_search_barcode: null,
      init_review: false,
      loading: false
    };
  },
  created() {
    this.title = "Revisión de inventario";
    this.initForm();
    this.filters();
  },
  methods: {
    async clickDownload(format) {
      this.loading = true;
      await this.$http({
        url: `/${this.resource}/export`,
        method: "POST",
        data: {
          records: this.records,
          format
        },
        responseType: "blob"
      }).then((response) => {
        const res = response.data;
        const url = window.URL.createObjectURL(new Blob([res]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Revision_stock_" + moment().format("HHmmss") + "." + format);
        document.body.appendChild(link);
        link.click();
      }).catch((error) => {
        console.log(error);
      }).then(() => {
        this.loading = false;
      });
    },
    findItem(barcode) {
      return _.find(this.records, { item_barcode: barcode });
    },
    changeInputSearch() {
      const item = this.findItem(this.input_search_barcode);
      if (item) {
        item.input_stock = parseFloat(item.input_stock) + 1;
        this.input_search_barcode = null;
        this.$refs.inputSearchByBarcode.$el.getElementsByTagName("input")[0].focus();
        this.$notify({
          title: "",
          message: "Cantidad incrementada!",
          type: "success",
          duration: 700
        });
      } else {
        this.itemBarcodeNotFound();
      }
    },
    itemBarcodeNotFound() {
      this.input_search_barcode = null;
      this.$message.error("No se encontró el producto.");
    },
    setFocusInInputSearch() {
      this.$refs.inputSearchByBarcode.$el.getElementsByTagName("input")[0].focus();
    },
    async reviewStock() {
      this.loading_review = true;
      this.init_review = true;
      await this.sleep(200);
      await this.records.forEach((row) => {
        row.difference = _.round((parseFloat(row.input_stock) || 0) - (parseFloat(row.stock) || 0), 4);
      });
      this.loading_review = false;
    },
    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    getQueryParameters() {
      return queryString.stringify({
        ...this.form
      });
    },
    async getRecords() {
      this.loading_submit = true;
      await this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
      }).then(() => {
        this.loading_submit = false;
        this.setFocusInInputSearch();
      });
    },
    changeWarehouse() {
      const warehouse = _.find(this.warehouses, { id: this.form.warehouse_id });
      this.form.establishment_id = warehouse.establishment_id;
    },
    initForm() {
      this.form = {
        warehouse_id: null,
        establishment_id: null,
        category_id: null,
        filter_by_variants: false,
        item_color_id: null,
        item_size_id: null
      };
    },
    filters() {
      this.$http.get(`/${this.resource}/filters`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.categories = response.data.categories;
        this.item_colors = response.data.item_colors;
        this.item_sizes = response.data.item_sizes;
        this.form.warehouse_id = this.warehouses.length > 0 ? this.warehouses[0].id : null;
        this.changeWarehouse();
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" })]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card mb-0" }, [_c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v(_vm._s(_vm.title))])]), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Sucursal ")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeWarehouse }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.establishment_description } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Categoría ")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, _vm._l(_vm.categories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.filter_by_variants } }, [_c("el-checkbox", { staticClass: "mt-4", model: { value: _vm.form.filter_by_variants, callback: function($$v) {
    _vm.$set(_vm.form, "filter_by_variants", $$v);
  }, expression: "form.filter_by_variants" } }, [_vm._v("Filtrar por variantes ")])], 1)])]), _vm.form.filter_by_variants ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_size_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Talla ")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.item_size_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_size_id", $$v);
  }, expression: "form.item_size_id" } }, _vm._l(_vm.item_sizes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.item_size_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_size_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_color_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Color ")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.item_color_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_color_id", $$v);
  }, expression: "form.item_color_id" } }, _vm._l(_vm.item_colors, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.item_color_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_color_id[0]) } }) : _vm._e()], 1)])]) : _vm._e(), _vm.records.length > 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Busca el producto por código de barras en el listado, si lo encuentra incrementará en 1 el stock escaneado", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { ref: "inputSearchByBarcode", attrs: { "placeholder": "Buscar producto por código de barras" }, on: { "change": _vm.changeInputSearch }, model: { value: _vm.input_search_barcode, callback: function($$v) {
    _vm.input_search_barcode = $$v;
  }, expression: "input_search_barcode" } })], 1)])]) : _vm._e(), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit, "icon": "el-icon-search", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecords.apply(null, arguments);
  } } }, [_vm._v("Buscar ")]), _vm.records.length > 0 ? [_c("el-button", { staticClass: "ms-3", attrs: { "loading": _vm.loading_review, "icon": "el-icon-check", "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.reviewStock.apply(null, arguments);
  } } }, [_vm._v("Revisar stock ")])] : _vm._e(), _vm.records.length > 0 && _vm.init_review ? [_c("el-button", { staticClass: "ms-3", attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v(" Exportar PDF ")]), _c("el-button", { staticClass: "ms-3", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("xlsx");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")])] : _vm._e()], 2)]), _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-12" }, [_vm.records.length > 0 ? [_c("data-tables", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.records, "current-page": _vm.currentPage, "table-props": _vm.tableProps, "pagination-props": { pageSizes: [20] } }, on: { "update:currentPage": function($event) {
    _vm.currentPage = $event;
  }, "update:current-page": function($event) {
    _vm.currentPage = $event;
  } } }, [_c("el-table-column", { attrs: { "width": "50", "prop": "index", "label": "#" } }), _c("el-table-column", { attrs: { "prop": "item_barcode", "label": "Cód. Barras" } }), _c("el-table-column", { attrs: { "prop": "item_description", "label": "Producto" } }), _c("el-table-column", { attrs: { "prop": "stock", "label": "Stock sistema" } }), _c("el-table-column", { attrs: { "prop": "input_stock", "label": "Stock escaneado" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-input-number", { attrs: { "min": 0, "step": 1 }, model: { value: scope.row.input_stock, callback: function($$v) {
      _vm.$set(scope.row, "input_stock", $$v);
    }, expression: "scope.row.input_stock" } })];
  } }], null, false, 1542350091) }), _c("el-table-column", { attrs: { "prop": "difference", "label": "Diferencia (contado − sistema)" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [scope.row.difference != null ? [_c("span", { class: scope.row.difference < 0 ? "text-danger" : "" }, [_c("b", [_vm._v(_vm._s(scope.row.difference))])])] : _vm._e()];
  } }], null, false, 2093643142) })], 1)] : _vm._e()], 2)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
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
