import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose", "type"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "purchases",
      errors: {},
      form: {},
      activeName: "a4",
      previewStamp: null
    };
  },
  created() {
    this.initForm();
    this.loadConfiguration();
  },
  computed: {
    ...mapState([
      "config"
    ]),
    ShowTicket80() {
      return !!(this.config && this.config.show_ticket_80);
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    previewUrl(format) {
      return `/${this.resource}/print/${this.form.external_id}/${format}?cache_bust=${this.previewStamp}`;
    },
    initForm() {
      this.errors = {};
      this.activeName = "a4";
      this.previewStamp = null;
      this.form = {
        id: null,
        external_id: null,
        number: null,
        customer_email: null,
        download_pdf: null
      };
    },
    create() {
      this.activeName = "a4";
      this.previewStamp = null;
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.previewStamp = Date.now();
        let typei = this.type == "edit" ? "editada" : "registrada";
        this.titleDialog = `Compra ${typei}: ` + this.form.number;
      });
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewDocument() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "width": "800px", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_c("div", { staticClass: "widget-summary widget-summary-xs d-flex align-items-center" }, [_c("div", {}, [_c("div", { staticClass: "summary-icon bg-success succes-check-container m-0" }, [_c("i", { staticClass: "fas fa-check" })])]), _c("div", { staticClass: "widget-summary-col" }, [_c("div", [_c("div", [_c("span", { staticClass: "ml-2 el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))])])])])])]), _vm.form.external_id ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "label": "A4", "name": "a4" } }, [_vm.activeName === "a4" ? _c("iframe", { attrs: { "src": _vm.previewUrl("a4"), "type": "application/pdf", "width": "100%", "height": "460px" } }) : _vm._e()]), _vm.ShowTicket80 ? _c("el-tab-pane", { attrs: { "label": "Ticket 80mm", "name": "ticket" } }, [_vm.activeName === "ticket" ? _c("iframe", { attrs: { "src": _vm.previewUrl("ticket"), "type": "application/pdf", "width": "100%", "height": "460px" } }) : _vm._e()]) : _vm._e()], 1)], 1)]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v("Nueva compra")])]], 2)]);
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
const PurchaseOptions = __component__.exports;
export {
  PurchaseOptions as P
};
