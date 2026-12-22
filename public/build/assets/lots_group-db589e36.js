import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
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
      states: ["Activo", "Inactivo", "Desactivado", "Voz", "M2m"],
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
      if (compromise_quantity != this.quantity) {
        return this.$message.warning("La suma de cantidades comprometidas de los lotes debe der igual a la cantidad pedida.");
      }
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
      console.log(lots_selecteds);
      await this.$emit("addRowLotGroup", lots_selecteds);
      await this.$emit("update:showDialog", false);
    },
    clickCancel(item) {
      item.deleted = true;
      this.$emit("addRowLotGroup", this.lots);
    },
    async clickCancelSubmit() {
      this.$emit("addRowLotGroup", []);
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "50%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6", staticStyle: { "word-break": "break-word" } }, [_c("span", [_vm._v("Si al seleccionar lotes la cantidad es mayor, el último lote quedara con la diferencia. ")])]), _c("div", { staticClass: "col-md-6 text-end" }, [_c("h5", [_vm._v("Cant. Pedida: " + _vm._s(_vm.quantity))]), _c("h5", { class: { "text-danger": _vm.toAttend < 0 } }, [_vm._v("Por Atender: " + _vm._s(_vm.toAttend))])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-5 col-md-5 col-sm-12 pb-2" }, [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar código ...", "prefix-icon": "el-icon-search" }, on: { "input": _vm.filter }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } })], 1), _vm.showCompromiseAllQuantity ? _c("div", { staticClass: "col-lg-5 col-md-5 col-sm-12 pb-2" }, [_c("el-checkbox", { on: { "change": _vm.changeCompromiseAllQuantity }, model: { value: _vm.set_compromise_all_quantity, callback: function($$v) {
    _vm.set_compromise_all_quantity = $$v;
  }, expression: "set_compromise_all_quantity" } }, [_vm._v("Comprometer todos los lotes ")])], 1) : _vm._e(), _c("div", { staticClass: "col-lg-12 col-md-12 table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "115px" } }, [_vm._v("Comprometer")]), _c("th"), _c("th", [_vm._v("Código")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Fecha vencimiento "), _c("el-button", { attrs: { "icon": "el-icon-d-caret", "plain": "" }, on: { "click": function($event) {
    return _vm.orderData();
  } } })], 1)])]), _c("tbody", _vm._l(_vm.lotsGroupOrdered, function(row, index) {
    return _c("tr", { directives: [{ name: "show", rawName: "v-show", value: row.quantity > 0, expression: "row.quantity > 0" }], key: index }, [_c("th", [_c("el-input-number", { class: { "text-danger": row.compromise_quantity > row.quantity }, model: { value: row.compromise_quantity, callback: function($$v) {
      _vm.$set(row, "compromise_quantity", $$v);
    }, expression: "row.compromise_quantity" } })], 1), _c("th", [_c("el-button", { attrs: { "icon": "el-icon-d-arrow-left", "round": "" }, on: { "click": function($event) {
      return _vm.setTotalQuantityToCompromise(row);
    } } })], 1), _c("th", [_vm._v(_vm._s(row.code))]), _c("th", {}, [_vm._v(_vm._s(row.quantity))]), _c("th", {}, [_vm._v(_vm._s(row.date_of_due))])]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const SelectLotsGroup = __component__.exports;
export {
  SelectLotsGroup as S
};
