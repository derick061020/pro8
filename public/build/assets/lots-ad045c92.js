import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  mixins: [searchDebounce],
  props: [
    "showDialog",
    "lotsAll",
    "lots",
    "stock",
    "itemId",
    "documentItemId",
    "quantity",
    "saleNoteItemId",
    "warehouseId",
    "inputSearch",
    "documentId"
  ],
  data() {
    return {
      titleDialog: "Series",
      resource: "documents",
      search_series_by_barcode: false,
      loading: false,
      errors: {},
      form: {},
      lotsSelected: [],
      records: [],
      pagination: {},
      search: {
        input: null,
        item_id: null
      }
    };
  },
  computed: {
    toAttend() {
      return this.quantity - this.lotsSelected.length;
    }
  },
  async mounted() {
    await this.getRecords();
  },
  // async created() {
  //     this.$eventHub.$on('reloadLotsDataTable', () => {
  //         this.getRecords()
  //     })
  // },
  methods: {
    initForm() {
      this.search = {
        input: null,
        item_id: null,
        document_id: null,
        document_item_id: this.documentItemId,
        sale_note_item_id: this.saleNoteItemId,
        warehouse_id: this.warehouseId
      };
    },
    async create() {
      this.initForm();
      this.lotsSelected = this.lots;
      await this.getRecords();
    },
    async getRecords() {
      this.search.item_id = this.itemId;
      this.search.document_id = this.documentId ? this.documentId : null;
      this.records = [];
      this.loading = true;
      await this.$http.post(`/${this.resource}/item_lots?${this.getQueryParameters()}`, this.search).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
      }).catch((error) => {
      }).then(() => {
        this.loading = false;
      });
      await this.recordToSelected();
      await this.checkedLot();
    },
    recordToSelected() {
      if (this.search.input) {
        const isAlreadySelected = this.lotsSelected.some((lot) => lot.series === this.search.input);
        if (!isAlreadySelected) {
          let lot = _.find(this.records, { series: this.search.input });
          if (lot) {
            lot.has_sale = true;
            this.lotsSelected.push(lot);
            this.$nextTick(() => {
              this.$refs.searchInput.select();
            });
          }
        }
      }
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page
      });
    },
    changeSearchSeriesBarcode() {
      this.cleanInput();
    },
    cleanInput() {
      this.search.input = null;
    },
    // async searchSeriesBarcode() {
    //     await this.getRecords(true)
    //     await this.checkedSeries()
    // },
    // async checkedSeries() {
    //     if (this.search_series_by_barcode) {
    //         if (this.records.length == 1) {
    //             let lot = await _.find(this.lots, {id: this.records[0].id})
    //             if (!lot) {
    //                 this.records[0].has_sale = true
    //                 this.addLot(this.records[0])
    //             }
    //         }
    //         this.cleanInput();
    //     }
    // },
    changeHasSale(row, index) {
      let lotIndex = _.findIndex(this.lotsSelected, { id: row.id });
      if (lotIndex > -1) {
        this.lotsSelected.splice(lotIndex, 1);
        row.has_sale = false;
      } else {
        this.lotsSelected.push(row);
        row.has_sale = true;
      }
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    checkedLot() {
      _.forEach(this.lotsSelected, (row) => {
        let lot = _.find(this.records, { id: row.id });
        if (lot) {
          lot.has_sale = true;
        }
      });
    },
    submit() {
      if (this.toAttend < 0) {
        return this.$message.error("La cantidad de series seleccionadas no es la correcta");
      }
      this.$emit("addRowSelectLot", this.lotsSelected);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "col-md-12 text-end" }, [_c("h5", [_vm._v("Cant. Pedida: " + _vm._s(_vm.quantity))]), _c("h5", { class: { "text-danger": _vm.toAttend < 0 } }, [_vm._v("Por Atender: " + _vm._s(_vm.toAttend))])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 col-lg-6 col-xl-6" }, [_c("el-input", { ref: "searchInput", staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar serie ...", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", true);
  } }, model: { value: _vm.search.input, callback: function($$v) {
    _vm.$set(_vm.search, "input", $$v);
  }, expression: "search.input" } })], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive mt-3" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("#")]), _c("th", { staticClass: "text-center" }, [_vm._v("Seleccionar")]), _c("th", [_vm._v("Cod. Lote")]), _c("th", [_vm._v("Serie")]), _c("th", [_vm._v("Fecha")])])]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.customIndex(index)) + " ")]), _c("td", { staticClass: "text-center" }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.changeHasSale(row, index);
    } }, model: { value: row.has_sale, callback: function($$v) {
      _vm.$set(row, "has_sale", $$v);
    }, expression: "row.has_sale" } })], 1), _c("td", [_vm._v(" " + _vm._s(row.lot_code) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.series) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.date) + " ")])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close.apply(null, arguments);
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "disabled": _vm.toAttend < 0 }, on: { "click": _vm.submit } }, [_vm._v("Guardar ")])], 1)]);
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
const SelectLotsForm = __component__.exports;
export {
  SelectLotsForm as S
};
