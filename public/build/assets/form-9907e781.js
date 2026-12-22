import { p as paymentOrigins } from "./payment-destinations-2d4c05f4.js";
import { P as PurchaseFormItem } from "./item-cc8ee50f.js";
import PersonForm from "./form-c3726be5.js";
import { P as PurchaseOptions } from "./options-a45652f6.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { e as editableRowItems } from "./editable-row-items-b05dac25.js";
import { f as functions, e as exchangeRate, j as fnPaymentsFee, o as operationsForDiscounts } from "./functions-36dc29db.js";
import { s as showNamePdfOfDescription, f as fillMissingItemUnitPrice, c as calculateRowItem, a as getRowsWithInvalidUnitValue } from "./functions-fb58c2e1.js";
import { d as defaultCurrencyTypeId } from "./default-currency-167ef33e.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import "./payment-destinations-65fab7a6.js";
import "./form-defc7ac1.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./modal_item-12272887.js";
import "./incomeLots-ec652abb.js";
import "./data-tables.min-9d6522d6.js";
import "./index-bb6ed83d.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./vue.esm-79369350.js";
import "./vue-ckeditor5-5219b520.js";
import "./WeightedAverageCost-6b1c8f56.js";
import "./variation_chips-24466956.js";
import "./ensure-active-affectation-igv-type-02210025.js";
import "./item-variations-4a4d39d0.js";
import "./name-product-pdf-editor-fa03afc7.js";
import "./check-permission-edit-prices-53f94279.js";
const _sfc_main$3 = {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    affectation_igv_types: {
      type: Array,
      default: () => []
    },
    percentage_igv: {
      type: Number,
      default: 18
    }
  },
  data() {
    return {
      loading_search: false,
      filtered_supplies: [],
      supplyForm: {
        supply_id: null,
        quantity: 1,
        cost: 0,
        affectation_igv_type_id: "10"
        // Gravado por defecto
      }
    };
  },
  watch: {
    showDialog(val) {
      if (val) {
        this.filtered_supplies = [];
      }
    },
    "supplyForm.quantity"() {
    },
    "supplyForm.cost"() {
    },
    "supplyForm.affectation_igv_type_id"() {
    }
  },
  computed: {
    selectedSupply() {
      if (!this.supplyForm.supply_id)
        return null;
      return this.filtered_supplies.find((s) => s.id === this.supplyForm.supply_id);
    },
    unitValue() {
      const cost = parseFloat(this.supplyForm.cost) || 0;
      const percentage_igv = this.percentage_igv;
      if (this.supplyForm.affectation_igv_type_id === "10") {
        return (cost / (1 + percentage_igv)).toFixed(2);
      }
      return cost.toFixed(2);
    },
    totalIgv() {
      const quantity = parseFloat(this.supplyForm.quantity) || 0;
      const unit_value = parseFloat(this.unitValue);
      const percentage_igv = this.percentage_igv;
      if (this.supplyForm.affectation_igv_type_id === "10") {
        return (unit_value * quantity * percentage_igv).toFixed(2);
      }
      return "0.00";
    },
    totalLine() {
      const quantity = parseFloat(this.supplyForm.quantity) || 0;
      const cost = parseFloat(this.supplyForm.cost) || 0;
      return (quantity * cost).toFixed(2);
    },
    effectiveQuantity() {
      if (!this.selectedSupply)
        return "0.00";
      const quantity = parseFloat(this.supplyForm.quantity) || 0;
      const wastePercentage = this.selectedSupply.waste_percentage || 0;
      const effective = quantity * (1 - wastePercentage / 100);
      return effective.toFixed(2);
    },
    canAdd() {
      return this.supplyForm.supply_id && parseFloat(this.supplyForm.quantity) > 0 && parseFloat(this.supplyForm.cost) >= 0;
    }
  },
  methods: {
    searchSupplies(query) {
      if (query !== "") {
        this.loading_search = true;
        this.$http.get(`/restaurant/item-supplies/available/list?search=${query}`).then((response) => {
          this.filtered_supplies = response.data.data || response.data;
          this.loading_search = false;
        }).catch((error) => {
          console.error("Error al buscar insumos:", error);
          this.filtered_supplies = [];
          this.loading_search = false;
        });
      } else {
        this.filtered_supplies = [];
      }
    },
    handleSupplyChange() {
      if (this.selectedSupply) {
        this.supplyForm.cost = this.selectedSupply.cost || 0;
      }
    },
    addSupply() {
      if (!this.canAdd) {
        this.$message.warning("Complete todos los campos requeridos");
        return;
      }
      const affectation_igv_type = this.affectation_igv_types.find(
        (t) => t.id === this.supplyForm.affectation_igv_type_id
      );
      const quantity = parseFloat(this.supplyForm.quantity);
      const cost = parseFloat(this.supplyForm.cost);
      const percentage_igv = this.percentage_igv;
      let unit_value = cost;
      let total_igv = 0;
      if (this.supplyForm.affectation_igv_type_id === "10") {
        unit_value = cost / (1 + percentage_igv);
        total_igv = unit_value * quantity * percentage_igv;
      }
      const total_value = unit_value * quantity;
      const total = total_value + total_igv;
      const supplyWithStructure = {
        ...this.selectedSupply,
        unit_type: {
          id: this.selectedSupply.unit_type_id,
          description: this.selectedSupply.unit_type
        }
      };
      const supplyData = {
        supply_id: this.supplyForm.supply_id,
        supply: supplyWithStructure,
        quantity,
        cost,
        affectation_igv_type_id: this.supplyForm.affectation_igv_type_id,
        affectation_igv_type,
        // Campos calculados para el registro contable
        unit_value: _.round(unit_value, 6),
        total_value: _.round(total_value, 2),
        total_value_without_rounding: total_value,
        total_base_igv: _.round(total_value, 2),
        total_igv: _.round(total_igv, 2),
        total_igv_without_rounding: total_igv,
        total: _.round(total, 2),
        total_without_rounding: total,
        effective_quantity: parseFloat(this.effectiveQuantity),
        // Campos en 0 para compatibilidad con calculateTotal
        total_discount: 0,
        total_charge: 0,
        total_isc: 0,
        total_base_isc: 0,
        unit_price: cost,
        // Alias para compatibilidad
        warehouse_description: "",
        // Campo requerido para tabla
        lot_code: "",
        // Campo requerido para tabla
        item: { unit_type_id: this.selectedSupply.unit_type_id, unit_type_label: this.selectedSupply.unit_type_label || this.selectedSupply.unit_type_id },
        // Para mostrar unidad
        is_supply: true
      };
      this.$emit("supply-added", supplyData);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
      this.resetForm();
    },
    resetForm() {
      this.supplyForm = {
        supply_id: null,
        quantity: 1,
        cost: 0,
        affectation_igv_type_id: "10"
      };
    }
  }
};
var _sfc_render$3 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "title": "Añadir Insumo", "close-on-click-modal": false, "close-on-press-escape": false }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.addSupply.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Insumo")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchSupplies, "loading": _vm.loading_search, "placeholder": "Buscar insumo..." }, on: { "change": _vm.handleSupplyChange }, model: { value: _vm.supplyForm.supply_id, callback: function($$v) {
    _vm.$set(_vm.supplyForm, "supply_id", $$v);
  }, expression: "supplyForm.supply_id" } }, _vm._l(_vm.filtered_supplies, function(supply) {
    return _c("el-tooltip", { key: supply.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v(_vm._s(supply.name))]), _c("br"), _vm._v(" Unidad: " + _vm._s(supply.unit_type)), _c("br"), _vm._v(" Merma: " + _vm._s(supply.waste_percentage) + "%"), _c("br"), _vm._v(" Stock actual: " + _vm._s(supply.stock || 0) + " ")]), _c("el-option", { attrs: { "label": `${supply.name} (${supply.unit_type})`, "value": supply.id } }, [_c("span", { staticStyle: { "float": "left" } }, [_vm._v(_vm._s(supply.name))]), _c("span", { staticStyle: { "float": "right", "color": "#8492a6", "font-size": "13px" } }, [_vm._v(" " + _vm._s(supply.unit_type) + " - Merma: " + _vm._s(supply.waste_percentage) + "% ")])])], 1);
  }), 1)], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación IGV")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.supplyForm.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.supplyForm, "affectation_igv_type_id", $$v);
  }, expression: "supplyForm.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0.01, "step": 0.01 }, model: { value: _vm.supplyForm.quantity, callback: function($$v) {
    _vm.$set(_vm.supplyForm, "quantity", $$v);
  }, expression: "supplyForm.quantity" } }), _vm.selectedSupply ? _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Unidad: " + _vm._s(_vm.selectedSupply.unit_type) + " ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Costo Unitario")]), _c("el-input", { attrs: { "type": "number", "step": "0.01" }, model: { value: _vm.supplyForm.cost, callback: function($$v) {
    _vm.$set(_vm.supplyForm, "cost", $$v);
  }, expression: "supplyForm.cost" } })], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("IGV")]), _c("el-input", { attrs: { "value": _vm.totalIgv, "readonly": "" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total")]), _c("el-input", { attrs: { "value": _vm.totalLine, "readonly": "" } })], 1)])]), _vm.selectedSupply ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { staticClass: "mt-2", attrs: { "title": `Merma del ${_vm.selectedSupply.waste_percentage}%: Se añadirán ${_vm.effectiveQuantity} ${_vm.selectedSupply.unit_type} al stock`, "type": "info", "closable": false, "show-icon": "" } })], 1)]) : _vm._e()])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.close } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "disabled": !_vm.canAdd } }, [_vm._v(" Agregar ")])], 1)]);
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
const AddSupplyModal = __component__$3.exports;
const _sfc_main$2 = {
  //props: ['showDialog', 'lots', 'stock'],
  data() {
    return {
      titleDialog: "Series",
      loading: false,
      errors: {},
      form: {},
      states: ["Activo", "Inactivo", "Desactivado", "Voz", "M2m"],
      showDialog: false,
      stock: 0,
      lots: [],
      indexItem: null
    };
  },
  async created() {
  },
  methods: {
    async duplicateSerie(data, index) {
      let duplicates = await _.filter(this.lots, { "series": data });
      if (duplicates.length > 1) {
        this.lots[index].series = "";
      }
    },
    create() {
      if (this.lots.length == 0) {
        this.addMoreLots(this.stock);
      } else {
        let quantity = this.stock - this.lots.length;
        if (quantity > 0) {
          this.addMoreLots(quantity);
        }
      }
    },
    addMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.clickAddLot();
      }
    },
    deleteMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.lots.pop();
        this.$emit("addRowLot", this.lots);
      }
    },
    async validateLots() {
      let error = 0;
      await this.lots.forEach((element) => {
        if (element.series == null) {
          error++;
        }
      });
      if (error > 0)
        return { success: false, message: "El campo serie es obligatorio" };
      return { success: true };
    },
    async submit() {
      let val_lots = await this.validateLots();
      if (!val_lots.success)
        return this.$message.error(val_lots.message);
      await this.$emit("addRowLot", { lots: this.lots, indexItem: this.indexItem });
      this.closeDialog();
    },
    clickAddLot() {
      if (this.lots.length >= this.stock)
        return this.$message.error("La cantidad de registros es superior al stock o cantidad");
      this.lots.push({
        id: null,
        item_id: null,
        series: null,
        date: moment().format("YYYY-MM-DD"),
        state: "Activo"
      });
    },
    close() {
    },
    clickCancel(index) {
      this.lots.splice(index, 1);
    },
    async clickCancelSubmit() {
      this.$emit("addRowLot", { lots: [], indexItem: this.indexItem });
      this.closeDialog();
    },
    close() {
    },
    openDialog(index, quantity, lots) {
      this.lots = lots;
      this.stock = quantity;
      this.indexItem = index;
      this.showDialog = true;
    },
    closeDialog() {
      this.showDialog = false;
    }
  }
};
var _sfc_render$2 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_vm.lots.length > 0 ? _c("th", [_vm._v("Serie")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Estado")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Fecha")]) : _vm._e(), _c("th", { attrs: { "width": "15%" } })])]), _c("tbody", _vm._l(_vm.lots, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-input", { on: { "blur": function($event) {
      return _vm.duplicateSerie(row.series, index);
    } }, model: { value: row.series, callback: function($$v) {
      _vm.$set(row, "series", $$v);
    }, expression: "row.series" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-select", { model: { value: row.state, callback: function($$v) {
      _vm.$set(row, "state", $$v);
    }, expression: "row.state" } }, _vm._l(_vm.states, function(option, index2) {
      return _c("el-option", { key: index2, attrs: { "value": option, "label": option } });
    }), 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 mr-2" }, [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1)]), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]), _c("br")]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancelSubmit();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const SeriesForm = __component__$2.exports;
const _sfc_main$1 = {
  props: [
    "showDialog",
    "rowItem",
    "rowIndex"
  ],
  computed: {},
  data() {
    return {
      titleDialog: null,
      errors: {},
      form: {},
      loading_submit: false
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    clickSubmit() {
      if (!this.form.lot_code)
        return this.$message.error("El campo código de lote es obligatorio.");
      if (!this.form.date_of_due)
        return this.$message.error("El campo fecha vencimiento es obligatorio.");
      this.$emit("saveInputLotGroup", {
        data: this.form,
        index: this.rowIndex
      });
      this.clickClose();
    },
    initForm() {
      this.errors = {};
      this.form = {
        lot_code: null,
        date_of_due: null
      };
    },
    async create() {
      this.titleDialog = "Ingresar lote";
      this.setData();
    },
    setData() {
      if (this.rowItem) {
        this.form.lot_code = this.rowItem.lot_code;
        this.form.date_of_due = this.rowItem.date_of_due;
      }
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código lote ")]), _c("el-input", { model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar ")])], 1)])], 1);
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
const InputLotGroup = __component__$1.exports;
const _sfc_main = {
  props: ["purchase_order_id", "purchase_id"],
  components: { PurchaseFormItem, PersonForm, PurchaseOptions, SeriesForm, InputLotGroup, AddSupplyModal },
  mixins: [functions, exchangeRate, fnPaymentsFee, operationsForDiscounts, editableRowItems, paymentOrigins],
  computed: {
    showEditableItems() {
      return !!(this.config && this.config.change_values_preview_document);
    },
    ...mapState([
      "config",
      "establishment",
      "hasGlobalIgv"
    ]),
    personFormInput() {
      const term = (this.supplierSearchTerm || "").trim();
      if (!term)
        return "";
      if (/^\d+$/.test(term)) {
        let identity_document_type_id = null;
        if (term.length === 8)
          identity_document_type_id = "1";
        if (term.length === 11)
          identity_document_type_id = "6";
        return {
          number: term,
          ...identity_document_type_id ? { identity_document_type_id } : {}
        };
      }
      return term;
    },
    creditPaymentMethod: function() {
      return _.filter(this.payment_method_types, { "is_credit": true });
    },
    isCreditPaymentCondition: function() {
      return ["02", "03"].includes(this.form.payment_condition_id);
    },
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.form.payments || [], (row) => parseFloat(row.payment) || 0), 2);
      return {
        paid,
        diff: _.round((parseFloat(this.form.total) || 0) - paid, 2)
      };
    },
    isGlobalDiscountBase: function() {
      return this.config.global_discount_type_id === "02";
    },
    isFromPurchaseOrder() {
      return this.purchase_order_id != void 0 && this.purchase_order_id != null;
    },
    submitButtonLabel() {
      if (this.isEditing) {
        return "Actualizar";
      }
      if (this.isFromPurchaseOrder) {
        return "Generar compra";
      }
      return "Generar";
    }
  },
  data() {
    return {
      input_person: {},
      personRecordId: null,
      resource: "purchases",
      showDialogAddItem: false,
      recordItem: null,
      editIndex: null,
      showDialogAddSupply: false,
      readonly_date_of_due: false,
      localHasGlobalIgv: false,
      showDialogNewPerson: false,
      showDialogOptions: false,
      loading_submit: false,
      hide_button: false,
      is_perception_agent: false,
      errors: {},
      form: {
        items: [],
        supplies: []
      },
      aux_supplier_id: null,
      total_amount: 0,
      purchase_order_data: [],
      document_types: [],
      currency_types: [],
      discount_types: [],
      charges_types: [],
      affectation_igv_types: [],
      payment_method_types: [],
      all_suppliers: [],
      suppliers: [],
      all_customers: [],
      customers: [],
      company: null,
      operation_types: [],
      all_series: [],
      series: [],
      payment_destinations: [],
      payment_conditions: [],
      currency_type: {},
      loading_search: false,
      purchaseNewId: null,
      showDialogLots: false,
      showDialogInputLotGroup: false,
      rowItem: null,
      rowIndex: -1,
      supplierSearchTerm: "",
      isEditing: false,
      resourceId: null,
      pageTitle: "Nueva Compra",
      decimal_quantity: 2
    };
  },
  watch: {
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.supplierSearchTerm = "";
      }
    }
  },
  async mounted() {
    this.initForm();
    await this.$http.get(`/${this.resource}/tables`, { params: { purchase_id: this.purchase_id || null, purchase_order_id: this.purchase_order_id || null } }).then((response) => {
      let data = response.data;
      this.document_types = data.document_types_invoice.filter((item) => item.id !== "14");
      this.currency_types = data.currency_types;
      this.payment_conditions = data.payment_conditions;
      this.all_suppliers = data.suppliers;
      this.discount_types = data.discount_types;
      this.affectation_igv_types = data.affectation_igv_types || [];
      this.payment_method_types = data.payment_method_types;
      this.payment_destinations = data.payment_destinations;
      this.all_customers = data.customers;
      this.global_discount_types = data.global_discount_types;
      this.charges_types = data.charges_types;
      this.$store.commit("setConfiguration", data.configuration);
      this.$store.commit("setEstablishment", data.establishment);
      this.form.currency_type_id = defaultCurrencyTypeId(this.currency_types, this.config);
      this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
    }).then(() => {
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
      this.setConfigGlobalDiscountType();
    });
    this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
    });
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
    await this.getPercentageIgv();
    this.filterCustomers();
    this.isGeneratePurchaseOrder();
    this.changeHasPayment();
    this.changeHasClient();
    if (this.purchase_id && !this.purchase_order_id) {
      this.isEditing = true;
      this.resourceId = this.purchase_id;
      this.pageTitle = "Editar Compra";
      await this.initRecord();
    } else if (this.purchase_order_id) {
      this.pageTitle = "Nueva Compra";
    }
  },
  created() {
    this.loadConfiguration();
    this.loadHasGlobalIgv();
    this.loadEstablishment();
    this.searchPurchaseOrder();
    this.initGlobalIgv();
    this.loadDecimalQuantity();
    this.$eventHub.$on("reloadDataPersons", (customer_id) => {
      this.reloadDataCustomers(customer_id);
      this.supplierSearchTerm = "";
    });
  },
  methods: {
    loadDecimalQuantity() {
      this.$http ? this.$http.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      }) : window.axios && window.axios.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      });
    },
    formatDecimal(value) {
      if (value === void 0 || value === null || isNaN(value))
        return "";
      return Number(value).toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    saveInputLotGroup(params) {
      this.form.items[params.index].lot_code = params.data.lot_code;
      this.form.items[params.index].date_of_due = params.data.date_of_due;
      this.initDataRow();
    },
    initDataRow() {
      this.rowItem = null;
      this.rowIndex = -1;
    },
    clickOpenLotsGroup(index) {
      this.rowItem = this.form.items[index];
      this.rowIndex = index;
      this.showDialogInputLotGroup = true;
    },
    applyLotsGroup(item) {
      return this.isFromPurchaseOrder && item.lots_enabled != void 0 && item.lots_enabled;
    },
    setDescriptionOfItem(item) {
      return showNamePdfOfDescription(item, this.config.show_pdf_name);
    },
    ...mapActions([
      "loadConfiguration",
      "loadEstablishment",
      "loadHasGlobalIgv"
    ]),
    changeHasGlobalIgv() {
    },
    changeHasPayment() {
      if (!this.form.has_payment) {
        this.form.payments = [];
        this.form.fee = [];
        this.form.payment_condition_id = "01";
      } else {
        this.changePaymentCondition();
      }
    },
    changeHasClient() {
      if (!this.form.has_client) {
        this.form.customer_id = null;
      }
    },
    searchRemoteSuppliers(input) {
      this.supplierSearchTerm = input;
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${encodeURIComponent(input)}&only_enabled=1`;
        this.$http.get(`/reports/data-table/persons/suppliers?${parameters}`).then((response) => {
          this.suppliers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterSuppliers();
      }
    },
    searchRemotePersons(input) {
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/customers?${parameters}`).then((response) => {
          this.customers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterCustomers();
      }
    },
    filterCustomers() {
      this.customers = this.all_customers;
    },
    changeRowUnitValue(row) {
      row.unit_price = this.getRowCalculatedUnitPrice(row.affectation_igv_type_id, row.unit_value);
      this.recalculateRowTotals(row);
      this.syncEditSnapshot(row);
    },
    changeRowUnitPrice(row) {
      row.unit_value = this.getFormatUnitPriceRow(this.getRowCalculatedUnitValue(row.affectation_igv_type_id, row.unit_price), row);
      this.recalculateRowTotals(row);
      this.syncEditSnapshot(row);
    },
    changeRowTotal(row) {
      let input_total = row.total;
      if (row.input_has_plastic_bag_taxes)
        input_total -= row.total_plastic_bag_taxes;
      row.unit_price = parseFloat(input_total) / parseFloat(row.quantity);
      row.unit_value = this.getFormatUnitPriceRow(this.getRowCalculatedUnitValue(row.affectation_igv_type_id, row.unit_price), row);
      const { total_value, total_base_igv, total_igv, total_taxes, total, total_plastic_bag_taxes } = this.startRowTotalsVariables(row, row.unit_value * row.quantity);
      this.setRowCalculatedTotals(row, { total_value, total_base_igv, total_igv, total_taxes });
      this.endRowCalculateTotal(row, total_value, total_base_igv, total_igv, total_taxes, total, total_plastic_bag_taxes);
      this.syncEditSnapshot(row);
    },
    syncEditSnapshot(row) {
      const snapshot = row.edit_snapshot;
      if (!snapshot)
        return;
      const unit_price = parseFloat(row.item.unit_price);
      const is_taxed = !["20", "21", "30", "31", "32", "33", "34", "35", "36", "37"].includes(row.affectation_igv_type_id);
      snapshot.form.quantity = row.quantity;
      snapshot.form.unit_price = is_taxed && !snapshot.form.purchase_has_igv ? unit_price / (1 + this.percentage_igv) : unit_price;
    },
    // Sin redondear, igual que la ventana del producto: con formatDecimal el valor unitario
    // quedaba en 2 decimales (y como texto "1,234.00"), y el total salía 1499.90 en vez de 1500.
    getFormatUnitPriceRow(unit_price) {
      const value = parseFloat(unit_price);
      return isNaN(value) ? 0 : value;
    },
    async isGeneratePurchaseOrder() {
      if (this.purchase_order_id) {
        await this.$http.get(`/purchase-orders/record/${this.purchase_order_id}`).then((response) => {
          let purchase_order = response.data.data.purchase_order;
          let warehouse = response.data.data.warehouse;
          let supp = purchase_order.supplier;
          if (supp.identity_document_type_id == 6) {
            this.form.document_type_id = "01";
          } else if (supp.identity_document_type_id == 1) {
            this.form.document_type_id = "03";
          }
          this.form.items = response.data.data.purchase_order.items;
          this.form.supplier_id = purchase_order.supplier_id;
          this.form.currency_type_id = purchase_order.currency_type_id;
          this.form.purchase_order_id = purchase_order.id;
          this.form.total_exportation = purchase_order.total_exportation;
          this.form.total_taxed = purchase_order.total_taxed;
          this.form.total_exonerated = purchase_order.total_exonerated;
          this.form.total_unaffected = purchase_order.total_unaffected;
          this.form.total_free = purchase_order.total_free;
          this.form.total_igv = purchase_order.total_igv;
          this.form.total_value = purchase_order.total_value;
          this.form.total_taxes = purchase_order.total_taxes;
          this.form.total = purchase_order.total;
          this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
          this.form.items.forEach((it) => {
            if (warehouse) {
              it.warehouse_id = warehouse.id;
              it.warehouse_description = warehouse.description;
            }
            it.charges = it.charges ? Object.values(it.charges) : [];
            it.attributes = it.attributes ? Object.values(it.attributes) : [];
            it.discounts = it.discounts ? Object.values(it.discounts) : [];
            it.lots = it.item.lots ? it.item.lots : [];
            fillMissingItemUnitPrice(it, purchase_order.currency_type_id);
            it.lot_code = null;
            it.date_of_due = null;
          });
        });
      }
    },
    async validate_payments() {
      let error_by_item = 0;
      let acum_total = this.paymentsBalance.paid;
      let q_affectation_free = 0;
      await this.form.payments.forEach((item) => {
        if (item.payment <= 0 || item.payment == null)
          error_by_item++;
      });
      await this.form.items.forEach((item) => {
        if (item.affectation_igv_type.free) {
          q_affectation_free++;
        }
      });
      let all_free = q_affectation_free == this.form.items.length ? true : false;
      if (!all_free && (acum_total > parseFloat(this.form.total) || error_by_item > 0)) {
        return {
          success: false,
          message: "Los montos ingresados superan al monto a pagar o son incorrectos"
        };
      }
      if (this.form.has_client && !this.form.customer_id) {
        return {
          success: false,
          message: "Debe seleccionar un cliente"
        };
      }
      if (this.form.has_payment) {
        if (this.form.payment_condition_id === "01" && this.form.payments.length == 0) {
          return {
            success: false,
            message: "Debe registrar al menos un pago"
          };
        }
        if (this.isCreditPaymentCondition && this.form.fee.length == 0) {
          return {
            success: false,
            message: "Debe registrar al menos una cuota"
          };
        }
      }
      return {
        success: true,
        message: null
      };
    },
    clickCancel(index) {
      if (this.form.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.form.payments.splice(index, 1);
      this.calculatePayments();
    },
    clickAddPayment() {
      const row = {
        id: null,
        purchase_id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: this.defaultPaymentMethodId(),
        reference: null,
        payment_destination_id: null,
        payment: 0
      };
      this.form.payments.push(this.initPaymentOrigin(row));
      this.calculatePayments();
    },
    defaultPaymentMethodId() {
      const methods = this.payable_payment_methods;
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      return cash ? cash.id : methods.length ? methods[0].id : null;
    },
    initInputPerson() {
      this.input_person = {
        number: "",
        identity_document_type_id: ""
      };
    },
    keyupEnterSupplier() {
      if (this.input_person.number) {
        if (!isNaN(parseInt(this.input_person.number))) {
          switch (this.input_person.number.length) {
            case 8:
              this.input_person.identity_document_type_id = "1";
              this.showDialogNewPerson = true;
              break;
            case 11:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
            default:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
          }
        }
      }
    },
    keyupSupplier(e) {
      if (e.key !== "Enter") {
        this.input_person.number = this.$refs.select_person.$el.getElementsByTagName("input")[0].value;
        let exist_persons = this.suppliers.filter((supplier) => {
          let pos = supplier.description.search(this.input_person.number);
          return pos > -1;
        });
        this.input_person.number = exist_persons.length == 0 ? this.input_person.number : null;
      }
    },
    inputSeries() {
      const pattern = new RegExp("^[A-Z0-9]+$", "i");
      if (!pattern.test(this.form.series)) {
        this.form.series = this.form.series.substring(0, this.form.series.length - 1);
      } else {
        this.form.series = this.form.series.toUpperCase();
      }
    },
    changePaymentMethodType(index) {
      let id = "01";
      if (this.form.payments.length > 0) {
        id = this.form.payments[index].payment_method_type_id;
      } else if (this.form.fee.length > 0) {
        id = this.form.fee[index].payment_method_type_id;
      }
      let payment_method_type = _.find(this.payment_method_types, { "id": id });
      if (payment_method_type.number_days) {
        this.form.date_of_due = moment(this.form.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        this.readonly_date_of_due = true;
        let date = moment(this.form.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        if (this.form.fee.length > 0) {
          for (let index2 = 0; index2 < this.form.fee.length; index2++) {
            this.form.fee[index2].date = date;
          }
        }
      } else {
        this.form.date_of_due = this.form.date_of_issue;
        this.readonly_date_of_due = false;
      }
    },
    inputTotalPerception() {
      this.total_amount = parseFloat(this.form.total) + parseFloat(this.form.total_perception);
      if (isNaN(this.total_amount)) {
        this.hide_button = true;
      } else {
        this.hide_button = false;
      }
    },
    changeSupplier() {
      this.calculatePerception();
    },
    filterSuppliers() {
      if (this.form.document_type_id === "01") {
        this.suppliers = _.filter(this.all_suppliers, (item) => {
          return ["6", "0"].includes(item.identity_document_type_id);
        });
        this.selectSupplier();
      } else {
        this.suppliers = this.all_suppliers;
        this.selectSupplier();
      }
    },
    selectSupplier() {
      let supplier = _.find(this.suppliers, { "id": this.aux_supplier_id });
      this.form.supplier_id = supplier ? supplier.id : null;
      this.aux_supplier_id = null;
    },
    initForm() {
      this.errors = {};
      this.form = {
        establishment_id: null,
        document_type_id: null,
        series: null,
        number: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        supplier_id: null,
        payment_method_type_id: "01",
        currency_type_id: null,
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        total: 0,
        perception_date: null,
        perception_number: null,
        total_perception: 0,
        date_of_due: moment().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        payments: [],
        customer_id: null,
        has_client: false,
        has_payment: false,
        payment_condition_id: "01",
        fee: []
      };
      this.initInputPerson();
      this.readonly_date_of_due = false;
      this.initGlobalIgv();
      this.total_global_discount = 0;
      this.is_amount = true;
    },
    initGlobalIgv() {
      this.localHasGlobalIgv = this.config.checked_global_igv_to_purchase;
    },
    async initRecord() {
      await this.$http.get(`/${this.resource}/record/${this.resourceId}`).then((response) => {
        let dato = response.data.data.purchase;
        this.form.id = dato.id;
        this.form.document_type_id = dato.document_type_id;
        this.form.series = dato.series;
        this.form.number = dato.number;
        this.form.date_of_due = dato.date_of_due;
        this.form.date_of_issue = dato.date_of_issue;
        this.form.supplier_id = dato.supplier_id;
        this.aux_supplier_id = dato.supplier_id;
        this.form.payment_method_type_id = dato.purchase_payments.payment_method_type_id;
        this.form.currency_type_id = dato.currency_type_id;
        this.form.exchange_rate_sale = dato.exchange_rate_sale;
        this.form.items = dato.items.map((row) => fillMissingItemUnitPrice(row, dato.currency_type_id));
        this.form.payments = dato.purchase_payments;
        this.form.purchase_payments_id = dato.purchase_payments.id;
        this.form.purchase_order_id = dato.purchase_order_id;
        this.form.customer_id = dato.customer_id;
        this.form.establishment_id = dato.establishment_id;
        if (this.form.customer_id) {
          this.searchRemotePersons(dato.customer_number);
        }
        this.form.has_client = this.form.customer_id ? true : false;
        this.form.payment_condition_id = dato.payment_condition_id;
        this.form.fee = dato.fee;
        this.form.has_payment = this.form.fee.length > 0 || this.form.payments.length > 0 ? true : false;
        if (this.form.payment_condition_id == "02")
          this.readonly_date_of_due = true;
        this.changeDocumentType();
        this.calculateTotal();
      });
      await this.getPercentageIgv();
    },
    resetForm() {
      this.initForm();
      this.form.currency_type_id = defaultCurrencyTypeId(this.currency_types, this.config);
      this.form.establishment_id = this.establishment.id;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
    },
    changePaymentCondition() {
      this.form.fee = [];
      this.form.payments = [];
      if (this.form.payment_condition_id === "01") {
        this.clickAddPayment();
        this.initDataPaymentCondition();
      }
      if (this.form.payment_condition_id === "02") {
        this.clickAddFeeNew();
        this.readonly_date_of_due = true;
      }
      if (this.form.payment_condition_id === "03") {
        this.clickAddFee();
        this.initDataPaymentCondition();
      }
    },
    async changeDateOfIssue() {
      this.form.date_of_due = this.form.date_of_issue;
      await this.searchExchangeRateByDate(this.form.date_of_issue).then((response) => {
        if (response > 0)
          this.form.exchange_rate_sale = response;
      });
      await this.getPercentageIgv();
      this.changeCurrencyType();
    },
    changeDocumentType() {
      this.filterSuppliers();
    },
    addRow(row) {
      if (this.recordItem && this.editIndex !== null) {
        this.form.items.splice(this.editIndex, 1, row);
        this.recordItem = null;
        this.editIndex = null;
      } else {
        this.form.items.push(row);
      }
      this.calculateTotal();
    },
    changeRowQuantity(row) {
      this.recalculateRowTotals(row);
      this.syncEditSnapshot(row);
    },
    handleEnterKey(event) {
      event.preventDefault();
      event.target.blur();
    },
    clickAddItem() {
      this.recordItem = null;
      this.editIndex = null;
      this.showDialogAddItem = true;
    },
    clickEditItem(row, index) {
      this.recordItem = row;
      this.editIndex = index;
      this.showDialogAddItem = true;
    },
    clickRemoveItem(index) {
      const item = this.form.items[index];
      const itemType = item.is_supply ? "Insumo" : "Producto";
      this.form.items.splice(index, 1);
      this.calculateTotal();
      this.$message.info(`${itemType} eliminado`);
    },
    handleSupplyAdded(supplyData) {
      this.form.items.push(supplyData);
      this.calculateTotal();
      this.$message.success("Insumo añadido correctamente");
    },
    changeCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
      let items = [];
      this.form.items.forEach((row) => {
        const snapshot = row.edit_snapshot;
        const new_row = calculateRowItem(row, this.form.currency_type_id, this.form.exchange_rate_sale, this.percentage_igv);
        if (snapshot && !new_row.edit_snapshot) {
          Object.defineProperty(new_row, "edit_snapshot", { value: snapshot, enumerable: false, writable: true, configurable: true });
        }
        items.push(new_row);
      });
      this.form.items = items;
      this.calculateTotal();
    },
    calculateTotal() {
      let total_discount = 0;
      let total_charge = 0;
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      let total_base_isc = 0;
      let total_isc = 0;
      this.form.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount) || 0;
        total_charge += parseFloat(row.total_charge) || 0;
        const lineValue = parseFloat(
          row.total_value_without_rounding != null ? row.total_value_without_rounding : row.total_value
        ) || 0;
        if (row.affectation_igv_type_id === "10") {
          total_taxed += lineValue;
        }
        if (row.affectation_igv_type_id === "20") {
          total_exonerated += lineValue;
        }
        if (row.affectation_igv_type_id === "30") {
          total_unaffected += lineValue;
        }
        if (row.affectation_igv_type_id === "40") {
          total_exportation += lineValue;
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += lineValue;
        }
        total_value += parseFloat(row.total_value) || 0;
        total_igv += parseFloat(row.total_igv) || 0;
        total += parseFloat(row.total) || 0;
        total_isc += parseFloat(row.total_isc) || 0;
        total_base_isc += parseFloat(row.total_base_isc) || 0;
      });
      this.form.total_base_isc = _.round(total_base_isc, this.decimal_quantity);
      this.form.total_isc = _.round(total_isc, this.decimal_quantity);
      this.form.total_exportation = _.round(total_exportation, this.decimal_quantity);
      this.form.total_taxed = _.round(total_taxed, this.decimal_quantity);
      this.form.total_exonerated = _.round(total_exonerated, this.decimal_quantity);
      this.form.total_unaffected = _.round(total_unaffected, this.decimal_quantity);
      this.form.total_free = _.round(total_free, this.decimal_quantity);
      this.form.total_igv = _.round(total_igv, this.decimal_quantity);
      this.form.total_value = _.round(total_value, this.decimal_quantity);
      this.form.total_taxes = _.round(total_igv + total_isc, this.decimal_quantity);
      this.form.total = _.round(total, this.decimal_quantity);
      this.calculatePerception();
      this.calculatePayments();
      this.calculateFee();
      this.discountGlobal();
    },
    setTotalDefaultPayment() {
      if (this.form.payments.length > 0) {
        this.form.payments[0].payment = this.form.total;
      }
    },
    calculatePerception() {
      let supplier = _.find(this.all_suppliers, { "id": this.form.supplier_id });
      if (supplier) {
        if (supplier.perception_agent) {
          let total_perception = 0;
          let quantity_item_perception = 0;
          let total_amount = 0;
          this.form.total_perception = 0;
          this.form.perception_date = moment().format("YYYY-MM-DD");
          this.form.items.forEach((row) => {
            quantity_item_perception += row.item.has_perception ? 1 : 0;
            total_perception += row.item.has_perception ? parseFloat(row.unit_price) * parseFloat(row.quantity) * (parseFloat(row.item.percentage_perception) / 100) : 0;
          });
          this.is_perception_agent = quantity_item_perception > 0 ? true : false;
          this.form.total_perception = _.round(total_perception, 2);
          total_amount = this.form.total + parseFloat(this.form.total_perception);
          this.total_amount = _.round(total_amount, 2);
        } else {
          this.is_perception_agent = false;
          this.form.perception_date = null;
          this.form.perception_number = null;
          this.form.total_perception = null;
        }
      }
    },
    validatePaymentDestination() {
      let error_by_item = 0;
      this.form.payments.forEach((item) => {
        if (item.payment_destination_id == null)
          error_by_item++;
      });
      return {
        error_by_item
      };
    },
    validateDataItems() {
      let errors_lots_group = 0;
      this.form.items.forEach((row) => {
        if (this.isFromPurchaseOrder) {
          if (row.item.lots_enabled) {
            if (!row.lot_code || !row.date_of_due)
              errors_lots_group++;
          }
        }
      });
      if (errors_lots_group > 0)
        return this.getCurrentResponse(false, "No ha registrado el lote o fecha de vencimiento para el producto");
      const invalid_rows = getRowsWithInvalidUnitValue(this.form.items);
      if (invalid_rows.length > 0) {
        const names = invalid_rows.map((row) => row.item ? row.item.description : row.item_id).join(", ");
        return this.getCurrentResponse(false, `Precio unitario no válido en: ${names}. Revise el precio o el tipo de cambio y vuelva a agregar el producto.`);
      }
      return this.getCurrentResponse();
    },
    getCurrentResponse(success = true, message = null) {
      return {
        success,
        message
      };
    },
    async submit() {
      let validate_item_series = await this.validationItemSeries();
      if (!validate_item_series.success) {
        return this.$message.error(validate_item_series.message);
      }
      const validate_data_items = await this.validateDataItems();
      if (!validate_data_items.success)
        return this.$message.error(validate_data_items.message);
      let validate = await this.validate_payments();
      if (!validate.success) {
        return this.$message.error(validate.message);
      }
      let validate_payment_destination = await this.validatePaymentDestination();
      if (validate_payment_destination.error_by_item > 0) {
        return this.$message.error("El destino del pago es obligatorio");
      }
      this.loading_submit = true;
      const request = this.isEditing ? this.$http.post(`/${this.resource}/update`, this.form) : this.$http.post(`/${this.resource}`, this.form);
      await request.then((response) => {
        if (response.data.success) {
          if (this.purchase_order_id) {
            this.$message({
              showClose: true,
              message: `Compra registrada : ${response.data.data.number_full}`,
              duration: 2 * 3e3,
              type: "success"
            });
            this.close();
          } else {
            this.resetForm();
            this.purchaseNewId = response.data.data.id;
            this.showDialogOptions = true;
          }
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      location.href = "/purchases";
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.aux_supplier_id = supplier_id;
        this.all_suppliers = response.data;
        this.filterSuppliers();
      });
    },
    clickOpenSeries(ind, qt, lt) {
      this.$refs.series_form.openDialog(ind, qt, lt);
    },
    addRowLot({ lots, indexItem }) {
      this.form.items[indexItem].lots = lots;
    },
    async validationItemSeries() {
      let error = 0;
      await this.form.items.forEach((element) => {
        if (element.item.series_enabled) {
          const count_lot = element.lots ? element.lots.length : 0;
          if (element.quantity != count_lot) {
            error++;
          }
        }
      });
      if (error > 0)
        return { success: false, message: "Las series y la cantidad en los productos deben ser iguales." };
      return { success: true, message: "" };
    },
    async searchPurchaseOrder(input) {
      if (this.purchase_order_id !== null)
        return false;
      this.loading = true;
      await this.$http.post(`/${this.resource}/search/purchase_order`, { input }).then((response) => {
        this.purchase_order_data = response.data;
      }).catch((error) => {
        console.error(error);
      }).finally(() => {
        this.loading = false;
      });
    },
    openNewPersonDialog() {
      this.personRecordId = null;
      this.showDialogNewPerson = true;
    }
  }
};
var _sfc_render = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0 d-none d-md-block" }, [_c("h2", [_c("a", { attrs: { "href": "/purchases" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.pageTitle))])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0 pt-2 pt-md-0 mt-0 mt-md-5" }, [_c("div", { staticClass: "tab-content tab-content-default card-body" }, [_c("div", { staticClass: "invoice p-1 p-md-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-6 col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { on: { "change": _vm.changeDocumentType }, model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-3 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(0), _c("el-input", { attrs: { "maxlength": 4 }, on: { "input": _vm.inputSeries }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-3 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_vm._m(1), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Emisión")]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "format": _vm.dpDateFormat, "value-format": "yyyy-MM-dd", "readonly": _vm.readonly_date_of_due }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "readonly": _vm.readonly_date_of_due, "format": _vm.dpDateFormat, "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Proveedor ")]), _c("el-select", { ref: "select_person", attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteSuppliers, "loading": _vm.loading_search }, on: { "change": _vm.changeSupplier }, nativeOn: { "keyup": [function($event) {
    return _vm.keyupSupplier.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.keyupEnterSupplier.apply(null, arguments);
  }] }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, [_vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.supplierSearchTerm ? `Crear proveedor "${_vm.supplierSearchTerm}"` : "Crear proveedor"))])]) : _vm._e()])], 2), _vm.form.supplier_id ? [_c("span", { staticClass: "btn-add-new btn-edit-person", attrs: { "title": "Editar proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = _vm.form.supplier_id;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = null;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 2)]), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { on: { "change": _vm.changeCurrencyType }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_rate_sale } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Tipo de cambio del día, extraído de SUNAT", "effect": "dark", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } }), _vm.errors.exchange_rate_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_rate_sale[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.purchase_order_id === null ? _c("div", { staticClass: "col-lg-2 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label control-label--buys" }, [_vm._v(" Orden de compra ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "clearable": "", "filterable": "", "placeholder": "Número de documento" }, model: { value: _vm.form.purchase_order_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_order_id", $$v);
  }, expression: "form.purchase_order_id" } }, _vm._l(_vm.purchase_order_data, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Observaciones ")]), _c("el-input", { attrs: { "placeholder": "Observaciones" }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } })], 1), _c("div", { staticClass: "col-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-md-8 mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeHasClient }, model: { value: _vm.form.has_client, callback: function($$v) {
    _vm.$set(_vm.form, "has_client", $$v);
  }, expression: "form.has_client" } }, [_vm._v("¿Desea agregar el cliente para esta compra? ")])], 1)]), _c("div", { staticClass: "col-md-8 mt-2 mb-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeHasPayment }, model: { value: _vm.form.has_payment, callback: function($$v) {
    _vm.$set(_vm.form, "has_payment", $$v);
  }, expression: "form.has_payment" } }, [_vm._v("¿Desea agregar pagos a esta compra? ")])], 1)]), _vm.config.enabled_global_igv_to_purchase === true ? _c("div", { staticClass: "col-md-8 mt-2 mb-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { attrs: { "disabled": this.form.items.length != 0 && this.config.enabled_global_igv_to_purchase === true }, on: { "change": _vm.changeHasGlobalIgv }, model: { value: _vm.localHasGlobalIgv, callback: function($$v) {
    _vm.localHasGlobalIgv = $$v;
  }, expression: "localHasGlobalIgv" } }, [_vm._v("¿La compra tiene igv? "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Al estar la configuracion activa, sobreescribe el igv del item. Si no esta checado, el producto no tendra igv.", "effect": "dark", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)], 1)]) : _vm._e(), _vm.form.has_client ? _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Clientes ")]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemotePersons, "clearable": "", "filterable": "", "placeholder": "Nombre o número de documento", "popper-class": "el-select-customers", "remote": "" }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]) : _vm._e()]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 d-flex align-items-end mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_vm._v("+ Agregar Producto ")]), _c("button", { staticClass: "btn btn-primary mx-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddSupply = true;
  } } }, [_vm._v("+ Agregar Insumo ")])])])]), _vm.form.items !== void 0 && _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-3 mx-0" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [row.is_supply ? _c("span", { staticClass: "badge badge-info me-2" }, [_vm._v("Insumo")]) : _vm._e(), row.is_supply ? [_vm._v(" " + _vm._s(row.supply.name) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.supply.unit_type.description) + " - Merma: " + _vm._s(row.supply.waste_percentage) + "% (Efectivo: " + _vm._s(row.effective_quantity) + ")")])] : [_vm._v(" " + _vm._s(_vm.setDescriptionOfItem(row.item)) + " ")], _c("br"), _c("small", [_vm._v(_vm._s(row.affectation_igv_type.description))])], 2), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.warehouse_description))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.lot_code))]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.item.unit_type_label || row.item.unit_type_id) + " "), row.item.presentation && row.item.presentation.id ? [_c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.item.presentation.description) + " (x" + _vm._s(row.item.presentation.quantity_unit) + ")")])] : _vm._e()], 2), _c("td", { staticClass: "text-end" }, [_vm.showEditableItems && !row.is_supply ? [_c("div", { on: { "keydown": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.handleEnterKey($event);
    } } }, [_c("el-input-number", { staticClass: "input-custom", staticStyle: { "width": "70px !important" }, attrs: { "min": 0.01, "controls": false, "disabled": _vm.hasRowAdvancedOption(row) }, on: { "change": function($event) {
      return _vm.changeRowQuantity(row);
    }, "focus": function($event) {
      return _vm.valueInputSelect($event);
    } }, model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1)] : [_vm._v(_vm._s(row.quantity))]], 2), _c("td", { staticClass: "text-end" }, [_vm.showEditableItems && !row.is_supply ? [_c("div", { staticClass: "input-with-currency", on: { "keydown": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.handleEnterKey($event);
    } } }, [_c("span", { staticClass: "currency-symbol" }, [_vm._v(_vm._s(_vm.currency_type.symbol))]), _c("el-input-number", { staticClass: "input-custom", staticStyle: { "width": "115px !important" }, attrs: { "min": 0, "controls": false, "disabled": _vm.hasRowAdvancedOption(row) }, on: { "change": function($event) {
      return _vm.changeRowUnitValue(row);
    }, "focus": function($event) {
      return _vm.valueInputSelect($event);
    } }, model: { value: row.unit_value, callback: function($$v) {
      _vm.$set(row, "unit_value", $$v);
    }, expression: "row.unit_value" } })], 1)] : [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_value)))]], 2), _c("td", { staticClass: "text-end" }, [_vm.showEditableItems && !row.is_supply ? [_c("div", { staticClass: "input-with-currency", on: { "keydown": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.handleEnterKey($event);
    } } }, [_c("span", { staticClass: "currency-symbol" }, [_vm._v(_vm._s(_vm.currency_type.symbol))]), _c("el-input-number", { staticClass: "input-custom", staticStyle: { "width": "115px !important" }, attrs: { "min": 0.01, "controls": false, "disabled": _vm.hasRowAdvancedOption(row) }, on: { "change": function($event) {
      return _vm.changeRowUnitPrice(row);
    }, "focus": function($event) {
      return _vm.valueInputSelect($event);
    } }, model: { value: row.unit_price, callback: function($$v) {
      _vm.$set(row, "unit_price", $$v);
    }, expression: "row.unit_price" } })], 1)] : [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_price)))]], 2), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_discount)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_charge)))]), _c("td", { staticClass: "text-end" }, [_vm.showEditableItems && !row.is_supply ? [_c("div", { staticClass: "input-with-currency", on: { "keydown": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.handleEnterKey($event);
    } } }, [_c("span", { staticClass: "currency-symbol" }, [_vm._v(_vm._s(_vm.currency_type.symbol))]), _c("el-input-number", { staticClass: "input-custom", staticStyle: { "width": "115px !important" }, attrs: { "min": 0, "controls": false, "disabled": _vm.hasRowAdvancedOption(row) }, on: { "change": function($event) {
      return _vm.changeRowTotal(row);
    }, "focus": function($event) {
      return _vm.valueInputSelect($event);
    } }, model: { value: row.total, callback: function($$v) {
      _vm.$set(row, "total", $$v);
    }, expression: "row.total" } })], 1)] : [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total)))]], 2), _c("td", { staticClass: "text-end" }, [_vm.applyLotsGroup(row.item) ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOpenLotsGroup(index);
    } } }, [_vm._v(" Lote ")]) : _vm._e(), _vm.purchase_order_id && row.item.series_enabled ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text ms-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOpenSeries(index, row.quantity, row.lots);
    } } }, [_vm._v(" Series ")]) : _vm._e(), row.edit_snapshot ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad ms-1", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEditItem(row, index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]) : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)]), _vm.form.items.length > 0 ? _c("div", { staticClass: "total-rows" }, [_c("span", [_vm._v("Total de ítems: " + _vm._s(_vm.form.items.length))])]) : _vm._e()])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total > 0 ? _c("div", { staticClass: "row mt-1 mb-2" }, [_c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.global_discount_type.description || "", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]), _vm._v(" DESCUENTO " + _vm._s(_vm.is_amount ? "MONTO" : "%") + " "), _c("el-checkbox", { staticClass: "ms-1 me-1", on: { "change": _vm.changeTypeDiscount }, model: { value: _vm.is_amount, callback: function($$v) {
    _vm.is_amount = $$v;
  }, expression: "is_amount" } }), _vm._v(" : ")], 1)]), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("el-input-number", { staticClass: "input-custom", attrs: { "min": 0, "controls-position": "right" }, on: { "change": _vm.changeTotalGlobalDiscount }, model: { value: _vm.total_global_discount, callback: function($$v) {
    _vm.total_global_discount = $$v;
  }, expression: "total_global_discount" } })], 1)]) : _vm._e(), _vm.form.total_exportation > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXPORTACIÓN: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exportation)))]) : _vm._e(), _vm.form.total_free > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRATUITAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_free)))]) : _vm._e(), _vm.form.total_unaffected > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.INAFECTAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_unaffected)))]) : _vm._e(), _vm.form.total_exonerated > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXONERADAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exonerated)))]) : _vm._e(), _vm.form.total_taxed > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRAVADA: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_taxed)))]) : _vm._e(), _vm.form.total_igv > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("IGV: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_igv)))]) : _vm._e(), _vm.form.total_isc > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("ISC: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_isc)))]) : _vm._e(), _vm.form.total_discount > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("DESCUENTOS TOTALES: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_discount)))]) : _vm._e(), _vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL COMPRAS: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total)) + " ")]) : _vm._e(), _vm.is_perception_agent ? [_c("hr"), _c("div", { staticClass: "row mt-1" }, [_vm._m(3), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_number } }, [_c("el-input", { model: { value: _vm.form.perception_number, callback: function($$v) {
    _vm.$set(_vm.form, "perception_number", $$v);
  }, expression: "form.perception_number" } }), _vm.errors.perception_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(4), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_date } }, [_c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.perception_date, callback: function($$v) {
    _vm.$set(_vm.form, "perception_date", $$v);
  }, expression: "form.perception_date" } }), _vm.errors.perception_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_date[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(5), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_perception } }, [_c("el-input", { attrs: { "readonly": true }, on: { "input": _vm.inputTotalPerception }, model: { value: _vm.form.total_perception, callback: function($$v) {
    _vm.$set(_vm.form, "total_perception", $$v);
  }, expression: "form.total_perception" } }), _vm.errors.total_perception ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_perception[0]) } }) : _vm._e()], 1)])]), _vm.form.total > 0 && !_vm.hide_button ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("MONTO TOTAL : ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.total_amount)) + " ")]) : _vm._e()] : _vm._e()], 2)]) : _vm._e(), _vm.form.has_payment ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 col-lg-8 ms-auto mt-3" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "summary-list checkout-panel__payment-head checkout-panel__payment-head--actions" }, [_c("div", { staticClass: "summary-list__row flex-wrap" }, [_c("span", { staticClass: "summary-list__label" }, [_vm._v("Condición de pago")]), _c("span", { staticClass: "summary-list__value summary-list__control" }, [_c("el-select", { staticClass: "summary-list__select", on: { "change": _vm.changePaymentCondition }, model: { value: _vm.form.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_condition_id", $$v);
  }, expression: "form.payment_condition_id" } }, _vm._l(_vm.payment_conditions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _vm.errors.payment_condition_id ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.payment_condition_id[0]) } }) : _vm._e()]), _c("div", { staticClass: "table-overflow-x-auto px-1" }, [_vm.form.payment_condition_id === "01" ? _c("div", { staticClass: "payment-lines" }, [_vm.form.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Forma de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v(" Desde "), _c("el-tooltip", { attrs: { "content": "Aperture caja o cuentas bancarias", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Forma de pago" } }, [_c("el-select", { on: { "change": function($event) {
      _vm.onPaymentMethodChange(row);
      _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.payable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Desde" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": _vm.originLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.originsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.form.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.paid)))]), _vm.paymentsBalance.diff > 0 ? _c("span", [_vm._v(" · Por pagar " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.diff)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Excede " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(Math.abs(_vm.paymentsBalance.diff))) + " ")]) : _vm._e()])])], 2) : _vm.form.payment_condition_id === "02" ? _c("div", { staticClass: "payment-lines pb-1" }, [_vm.form.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.creditPaymentMethod, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "readonly": _vm.readonly_date_of_due, "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" })]);
  })], 2) : _c("div", { staticClass: "payment-lines" }, [_vm.form.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.form.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFee.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2)])])])]) : _vm._e()]), _c("div", { staticClass: "form-actions mt-4 footer-card-default gap-2 d-flex flex-column flex-md-row justify-content-center justify-content-md-between align-items-stretch align-items-md-center" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v(" Cancelar ")]), _vm.form.items && _vm.form.items.length > 0 && !_vm.hide_button ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v(" " + _vm._s(_vm.submitButtonLabel) + " ")]) : _vm._e()], 1)])])]), _c("purchase-form-item", { attrs: { "currency-type-id-active": _vm.form.currency_type_id, "currency-types": _vm.currency_types, "exchange-rate-sale": _vm.form.exchange_rate_sale, "showDialog": _vm.showDialogAddItem, "record-item": _vm.recordItem, "localHasGlobalIgv": _vm.localHasGlobalIgv, "percentage-igv": _vm.percentage_igv }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow } }), _c("add-supply-modal", { attrs: { "showDialog": _vm.showDialogAddSupply, "affectation_igv_types": _vm.affectation_igv_types, "percentage_igv": _vm.percentage_igv }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddSupply = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddSupply = $event;
  }, "supply-added": _vm.handleSupplyAdded } }), _c("person-form", { attrs: { "external": true, "recordId": _vm.personRecordId, "input_person": _vm.personFormInput, "showDialog": _vm.showDialogNewPerson, "type": "suppliers" }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("purchase-options", { attrs: { "recordId": _vm.purchaseNewId, "showClose": false, "showDialog": _vm.showDialogOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("series-form", { ref: "series_form", on: { "addRowLot": _vm.addRowLot } }), _c("input-lot-group", { attrs: { "showDialog": _vm.showDialogInputLotGroup, "rowItem": _vm.rowItem, "rowIndex": _vm.rowIndex }, on: { "update:showDialog": function($event) {
    _vm.showDialogInputLotGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogInputLotGroup = $event;
  }, "saveInputLotGroup": _vm.saveInputLotGroup } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Almacén")]), _c("th", [_vm._v("Lote")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Valor Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Descuento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cargo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("NÚMERO PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("FEC EMISIÓN PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("IMPORTE PERCEPCIÓN: ")])]);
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
const form = __component__.exports;
export {
  form as default
};
