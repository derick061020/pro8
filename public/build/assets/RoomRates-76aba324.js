import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    room: {
      type: Object,
      required: false
    }
  },
  data() {
    return {
      rates: [],
      title: "",
      loading: false,
      errors: {},
      form: {
        hotel_rate_id: "",
        price: 0
      },
      roomRates: [],
      addMode: false
    };
  },
  methods: {
    onDeleteRate(rate) {
      this.$confirm(
        `¿estás seguro de eliminar la tarifa seleccionada: ${rate.rate.description}?`,
        "Atención",
        {
          confirmButtonText: "Si, eliminar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.$http.delete(`/hotels/rooms/${this.room.id}/rates/${rate.id}/delete`).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
          this.roomRates = this.roomRates.filter((r) => r.id !== rate.id);
          this.$emit("onDeleteRate", rate.id);
          this.onFetchRates();
        }).catch((error) => {
          this.axiosError(error);
        });
      }).catch();
    },
    onFetchData() {
      this.loading = true;
      this.$http.get(`/hotels/rooms/${this.room.id}/rates`).then((response) => {
        this.roomRates = response.data.room_rates;
      }).finally(() => {
        this.loading = false;
      });
    },
    onAddRate() {
      this.loading = true;
      this.form.hotel_room_id = this.room.id;
      if (this.form.price <= 0) {
        this.$message({
          type: "warning",
          message: "El precio debe ser mayor a 0"
        });
        this.loading = false;
        return;
      }
      this.$http.post(`/hotels/rooms/${this.room.id}/rates/store`, this.form).then((response) => {
        this.roomRates.push(response.data.room_rate);
        this.form = {
          hotel_rate_id: "",
          price: 0
        };
        this.$emit("onAddRoomRate", response.data.room_rate);
        this.onFetchRates();
      }).catch((error) => {
        this.axiosError(error);
      }).finally(() => {
        this.loading = false;
      });
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    onCreate() {
      this.title = `TARIFAS DE LA HABITACIÓN ${this.room.name}`;
      this.onFetchData();
      this.onFetchRates();
    },
    onFetchRates() {
      this.$http.get(`/hotels/rooms/tables/${this.room.establishment.id}`).then((response) => {
        const existingRateIds = this.roomRates.map((item) => item.rate.id);
        this.rates = response.data.rates.filter((rate) => !existingRateIds.includes(rate.id));
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "800px" }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-hover" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Tarifa")]), _c("th", [_vm._v("Precio")]), _c("th")])]), _c("tbody", _vm._l(_vm.roomRates, function(r) {
    return _c("tr", { key: r.id }, [_c("td", [_vm._v(_vm._s(r.rate.description))]), _c("td", [_vm._v(_vm._s(_vm._f("toDecimals")(r.price)))]), _c("td", { staticClass: "text-center" }, [_c("el-button", { staticClass: "btn btn-sm btn-danger", on: { "click": function($event) {
      return _vm.onDeleteRate(r);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])], 1)]);
  }), 0)])]), _vm.addMode ? _c("el-card", [_c("span", { staticClass: "clearfix", attrs: { "slot": "header" }, slot: "header" }, [_vm._v("Agregar tarifa")]), _c("form", { staticClass: "row", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onAddRate.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-group col-4" }, [_c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.hotel_rate_id, expression: "form.hotel_rate_id" }], staticClass: "form-control", class: { "is-invalid": _vm.errors.hotel_rate_id }, attrs: { "id": "rate", "required": "" }, on: { "change": function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.$set(_vm.form, "hotel_rate_id", $event.target.multiple ? $$selectedVal : $$selectedVal[0]);
  } } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Selecciona una tarifa")]), _vm._l(_vm.rates, function(r) {
    return _c("option", { key: r.id, domProps: { "value": r.id } }, [_vm._v(" " + _vm._s(r.description) + " ")]);
  })], 2), _vm.errors.hotel_rate_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.hotel_rate_id[0]) + " ")]) : _vm._e()]), _c("div", { staticClass: "form-group col-4" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.price, expression: "form.price" }], staticClass: "form-control", class: { "is-invalid": _vm.errors.price }, attrs: { "type": "number", "id": "price", "placeholder": "Ingresa un precio", "required": "" }, domProps: { "value": _vm.form.price }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form, "price", $event.target.value);
  } } }), _vm.errors.price ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.price[0]) + " ")]) : _vm._e()]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block", attrs: { "type": "primary", "native-type": "submit", "disabled": _vm.loading } }, [_c("i", { staticClass: "fa fa-save" })])], 1), _c("div", { staticClass: "col-6" }, [_c("el-button", { staticClass: "btn-block", attrs: { "type": "danger", "disabled": _vm.loading }, on: { "click": function($event) {
    _vm.addMode = false;
  } } }, [_c("i", { staticClass: "fa fa-times" })])], 1)])])])]) : _vm._e(), !_vm.addMode ? _c("div", { staticClass: "text-center" }, [_c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    _vm.addMode = true;
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _c("span", { staticClass: "ml-2" }, [_vm._v("Agregar tarifa")])])], 1) : _vm._e()], 1);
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
const ModalRoomRates = __component__.exports;
export {
  ModalRoomRates as M
};
