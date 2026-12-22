import { I as InputLotsForm } from "./lots-ef65fa23.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as getQuantityPrecisionByUnitType } from "./functions-fb58c2e1.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
const _sfc_main$d = {
  props: ["showDialog", "lots", "stock", "recordId"],
  data() {
    return {
      titleDialog: "Series",
      loading: false,
      errors: {},
      form: {}
    };
  },
  async created() {
  },
  methods: {
    create() {
    },
    async submit() {
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("addRowOutputLot", this.lots);
    },
    async clickCancelSubmit() {
    }
  }
};
var _sfc_render$d = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_vm.lots ? _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 table-responsive" }, [_c("table", { staticClass: "table", attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_c("th", { staticClass: "text-center" }, [_vm._v("Seleccionar")]), _c("th", [_vm._v("Cod. Lote")]), _c("th", [_vm._v("Serie")]), _c("th", [_vm._v("Fecha")])])]), _c("tbody", _vm._l(_vm.lots, function(row, index2) {
    return _c("tr", { key: index2, attrs: { "width": "100%" } }, [_c("td", { staticClass: "text-center" }, [_c("el-checkbox", { model: { value: row.has_sale, callback: function($$v) {
      _vm.$set(row, "has_sale", $$v);
    }, expression: "row.has_sale" } })], 1), _c("td", [_vm._v(" " + _vm._s(row.lot_code) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.series) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.date) + " ")]), _c("br")]);
  }), 0)])])])]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$d = [];
var __component__$d = /* @__PURE__ */ normalizeComponent(
  _sfc_main$d,
  _sfc_render$d,
  _sfc_staticRenderFns$d,
  false,
  null,
  null,
  null,
  null
);
const OutputLotsForm = __component__$d.exports;
const inventory_search_item_barcode = {
  data() {
    return {
      search_item_by_barcode: false,
      input_search_barcode: null
    };
  },
  methods: {
    async enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        if (this.items.length == 1) {
          this.form.item_id = this.items[0].id;
          await this.changeItem();
          this.form.quantity = (parseFloat(this.form.quantity) || 0) + 1;
          this.setInputFocus();
        } else {
          this.$message.info("No se encontró el producto.");
        }
        this.cleanInputSearch();
      }
    },
    cleanInputSearch() {
      this.input_search_barcode = null;
    },
    setInputFocus() {
      this.$refs.input_search_barcode.$el.getElementsByTagName("input")[0].focus();
    }
  }
};
const _sfc_main$c = {
  components: { InputLotsForm, OutputLotsForm },
  props: ["showDialog", "recordId", "type"],
  mixins: [
    inventory_search_item_barcode
  ],
  data() {
    return {
      loading: false,
      loading_search: false,
      loading_submit: false,
      showDialogLots: false,
      showDialogLotsOutput: false,
      titleDialog: null,
      resource: "inventory",
      errors: {},
      form: {
        item_id: null,
        warehouse_id: null,
        // Campo para el almacén
        lots_enabled: false,
        series_enabled: false,
        lots: []
      },
      items: [],
      warehouses: [],
      inventory_transactions: [],
      precision: 0,
      selected_unit_type_id: null
    };
  },
  computed: {
    quantity_step() {
      return this.precision > 0 ? 0.01 : 1;
    }
  },
  // created() {
  //     this.initForm()
  // },
  methods: {
    async mounted() {
      try {
        const response = await axios.get("/api/warehouses");
        this.warehouses = response.data.warehouses;
        console.log("Almacenes cargados:", this.warehouses);
      } catch (error) {
        console.error("Error al cargar los almacenes:", error);
      }
    },
    async changeItem() {
      if (this.items.length > 0) {
        let item = await _.find(this.items, { id: this.form.item_id });
        console.log("Producto seleccionado:", item);
        this.selected_unit_type_id = item ? item.unit_type_id : null;
        if (item) {
          this.form.lots_enabled = item.lots_enabled;
          this.form.series_enabled = item.series_enabled;
          if (!this.form.warehouse_id) {
            if (item.lots && item.lots.length > 0) {
              this.form.warehouse_id = item.lots[0].warehouse_id;
              console.log("Almacén autocompletado:", this.form.warehouse_id);
            } else {
              this.form.warehouse_id = this.warehouses.length > 0 ? this.warehouses[0].id : null;
              console.log("No hay lotes, asignando almacén predeterminado:", this.form.warehouse_id);
            }
          }
          if (this.type === "output") {
            this.form.lots = [];
            let lots = await _.filter(item.lots, { warehouse_id: this.form.warehouse_id });
            this.form.lots = lots;
          }
        }
        this.ChangePrecision();
      }
    },
    addRowOutputLot(lots) {
      this.form.lots = lots;
    },
    addRowLot(lots) {
      this.form.lots = lots;
    },
    clickLotcode() {
      this.ChangePrecision();
      this.showDialogLots = true;
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    initForm() {
      this.errors = {};
      this.precision = 0;
      this.selected_unit_type_id = null;
      this.form = {
        id: null,
        item_id: null,
        warehouse_id: null,
        inventory_transaction_id: null,
        quantity: 0,
        type: this.type,
        lot_code: null,
        lots_enabled: false,
        series_enabled: false,
        lots: [],
        date_of_due: null,
        created_at: null,
        comments: null
      };
    },
    ChangePrecision() {
      this.precision = getQuantityPrecisionByUnitType(this.selected_unit_type_id);
    },
    async initTables() {
      await this.$http.get(`/${this.resource}/tables/transaction/${this.type}`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.inventory_transactions = response.data.inventory_transactions;
      });
      await this.searchRemoteItems("");
    },
    async create() {
      this.loading = true;
      this.titleDialog = this.type === "input" ? "Ingreso de producto al almacén" : "Salida de producto del almacén";
      await this.initTables();
      this.initForm();
      this.loading = false;
    },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      const params = {
        search,
        search_item_by_barcode: this.search_item_by_barcode ? 1 : 0
      };
      await this.$http.post(`/${this.resource}/search_items`, params).then((response) => {
        let items = response.data.items;
        if (items.length > 0) {
          this.items = items;
        }
        this.enabledSearchItemsBarcode();
      });
      this.loading_search = false;
    },
    async submit() {
      let total_qty = this.form.quantity * 1;
      if (this.type === "input") {
        if (this.form.lots_enabled) {
          if (!this.form.lot_code)
            return this.$message.error("Código de lote es requerido");
          if (!this.form.date_of_due)
            return this.$message.error("Fecha de vencimiento es requerido si lotes esta habilitado.");
        }
        if (this.form.series_enabled) {
          if (this.form.lots.length > total_qty)
            return this.$message.error("La cantidad de series registradas es superior al stock");
          if (this.form.lots.length !== total_qty)
            return this.$message.error("La cantidad de series registradas son diferentes al stock");
        }
      } else {
        if (this.form.lots.length > 0 && this.form.lots_enabled) {
          let select_lots = await _.filter(this.form.lots, { "has_sale": true });
          if (select_lots.length !== total_qty) {
            return this.$message.error("La cantidad ingresada es diferente a las series seleccionadas");
          }
        }
      }
      this.loading_submit = true;
      this.form.type = this.type;
      await this.$http.post(`/${this.resource}/transaction`, this.form).then((response) => {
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
          console.log(error);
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
var _sfc_render$c = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_vm.search_item_by_barcode ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barras")]), _c("el-input", { ref: "input_search_barcode", attrs: { "placeholder": "Buscar" }, on: { "change": function($event) {
    return _vm.searchRemoteItems(_vm.input_search_barcode);
  } }, model: { value: _vm.input_search_barcode, callback: function($$v) {
    _vm.input_search_barcode = $$v;
  }, expression: "input_search_barcode" } })], 1)])]) : _vm._e(), _c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search, "disabled": _vm.search_item_by_barcode }, on: { "change": _vm.changeItem }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e(), _c("el-checkbox", { model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras")])], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "min": 0, "controls": false, "precision": _vm.precision, "step": _vm.quantity_step }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _vm.type == "input" && _vm.form.lots_enabled ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código lote ")]), _c("el-input", { model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.lots_enabled, expression: "form.lots_enabled" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": true }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _vm.form.warehouse_id && _vm.form.series_enabled ? _c("div", { staticClass: "col-md-4", staticStyle: { "padding-top": "3%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcode.apply(null, arguments);
  } } }, [_vm._v("[✔ Ingresar series]")])]) : _vm._e(), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_transaction_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo traslado")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.inventory_transaction_id, callback: function($$v) {
    _vm.$set(_vm.form, "inventory_transaction_id", $$v);
  }, expression: "form.inventory_transaction_id" } }, _vm._l(_vm.inventory_transactions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.inventory_transaction_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.inventory_transaction_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha registro")]), _c("el-date-picker", { attrs: { "type": "datetime", "value-format": "yyyy-MM-dd HH:mm:ss", "format": "dd/MM/yyyy HH:mm:ss", "clearable": true }, model: { value: _vm.form.created_at, callback: function($$v) {
    _vm.$set(_vm.form, "created_at", $$v);
  }, expression: "form.created_at" } })], 1), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.comments } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comentarios ")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "maxlength": 250 }, model: { value: _vm.form.comments, callback: function($$v) {
    _vm.$set(_vm.form, "comments", $$v);
  }, expression: "form.comments" } }), _vm.errors.comments ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.comments[0]) } }) : _vm._e()], 1)])])])]), _c("input-lots-form", { attrs: { "showDialog": _vm.showDialogLots, "stock": _vm.form.quantity, "lots": _vm.form.lots }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLot": _vm.addRowLot } }), _c("output-lots-form", { attrs: { "showDialog": _vm.showDialogLotsOutput, "lots": _vm.form.lots }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "addRowOutputLot": _vm.addRowOutputLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)], 1);
};
var _sfc_staticRenderFns$c = [];
var __component__$c = /* @__PURE__ */ normalizeComponent(
  _sfc_main$c,
  _sfc_render$c,
  _sfc_staticRenderFns$c,
  false,
  null,
  null,
  null,
  null
);
const InventoriesForm = __component__$c.exports;
const _sfc_main$b = {
  components: { LotsGroup: SelectLotsGroup, SelectLotsForm },
  props: ["showDialog", "recordId"],
  mixins: [
    inventory_search_item_barcode
  ],
  data() {
    return {
      type: "output",
      loading: false,
      loading_search: false,
      loading_submit: false,
      showDialogLots: false,
      showDialogSelectLots: false,
      titleDialog: null,
      resource: "inventory",
      errors: {},
      form: {
        item_id: null,
        warehouse_id: null,
        // Campo para el almacén
        lots_enabled: false,
        series_enabled: false,
        lots: []
      },
      items: [],
      warehouses: [],
      inventory_transactions: [],
      lotsAll: [],
      lotsGroupAll: [],
      // Sin precisión fija: sólo se limita cuando la unidad del producto es fraccionable
      precision: void 0
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    async mounted() {
      try {
        const response = await axios.get("/api/warehouses");
        this.warehouses = response.data.warehouses;
        console.log("Almacenes cargados:", this.warehouses);
      } catch (error) {
        console.error("Error al cargar los almacenes:", error);
      }
    },
    async changeItem() {
      this.form.lots = [];
      this.form.lots_group = [];
      this.lotsAll = [];
      this.lotsGroupAll = [];
      let item = await _.find(this.items, { id: this.form.item_id });
      console.log("Producto seleccionado:", item);
      this.precision = getQuantityPrecisionByUnitType(item ? item.unit_type_id : null, void 0);
      if (item) {
        this.form.lots_enabled = item.lots_enabled;
        this.form.series_enabled = item.series_enabled;
        if (item.lots && item.lots.length > 0) {
          this.lotsAll = item.lots;
          this.form.lots = _.filter(this.lotsAll, { warehouse_id: this.form.warehouse_id });
          console.log("Lotes filtrados:", this.form.lots);
        } else {
          console.log("No hay lotes disponibles para este producto.");
        }
        if (item.lots_group && item.lots_group.length > 0) {
          this.lotsGroupAll = item.lots_group;
          console.log("Grupos de lotes disponibles:", this.lotsGroupAll);
        }
        if (!this.form.warehouse_id && this.warehouses.length > 0) {
          this.form.warehouse_id = this.warehouses[0].id;
          console.log("Almacén predeterminado asignado:", this.form.warehouse_id);
        }
      }
    },
    // addRowOutputLot(lots) {
    //     this.form.lots = lots
    // },
    // addRowLot(lots) {
    //     this.form.lots = lots
    // },
    clickLotcode() {
      this.showDialogLots = true;
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    initForm() {
      this.errors = {};
      this.precision = void 0;
      this.form = {
        id: null,
        item_id: null,
        warehouse_id: null,
        inventory_transaction_id: null,
        quantity: 0,
        type: this.type,
        lot_code: null,
        lots_enabled: false,
        series_enabled: false,
        lots: [],
        date_of_due: null,
        IdLoteSelected: null,
        lots_group: [],
        created_at: null,
        comments: null
      };
    },
    async initTables() {
      await this.$http.get(`/${this.resource}/tables/transaction/${this.type}`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.inventory_transactions = response.data.inventory_transactions;
      });
      await this.searchRemoteItems("");
    },
    async create() {
      this.loading = true;
      this.titleDialog = "Salida de producto del almacén";
      await this.initTables();
      this.initForm();
      this.loading = false;
    },
    // async create() {
    //     this.titleDialog = 'Salida de producto del almacén'
    //     await this.$http.get(`/${this.resource}/tables/transaction/output`)
    //         .then(response => {
    //             // this.items = response.data.items
    //             this.warehouses = response.data.warehouses
    //             this.inventory_transactions = response.data.inventory_transactions
    //         })
    //
    // },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      const params = {
        search,
        search_item_by_barcode: this.search_item_by_barcode ? 1 : 0
      };
      await this.$http.post(`/${this.resource}/search_items`, params).then((response) => {
        let items = response.data.items;
        if (items.length > 0) {
          this.items = items;
        }
        this.enabledSearchItemsBarcode();
      });
      this.loading_search = false;
    },
    async submit() {
      if (this.form.lots.length > 0 && this.form.series_enabled) {
        if (this.form.lots.length !== parseInt(this.form.quantity)) {
          return this.$message.error("La cantidad ingresada es diferente a las series seleccionadas");
        }
      }
      if (this.form.lots_enabled && !this.form.IdLoteSelected) {
        return this.$message.error("Debe seleccionar un lote.");
      }
      if (!this.form.warehouse_id) {
        return this.$message.error("Debe seleccionar un almacén.");
      }
      this.loading_submit = true;
      this.form.type = this.type;
      await this.$http.post(`/${this.resource}/transaction`, this.form).then((response) => {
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
          console.error(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickLotGroup() {
      this.showDialogLots = true;
    },
    addRowLotGroup(id) {
      console.log(id);
      this.form.IdLoteSelected = id;
    },
    async clickSelectLots() {
      this.showDialogSelectLots = true;
    },
    addRowSelectLot(lots) {
      console.log(lots);
      this.form.lots = lots;
    }
  }
};
var _sfc_render$b = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_vm.search_item_by_barcode ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barras")]), _c("el-input", { ref: "input_search_barcode", attrs: { "placeholder": "Buscar" }, on: { "change": function($event) {
    return _vm.searchRemoteItems(_vm.input_search_barcode);
  } }, model: { value: _vm.input_search_barcode, callback: function($$v) {
    _vm.input_search_barcode = $$v;
  }, expression: "input_search_barcode" } })], 1)])]) : _vm._e(), _c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search, "disabled": _vm.search_item_by_barcode }, on: { "change": _vm.changeItem }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e(), _c("el-checkbox", { model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras")])], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "min": 0, "controls": false, "precision": _vm.precision }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeItem }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _vm.form.item_id && _vm.form.lots_enabled && _vm.form.warehouse_id ? _c("div", { staticClass: "col-md-2 col-sm-2", staticStyle: { "padding-top": "3%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lote]")])]) : _vm._e(), _vm.form.item_id && _vm.form.series_enabled && _vm.form.warehouse_id ? _c("div", { staticClass: "col-md-3 col-sm-3", staticStyle: { "padding-top": "3%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_transaction_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo traslado")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.inventory_transaction_id, callback: function($$v) {
    _vm.$set(_vm.form, "inventory_transaction_id", $$v);
  }, expression: "form.inventory_transaction_id" } }, _vm._l(_vm.inventory_transactions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.inventory_transaction_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.inventory_transaction_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha registro")]), _c("el-date-picker", { attrs: { "type": "datetime", "value-format": "yyyy-MM-dd HH:mm:ss", "format": "dd/MM/yyyy HH:mm:ss", "clearable": true }, model: { value: _vm.form.created_at, callback: function($$v) {
    _vm.$set(_vm.form, "created_at", $$v);
  }, expression: "form.created_at" } })], 1), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.comments } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comentarios ")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "maxlength": 250 }, model: { value: _vm.form.comments, callback: function($$v) {
    _vm.$set(_vm.form, "comments", $$v);
  }, expression: "form.comments" } }), _vm.errors.comments ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.comments[0]) } }) : _vm._e()], 1)])])])]), _c("lots-group", { attrs: { "quantity": _vm.form.quantity, "showDialog": _vm.showDialogLots, "lots-group-all": _vm.lotsGroupAll, "lots_group": _vm.form.lots_group }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("select-lots-form", { attrs: { "showDialog": _vm.showDialogSelectLots, "lots-all": _vm.lotsAll, "itemId": _vm.form.item_id, "lots": _vm.form.lots, "quantity": _vm.form.quantity, "warehouseId": _vm.form.warehouse_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)], 1);
};
var _sfc_staticRenderFns$b = [];
var __component__$b = /* @__PURE__ */ normalizeComponent(
  _sfc_main$b,
  _sfc_render$b,
  _sfc_staticRenderFns$b,
  false,
  null,
  null,
  null,
  null
);
const InventoriesFormOutput = __component__$b.exports;
const _sfc_main$a = {
  components: { OutputLotsForm: SelectLotsForm, OutputLotsGroupForm: SelectLotsGroup },
  props: ["showDialog", "recordId"],
  data() {
    return {
      titleDialog: null,
      loading_submit: false,
      headers: headers_token,
      resource: "inventory",
      errors: {},
      form: {}
    };
  },
  async created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
    },
    async create() {
      this.titleDialog = "Traslados Masivos de Inventario";
    },
    async submit() {
      this.loading_submit = true;
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$refs.upload.clearFiles();
        this.close();
        if (response.data && response.data.length) {
          const h = this.$createElement;
          this.$msgbox({
            title: "Filas no importadas",
            message: h("div", null, response.data.map((line) => h("p", null, line))),
            type: "warning"
          });
        }
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$a = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "action": "/transfers/import", "show-file-list": true, "auto-upload": false, "multiple": false, "on-error": _vm.errorUpload, "before-upload": _vm.onBeforeUpload, "limit": 1, "data": _vm.form, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1), !_vm.stock_establishments ? _c("div", { staticClass: "col-12 mt-4 mb-2" }, [_c("a", { staticClass: "text-dark me-auto", attrs: { "href": "/transfers/download/import", "target": "_new" } }, [_c("span", { staticClass: "me-2" }, [_vm._v("Descargar formato de ejemplo para importar")]), _c("i", { staticClass: "fa fa-download" })])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)]);
};
var _sfc_staticRenderFns$a = [];
var __component__$a = /* @__PURE__ */ normalizeComponent(
  _sfc_main$a,
  _sfc_render$a,
  _sfc_staticRenderFns$a,
  false,
  null,
  null,
  null,
  null
);
const InventoriesTransferMassive = __component__$a.exports;
const _sfc_main$9 = {
  components: { OutputLotsForm: SelectLotsForm, OutputLotsGroupForm: SelectLotsGroup },
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      showDialogLotsOutput: false,
      showDialogLotsGroupOutput: false,
      resource: "inventory",
      errors: {},
      form: {},
      warehouses: [],
      lotsAll: [],
      lotsGroupAll: []
    };
  },
  async created() {
    this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.warehouses = response.data.warehouses;
    });
  },
  methods: {
    addRowOutputLot(lots) {
      this.form.lots = lots;
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    clickLotsGroup() {
      this.showDialogLotsGroupOutput = true;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        item_id: null,
        item_description: null,
        warehouse_id: null,
        warehouse_description: null,
        quantity: null,
        warehouse_new_id: null,
        quantity_move: null,
        lots_enabled: false,
        series_enabled: false,
        lots: [],
        detail: null
      };
    },
    async create() {
      this.titleDialog = "Traslado entre almacenes";
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        let data = response.data.data;
        this.form = _.clone(data);
        this.form.lots = [];
        this.form.lots_group = [];
        this.lotsAll = data.lots;
        this.lotsGroupAll = data.lots_group;
        this.form = Object.assign({}, this.form, {
          quantity_move: 0
        });
      });
    },
    async submit() {
      if (this.form.series_enabled) {
        if (this.form.lots.length !== parseInt(this.form.quantity_move)) {
          return this.$message.error(
            "La cantidad ingresada es diferente a las series seleccionadas"
          );
        }
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/move`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    addRowLotGroup(id) {
      this.form.lots_group = id;
    }
  }
};
var _sfc_render$9 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-input", { staticClass: "input-disabled", attrs: { "disabled": "" }, model: { value: _vm.form.item_description, callback: function($$v) {
    _vm.$set(_vm.form, "item_description", $$v);
  }, expression: "form.item_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad Actual")]), _c("el-input", { staticClass: "input-disabled", attrs: { "disabled": "" }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } })], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén Inicial")]), _c("el-input", { staticClass: "input-disabled", attrs: { "readonly": true, "disabled": "" }, model: { value: _vm.form.warehouse_description, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_description", $$v);
  }, expression: "form.warehouse_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad a trasladar")]), _c("el-input", { model: { value: _vm.form.quantity_move, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_move", $$v);
  }, expression: "form.quantity_move" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_new_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén Final")]), _c("el-select", { model: { value: _vm.form.warehouse_new_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_new_id", $$v);
  }, expression: "form.warehouse_new_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.warehouse_new_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_new_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.detail } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo de Traslado")]), _c("el-input", { model: { value: _vm.form.detail, callback: function($$v) {
    _vm.$set(_vm.form, "detail", $$v);
  }, expression: "form.detail" } }), _vm.errors.detail ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.detail[0]) } }) : _vm._e()], 1)]), _vm.form.item_id && _vm.form.warehouse_id && _vm.form.series_enabled ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcodeOutput.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _vm.form.item_id && _vm.form.lots_enabled ? _c("div", { staticClass: "col-md-4 mt-4", staticStyle: { "padding-top": "3%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotsGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lote]")])]) : _vm._e()])])]), _c("output-lots-form", { attrs: { "showDialog": _vm.showDialogLotsOutput, "itemId": _vm.form.item_id, "lots-all": _vm.lotsAll, "lots": _vm.form.lots, "quantity": _vm.form.quantity_move, "warehouseId": _vm.form.warehouse_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "addRowOutputLot": _vm.addRowOutputLot } }), _c("output-lots-group-form", { attrs: { "showDialog": _vm.showDialogLotsGroupOutput, "itemId": _vm.form.item_id, "lots-group-all": _vm.lotsGroupAll, "lots-group": _vm.form.lots_group, "quantity": _vm.form.quantity_move, "warehouseId": _vm.form.warehouse_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroupOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroupOutput = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)], 1);
};
var _sfc_staticRenderFns$9 = [];
var __component__$9 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$9,
  _sfc_render$9,
  _sfc_staticRenderFns$9,
  false,
  null,
  null,
  null,
  null
);
const InventoriesMove = __component__$9.exports;
const _sfc_main$8 = {
  components: { OutputLotsForm: SelectLotsForm, LotsGroup: SelectLotsGroup },
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      showDialogLotsOutput: false,
      titleDialog: null,
      resource: "inventory",
      errors: {},
      form: {},
      items: [],
      warehouses: [],
      lotsAll: [],
      lotsGroupAll: [],
      showDialogLotsGroup: false
    };
  },
  async created() {
    this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.items = response.data.items;
      this.warehouses = response.data.warehouses;
    });
  },
  methods: {
    addRowLotGroup(id) {
      this.form.selected_lots_group = id;
    },
    addRowOutputLot(lots) {
      this.form.lots = lots;
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    clickSelectLotsGroup() {
      if (!this.form.quantity_remove)
        return this.$message.error("Ingrese la cantidad a retirar.");
      if (isNaN(this.form.quantity_remove))
        return this.$message.error(
          "La cantidad a retirar no es un número válido."
        );
      this.showDialogLotsGroup = true;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        item_id: null,
        item_description: null,
        warehouse_id: null,
        warehouse_description: null,
        quantity: 0,
        quantity_remove: 0,
        lots_enabled: false,
        lots: [],
        lots_group: [],
        selected_lots_group: []
      };
    },
    async create() {
      this.titleDialog = "Retirar producto de almacén";
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        let data = response.data.data;
        this.form = _.clone(data);
        this.form.lots = [];
        this.form.lots_group = [];
        this.lotsAll = data.lots;
        this.lotsGroupAll = data.lots_group;
        this.form = Object.assign({}, this.form, {
          quantity_remove: 0
        });
      });
    },
    validetLotsGroup() {
      if (this.form.lots_enabled) {
        if (!this.form.selected_lots_group)
          return this.getObjectResponse(
            false,
            "Debe seleccionar los lotes."
          );
        if (this.getTotalCompromiseQuantity() != parseFloat(this.form.quantity_remove))
          return this.getObjectResponse(
            false,
            "La cantidad a retirar es diferente del total comprometido."
          );
      }
      return this.getObjectResponse();
    },
    getObjectResponse(success = true, message = null) {
      return {
        success,
        message
      };
    },
    getTotalCompromiseQuantity() {
      return _.sumBy(
        this.form.selected_lots_group,
        "compromise_quantity"
      );
    },
    async submit() {
      if (this.form.series_enabled) {
        if (this.form.lots.length !== parseInt(this.form.quantity_remove)) {
          return this.$message.error(
            "La cantidad ingresada es diferente a las series seleccionadas"
          );
        }
      }
      const validet_lots_group = this.validetLotsGroup();
      if (!validet_lots_group.success)
        return this.$message.error(validet_lots_group.message);
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/remove`, this.form).then((response) => {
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
          console.log(error);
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
var _sfc_render$8 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-input", { staticClass: "input-disabled", attrs: { "readonly": true, "disabled": "" }, model: { value: _vm.form.item_description, callback: function($$v) {
    _vm.$set(_vm.form, "item_description", $$v);
  }, expression: "form.item_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input", { model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } })], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén Inicial")]), _c("el-input", { staticClass: "input-disabled", attrs: { "readonly": true, "disabled": "" }, model: { value: _vm.form.warehouse_description, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_description", $$v);
  }, expression: "form.warehouse_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity_remove } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad a retirar")]), _c("el-input", { model: { value: _vm.form.quantity_remove, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_remove", $$v);
  }, expression: "form.quantity_remove" } }), _vm.errors.quantity_remove ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_remove[0]) } }) : _vm._e()], 1)]), _vm.form.item_id && _vm.form.warehouse_id && _vm.form.series_enabled && _vm.form.quantity_remove > 0 ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcodeOutput.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _vm.form.item_id && _vm.form.warehouse_id && _vm.form.lots_enabled ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLotsGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lotes]")])]) : _vm._e()])])]), _c("output-lots-form", { attrs: { "showDialog": _vm.showDialogLotsOutput, "itemId": _vm.form.item_id, "lots-all": _vm.lotsAll, "lots": _vm.form.lots, "quantity": _vm.form.quantity_remove, "warehouseId": _vm.form.warehouse_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "addRowOutputLot": _vm.addRowOutputLot } }), _c("lots-group", { attrs: { "showDialog": _vm.showDialogLotsGroup, "itemId": _vm.form.item_id, "lots-group-all": _vm.lotsGroupAll, "lots_group": _vm.form.lots_group, "quantity": _vm.form.quantity_remove, "compromise-all-quantity": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)], 1);
};
var _sfc_staticRenderFns$8 = [];
var __component__$8 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$8,
  _sfc_render$8,
  _sfc_staticRenderFns$8,
  false,
  null,
  null,
  null,
  null
);
const InventoriesRemove = __component__$8.exports;
const _sfc_main$7 = {
  props: {
    show: {
      type: Boolean,
      required: false,
      default: false
    },
    products: {
      type: Array,
      required: false,
      default: []
    }
  },
  data() {
    return {
      errors: {},
      resource: "inventory",
      form: {
        warehouse_id: "",
        quantity: 0,
        reason: ""
      },
      warehouses: [],
      records: [],
      loading: false
    };
  },
  created() {
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.warehouses = response.data.warehouses;
    });
  },
  methods: {
    onApplyAll() {
      this.records = this.records.map((r) => {
        r.warehouse_new_id = this.form.warehouse_id;
        r.quantity_move = this.form.quantity || 1;
        r.detail = this.form.reason || "";
        return r;
      });
    },
    onSubmit() {
      this.loading = true;
      const data = {
        items: this.records
      };
      this.$http.post(`/${this.resource}/move-multilple`, data).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.onClose();
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onClose() {
      this.$emit("update:show", false);
    },
    create() {
      const params = {
        ids: this.products.map((p) => p.id)
      };
      this.$http.get(`/${this.resource}/record/multiple`, { params }).then((response) => {
        this.records = response.data.data;
      });
    }
  }
};
var _sfc_render$7 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Trasladar múltiples productos entre almacenes", "width": "80%", "visible": _vm.show, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-6 col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Almacén" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-6 col-md-2" }, [_c("el-input", { attrs: { "placeholder": "Cantidad a trasladar", "type": "number" }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } })], 1), _c("div", { staticClass: "form-group col-6 col-md-5" }, [_c("el-input", { attrs: { "maxlength": "100", "placeholder": "Razón" }, model: { value: _vm.form.reason, callback: function($$v) {
    _vm.$set(_vm.form, "reason", $$v);
  }, expression: "form.reason" } })], 1), _c("div", { staticClass: "form-group col-6 col-md-2" }, [_c("el-button", { attrs: { "type": "success" }, on: { "click": _vm.onApplyAll } }, [_vm._v("Aplicar a todos")])], 1)]), _c("br"), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered table-hover" }, [_c("thead", [_c("tr", [_c("th", { attrs: { "width": "200" } }, [_vm._v("Producto")]), _c("th", [_vm._v("Almacén local")]), _c("th", [_vm._v("Cant. actual")]), _c("th", [_vm._v("Almacén final")]), _c("th", [_vm._v("Can. a trasladar")]), _c("th", [_vm._v("Motivo de traslado")])])]), _c("tbody", _vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.item_description))]), _c("td", [_vm._v(_vm._s(row.warehouse_description))]), _c("td", [_vm._v(_vm._s(_vm._f("toDecimals")(row.quantity)))]), _c("td", [_c("el-select", { model: { value: row.warehouse_new_id, callback: function($$v) {
      _vm.$set(row, "warehouse_new_id", $$v);
    }, expression: "row.warehouse_new_id" } }, _vm._l(_vm.warehouses, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("td", [_c("el-input", { attrs: { "type": "number" }, model: { value: row.quantity_move, callback: function($$v) {
      _vm.$set(row, "quantity_move", $$v);
    }, expression: "row.quantity_move" } })], 1), _c("td", [_c("el-input", { attrs: { "maxlength": "100" }, model: { value: row.detail, callback: function($$v) {
      _vm.$set(row, "detail", $$v);
    }, expression: "row.detail" } })], 1)]);
  }), 0)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": _vm.onSubmit } }, [_vm._v("Guardar")])], 1)]);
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
const MoveGlobal = __component__$7.exports;
const _sfc_main$6 = {
  props: ["showDialog"],
  data() {
    return {
      loading: false,
      loading_search: false,
      loading_submit: false,
      titleDialog: null,
      resource: "reports/inventory-movements",
      errors: {},
      form: {},
      pagination: {},
      items: [],
      warehouses: [],
      records: [],
      searched: false,
      all_inventory_transactions: [],
      inventory_transactions: [],
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      }
    };
  },
  created() {
    this.initForm();
    this.initTables();
  },
  methods: {
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/${type}/?${query}`, "_blank");
    },
    changeMovementType() {
      this.form.inventory_transaction_id = null;
      this.inventory_transactions = _.filter(this.all_inventory_transactions, { type: this.form.movement_type });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        item_id: null,
        warehouse_id: null,
        movement_type: "all",
        inventory_transaction_id: null,
        date_start: null,
        date_end: null,
        order_inventory_transaction_id: true
      };
      this.searched = false;
      this.changeMovementType();
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    async initTables() {
      await this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.all_inventory_transactions = response.data.inventory_transactions;
      });
      await this.searchRemoteItems("");
    },
    async create() {
      this.loading = true;
      this.titleDialog = "Reporte de movimientos";
      this.initForm();
      this.loading = false;
    },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      await this.$http.post(`/inventory/search_items`, { "search": search }).then((response) => {
        this.items = response.data.items;
      }).then(() => {
        this.loading_search = false;
      });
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
      this.records = [];
      this.errors = {};
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
        this.searched = true;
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
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
    },
    downloadPdfGuide(guide_id) {
      if (guide_id) {
        window.open(`/reports/kardex/get_pdf_guide/${guide_id}`, "_blank");
      }
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$6 = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "width": "80%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-select", { attrs: { "clearable": true, "filterable": "", "remote": "", "remote-method": _vm.searchRemoteItems, "loading": _vm.loading_search }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")])])], 2), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.movement_type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo")]), _c("el-select", { on: { "change": _vm.changeMovementType }, model: { value: _vm.form.movement_type, callback: function($$v) {
    _vm.$set(_vm.form, "movement_type", $$v);
  }, expression: "form.movement_type" } }, [_c("el-option", { key: "all", attrs: { "label": "Todos", "value": "all" } }), _c("el-option", { key: "input", attrs: { "label": "Ingreso", "value": "input" } }), _c("el-option", { key: "output", attrs: { "label": "Salida", "value": "output" } })], 1), _vm.errors.movement_type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.movement_type[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_transaction_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Motivo traslado")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.inventory_transaction_id, callback: function($$v) {
    _vm.$set(_vm.form, "inventory_transaction_id", $$v);
  }, expression: "form.inventory_transaction_id" } }, _vm._l(_vm.inventory_transactions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.inventory_transaction_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.inventory_transaction_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { staticClass: "mt-4", model: { value: _vm.form.order_inventory_transaction_id, callback: function($$v) {
    _vm.$set(_vm.form, "order_inventory_transaction_id", $$v);
  }, expression: "form.order_inventory_transaction_id" } }, [_vm._v("Ordenar por motivo de traslado")])], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "type": "date", "picker-options": _vm.pickerOptionsDates, "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1), _c("div", { staticClass: "col-md-9", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar")]), _vm.records.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "danger", "icon": "el-icon-tickets" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")])] : _vm._e()], 2)]), _vm.searched && !_vm.loading_submit && _vm.records.length === 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("strong", [_vm._v("No se encontraron resultados")])])]) : _vm._e(), _vm.records.length > 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-end" }, [_vm._v("#")]), _c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-start" }, [_vm._v("Fecha y hora transacción")]), _c("th", { staticClass: "text-start" }, [_vm._v("Documento")]), _c("th", { staticClass: "text-start" }, [_vm._v("Almacén")]), _c("th", { staticClass: "text-start" }, [_vm._v("Motivo de traslado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Entrada")]), _c("th", { staticClass: "text-end" }, [_vm._v("Salida")]), _c("th")])]), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(_vm.customIndex(index2)) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.item_description) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.date_time) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.guide_number) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.warehouse_name) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.description) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.input) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.output) + " ")]), _c("td", { staticClass: "text-end" }, [row.guide_id ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadPdfGuide(row.guide_id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-type-pdf", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" } }), _c("path", { attrs: { "d": "M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6" } }), _c("path", { attrs: { "d": "M17 18h2" } }), _c("path", { attrs: { "d": "M20 15h-3v6" } }), _c("path", { attrs: { "d": "M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1" } })])]) : _vm._e()])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])]) : _vm._e()])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const MovementReport = __component__$6.exports;
const _sfc_main$5 = {
  components: { OutputLotsForm: SelectLotsForm, OutputLotsGroupForm: SelectLotsGroup },
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      showDialogLotsOutput: false,
      showDialogLotsGroup: false,
      resource: "inventory",
      errors: {},
      form: {},
      warehouses: [],
      lotsAll: [],
      lotsGroupAll: []
    };
  },
  async created() {
    this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.warehouses = response.data.warehouses;
    });
  },
  methods: {
    addRowOutputLot(lots) {
      this.form.lots = lots;
    },
    addRowLotGroup(id) {
      this.form.selected_lots_group = id;
    },
    clickLotcodeOutput() {
      this.showDialogLotsOutput = true;
    },
    clickSelectLotsGroup() {
      this.showDialogLotsGroup = true;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        item_id: null,
        item_description: null,
        warehouse_id: null,
        warehouse_description: null,
        quantity: null,
        quantity_real: null,
        lots_enabled: false,
        series_enabled: false,
        lots: []
      };
    },
    async create() {
      this.titleDialog = "Ajuste de stock";
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        let data = response.data.data;
        this.form = _.clone(data);
        this.form.lots = [];
        this.form.lots_group = [];
        this.lotsAll = data.lots;
        this.lotsGroupAll = data.lots_group;
        this.form = Object.assign({}, this.form, {
          quantity_real: 0
        });
      });
    },
    async submit() {
      if (this.form.series_enabled) {
        if (this.form.lots.length !== parseInt(this.form.quantity_real)) {
          return this.$message.error(
            "La cantidad ingresada es diferente a las series seleccionadas"
          );
        }
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/stock`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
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
var _sfc_render$5 = function render9() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Producto")]), _c("el-input", { staticClass: "input-disabled", attrs: { "disabled": "", "readonly": true }, model: { value: _vm.form.item_description, callback: function($$v) {
    _vm.$set(_vm.form, "item_description", $$v);
  }, expression: "form.item_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock en el sistema")]), _c("el-input", { staticClass: "input-disabled", attrs: { "disabled": "", "readonly": true }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } })], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group input-disabled-container" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-input", { staticClass: "input-disabled", attrs: { "disabled": "", "readonly": true }, model: { value: _vm.form.warehouse_description, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_description", $$v);
  }, expression: "form.warehouse_description" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock real")]), _c("el-input", { model: { value: _vm.form.quantity_real, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_real", $$v);
  }, expression: "form.quantity_real" } })], 1)]), _vm.form.item_id && _vm.form.warehouse_id && _vm.form.series_enabled ? _c("div", { staticClass: "col-md-4 mt-4" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcodeOutput.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _vm.form.item_id && _vm.form.warehouse_id && _vm.form.lots_enabled ? _c("div", { staticClass: "col-md-4 mt-4", staticStyle: { "display": "none" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLotsGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lotes]")])]) : _vm._e()])])]), _c("output-lots-form", { attrs: { "showDialog": _vm.showDialogLotsOutput, "itemId": _vm.form.item_id, "lots-all": _vm.lotsAll, "lots": _vm.form.lots, "quantity": _vm.form.quantity_real, "warehouseId": _vm.form.warehouse_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsOutput = $event;
  }, "addRowOutputLot": _vm.addRowOutputLot } }), _c("output-lots-group-form", { attrs: { "showDialog": _vm.showDialogLotsGroup, "itemId": _vm.form.item_id, "lots-group-all": _vm.lotsGroupAll, "lots_group": _vm.form.lots_group, "quantity": _vm.form.quantity_real, "compromise-all-quantity": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Aceptar")])], 1)], 1);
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
const InventoriesStock = __component__$5.exports;
const _sfc_main$4 = {
  props: {
    show: {
      type: Boolean,
      required: false,
      default: false
    },
    products: {
      type: Array,
      required: false,
      default: []
    }
  },
  data() {
    return {
      errors: {},
      resource: "inventory",
      form: {
        warehouse_id: "",
        quantity: 0,
        reason: ""
      },
      warehouses: [],
      records: [],
      loading: false
    };
  },
  created() {
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.warehouses = response.data.warehouses;
    });
  },
  methods: {
    setAllProducts() {
      this.records = this.records.map((i) => {
        i.warehouse_new_id = this.form.warehouse_id;
        i.quantity_real = this.form.quantity || 1;
        i.detail = this.form.reason || "";
        return i;
      });
    },
    onSubmit() {
      this.loading = true;
      const data = {
        items: this.records
      };
      this.$http.post(`/${this.resource}/stock-multilple`, data).then((response) => {
        if (response.data.success) {
          this.$eventHub.$emit("reloadData");
        }
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.onClose();
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onClose() {
      this.$emit("update:show", false);
    },
    create() {
      const params = {
        ids: this.products.map((p) => p.id)
      };
      this.$http.get(`/${this.resource}/record/multiple`, { params }).then((response) => {
        this.records = response.data.data;
      });
    }
  }
};
var _sfc_render$4 = function render10() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Ajuste de stock para múltiples productos", "width": "80%", "visible": _vm.show, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-6 col-md-3" }, [_c("p", [_vm._v("Stock Real")])]), _c("div", { staticClass: "form-group col-6 col-md-2" }, [_c("el-input", { attrs: { "placeholder": "Cantidad a trasladar", "type": "number" }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } })], 1), _c("div", { staticClass: "form-group col-6 col-md-2" }, [_c("el-button", { attrs: { "type": "success" }, on: { "click": _vm.setAllProducts } }, [_vm._v("Aplicar a todos")])], 1)]), _c("br"), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered table-hover" }, [_c("thead", [_c("tr", [_c("th", { attrs: { "width": "200" } }, [_vm._v("Producto")]), _c("th", [_vm._v("Almacén")]), _c("th", [_vm._v("Cant. actual")]), _c("th", [_vm._v("Stock real")])])]), _c("tbody", _vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.item_description))]), _c("td", [_vm._v(_vm._s(row.warehouse_description))]), _c("td", [_vm._v(_vm._s(_vm._f("toDecimals")(row.quantity)))]), _c("td", [_c("el-input", { attrs: { "type": "number" }, model: { value: row.quantity_real, callback: function($$v) {
      _vm.$set(row, "quantity_real", $$v);
    }, expression: "row.quantity_real" } })], 1)]);
  }), 0)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": _vm.onSubmit } }, [_vm._v("Guardar")])], 1)]);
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
const StockGlobal = __component__$4.exports;
const _sfc_main$3 = {
  props: ["showDialog"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      resource: "inventory",
      stock_establishments: false,
      errors: {},
      form: {},
      warehouses: []
    };
  },
  computed: {
    actionsUrl() {
      return this.stock_establishments ? "/inventory/import/stock-establishments" : "/inventory/import";
    }
  },
  async created() {
    this.initForm();
    await this.onFetchTables();
  },
  methods: {
    onBeforeUpload(file) {
    },
    async onFetchTables() {
      this.loading_submit = true;
      await this.$http.get("/items/import/tables").then((response) => {
        this.warehouses = response.data.warehouses;
      }).finally(() => this.loading_submit = false);
    },
    initForm() {
      this.errors = {};
      this.form = {
        warehouse_id: null
      };
      this.stock_establishments = false;
    },
    create() {
      this.titleDialog = "Importar Ajuste de Stock";
    },
    async submit() {
      if (!this.stock_establishments && !this.form.warehouse_id) {
        this.$message.warning("Seleccione un almacén para poder continuar");
        return;
      }
      this.loading_submit = true;
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.$eventHub.$emit("reloadTables");
        this.$refs.upload.clearFiles();
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(error) {
      console.log(error);
    },
    downloadFormat() {
      window.open(`/${this.resource}/stock-establishments-format/export`, "_blank");
    }
  }
};
var _sfc_render$3 = function render11() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group" }, [_c("el-checkbox", { model: { value: _vm.stock_establishments, callback: function($$v) {
    _vm.stock_establishments = $$v;
  }, expression: "stock_establishments" } }, [_vm._v(" Stock masivos para los establecimientos ")])], 1), !_vm.stock_establishments ? _c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { attrs: { "for": "warehouse" } }, [_vm._v("Almacén")]), _c("el-select", { model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(w) {
    return _c("el-option", { key: w.id, attrs: { "label": w.description, "value": w.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "action": _vm.actionsUrl, "show-file-list": true, "auto-upload": false, "multiple": false, "on-error": _vm.errorUpload, "before-upload": _vm.onBeforeUpload, "limit": 1, "data": _vm.form, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1), !_vm.stock_establishments ? _c("div", { staticClass: "col-12 mt-4 mb-2" }, [_c("a", { staticClass: "text-dark me-auto", attrs: { "href": "/formats/stock_real.xlsx", "target": "_new" } }, [_c("span", { staticClass: "me-2" }, [_vm._v("Descargar formato de ejemplo para importar")]), _c("i", { staticClass: "fa fa-download" })])]) : _c("div", { staticClass: "col-12 mt-4 mb-2" }, [_c("a", { staticClass: "text-dark me-auto", attrs: { "href": "/", "target": "_new" }, on: { "click": function($event) {
    return _vm.downloadFormat();
  } } }, [_c("span", { staticClass: "me-2" }, [_vm._v("Descargar formato de ejemplo (stock establecimientos)")]), _c("i", { staticClass: "fa fa-download" })])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const StockImport = __component__$3.exports;
const _sfc_main$2 = {
  props: ["showDialog"],
  data() {
    return {
      loading: false,
      loading_search: false,
      loading_submit: false,
      titleDialog: null,
      resource: "reports/inventory-movements",
      errors: {},
      form: {},
      pagination: {},
      items: [],
      warehouses: [],
      records: [],
      inventory_transactions: [],
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      columns: []
    };
  },
  created() {
    this.initForm();
    this.initTables();
  },
  methods: {
    changeClearInput() {
      this.form.search_input = null;
    },
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/stock/format-stock-fit/${type}/?${query}`, "_blank");
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        warehouse_id: null,
        date_start: null,
        date_end: null,
        order_by_timestamps: false,
        order_by_item: false,
        search_column: "description",
        search_input: null
      };
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
    },
    async initTables() {
      await this.$http.get(`/${this.resource}/filter-stock-fit`).then((response) => {
        this.warehouses = response.data.warehouses;
        this.columns = response.data.columns;
      });
      await this.searchRemoteItems("");
    },
    async create() {
      this.loading = true;
      this.titleDialog = "Reporte ajuste de stock";
      this.initForm();
      this.loading = false;
    },
    async searchRemoteItems(search) {
      this.loading_search = true;
      this.items = [];
      await this.$http.post(`/inventory/search_items`, { "search": search }).then((response) => {
        this.items = response.data.items;
      }).then(() => {
        this.loading_search = false;
      });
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
      this.records = [];
      this.errors = {};
      return this.$http.get(`/${this.resource}/stock/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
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
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.form
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    getItemCode(itemDescription) {
      if (!itemDescription)
        return "";
      const parts = itemDescription.split(" - ");
      return parts[0] || "";
    },
    getItemName(itemDescription) {
      if (!itemDescription)
        return "";
      const parts = itemDescription.split(" - ");
      return parts.length > 1 ? parts[1] : itemDescription;
    }
  }
};
var _sfc_render$2 = function render12() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "width": "80%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Filtrar por")]), _c("el-select", { on: { "change": _vm.changeClearInput }, model: { value: _vm.form.search_column, callback: function($$v) {
    _vm.$set(_vm.form, "search_column", $$v);
  }, expression: "form.search_column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Valor de búsqueda")]), _c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar", "prefix-icon": "el-icon-search" }, model: { value: _vm.form.search_input, callback: function($$v) {
    _vm.$set(_vm.form, "search_input", $$v);
  }, expression: "form.search_input" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "type": "date", "picker-options": _vm.pickerOptionsDates, "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, model: { value: _vm.form.date_end, callback: function($$v) {
    _vm.$set(_vm.form, "date_end", $$v);
  }, expression: "form.date_end" } })], 1), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { staticClass: "mt-4", model: { value: _vm.form.order_by_item, callback: function($$v) {
    _vm.$set(_vm.form, "order_by_item", $$v);
  }, expression: "form.order_by_item" } }, [_vm._v("Ordenar por producto")])], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { staticClass: "mt-4", model: { value: _vm.form.order_by_timestamps, callback: function($$v) {
    _vm.$set(_vm.form, "order_by_timestamps", $$v);
  }, expression: "form.order_by_timestamps" } }, [_vm._v("Ordenar por fecha - hora")])], 1)]), _c("div", { staticClass: "col-md-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecordsByFilter.apply(null, arguments);
  } } }, [_vm._v("Buscar")]), _vm.records.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "danger", "icon": "el-icon-tickets" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")])] : _vm._e()], 2)]), _vm.records.length > 0 ? _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Código")]), _c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha y hora transacción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Motivo de traslado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Stock sistema")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ajuste")]), _c("th", { staticClass: "text-center" }, [_vm._v("Stock real")])])]), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(" " + _vm._s(_vm.customIndex(index2)) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.getItemCode(row.item_description)) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.getItemName(row.item_description)) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.date_time) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.description) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.system_stock) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.real_stock - row.system_stock) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.real_stock) + " ")])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])]) : _vm._e()])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const StockReport = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "specialAttributeType"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      resource: null,
      errors: {},
      form: {},
      warehouses: [],
      url_format_example: null
    };
  },
  async created() {
    this.initForm();
    await this.getTables();
  },
  methods: {
    onBeforeUpload(file) {
    },
    async getTables() {
      await this.$http.get("/items/import/tables").then((response) => {
        this.warehouses = response.data.warehouses;
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        warehouse_id: null
      };
    },
    create() {
      this.setData();
    },
    setData() {
      this.resource = `items/import-${this.specialAttributeType}`;
      if (this.specialAttributeType === "item-lots-group") {
        this.titleDialog = "Importar productos con lotes";
        this.url_format_example = "/formats/movement_item_lots_group.xlsx";
      } else if (this.specialAttributeType === "item-lots") {
        this.titleDialog = "Importar productos con series";
        this.url_format_example = "/formats/movement_item_lots.xlsx";
      }
    },
    async submit() {
      if (!this.form.warehouse_id)
        return this.$message.error("Seleccione un almacén para poder continuar");
      this.loading_submit = true;
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.$refs.upload.clearFiles();
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(error) {
      console.log(error);
    }
  }
};
var _sfc_render$1 = function render13() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { attrs: { "for": "warehouse" } }, [_vm._v("Almacén")]), _c("el-select", { model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(w) {
    return _c("el-option", { key: w.id, attrs: { "label": w.description, "value": w.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "action": _vm.resource, "show-file-list": true, "auto-upload": false, "multiple": false, "on-error": _vm.errorUpload, "before-upload": _vm.onBeforeUpload, "limit": 1, "data": _vm.form, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 mt-4 mb-2" }, [_c("a", { staticClass: "text-dark mr-auto", attrs: { "href": _vm.url_format_example, "target": "_new" } }, [_c("span", { staticClass: "mr-2" }, [_vm._v("Descargar formato de ejemplo para importar")]), _c("i", { staticClass: "fa fa-download" })])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const ImportSpecialAttributes = __component__$1.exports;
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["type", "typeUser", "hasTransferPermission"],
  components: {
    DataTable,
    InventoriesForm,
    InventoriesMove,
    InventoriesRemove,
    InventoriesFormOutput,
    InventoriesTransferMassive,
    MoveGlobal,
    MovementReport,
    InventoriesStock,
    StockGlobal,
    StockImport,
    StockReport,
    ImportSpecialAttributes
  },
  data() {
    return {
      showHideModalMoveGlobal: false,
      selectedItems: [],
      totalRecords: 0,
      title: null,
      showDialog: false,
      showDialogMove: false,
      showDialogRemove: false,
      showDialogOutput: false,
      resource: "inventory",
      recordId: null,
      typeTransaction: null,
      showDialogMovementReport: false,
      showDialogStock: false,
      showHideStockMoveGlobal: false,
      showImportDialog: false,
      showDialogStockReport: false,
      showDialogSpecialAttributes: false,
      showDialogTransferMassive: false,
      special_attribute_type: null,
      routesTransfer: [
        { name: "Crear Traslado", route: "/transfers/create" },
        { name: "Listar traslados", route: "/transfers" },
        { name: "Traslados masivos", route: "transfer-massive" }
      ]
    };
  },
  created() {
    this.title = "Inventario";
  },
  methods: {
    handleRedirect(command) {
      if (command === "transfer-massive") {
        this.showDialogTransferMassive = true;
        return;
      }
      if (command) {
        window.location.href = command;
      }
    },
    clickImportSpecialAttributes(type) {
      this.showDialogSpecialAttributes = true;
      this.special_attribute_type = type;
    },
    clickReport() {
      this.showDialogMovementReport = true;
    },
    async onOpenModalMoveGlobal() {
      const itemsSelecteds = await this.$refs.datatable.records.filter(
        (p) => p.selected
      );
      if (itemsSelecteds.length > 0) {
        this.selectedItems = itemsSelecteds;
        this.showHideModalMoveGlobal = true;
      } else {
        this.$message({
          message: "Selecciona uno o más productos.",
          type: "warning"
        });
      }
    },
    async onChangeSelectedStatus(row) {
      this.$forceUpdate();
      this.selectedItems = this.$refs.datatable.records.filter((item) => item.selected);
      this.syncRecordCount();
    },
    onChecktAll() {
      this.$refs.datatable.records = this.$refs.datatable.records.map((r) => {
        r.selected = !r.has_variations;
        return r;
      });
      this.selectedItems = this.$refs.datatable.records.filter((r) => r.selected);
      this.syncRecordCount();
    },
    onUnCheckAll() {
      this.$refs.datatable.records = this.$refs.datatable.records.map((r) => {
        r.selected = false;
        return r;
      });
      this.selectedItems = [];
      this.syncRecordCount();
    },
    toggleSelectAll(checked) {
      if (checked) {
        this.onChecktAll();
        return;
      }
      this.onUnCheckAll();
    },
    syncRecordCount() {
      var _a;
      const records = ((_a = this.$refs.datatable) == null ? void 0 : _a.records) || [];
      this.totalRecords = records.filter((r) => !r.has_variations).length;
    },
    variationsStockText(row) {
      if (!row.variations_total) {
        return "Sin variaciones en este almacén";
      }
      const label = row.variations_total === 1 ? "variación" : "variaciones";
      return `${row.variations_stock} en ${row.variations_total} ${label}`;
    },
    clickMove(recordId) {
      this.recordId = recordId;
      this.showDialogMove = true;
    },
    clickCreate(type) {
      this.recordId = null;
      this.typeTransaction = type;
      this.showDialog = true;
    },
    clickRemove(recordId) {
      this.recordId = recordId;
      this.showDialogRemove = true;
    },
    clickOutput() {
      this.recordId = null;
      this.showDialogOutput = true;
    },
    clickStock(recordId) {
      this.recordId = recordId;
      this.showDialogStock = true;
    },
    async onOpenModalStockGlobal() {
      const itemsSelecteds = await this.$refs.datatable.records.filter(
        (p) => p.selected
      );
      if (itemsSelecteds.length > 0) {
        this.selectedItems = itemsSelecteds;
        this.showHideStockMoveGlobal = true;
      } else {
        this.$message({
          message: "Selecciona uno o más productos.",
          type: "warning"
        });
      }
    },
    clickImport() {
      this.showImportDialog = true;
    },
    clickReportStock() {
      this.showDialogStockReport = true;
    }
  },
  computed: {
    hasSelectedItems() {
      return this.selectedItems.length > 0;
    },
    allSelected() {
      return this.totalRecords > 0 && this.selectedItems.length === this.totalRecords;
    }
  }
};
var _sfc_render = function render14() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/inventory" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _vm.typeUser == "admin" ? _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.hasTransferPermission ? _c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": _vm.handleRedirect } }, [_c("button", { staticClass: "btn btn-success btn-sm mt-2 me-2", attrs: { "type": "button" } }, [_vm._v(" Traslados "), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.routesTransfer, function(column, index2) {
    return _c("el-dropdown-item", { key: index2, attrs: { "command": column.route } }, [_c("span", [_vm._v(" " + _vm._s(column.name) + " ")])]);
  }), 1)], 1) : _vm._e(), _c("button", { staticClass: "btn btn-success btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImport();
  } } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Imp. Ajuste de stock ")]), _c("button", { staticClass: "btn btn-success btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickReportStock();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Reporte Aj. stock ")]), _c("button", { staticClass: "btn btn-success btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickReport();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Reporte ")]), _c("div", { staticClass: "btn-group flex-wrap" }, [_vm._m(0), _c("div", { staticClass: "dropdown-menu", staticStyle: { "position": "absolute", "will-change": "transform", "top": "0px", "left": "0px", "transform": "translate3d(0px, 42px, 0px)" }, attrs: { "role": "menu", "x-placement": "bottom-start" } }, [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImportSpecialAttributes("item-lots-group");
  } } }, [_vm._v("Lotes")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImportSpecialAttributes("item-lots");
  } } }, [_vm._v("Series")])])]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate("input");
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Ingreso ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickOutput();
  } } }, [_c("i", { staticClass: "fa fa-minus-circle" }), _vm._v(" Salida ")])], 1) : _vm._e()]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_vm.hasSelectedItems ? _c("el-dropdown", { staticClass: "btn-massive-actions" }, [_c("el-button", { staticClass: "btn dropdown-toggle", attrs: { "aria-expanded": "false", "data-bs-toggle": "dropdown", "type": "button" } }, [_vm._v(" Acciones masivas "), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
    return _vm.onOpenModalMoveGlobal.apply(null, arguments);
  } } }, [_vm._v("Trasladar")]), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
    return _vm.onOpenModalStockGlobal.apply(null, arguments);
  } } }, [_vm._v("Ajustar stock")])], 1)], 1) : _vm._e(), _c("data-table", { ref: "datatable", attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { key: index2 }, [_c("td", [!row.has_variations ? _c("el-checkbox", { on: { "change": function($event) {
      return _vm.onChangeSelectedStatus(row);
    } }, model: { value: row.selected, callback: function($$v) {
      _vm.$set(row, "selected", $$v);
    }, expression: "row.selected" } }) : _vm._e()], 1), _c("td", [_vm._v(_vm._s(row.item_fulldescription))]), _c("td", [_vm._v(_vm._s(row.warehouse_description))]), _c("td", { staticClass: "text-end" }, [!row.has_variations ? _c("div", { class: { "text-danger": row.stock < 0 } }, [_vm._v(" " + _vm._s(row.stock) + " ")]) : _vm._e(), row.has_variations ? _c("small", { staticClass: "text-soft" }, [_vm._v(" " + _vm._s(_vm.variationsStockText(row)) + " ")]) : _vm._e()]), row.has_variations ? _c("td", { staticClass: "text-end" }, [_c("small", { staticClass: "text-soft" }, [_vm._v("Se gestiona por variación")])]) : _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickMove(row.id);
    } } }, [_vm._v(" Trasladar ")]), _vm.typeUser == "admin" ? _c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemove(row.id);
    } } }, [_vm._v(" Remover ")]) : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickStock(row.id);
    } } }, [_vm._v(" Ajuste "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Ajuste: stock del sistema no cuadre con el stock real", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_c("el-checkbox", { attrs: { "value": _vm.allSelected }, on: { "change": _vm.toggleSelectAll } })], 1), _c("th", [_vm._v("Producto")]), _c("th", [_vm._v("Almacén")]), _c("th", { staticClass: "text-end" }, [_vm._v("Stock")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1), _c("inventories-form", { attrs: { "showDialog": _vm.showDialog, "type": _vm.typeTransaction }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("inventories-form-output", { attrs: { "showDialog": _vm.showDialogOutput }, on: { "update:showDialog": function($event) {
    _vm.showDialogOutput = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOutput = $event;
  } } }), _c("inventories-move", { attrs: { "showDialog": _vm.showDialogMove, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogMove = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogMove = $event;
  } } }), _c("inventories-remove", { attrs: { "showDialog": _vm.showDialogRemove, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogRemove = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogRemove = $event;
  } } }), _c("MoveGlobal", { attrs: { "products": _vm.selectedItems, "show": _vm.showHideModalMoveGlobal }, on: { "update:show": function($event) {
    _vm.showHideModalMoveGlobal = $event;
  } } }), _c("movement-report", { attrs: { "showDialog": _vm.showDialogMovementReport }, on: { "update:showDialog": function($event) {
    _vm.showDialogMovementReport = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogMovementReport = $event;
  } } }), _c("inventories-stock", { attrs: { "showDialog": _vm.showDialogStock, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogStock = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogStock = $event;
  } } }), _c("StockGlobal", { attrs: { "products": _vm.selectedItems, "show": _vm.showHideStockMoveGlobal }, on: { "update:show": function($event) {
    _vm.showHideStockMoveGlobal = $event;
  } } }), _c("stock-import", { attrs: { "showDialog": _vm.showImportDialog }, on: { "update:showDialog": function($event) {
    _vm.showImportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showImportDialog = $event;
  } } }), _c("stock-report", { attrs: { "showDialog": _vm.showDialogStockReport }, on: { "update:showDialog": function($event) {
    _vm.showDialogStockReport = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogStockReport = $event;
  } } }), _c("inventories-transfer-massive", { attrs: { "showDialog": _vm.showDialogTransferMassive, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogTransferMassive = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogTransferMassive = $event;
  } } }), _c("import-special-attributes", { attrs: { "showDialog": _vm.showDialogSpecialAttributes, "special-attribute-type": _vm.special_attribute_type }, on: { "update:showDialog": function($event) {
    _vm.showDialogSpecialAttributes = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSpecialAttributes = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2 dropdown-toggle", attrs: { "aria-expanded": "false", "data-bs-toggle": "dropdown", "type": "button" } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Importar "), _c("span", { staticClass: "caret" })]);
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
