import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const _sfc_main = {
  props: [
    "showDialogTransfer",
    "reloadAccounts"
  ],
  computed: {
    ...mapState([
      "config",
      "exchange_rate_sale"
    ])
  },
  data() {
    return {
      titleDialog: "Transferencia entre cuentas",
      loading: false,
      resource: "finances/balance",
      maxTransfer: 99999,
      tempFrom: [],
      tempTo: [],
      banks: [],
      cashs: [],
      fullLoad: false,
      bankLoad: false,
      cashLoad: false,
      transfer_amount: {
        amount_transform_temp: 0,
        amount_transform: 0,
        from: null,
        to: null
      }
    };
  },
  created() {
    this.loadConfiguration();
    this.clearForm();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    alreadyOnTo(id) {
      return id == this.transfer_amount.to;
    },
    alreadyOnFrom(id) {
      return id == this.transfer_amount.from;
    },
    setMaxAmount() {
      let max = this.maxTransfer;
      let temporalBank = this.banks;
      let temporalCash = this.cashs;
      let check = this.transfer_amount.from;
      let tempB = temporalBank.find((item) => item.id === check);
      if (tempB === void 0) {
        tempB = temporalCash.find((item) => item.id === check);
        max = 9999;
      } else {
        max = parseFloat(tempB.balance);
      }
      if (isNaN(max)) {
        max = 0;
      }
      if (max !== 0) {
        this.maxTransfer = max;
      }
      this.convertTotal();
    },
    clearForm() {
      this.transfer_amount.amount_transform = 0;
      this.transfer_amount.amount_transform_temp = 0;
      this.transfer_amount.from = null;
      this.transfer_amount.to = null;
      this.tempFrom = [];
      this.tempTo = [];
    },
    create() {
      this.tempFrom = [];
      this.tempTo = [];
      this.getBankAccounts();
      this.getCashAccounts();
    },
    getBankAccounts() {
      this.bankLoad = false;
      this.fullLoad = false;
      this.$http.post(`/${this.resource}/bank_accounts`, {}).then((resource) => {
        let data = resource.data;
        this.banks = data.banks;
        for (var j = 0; j < data.banks.length; j++) {
          this.tempFrom.push(data.banks[j]);
          this.tempTo.push(data.banks[j]);
        }
      }).finally(() => {
        this.bankLoad = true;
        if (this.bankLoad && this.cashLoad) {
          this.fullLoad = true;
        }
      });
    },
    getCashAccounts() {
      this.cashLoad = false;
      this.fullLoad = false;
      this.$http.post(`/${this.resource}/cash`, {}).then((resource) => {
        let data = resource.data;
        this.cashs = data.cash;
        for (var j = 0; j < data.cash.length; j++) {
          this.tempFrom.push(data.cash[j]);
          this.tempTo.push(data.cash[j]);
        }
      }).finally(() => {
        this.cashLoad = true;
        if (this.bankLoad && this.cashLoad) {
          this.fullLoad = true;
        }
      });
    },
    transferAmount() {
      this.$http.post(`/${this.resource}/transfer`, { data: this.transfer_amount }).then((resource) => {
        let data = resource.data;
        if (data.success === false) {
          this.$message.error(data.message || "No se pudo registrar el traspaso.");
          return;
        }
        this.$message.success(data.message || "Traspaso registrado.");
        this.$emit("reloadAccounts", true);
        if (typeof this.reloadAccounts === "function") {
          this.reloadAccounts();
        }
        this.clickClose();
      }).catch((error) => {
        this.$message.error(error.response && error.response.data && error.response.data.message || "No se pudo registrar el traspaso.");
      });
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewDocument() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialogTransfer", false);
      this.clearForm();
    },
    convertTotal() {
      let fromAccount = _.find(this.tempFrom, { id: this.transfer_amount.from });
      let toAccount = _.find(this.tempTo, { id: this.transfer_amount.to });
      if (fromAccount !== void 0 && toAccount !== void 0) {
        let coinIn = this.config.currency_type_id;
        let coinOut = this.config.currency_type_id;
        if (fromAccount.currency_type_id !== void 0) {
          coinIn = fromAccount.currency_type_id;
        }
        if (toAccount.currency_type_id !== void 0) {
          coinOut = toAccount.currency_type_id;
        }
        let total = this.transfer_amount.amount_transform_temp;
        if (coinIn !== coinOut) {
          if (coinIn === "PEN") {
            total = total / this.exchange_rate_sale;
          } else {
            total = total * this.exchange_rate_sale;
          }
        }
        this.transfer_amount.amount_transform = total;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "show-close": false, "title": _vm.titleDialog, "visible": _vm.showDialogTransfer }, on: { "open": _vm.create } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: !_vm.fullLoad, expression: "!fullLoad" }] }, [_c("div", { staticClass: "col-12 row" }, [_c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Origen ")]), _c("el-select", { attrs: { "disabled": !_vm.fullLoad, "filterable": "" }, on: { "change": _vm.setMaxAmount }, model: { value: _vm.transfer_amount.from, callback: function($$v) {
    _vm.$set(_vm.transfer_amount, "from", $$v);
  }, expression: "transfer_amount.from" } }, _vm._l(_vm.tempFrom, function(option) {
    return _c("el-option", { key: option.id, attrs: { "disabled": _vm.alreadyOnTo(option.id), "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Destino ")]), _c("el-select", { attrs: { "disabled": !_vm.fullLoad, "filterable": "" }, on: { "change": _vm.convertTotal }, model: { value: _vm.transfer_amount.to, callback: function($$v) {
    _vm.$set(_vm.transfer_amount, "to", $$v);
  }, expression: "transfer_amount.to" } }, _vm._l(_vm.tempTo, function(option) {
    return _c("el-option", { key: option.id, attrs: { "disabled": _vm.alreadyOnFrom(option.id), "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cantidad "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Ingresa el monto a transferir", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { attrs: { "disabled": !_vm.fullLoad, "max": _vm.maxTransfer, "min": 0 }, on: { "change": _vm.convertTotal }, model: { value: _vm.transfer_amount.amount_transform_temp, callback: function($$v) {
    _vm.$set(_vm.transfer_amount, "amount_transform_temp", $$v);
  }, expression: "transfer_amount.amount_transform_temp" } })], 1), _c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Monto a transferir "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si la moneda de la cuenta bancaria difiere de soles, se realiza la conversion.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { attrs: { "disabled": true, "max": _vm.maxTransfer, "min": 0 }, model: { value: _vm.transfer_amount.amount_transform, callback: function($$v) {
    _vm.$set(_vm.transfer_amount, "amount_transform", $$v);
  }, expression: "transfer_amount.amount_transform" } })], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClose.apply(null, arguments);
  } } }, [_vm._v(" Cerrar ")]), _c("el-button", { attrs: { "disabled": !_vm.fullLoad || _vm.transfer_amount.amount_transform == 0, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.transferAmount.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-cash-register" }), _vm._v(" Transferir ")])], 1)]);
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
const options = __component__.exports;
export {
  options as default
};
