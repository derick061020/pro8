import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { q as queryString } from "./base-f17dfd72.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import { d as dispatchCredentialAlert } from "./dispatch-credential-alert-7f00ba76.js";
const _sfc_main$7 = {
  name: "ItemLotsGroup",
  props: [
    "showDialog",
    "lotsGroupAll",
    "lotsGroup",
    "stock",
    "recordId",
    "quantity",
    "compromiseAllQuantity"
  ],
  data() {
    return {
      titleDialog: "Lotes",
      loading: false,
      errors: {},
      form: {},
      idSelected: null,
      search: "",
      lots_group_: [],
      orderT: "desc",
      set_compromise_all_quantity: false
    };
  },
  async created() {
  },
  computed: {
    lotsGroupOrdered() {
      return _.orderBy(this.lots_group_, "date_of_due", this.orderT);
    },
    quantityCompleted() {
      return this.lots_group_.filter((x) => x.checked == true).reduce((accum, item) => accum + Number(item.quantity), 0) >= this.quantity;
    },
    toAttend() {
      return this.quantity - this.lots_group_.filter((x) => x.compromise_quantity > 0).reduce((accum, item) => accum + Number(item.compromise_quantity), 0);
    },
    showCompromiseAllQuantity() {
      if (this.compromiseAllQuantity !== void 0 && this.compromiseAllQuantity)
        return this.compromiseAllQuantity;
      return false;
    }
  },
  methods: {
    changeCompromiseAllQuantity() {
      this.lotsGroupOrdered.forEach((row) => {
        if (this.set_compromise_all_quantity) {
          this.setTotalQuantityToCompromise(row, false);
        } else {
          row.compromise_quantity = 0;
        }
      });
      this.$message.success("La cantidad comprometida de todos los lotes fue actualizada");
    },
    setTotalQuantityToCompromise(row, show_message = true) {
      row.compromise_quantity = parseFloat(row.quantity);
      if (show_message)
        this.$message.success("Cantidad asignada");
    },
    orderData() {
      this.orderT = this.orderT == "desc" ? "asc" : "desc";
    },
    filter() {
      if (_.isNull(this.lotsGroupAll) || _.isUndefined(this.lotsGroupAll)) {
        if (this.search) {
          this.lots_group_ = _.filter(this.lotsGroup, (x) => x.code.toUpperCase().includes(this.search.toUpperCase()));
        } else {
          this.lots_group_ = this.lotsGroup;
        }
      } else {
        if (this.search) {
          this.lots_group_ = _.filter(this.lotsGroupAll, (x) => x.code.toUpperCase().includes(this.search.toUpperCase()));
        } else {
          this.lots_group_ = this.lotsGroupAll;
        }
      }
    },
    changeSelect(event, index) {
      this.lots_group_[index].checked = event;
      this.idSelected = this.lots_group_.filter((x) => x.checked == true).map((x) => x.id);
      let sum = this.lots_group_.filter((x) => x.checked == true).reduce((accum, item) => accum + Number(item.quantity), 0);
      if (sum >= this.quantity) {
        this.$message.warning("La cantidad está completada.");
      }
    },
    handleSelectionChange(val) {
      let row = val[val.length - 1];
      this.multipleSelection = [row];
    },
    create() {
      this.filter();
      this.set_compromise_all_quantity = false;
    },
    async submit() {
      let compromise_quantity = this.lots_group_.filter((x) => x.compromise_quantity > 0).reduce((accum, item) => accum + Number(item.compromise_quantity), 0);
      let quantity = compromise_quantity;
      const successValid = this.lots_group_.filter((x) => x.compromise_quantity > 0).filter((x) => x.compromise_quantity > x.quantity);
      if (successValid.length) {
        return this.$message.warning("La cantidades comprometida de un lote no debe sobrepasar su capacidad.");
      }
      const lots_selecteds = this.lots_group_.filter((x) => x.compromise_quantity > 0).map((item) => {
        return {
          id: item.id,
          code: item.code,
          compromise_quantity: item.compromise_quantity,
          date_of_due: item.date_of_due
        };
      });
      await this.$emit("addRowLotGroup", lots_selecteds, quantity);
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$7 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "50%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12", staticStyle: { "word-break": "break-word" } }, [_c("span", [_vm._v("Si al seleccionar lotes la cantidad es mayor, el último lote quedara con la diferencia. ")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-5 col-md-5 col-sm-12 pb-2" }, [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar código ...", "prefix-icon": "el-icon-search" }, on: { "input": _vm.filter }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } })], 1), _vm.showCompromiseAllQuantity ? _c("div", { staticClass: "col-lg-5 col-md-5 col-sm-12 pb-2" }, [_c("el-checkbox", { on: { "change": _vm.changeCompromiseAllQuantity }, model: { value: _vm.set_compromise_all_quantity, callback: function($$v) {
    _vm.set_compromise_all_quantity = $$v;
  }, expression: "set_compromise_all_quantity" } }, [_vm._v("Comprometer todos los lotes ")])], 1) : _vm._e(), _c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { attrs: { "width": "145" } }, [_vm._v("Comprometer")]), _c("th"), _c("th", [_vm._v("Código")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Fecha vencimiento "), _c("el-button", { attrs: { "icon": "el-icon-d-caret", "plain": "" }, on: { "click": function($event) {
    return _vm.orderData();
  } } })], 1)])]), _c("tbody", _vm._l(_vm.lotsGroupOrdered, function(row, index) {
    return _c("tr", { directives: [{ name: "show", rawName: "v-show", value: row.quantity > 0, expression: "row.quantity > 0" }], key: index }, [_c("th", [_c("el-input-number", { class: { "text-danger": row.compromise_quantity > row.quantity }, model: { value: row.compromise_quantity, callback: function($$v) {
      _vm.$set(row, "compromise_quantity", $$v);
    }, expression: "row.compromise_quantity" } })], 1), _c("th", [_c("el-button", { attrs: { "icon": "el-icon-d-arrow-left", "round": "" }, on: { "click": function($event) {
      return _vm.setTotalQuantityToCompromise(row);
    } } }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Se agregan todos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)], 1), _c("th", [_vm._v(_vm._s(row.code))]), _c("th", {}, [_vm._v(_vm._s(row.quantity))]), _c("th", {}, [_vm._v(_vm._s(row.date_of_due))])]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$7 = [];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  null,
  null,
  null
);
const LotsGroup = __component__$7.exports;
const _sfc_main$6 = {
  name: "ListLotsGroupSelected",
  props: [
    "showDialog",
    "lotsGroupSelected"
  ],
  data() {
    return {
      titleDialog: "Lotes seleccionados",
      loading: false
    };
  },
  async created() {
  },
  computed: {},
  methods: {
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$6 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "50%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Código")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Fecha vencimiento")])])]), _c("tbody", _vm._l(_vm.lotsGroupSelected, function(row, index) {
    return _c("tr", { key: index }, [_c("th", [_vm._v(_vm._s(row.code))]), _c("th", {}, [_vm._v(_vm._s(row.compromise_quantity))]), _c("th", {}, [_vm._v(_vm._s(row.date_of_due))])]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const ListLotsGroup = __component__$6.exports;
const _sfc_main$5 = {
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
    "inputSearch"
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
  methods: {
    initForm() {
      this.search = {
        input: null,
        item_id: null,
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
          lot.has_sale = true;
          if (lot) {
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
      if (this.lotsSelected.length < 0) {
        return this.$message.error("Seleccionar al menos una serie");
      }
      this.$emit("addRowSelectLot", this.lotsSelected);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$5 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_vm._v("Cantidad series seleccionadas: " + _vm._s(this.lotsSelected.length))])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 col-lg-6 col-xl-6" }, [_c("el-input", { ref: "searchInput", staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar serie ...", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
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
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "disabled": this.lotsSelected.length < 0 }, on: { "click": _vm.submit } }, [_vm._v("Guardar ")])], 1)]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const SelectLotsForm = __component__$5.exports;
const _sfc_main$4 = {
  name: "DispatchAddressForm",
  props: ["showDialog", "personId", "title"],
  data() {
    return {
      loadingSearch: false,
      loading_submit: false,
      titleDialog: null,
      resource: "dispatch_addresses",
      errors: {},
      form: {},
      locations: []
    };
  },
  async created() {
    await this.getTables();
    this.initForm();
  },
  methods: {
    async getTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.locations = response.data.locations;
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        person_id: this.personId,
        address: null,
        location_id: [],
        is_default: false,
        is_active: true,
        establishment_code: "0000"
      };
    },
    async create() {
      this.titleDialog = this.title;
      this.initForm();
    },
    async submit() {
      if (this.form.location_id.length != 3) {
        return this.$message.error("Debe ingresar ubigeo");
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/save`, this.form).then((response) => {
        if (response.data.success) {
          this.$emit("success", response.data.id);
          this.clickClose();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    async clickSearch() {
      this.loadingSearch = true;
      await this.$http.get(`/dispatch_addresses/search/${this.personId}`).then((response) => {
        let res = response.data;
        if (res.success) {
          this.form.address = res.data.address;
          this.form.location_id = res.data.location_id;
        } else {
          this.$message.error(res.message);
        }
      }).catch((error) => {
        console.log(error.response);
      }).finally(() => {
        this.loadingSearch = false;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
    },
    filterLocation(node, keyword) {
      const label = node.label || "";
      return label.toUpperCase().indexOf(keyword.toUpperCase()) !== -1;
    }
  }
};
var _sfc_render$4 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "" }, on: { "close": _vm.clickClose, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }, [_c("el-button", { attrs: { "slot": "append", "type": "primary", "loading": _vm.loadingSearch, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSearch.apply(null, arguments);
  } }, slot: "append" }, [_vm._v("Buscar ")])], 1), _vm.errors.address ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { staticClass: "w-100", attrs: { "options": _vm.locations, "filterable": "", "filter-method": _vm.filterLocation }, model: { value: _vm.form.location_id, callback: function($$v) {
    _vm.$set(_vm.form, "location_id", $$v);
  }, expression: "form.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursal")]), _c("el-input", { model: { value: _vm.form.establishment_code, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_code", $$v);
  }, expression: "form.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClose.apply(null, arguments);
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const ReceiverAddressForm = __component__$4.exports;
const DialogReferenceDocument_vue_vue_type_style_index_0_lang = "";
const _sfc_main$3 = {
  props: ["showDialog", "dispatch_type_id", "document_data", "supplierData"],
  data() {
    return {
      loading_dialog: false,
      errors: {},
      form: {
        document_type_id: "09",
        serie: "",
        number: "",
        ruc: "",
        name: null
      },
      document_types: []
    };
  },
  mounted() {
    if (this.dispatch_type_id == "09") {
      this.document_types = [
        { id: "01", description: "Factura" },
        { id: "03", description: "Boleta" }
      ];
    } else {
      this.document_types = [
        { id: "09", description: "Guía de remisión remitente" }
      ];
    }
    if (Object.keys(this.$props.document_data).length > 0) {
      this.setFirstDocumentReference();
    }
  },
  watch: {
    showDialog: function(data) {
      this.initSupplierDataDocument();
    }
  },
  methods: {
    clearError(field) {
      if (this.errors && Object.prototype.hasOwnProperty.call(this.errors, field)) {
        this.$delete(this.errors, field);
      }
    },
    validateField(field) {
      const requiredMessage = "Completar este campo";
      const value = (this.form[field] ?? "").toString().trim();
      const setError = (message) => this.$set(this.errors, field, message);
      this.clearError(field);
      if (field === "name") {
        if (this.dispatch_type_id === "09" && value.length === 0) {
          setError(requiredMessage);
          return false;
        }
        return true;
      }
      if (field === "document_type_id") {
        if (value.length === 0) {
          setError(requiredMessage);
          return false;
        }
        return true;
      }
      if (field === "serie") {
        if (value.length === 0) {
          setError(requiredMessage);
          return false;
        }
        if (value.length !== 4) {
          setError("La serie está compuesta por 4 dígitos");
          return false;
        }
        return true;
      }
      if (field === "number") {
        if (value.length === 0) {
          setError(requiredMessage);
          return false;
        }
        return true;
      }
      if (field === "ruc") {
        if (value.length === 0) {
          setError(requiredMessage);
          return false;
        }
        if (value.length !== 11) {
          setError("El RUC debe contener 11 dígitos");
          return false;
        }
        return true;
      }
      return true;
    },
    validateAll() {
      const fields = ["document_type_id", "ruc", "serie", "number"];
      if (this.dispatch_type_id === "09")
        fields.unshift("name");
      return fields.map((f) => this.validateField(f)).every(Boolean);
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    create() {
      this.initForm();
    },
    submit() {
      if (!this.validateAll())
        return;
      let row = {
        document_type: this.document_types.find((e) => e.id === this.form.document_type_id),
        number: this.form.serie + "-" + this.form.number,
        customer: this.form.ruc,
        name: this.form.name
      };
      this.$emit("addReferenceDocument", row);
      this.close();
    },
    initForm() {
      this.form = {
        document_type_id: "",
        serie: "",
        number: "",
        ruc: "",
        name: null
      };
      this.errors = {};
      this.initSupplierDataDocument();
    },
    setFirstDocumentReference() {
      if (this.document_data.document_type_id == "01" || this.document_data.document_type_id == "03") {
        let row = {
          document_type: this.document_types.find((e) => e.id === this.document_data.document_type_id),
          number: this.document_data.serie + "-" + this.document_data.number,
          customer: this.document_data.customer,
          name: this.document_data.name ? this.document_data.name : null
        };
        this.$emit("addReferenceDocument", row);
      }
    },
    async initSupplierDataDocument() {
      if (this.supplierData && this.supplierData.identity_document_type_id) {
        const { name, number } = this.supplierData;
        this.form.ruc = number;
        this.form.name = name;
        this.clearError("ruc");
        this.clearError("name");
      }
    }
  }
};
var _sfc_render$3 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Añadir documento relacionado", "close-on-click-modal": false, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("el-form", { ref: "ReferenceDocumentForm", staticClass: "row", attrs: { "model": _vm.form }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "col-12" }, [_vm.dispatch_type_id == "09" ? _c("div", { staticClass: "form-group position-relative", class: { "has-error": !!_vm.errors.name } }, [_c("label", { staticClass: "control-label mb-0" }, [_vm._v("Nombre de Empresa"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { on: { "input": function($event) {
    return _vm.clearError("name");
  }, "blur": function($event) {
    return _vm.validateField("name");
  } }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("div", { staticClass: "el-form-item__error" }, [_vm._v(_vm._s(_vm.errors.name))]) : _vm._e()], 1) : _vm._e()]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-error": !!_vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label mb-0" }, [_vm._v("Tipo de documento"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { attrs: { "placeholder": "Tipo de documento" }, on: { "change": function($event) {
    return _vm.validateField("document_type_id");
  } }, model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(row, index) {
    return _c("el-option", { key: index, attrs: { "label": row.description, "value": row.id } });
  }), 1), _vm.errors.document_type_id ? _c("div", { staticClass: "el-form-item__error" }, [_vm._v(_vm._s(_vm.errors.document_type_id))]) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-error": !!_vm.errors.ruc } }, [_c("label", { staticClass: "control-label mb-0" }, [_vm._v("Número RUC"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { attrs: { "maxlength": 11 }, on: { "input": function($event) {
    return _vm.clearError("ruc");
  }, "blur": function($event) {
    return _vm.validateField("ruc");
  } }, model: { value: _vm.form.ruc, callback: function($$v) {
    _vm.$set(_vm.form, "ruc", $$v);
  }, expression: "form.ruc" } }), _vm.errors.ruc ? _c("div", { staticClass: "el-form-item__error" }, [_vm._v(_vm._s(_vm.errors.ruc))]) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-error": !!_vm.errors.serie } }, [_c("label", { staticClass: "control-label mb-0" }, [_vm._v("Serie de documento"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { attrs: { "maxlength": 4 }, on: { "input": function($event) {
    return _vm.clearError("serie");
  }, "blur": function($event) {
    return _vm.validateField("serie");
  } }, model: { value: _vm.form.serie, callback: function($$v) {
    _vm.$set(_vm.form, "serie", $$v);
  }, expression: "form.serie" } }), _vm.errors.serie ? _c("div", { staticClass: "el-form-item__error" }, [_vm._v(_vm._s(_vm.errors.serie))]) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-error": !!_vm.errors.number } }, [_c("label", { staticClass: "control-label mb-0" }, [_vm._v("Numero de documento"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { on: { "input": function($event) {
    return _vm.clearError("number");
  }, "blur": function($event) {
    return _vm.validateField("number");
  } }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("div", { staticClass: "el-form-item__error" }, [_vm._v(_vm._s(_vm.errors.number))]) : _vm._e()], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.close } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Agregar")])], 1)], 1);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const DialogReferenceDocument = __component__$3.exports;
const _sfc_main$2 = {
  props: [
    "showDialog",
    "recordId",
    "sendSunat",
    "showClose"
  ],
  components: {
    QrApi
  },
  name: "DispatchFinish",
  data() {
    return {
      titleDialog: null,
      loading: false,
      loading_sunat_send: false,
      loading_sunat_send_response: false,
      loading_sunat_status_ticket: false,
      loading_sunat_status_ticket_response: false,
      resource: "dispatches",
      errors: {},
      form: {},
      company: {},
      locked_emission: {},
      text_button: null,
      response_sunat_send: {},
      response_sunat_status_ticket: {}
    };
  },
  async created() {
    this.initForm();
    this.text_button = "Nueva guía";
  },
  computed: {
    ...mapState([
      "config"
    ]),
    /**
     * Tipo de alerta devuelto por statusTicket: success (aceptado),
     * warning (observado), error (rechazado) o info (en proceso)
     */
    statusTicketType() {
      const response = this.response_sunat_status_ticket;
      if (!response)
        return "info";
      if (response.response_type)
        return response.response_type;
      return response.success ? "success" : "error";
    },
    statusTicketTitle() {
      const response = this.response_sunat_status_ticket;
      if (!response)
        return "";
      const state = response.state_description ? `${response.state_description}: ` : "";
      return `${state}${response.message || ""}`;
    },
    statusTicketCode() {
      const response = this.response_sunat_status_ticket;
      return response ? response.sunat_code : null;
    },
    statusTicketNotes() {
      const response = this.response_sunat_status_ticket;
      return response && Array.isArray(response.notes) ? response.notes : [];
    },
    /**
     * En proceso (03) o error de comunicacion: permite volver a consultar
     */
    showRetryStatusTicket() {
      const response = this.response_sunat_status_ticket;
      if (!response)
        return false;
      return !response.success || response.state_type_id === "03";
    },
    showDocumentActions() {
      if (!this.sendSunat)
        return true;
      const response = this.response_sunat_status_ticket;
      return !!(response && response.success && response.state_type_id !== "03");
    },
    showDownloadCdr() {
      const response = this.response_sunat_status_ticket;
      if (!response)
        return true;
      return response.has_cdr !== false;
    },
    guideAlert() {
      return this.form.credential_alert || dispatchCredentialAlert(this.response_sunat_send) || dispatchCredentialAlert(this.form.sunat_error_response);
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    initForm() {
      this.loading_sunat_send = false;
      this.errors = {};
      this.form = {
        customer_email: null,
        download_external_pdf: null,
        external_id: null,
        number: null,
        id: null,
        response_message: null,
        response_type: null,
        customer_telephone: null,
        message_text: null,
        download_cdr: null,
        state_type_id: "05",
        has_cdr: true,
        send_to_pse: false,
        response_signature_pse: null,
        response_send_cdr_pse: null
      };
      this.locked_emission = {
        success: true,
        message: null
      };
      this.company = {
        soap_type_id: null
      };
      this.response_sunat_send = {
        "success": false,
        message: null
      };
      this.response_sunat_status_ticket = null;
    },
    clickDownload(format = "a4") {
      if (this.form && this.form.external_id) {
        window.open(`/print/dispatch/${this.form.external_id}/${format}`, "_blank");
      }
    },
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(`https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`, "_blank");
    },
    clickDownloadCdr() {
      window.open(this.form.download_cdr, "_blank");
    },
    timeout(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    async create() {
      this.initForm();
      this.loading_sunat_send = true;
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Guía: " + this.form.number;
      });
      if (this.sendSunat) {
        await this.$http.get(`/service/dispatch/send/${this.form.external_id}`).then((response) => {
          this.response_sunat_send = response.data;
        }).catch(() => {
          this.response_sunat_send = {
            success: false,
            message: "No fue posible enviar la guía a SUNAT."
          };
        });
        if (this.response_sunat_send.success) {
          await this.timeout(3e3);
          await this.clickStatusTicket();
        }
      }
      this.loading_sunat_send = false;
    },
    clickPrint(format) {
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}`, "_blank");
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.form.customer_email,
        id: this.form.id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading = false;
      });
    },
    clickFinalize() {
      if (this.form.document_type_id === "31") {
        location.href = `/dispatch_carrier`;
      } else {
        location.href = `/${this.resource}`;
      }
    },
    clickNewDocument() {
      if (this.form.document_type_id === "31") {
        location.href = `/dispatch_carrier/create`;
      } else {
        location.href = `/${this.resource}/create`;
      }
    },
    clickClose() {
      this.$emit("update:showDialog", false);
    },
    async clickStatusTicket() {
      this.loading_sunat_status_ticket = true;
      await this.$http.get(`/service/dispatch/status_ticket/${this.form.external_id}`).then((response) => {
        this.response_sunat_status_ticket = response.data;
      }).catch((error) => {
        this.response_sunat_status_ticket = {
          success: false,
          response_type: "error",
          state_description: null,
          sunat_code: null,
          notes: [],
          message: error.response && error.response.data && error.response.data.message ? error.response.data.message : "No fue posible consultar el ticket, vuelva a intentarlo."
        };
      }).then(() => {
        this.loading_sunat_status_ticket = false;
      });
    }
  }
};
var _sfc_render$2 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_vm.guideAlert ? _c("el-alert", { staticClass: "mb-3", attrs: { "closable": false, "title": _vm.guideAlert, "type": "warning", "show-icon": "" } }) : _vm._e(), _vm.form.response_message ? _c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { attrs: { "title": _vm.form.response_message, "type": _vm.form.response_type, "show-icon": "" } })], 1)]) : _vm._e(), _vm.sendSunat ? _c("div", [_vm.response_sunat_send.success ? [_vm.response_sunat_status_ticket ? [_c("el-alert", { staticClass: "mt-2", attrs: { "closable": false, "title": _vm.statusTicketTitle, "type": _vm.statusTicketType, "show-icon": "" } }, [_vm.statusTicketCode ? _c("div", { staticClass: "mt-1" }, [_c("small", [_c("strong", [_vm._v("Código SUNAT:")]), _vm._v(" " + _vm._s(_vm.statusTicketCode))])]) : _vm._e(), _vm.statusTicketNotes.length ? _c("ul", { staticClass: "mt-1 mb-0 pl-3" }, _vm._l(_vm.statusTicketNotes, function(note, index) {
    return _c("li", { key: index }, [_c("small", [_vm._v(_vm._s(note))])]);
  }), 0) : _vm._e()]), _vm.showRetryStatusTicket ? _c("div", { staticClass: "mt-2" }, [_c("el-button", { staticClass: "list", attrs: { "loading": _vm.loading_sunat_status_ticket }, on: { "click": _vm.clickStatusTicket } }, [_vm._v("Consultar ticket ")])], 1) : _vm._e()] : _vm._e()] : _vm._e()], 2) : _vm._e(), _vm.form.send_to_pse ? _c("div", { staticClass: "row" }, [_vm.form.response_signature_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12" }, [_c("el-alert", { attrs: { "title": `Firma Xml PSE: ${_vm.form.response_signature_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e(), _vm.form.response_send_cdr_pse ? _c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 mt-3" }, [_c("el-alert", { attrs: { "title": `Envio CDR PSE: ${_vm.form.response_send_cdr_pse}`, "show-icon": "", "type": "success" } })], 1) : _vm._e()]) : _vm._e(), _vm.showDocumentActions ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-6 col-md-6 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("a4");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("Descargar A4")])]), _c("div", { staticClass: "col-lg-6 col-md-6 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("ticket");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("80MM")])]), _c("div", { staticClass: "col-lg-6 col-md-6 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("ticket_58");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("58MM")])]), _vm.sendSunat && _vm.showDownloadCdr ? _c("div", { staticClass: "col-lg-6 col-md-6 col-sm-6 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownloadCdr();
  } } }, [_c("i", { staticClass: "fa fa-file-download" })]), _c("p", [_vm._v("Descargar CDR")])]) : _vm._e()]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1), _vm.errors.customer_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row mt-3" }, [!_vm.config.qr_api_enable_ws ? _c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Es necesario tener aperturado Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1) : [_c("QrApi", { attrs: { "colClass": "col-md-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsFileA4": _vm.form.pdf_a4_filename, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } })]], 2)] : _vm._e(), !_vm.loading_sunat_send ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v(_vm._s(_vm.text_button))])]], 2) : _vm._e()], 2);
};
var _sfc_staticRenderFns$2 = [];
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
const DispatchFinish = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "warehouses"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Productos"
    };
  },
  created() {
    console.log(this.typeUser);
  },
  methods: {
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.warehouses ? _c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.warehouses, function(row, index) {
    return _c("tr", { key: index }, [_c("th", [_vm._v(_vm._s(index + 1))]), _c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right" }, [_vm._v(_vm._s(row.stock))])]);
  }), 0)])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const WarehousesDetail = __component__$1.exports;
const ReplaceNamePencil_vue_vue_type_style_index_0_scoped_df0268d7_lang = "";
const _sfc_main = {
  name: "ReplaceNamePencil",
  props: {
    value: { type: String, default: "" },
    disabled: { type: Boolean, default: false },
    label: { type: String, default: "Reemplazar nombre" },
    placeholder: {
      type: String,
      default: "Nombre que se mostrará en la guía (PDF)"
    },
    tooltip: {
      type: String,
      default: "Reemplazar nombre en la guía"
    }
  },
  data() {
    return {
      visible: false,
      localValue: this.value || ""
    };
  },
  computed: {
    hasValue() {
      return !!(this.value && String(this.value).trim());
    }
  },
  watch: {
    value(val) {
      if (!this.visible) {
        this.localValue = val || "";
      }
    },
    disabled(val) {
      if (val)
        this.visible = false;
    }
  },
  methods: {
    open() {
      if (this.disabled)
        return;
      this.localValue = this.value || "";
      this.visible = true;
    },
    focusInput() {
      this.$nextTick(() => {
        const input = this.$refs.input;
        if (input && input.focus)
          input.focus();
      });
    },
    confirm() {
      this.$emit("input", this.localValue || "");
      this.visible = false;
    },
    close() {
      this.visible = false;
    },
    onDialogClose() {
      this.localValue = this.value || "";
    }
  }
};
var _sfc_render = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "dispatch-replace-name" }, [_c("button", { staticClass: "dispatch-replace-name-btn", class: { "is-active": _vm.hasValue, "is-disabled": _vm.disabled }, attrs: { "type": "button", "disabled": _vm.disabled, "title": _vm.hasValue ? "Nombre personalizado activo" : _vm.tooltip }, on: { "click": function($event) {
    $event.stopPropagation();
    $event.preventDefault();
    return _vm.open.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fas fa-pen", attrs: { "aria-hidden": "true" } })]), _c("el-dialog", { attrs: { "title": _vm.label, "visible": _vm.visible, "width": "640px", "top": "8vh", "append-to-body": "", "close-on-click-modal": false, "custom-class": "dispatch-replace-name-dialog" }, on: { "update:visible": function($event) {
    _vm.visible = $event;
  }, "opened": _vm.focusInput, "close": _vm.onDialogClose } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.label))]), _c("el-input", { ref: "input", attrs: { "type": "textarea", "rows": 6, "placeholder": _vm.placeholder }, model: { value: _vm.localValue, callback: function($$v) {
    _vm.localValue = $$v;
  }, expression: "localValue" } })], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.close } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.confirm } }, [_vm._v("Listo")])], 1)])], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "df0268d7",
  null,
  null
);
const ReplaceNamePencil = __component__.exports;
export {
  DispatchFinish as D,
  LotsGroup as L,
  ReceiverAddressForm as R,
  SelectLotsForm as S,
  WarehousesDetail as W,
  ListLotsGroup as a,
  DialogReferenceDocument as b,
  ReplaceNamePencil as c
};
