import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "warehouses", "isUpdateWarehouseId"],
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
  computed: {
    isExistWwarehouses() {
      return this.warehouses && this.warehouses.length > 0;
    }
  },
  created() {
  },
  methods: {
    async create() {
      this.warehouse_id = null;
      if (this.isUpdateWarehouseId) {
        await this.warehouses.forEach((it) => {
          if (it.warehouse_id == this.isUpdateWarehouseId) {
            it.checked = true;
          } else {
            it.checked = false;
          }
        });
      }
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
      await this.$eventHub.$emit("selectWarehouseId", this.warehouse_id);
      await this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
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
const WarehousesDetail = __component__.exports;
export {
  WarehousesDetail as W
};
