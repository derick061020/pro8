import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { c as collectableMethods } from "./payment-destinations-65fab7a6.js";
import { D as DocumentOptions } from "./options-bb00b78f.js";
import { S as SaleNoteOptions } from "./options-60c378da.js";
import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { s as showNamePdfOfDescription, g as getRetentionBase } from "./functions-fb58c2e1.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { h as hydrateItemLots, i as itemRequiresLot, r as rowNeedsLotAssignment, a as resolveIdLoteSelected, v as validateItemsLots } from "./lotValidation-ac8eb332.js";
import { h as hooks } from "./index-9013fab9.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { f as functions } from "./functions-36dc29db.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import { W as WhatsappEvolutionSend } from "./WhatsappEvolutionSend-28af4a51.js";
import { e as evolutionState, l as loadEvolutionState } from "./whatsappEvolution-04beb65a.js";
const _sfc_main$2 = {
  props: ["showDialog", "warehouses", "item_index"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Almacenes/Stock",
      my_warehouses: [],
      warehouse_id: null
    };
  },
  created() {
  },
  computed: {
    isExistWwarehouses() {
      return this.warehouses && this.warehouses.length > 0;
    }
  },
  methods: {
    async create() {
      if (this.warehouses.length == 1 && this.warehouses[0].checked == false) {
        this.warehouses[0].checked = true;
      }
    },
    async changeWarehouse(index) {
      await this.warehouses.forEach((it, ind) => {
        if (ind != index) {
          it.checked = false;
        }
      });
      await this.selectWarehouseId();
    },
    async selectWarehouseId() {
      await this.warehouses.forEach((it, ind) => {
        if (it.checked) {
          this.warehouse_id = it.warehouse_id;
        }
      });
    },
    async close() {
      await this.selectWarehouseId();
      if (this.isExistWwarehouses && !this.warehouse_id)
        return this.$message.error("Debe seleccionar un almacén");
      await this.$eventHub.$emit("selectWarehouseId", { warehouse_id: this.warehouse_id, index: this.item_index });
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh", "close-on-click-modal": false }, on: { "open": _vm.create, "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Seleccionar "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Seleccionar almacén desde el cuál se descontará stock", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", [_vm.isExistWwarehouses ? _vm._l(_vm.warehouses, function(row, index) {
    return _c("tr", { key: index }, [_c("th", { attrs: { "align": "center" } }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.changeWarehouse(index);
    } }, model: { value: row.checked, callback: function($$v) {
      _vm.$set(row, "checked", $$v);
    }, expression: "row.checked" } })], 1), _c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right" }, [_vm._v(_vm._s(row.stock))])]);
  }) : [_c("tr", { staticClass: "text-center" }, [_c("th", { attrs: { "colspan": "3" } }, [_vm._v(" No hay almacenes disponibles. ")])])]], 2)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const SelectWarehouses = __component__$2.exports;
const _sfc_main$1 = {
  props: ["items", "config"],
  components: { SelectLotsForm, SelectWarehouses, SelectLotsGroup },
  data() {
    return {
      showSelectWarehouses: false,
      selectWarehouses: [],
      showDialogLots: false,
      lots: [],
      item_id: null,
      item_index: -1,
      showDialogLotsGroup: false,
      lots_quantity: 0,
      lots_group_quantity: 0,
      lots_group: [],
      current_index_item: -1,
      loading: false
    };
  },
  created() {
    if (Array.isArray(this.items)) {
      this.items.forEach((row) => hydrateItemLots(row));
    }
    this.$eventHub.$on("selectWarehouseId", (data) => {
      this.items[data.index].warehouse_id = data.warehouse_id;
    });
  },
  methods: {
    itemRequiresLot(row) {
      return itemRequiresLot(row);
    },
    rowNeedsLotAssignment(row) {
      return rowNeedsLotAssignment(row);
    },
    resolveIdLoteSelected(row) {
      return resolveIdLoteSelected(row);
    },
    showItemLots(idLoteSelected) {
      if (!idLoteSelected)
        return "";
      if (!Array.isArray(idLoteSelected)) {
        return String(idLoteSelected);
      }
      return idLoteSelected.map((lot) => {
        const code = lot.code || lot.id;
        const qty = lot.compromise_quantity || 0;
        return `${code} (${qty})`;
      }).join(", ");
    },
    addRowLotGroup(lots_selecteds) {
      if (this.current_index_item < 0 || !this.items[this.current_index_item]) {
        return;
      }
      const row = this.items[this.current_index_item];
      this.$set(row, "IdLoteSelected", lots_selecteds);
      if (row.item) {
        this.$set(row.item, "IdLoteSelected", lots_selecteds);
      }
      this.current_index_item = -1;
      this.$message.success("Lotes asignados correctamente.");
    },
    async openDialogLotsGroup(index, row) {
      if (!row || !row.item_id) {
        return this.$message.error("No se pudo identificar el producto para asignar lotes.");
      }
      await this.getLotsGroup(row.item_id);
      await this.regularizeCompromiseQuantity(row);
      this.current_index_item = index;
      this.lots_group_quantity = parseFloat(row.quantity) || 0;
      this.showDialogLotsGroup = true;
    },
    async regularizeCompromiseQuantity(row) {
      if (row.IdLoteSelected && Array.isArray(row.IdLoteSelected)) {
        this.lots_group.forEach((l_group) => {
          const lot = _.find(row.IdLoteSelected, { id: l_group.id });
          if (lot)
            l_group.compromise_quantity = lot.compromise_quantity;
        });
      }
    },
    async getLotsGroup(item_id) {
      this.loading = true;
      await this.$http.get(`/item-lots-group/available-data/${item_id}`).then((response) => {
        this.lots_group = response.data;
      }).then(() => {
        this.loading = false;
      });
    },
    async openSelectWarehouses(row, index) {
      if (!row.consulted_stock) {
        await this.$http.get(`/quotations/item-warehouses/${row.item_id}`).then((response) => {
          row.item.warehouses = response.data;
          row.consulted_stock = true;
        });
      }
      this.selectWarehouses = row.item.warehouses;
      this.item_index = index;
      this.showSelectWarehouses = true;
    },
    openDialogLots(lt, row) {
      this.item_id = row.item_id;
      this.lots_quantity = row.quantity;
      this.showDialogLots = true;
      this.lots = lt;
    },
    addRowSelectLot() {
    },
    setDescriptionOfItem(item) {
      return showNamePdfOfDescription(item, this.config.show_pdf_name);
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row", attrs: { "loading": _vm.loading } }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Productos ")]), _c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.setDescriptionOfItem(row.item)) + " " + _vm._s(row.item.presentation && row.item.presentation.hasOwnProperty("description") ? row.item.presentation.description : "") + " "), _vm.itemRequiresLot(row) && !_vm.rowNeedsLotAssignment(row) ? [_c("br"), _c("small", { staticClass: "text-success" }, [_vm._v(" Lotes: " + _vm._s(_vm.showItemLots(_vm.resolveIdLoteSelected(row))) + " ")])] : _vm._e()], 2), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "series-table-actions text-end" }, [_vm.itemRequiresLot(row) ? [_vm.rowNeedsLotAssignment(row) ? _c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLotsGroup(index, row);
    } } }, [_vm._v(" Asignar Lote ")]) : _c("button", { staticClass: "btn btn-xs btn-outline-secondary btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLotsGroup(index, row);
    } } }, [_vm._v(" Cambiar lote ")])] : _vm._e(), row.item && row.item.series_enabled ? _c("button", { staticClass: "btn btn-xs btn-success btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLots(row.item.lots, row);
    } } }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Series ")]) : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openSelectWarehouses(row, index);
    } } }, [_c("i", { staticClass: "el-icon-search" }), _vm._v(" Stock ")])], 2)]);
  }), 0)])])])])]), _c("select-lots-form", { attrs: { "showDialog": _vm.showDialogLots, "quantity": _vm.lots_quantity, "lots": _vm.lots, "itemId": _vm.item_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("select-warehouses", { attrs: { "showDialog": _vm.showSelectWarehouses, "warehouses": _vm.selectWarehouses, "item_index": _vm.item_index }, on: { "update:showDialog": function($event) {
    _vm.showSelectWarehouses = $event;
  }, "update:show-dialog": function($event) {
    _vm.showSelectWarehouses = $event;
  } } }), _c("select-lots-group", { attrs: { "lots-group": _vm.lots_group, "quantity": _vm.lots_group_quantity, "showDialog": _vm.showDialogLotsGroup }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } })], 1);
};
var _sfc_staticRenderFns$1 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad")]), _c("th")])]);
}];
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
const SeriesForm = __component__$1.exports;
const _sfc_main = {
  components: { DocumentOptions, SaleNoteOptions, SeriesForm, QrApi, WhatsappEvolutionSend },
  props: [
    "showDialog",
    "recordId",
    "showClose",
    "showGenerate",
    "type",
    "typeUser"
  ],
  mixins: [functions, paymentDestinations],
  computed: {
    useEvolution() {
      return evolutionState.enabled;
    },
    ...mapState([
      "config",
      "payment_method_types"
    ]),
    credit_payment_metod: function() {
      return _.filter(this.payment_method_types, { "is_credit": true });
    },
    cash_payment_metod: function() {
      return collectableMethods(this.payment_method_types, this.payment_destinations, this.document.currency_type_id);
    },
    isCreditPaymentCondition: function() {
      return ["02", "03"].includes(this.document.payment_condition_id);
    },
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.document.payments || [], (row) => parseFloat(row.payment) || 0), 2);
      return {
        paid,
        diff: _.round((parseFloat(this.getTotal()) || 0) - paid, 2)
      };
    }
  },
  data() {
    return {
      customer_email: "",
      titleDialog: null,
      loading: false,
      resource: "quotations",
      resource_documents: "documents",
      errors: {},
      form: {},
      document: {},
      document_types: [],
      all_document_types: [],
      all_series: [],
      series: [],
      customers: [],
      generate: false,
      loading_submit: false,
      showDialogDocumentOptions: false,
      showDialogSaleNoteOptions: false,
      documentNewId: null,
      is_document_type_invoice: true,
      payment_destinations: [],
      loading_search: false,
      // payment_method_types: [],
      sellers: [],
      show_has_retention: true
    };
  },
  created() {
    loadEvolutionState(this.$http);
    this.loadConfiguration();
    this.initForm();
    this.initDocument();
    this.clickAddPayment();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(`https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`, "_blank");
    },
    validateCustomerRetention(identity_document_type_id) {
      if (identity_document_type_id != "6") {
        this.disabledRetention();
      } else {
        this.show_has_retention = true;
      }
    },
    disabledRetention() {
      if (this.document.has_retention) {
        this.document.has_retention = false;
        this.changeRetention();
      }
      this.show_has_retention = false;
    },
    changeRetention() {
      if (this.document.has_retention) {
        let base = getRetentionBase(this.document);
        let percentage = _.round(parseFloat(this.config.igv_retention_percentage) / 100, 5);
        let amount = _.round(base * percentage, 2);
        this.document.retention = {
          base,
          code: "62",
          //Código de Retención del IGV
          amount,
          percentage
        };
        this.setTotalPendingAmountRetention(amount);
      } else {
        this.document.retention = {};
        this.document.total_pending_payment = 0;
        this.calculateAmountToPayments();
      }
    },
    setTotalPendingAmountRetention(amount) {
      this.document.total_pending_payment = ["02", "03"].includes(this.document.payment_condition_id) ? this.document.total - amount : 0;
      this.calculateAmountToPayments();
    },
    calculateAmountToPayments() {
      this.calculateFee();
    },
    changePaymentCondition() {
      this.document.fee = [];
      this.document.payments = [];
      if (this.document.payment_condition_id === "01") {
        this.document.payments = this.form.quotation.payments;
        if (this.document.payments === void 0 || this.document.payments.length < 1) {
          this.clickAddPayment();
        }
      }
      if (this.document.payment_condition_id === "02") {
        this.document.fee = this.form.quotation.fee;
        if (this.document.fee === void 0 || this.document.fee.length < 1) {
          this.clickAddFeeNew();
        }
      }
      if (this.document.payment_condition_id === "03") {
        this.document.fee = this.form.quotation.fee;
        if (this.document.fee === void 0 || this.document.fee.length < 1) {
          this.clickAddFee();
        }
      }
      if (!_.isEmpty(this.document.retention)) {
        this.setTotalPendingAmountRetention(this.document.retention.amount);
      }
    },
    clickRemoveFee(index) {
      if (this.document.fee.length <= 1) {
        this.$message.warning("Debe quedar al menos una cuota");
        return;
      }
      this.document.fee.splice(index, 1);
      this.calculateFee();
    },
    clickAddFeeNew() {
      let first = {
        id: "05",
        number_days: 0
      };
      if (this.credit_payment_metod[0] !== void 0) {
        first = this.credit_payment_metod[0];
      }
      let date = hooks(this.form.date_of_issue).add(first.number_days, "days").format("YYYY-MM-DD");
      if (this.document.fee === void 0)
        this.document.fee = [];
      this.document.fee.push({
        id: null,
        payment_method_type_id: first.id,
        date,
        currency_type_id: this.document.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    clickAddFee() {
      if (this.document.fee === void 0)
        this.document.fee = [];
      this.document.fee.push({
        id: null,
        date: hooks().format("YYYY-MM-DD"),
        currency_type_id: this.document.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    calculateFee() {
      let fee_count = this.document.fee.length;
      let total = this.getTotal();
      let accumulated = 0;
      let amount = _.round(total / fee_count, 2);
      _.forEach(this.document.fee, (row) => {
        accumulated += amount;
        if (total - accumulated < 0) {
          amount = _.round(total - accumulated + amount, 2);
        }
        row.amount = amount;
      });
    },
    getTotal() {
      if (!_.isEmpty(this.document.retention) && this.document.total_pending_payment > 0) {
        return this.document.total_pending_payment;
      }
      return this.document.total;
    },
    clickCancel(index) {
      if (this.document.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.document.payments.splice(index, 1);
    },
    clickAddPayment() {
      const methods = this.cash_payment_metod || [];
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      const id = cash ? cash.id : methods.length ? methods[0].id : "01";
      if (this.document.payments === void 0)
        this.document.payments = [];
      let total = 0;
      if (this.form !== null && this.form.quotation !== null && this.form.quotation.total !== null) {
        total = this.form.quotation.total;
      }
      this.document.payments.push(this.initPaymentDestination({
        id: null,
        document_id: null,
        date_of_payment: hooks().format("YYYY-MM-DD"),
        payment_method_type_id: id,
        payment_destination_id: null,
        reference: null,
        payment: parseFloat(total)
      }));
    },
    initForm() {
      this.generate = this.showGenerate ? true : false;
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        identifier: null,
        date_of_issue: null,
        quotation: null
      };
    },
    getCustomer() {
      this.$http.get(
        `/${this.resource_documents}/search/customer/${this.form.quotation.customer_id}`
      ).then((response) => {
        this.customers = response.data.customers;
        this.document.customer_id = this.form.quotation.customer_id;
        this.changeCustomer();
      });
    },
    changeCustomer() {
      this.validateIdentityDocumentType();
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${input}&document_type_id=${this.form.document_type_id}&operation_type_id=${this.form.operation_type_id}`;
        this.$http.get(`/${this.resource}/search/customers?${parameters}`).then((response) => {
          this.customers = response.data.customers;
          this.loading_search = false;
        });
      }
    },
    initDocument() {
      this.document = {
        document_type_id: null,
        series_id: null,
        establishment_id: null,
        number: "#",
        date_of_issue: hooks().format("YYYY-MM-DD"),
        time_of_issue: null,
        customer_id: null,
        currency_type_id: null,
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        payment_condition_id: "01",
        fee: [],
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_igv_free: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        subtotal: 0,
        total: 0,
        operation_type_id: null,
        date_of_due: hooks().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        additional_information: null,
        actions: {
          format_pdf: "a4"
        },
        quotation_id: null,
        is_receivable: false,
        payments: [],
        hotel: {},
        total_pending_payment: 0,
        has_retention: false,
        retention: {}
      };
    },
    async changeDateOfIssue() {
      this.document.date_of_due = this.document.date_of_issue;
      await this.getPercentageIgv();
    },
    resetDocument() {
      this.generate = this.showGenerate ? true : false;
      this.initDocument();
      this.document.document_type_id = "nv";
      this.changeDocumentType();
    },
    validatePaymentDestination() {
      if (this.isCreditPaymentCondition) {
        return { error_by_item: 0 };
      }
      let error_by_item = 0;
      this.document.payments.forEach((item) => {
        if (!["05", "08", "09"].includes(item.payment_method_type_id)) {
          if (item.payment_destination_id == null)
            error_by_item++;
        }
      });
      return {
        error_by_item
      };
    },
    async submit() {
      let validate_items = await this.validateQuantityandSeriesLots();
      if (!validate_items.success)
        return this.$message.error(validate_items.message);
      await this.assignDocument();
      let validate_payment_destination = await this.validatePaymentDestination();
      if (validate_payment_destination.error_by_item > 0) {
        return this.$message.error("El destino del pago es obligatorio");
      }
      this.loading_submit = true;
      if (this.document.document_type_id === "nv") {
        this.document.prefix = "NV";
        this.resource_documents = "sale-notes";
      } else {
        this.document.prefix = null;
        this.resource_documents = "documents";
      }
      if (this.document.payment_condition_id === "03")
        this.document.payment_condition_id = "02";
      this.$http.post(`/${this.resource_documents}`, this.document).then((response) => {
        if (response.data.success) {
          this.documentNewId = response.data.data.id;
          this.$http.get(`/${this.resource}/changed/${this.form.id}`).then(() => {
            this.$eventHub.$emit("reloadData");
          });
          const payloadCash = {
            document_id: null,
            sale_note_id: null
          };
          if (this.document.document_type_id === "nv") {
            this.showDialogSaleNoteOptions = true;
            payloadCash.sale_note_id = this.documentNewId;
          } else {
            this.showDialogDocumentOptions = true;
            payloadCash.document_id = this.documentNewId;
          }
          this.getRecord();
          this.$eventHub.$emit("reloadData");
          this.resetDocument();
          this.saveCashDocument(payloadCash);
          this.document.customer_id = this.form.quotation.customer_id;
          this.changeCustomer();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    assignDocument() {
      let q = this.form.quotation;
      this.document.establishment_id = q.establishment_id;
      this.document.time_of_issue = hooks().format("HH:mm:ss");
      this.document.currency_type_id = q.currency_type_id;
      if (q.purchase_order !== void 0 && q.purchase_order != null) {
        this.document.purchase_order = q.purchase_order;
      }
      this.document.exchange_rate_sale = q.exchange_rate_sale;
      this.document.total_prepayment = q.total_prepayment;
      this.document.total_charge = q.total_charge;
      this.document.total_discount = q.total_discount;
      this.document.total_exportation = q.total_exportation;
      this.document.total_free = q.total_free;
      this.document.total_taxed = q.total_taxed;
      this.document.total_unaffected = q.total_unaffected;
      this.document.total_exonerated = q.total_exonerated;
      this.document.total_igv = q.total_igv;
      this.document.total_igv_free = q.total_igv_free;
      this.document.total_base_isc = q.total_base_isc;
      this.document.total_isc = q.total_isc;
      this.document.total_base_other_taxes = q.total_base_other_taxes;
      this.document.total_other_taxes = q.total_other_taxes;
      this.document.total_taxes = q.total_taxes;
      this.document.total_value = q.total_value;
      this.document.subtotal = q.subtotal;
      this.document.total = q.total;
      this.document.operation_type_id = "0101";
      this.document.items = q.items;
      this.document.charges = q.charges;
      this.document.discounts = q.discounts;
      this.document.attributes = [];
      this.document.observation = q.description;
      this.document.guides = q.guides;
      if (q.additional_information !== void 0 && q.additional_information != null) {
        this.document.additional_information = q.additional_information;
      }
      if (!this.document.seller_id) {
        this.document.seller_id = this.quotationSellerId(q);
      }
      this.document.actions = {
        format_pdf: "a4"
      };
      this.document.quotation_id = this.form.id;
      _.forEach(this.document.items, (row) => {
        row.name_product_pdf = row.item.name_product_pdf;
        if (row.item) {
          row.item.unit_price = row.unit_price;
          row.item.currency_type_id = q.currency_type_id;
        }
      });
    },
    async create() {
      await this.$http.get(`/${this.resource}/option/tables`).then((response) => {
        this.all_document_types = response.data.document_types_invoice;
        this.all_series = response.data.series;
        this.payment_destinations = response.data.payment_destinations;
        this.$store.commit("setPaymentMethodTypes", response.data.payment_method_types);
        this.sellers = response.data.sellers;
      });
      await this.getRecord();
    },
    isCreditTerm(row) {
      if (!row) {
        return false;
      }
      const method = _.find(this.payment_method_types, { id: row.payment_method_type_id }) || row.payment_method_type;
      return !!(method && (method.is_credit === true || method.is_credit === 1));
    },
    applyQuotationPaymentCondition() {
      const quotation = this.form.quotation || {};
      const quotationPayments = Array.isArray(quotation.payments) ? quotation.payments : [];
      const creditTerms = quotationPayments.filter((row) => this.isCreditTerm(row));
      const collections = quotationPayments.filter((row) => !this.isCreditTerm(row));
      this.document.payments = collections.map((row) => ({ ...row, from_quotation: true }));
      this.document.payment_condition_id = quotation.payment_condition_id;
      if (creditTerms.length > 0 && collections.length === 0) {
        const fees = creditTerms.map((row) => ({
          id: null,
          payment_method_type_id: row.payment_method_type_id,
          date: row.date_of_payment,
          currency_type_id: quotation.currency_type_id,
          amount: row.payment
        }));
        this.document.payment_condition_id = "02";
        this.document.payments = [];
        this.document.fee = fees;
        this.form.quotation.payments = [];
        this.form.quotation.fee = fees;
        return;
      }
      if (this.document.payment_condition_id === void 0 || this.document.payments.length > 0) {
        this.document.payment_condition_id = "01";
      }
    },
    /**
     * Vendedor que muestra la cotización: su seller_id o, si no tiene, quien la registró
     * (el PDF hace lo mismo). Sin esto el comprobante quedaba sin vendedor y mostraba
     * al usuario que lo generó.
     */
    quotationSellerId(quotation) {
      if (!quotation)
        return null;
      return quotation.seller_id || quotation.user_id || null;
    },
    async getRecord() {
      await this.$http.get(`/${this.resource}/record2/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.form.establishment_id = this.form.quotation.establishment_id;
        this.form.date_of_issue = this.form.quotation.date_of_issue;
        this.form.observation = response.data.data.description;
        this.getPercentageIgv();
        this.document.observation = response.data.data.description;
        this.document.total = this.form.quotation.total;
        this.document.currency_type_id = this.form.quotation.currency_type_id;
        this.document.seller_id = this.quotationSellerId(this.form.quotation);
        this.applyQuotationPaymentCondition();
        if (this.form.quotation && Array.isArray(this.form.quotation.items)) {
          this.form.quotation.items.forEach((row) => hydrateItemLots(row));
        }
        this.getCustomer();
        let type = this.type == "edit" ? "editada" : "registrada";
        this.titleDialog = `Cotización ${type}: ` + this.form.identifier;
      });
    },
    changeDocumentType() {
      this.document.is_receivable = false;
      this.series = [];
      if (this.document.document_type_id !== "nv") {
        this.filterSeries();
        this.is_document_type_invoice = true;
        this.show_has_retention = true;
      } else {
        this.series = _.filter(this.all_series, {
          document_type_id: "80"
        });
        this.document.series_id = this.series.length > 0 ? this.series[0].id : null;
        this.is_document_type_invoice = false;
        this.disabledRetention();
      }
    },
    async validateIdentityDocumentType() {
      let identity_document_types = ["0", "1"];
      let customer = _.find(this.customers, {
        id: this.document.customer_id
      });
      if (identity_document_types.includes(
        customer.identity_document_type_id
      )) {
        this.document_types = _.filter(this.all_document_types, {
          id: "03"
        });
      } else {
        this.document_types = this.all_document_types;
      }
      this.document.document_type_id = "nv";
      await this.changeDocumentType();
      this.validateCustomerRetention(customer.identity_document_type_id);
    },
    filterSeries() {
      this.document.series_id = null;
      this.series = _.filter(this.all_series, {
        document_type_id: this.document.document_type_id
      });
      this.document.series_id = this.series.length > 0 ? this.series[0].id : null;
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewQuotation() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
      this.resetDocument();
    },
    clickToPrint(format) {
      if (this.form.external_id == null)
        return null;
      const timestamp = (/* @__PURE__ */ new Date()).getTime();
      window.open(
        `/${this.resource}/print/${this.form.external_id}/${format}?v=${timestamp}`,
        "_blank"
      );
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.customer_email,
        id: this.form.id,
        customer_id: this.form.quotation.customer_id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(
            "El correo fue enviado satisfactoriamente"
          );
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        this.$message.error("Error al enviar el correo");
      }).then(() => {
        this.loading = false;
      });
    },
    async validateQuantityandSeriesLots() {
      let error = 0;
      await this.form.quotation.items.forEach((element) => {
        if (element.item.series_enabled) {
          const select_lots = _.filter(element.item.lots, {
            has_sale: true
          }).length;
          if (select_lots != element.quantity)
            error++;
        }
      });
      const lotsValidation = validateItemsLots(this.form.quotation.items);
      if (!lotsValidation.valid) {
        return {
          success: false,
          message: lotsValidation.message
        };
      }
      if (error > 0)
        return {
          success: false,
          message: "Las cantidades y series seleccionadas deben ser iguales."
        };
      return { success: true };
    },
    changePaymentMethodType(index) {
      let id = "01";
      if (this.document.payments[index] !== void 0 && this.document.payments[index].payment_method_type_id !== void 0) {
        id = this.document.payments[index].payment_method_type_id;
      } else if (this.document.fee[index] !== void 0 && this.document.fee[index].payment_method_type_id !== void 0) {
        id = this.document.fee[index].payment_method_type_id;
      }
      let payment_method_type = _.find(this.payment_method_types, { "id": id });
      if (payment_method_type.number_days) {
        this.document.date_of_due = hooks(this.document.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        this.enabled_payments = false;
        this.readonly_date_of_due = true;
        this.document.payment_method_type_id = payment_method_type.id;
        let date = hooks(this.document.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        if (this.document.fee !== void 0) {
          for (let index2 = 0; index2 < this.document.fee.length; index2++) {
            this.document.fee[index2].date = date;
          }
        }
      } else if (payment_method_type.id == "09") {
        this.document.payment_method_type_id = payment_method_type.id;
        this.document.date_of_due = this.document.date_of_issue;
        this.enabled_payments = false;
      } else {
        this.document.date_of_due = this.document.date_of_issue;
        this.readonly_date_of_due = false;
        this.document.payment_method_type_id = null;
        this.enabled_payments = true;
      }
    },
    async saveCashDocument(payload) {
      if (!this.id) {
        await this.$http.post(`/cash/cash_document`, payload).then((response) => {
          if (response.data.success)
            ;
          else {
            this.$message.error(response.data.message);
          }
        }).catch((error) => {
          console.log(error);
        });
      }
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "visible": _vm.showDialog, "width": "30%" }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _c("div", { staticClass: "dialog-close-btn", staticStyle: { "position": "absolute", "top": "10px", "right": "10px" } }, [_c("el-button", { staticClass: "close-btn", attrs: { "type": "text", "icon": "el-icon-close" }, on: { "click": _vm.clickClose } })], 1), _c("span", [_vm._v("Formatos disponibles para la descarga de la cotización:")]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "row print-buttons-container mt-2" }, [_c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a4");
  } } }, [_vm._v(" A4 ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("a5");
  } } }, [_vm._v(" A5 ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickToPrint("ticket");
  } } }, [_vm._v(" Tk 80mm ")])])]), _c("br"), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.customer_email, callback: function($$v) {
    _vm.customer_email = $$v;
  }, expression: "customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1)], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "row mt-3" }, [_vm.useEvolution ? _c("WhatsappEvolutionSend", { attrs: { "colClass": "col-md-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.pdf_a4_filename, "wsDocument": _vm.form.number, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } }) : !_vm.config.qr_api_enable_ws ? _c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se recomienda tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1) : [_c("QrApi", { attrs: { "colClass": "col-md-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.print_ticket, "wsDocument": _vm.form.number, "wsFileA4": _vm.form.pdf_a4_filename, "wsMessage": _vm.form.message_text, "wsData": _vm.form.pdf_a4_data } })]], 2), _c("br"), _vm.typeUser == "admin" ? _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.showGenerate, expression: "!showGenerate" }], staticClass: "col-md-9" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { model: { value: _vm.generate, callback: function($$v) {
    _vm.generate = $$v;
  }, expression: "generate" } }, [_vm._v("Generar comprobante electrónico")])], 1)])]) : _vm._e(), _vm.generate ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 pb-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v("Cliente")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteCustomers, "dusk": "customer_id", "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeCustomer }, model: { value: _vm.document.customer_id, callback: function($$v) {
    _vm.$set(_vm.document, "customer_id", $$v);
  }, expression: "document.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.customer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "dusk": "document_type_id", "popper-class": "el-select-document_type" }, on: { "change": _vm.changeDocumentType }, model: { value: _vm.document.document_type_id, callback: function($$v) {
    _vm.$set(_vm.document, "document_type_id", $$v);
  }, expression: "document.document_type_id" } }, [_c("el-option", { key: "nv", attrs: { "label": "NOTA DE VENTA", "value": "nv" } })], 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.payment_condition_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición de pago")]), _c("el-select", { staticStyle: { "max-width": "200px" }, attrs: { "dusk": "document_type_id", "popper-class": "el-select-document_type" }, on: { "change": _vm.changePaymentCondition }, model: { value: _vm.document.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.document, "payment_condition_id", $$v);
  }, expression: "document.payment_condition_id" } }, [_c("el-option", { attrs: { "label": "Crédito con cuotas", "value": "03" } }), _c("el-option", { attrs: { "label": "Crédito", "value": "02" } }), _c("el-option", { attrs: { "label": "Contado", "value": "01" } })], 1), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de emisión")]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.document.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_issue", $$v);
  }, expression: "document.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de vencimiento")]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.document.date_of_due, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_due", $$v);
  }, expression: "document.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("br"), _vm.document.document_type_id == "03" ? _c("div", { staticClass: "col-lg-4" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.document.document_type_id == "03", expression: "document.document_type_id == '03'" }], staticClass: "form-group" }, [_c("el-checkbox", { staticClass: "font-weight-bold", model: { value: _vm.document.is_receivable, callback: function($$v) {
    _vm.$set(_vm.document, "is_receivable", $$v);
  }, expression: "document.is_receivable" } }, [_vm._v("¿Es venta por cobrar? ")])], 1)]) : _vm._e(), _c("br"), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_order } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Orden de Compra")]), _c("el-input", { model: { value: _vm.document.purchase_order, callback: function($$v) {
    _vm.$set(_vm.document, "purchase_order", $$v);
  }, expression: "document.purchase_order" } }), _vm.errors.purchase_order ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_order[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.additional_information } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { model: { value: _vm.document.additional_information, callback: function($$v) {
    _vm.$set(_vm.document, "additional_information", $$v);
  }, expression: "document.additional_information" } }), _vm.errors.additional_information ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.additional_information[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.document.seller_id, callback: function($$v) {
    _vm.$set(_vm.document, "seller_id", $$v);
  }, expression: "document.seller_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } }, [_vm._v(_vm._s(option.name) + " ")]);
  }), 1)], 1)]), _vm.show_has_retention ? _c("div", { staticClass: "col-lg-4 col-md-4 mt-3 mb-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("¿Tiene retención de igv?")]), _c("el-switch", { on: { "change": _vm.changeRetention }, model: { value: _vm.document.has_retention, callback: function($$v) {
    _vm.$set(_vm.document, "has_retention", $$v);
  }, expression: "document.has_retention" } })], 1)]) : _vm._e(), _vm.is_document_type_invoice ? _c("div", { staticClass: "col-lg-12 mt-2" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "table-overflow-x-auto px-1" }, [_vm.document.payment_condition_id === "03" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFee.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2) : _vm._e(), _vm.document.payment_condition_id === "02" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.credit_payment_metod, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFeeNew.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2) : _vm._e(), _vm.document.payment_condition_id == "01" ? _c("div", { staticClass: "payment-lines payment-lines--with-date" }, [_vm.document.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell payment-lines__cell--date" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Destino")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell payment-lines__cell--date", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date_of_payment, callback: function($$v) {
      _vm.$set(row, "date_of_payment", $$v);
    }, expression: "row.date_of_payment" } })], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      _vm.onPaymentMethodChange(row);
      _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.cash_payment_metod, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Destino" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _vm.document.payments.length > 0 ? _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.paid.toFixed(2)))]), _vm.paymentsBalance.diff > 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Falta " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.diff.toFixed(2)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-warning" }, [_vm._v(" · Excede " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(Math.abs(_vm.paymentsBalance.diff).toFixed(2)) + " ")]) : _vm._e()]) : _vm._e()])], 2) : _vm._e()])])]) : _vm._e()]) : _vm._e(), _vm.generate && _vm.form.quotation ? _c("series-form", { attrs: { "items": _vm.form.quotation.items, "config": _vm.config } }) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.document.total > 0, expression: "document.total > 0" }], staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group pull-right" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Total ")]), _vm._v(" "), _c("br"), _c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.document.total))])]), _c("br")]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _vm.generate ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Generar")]) : _vm._e()] : [_vm.generate ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "plain": "", "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Generar comprobante")]) : _c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewQuotation } }, [_vm._v("Nueva cotización")])]], 2)], 1), _c("document-options", { attrs: { "isContingency": false, "recordId": _vm.documentNewId, "showClose": true, "showDialog": _vm.showDialogDocumentOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  } } }), _c("sale-note-options", { attrs: { "recordId": _vm.documentNewId, "showClose": true, "showDialog": _vm.showDialogSaleNoteOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  } } })], 1);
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
const QuotationOptions = __component__.exports;
export {
  QuotationOptions as Q
};
