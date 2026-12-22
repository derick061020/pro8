import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "lots", "stock", "recordId"],
  data() {
    return {
      titleDialog: "Series",
      loading: false,
      errors: {},
      form: {},
      states: ["Activo", "Inactivo", "Desactivado", "Voz", "M2m"]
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
      if (!this.recordId) {
        if (this.lots.length == 0) {
          this.addMoreLots(this.stock);
        } else {
          let quantity = this.stock - this.lots.length;
          if (quantity > 0) {
            this.addMoreLots(quantity);
          }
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
      await this.$emit("addRowLot", this.lots);
      await this.$emit("update:showDialog", false);
    },
    clickAddLot() {
      if (!this.recordId) {
        if (this.lots.length >= this.stock)
          return this.$message.error("La cantidad de registros es superior al stock o cantidad");
      }
      this.lots.push({
        id: null,
        item_id: null,
        series: null,
        date: moment().format("YYYY-MM-DD"),
        state: "Activo"
      });
      this.$emit("addRowLot", this.lots);
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("addRowLot", this.lots);
    },
    clickCancel(index) {
      this.lots.splice(index, 1);
      this.$emit("addRowLot", this.lots);
    },
    async clickCancelSubmit() {
      this.$emit("addRowLot", []);
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_vm.lots ? _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_vm.lots.length > 0 ? _c("th", [_vm._v("Serie")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Estado")]) : _vm._e(), _vm.lots.length > 0 ? _c("th", [_vm._v("Fecha")]) : _vm._e(), _c("th", { attrs: { "width": "15%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddLot.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])])])]), _c("tbody", _vm._l(_vm.lots, function(row, index) {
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
  }), 0)])])])]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancelSubmit();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const InputLotsForm = __component__.exports;
export {
  InputLotsForm as I
};
