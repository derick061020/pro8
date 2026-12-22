import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const preview_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["showDialog", "preview"],
  data() {
    return {
      format: "a4",
      URL: null,
      URLs: []
    };
  },
  computed: {
    ...mapState(["config"]),
    ShowTicket58: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_58 === void 0)
        return false;
      if (this.config.show_ticket_58 == null)
        return false;
      if (this.config.show_ticket_58 !== void 0 && this.config.show_ticket_58 !== null) {
        return this.config.show_ticket_58;
      }
      return false;
    },
    ShowTicket80: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_80 === void 0)
        return false;
      if (this.config.show_ticket_80 == null)
        return false;
      if (this.config.show_ticket_80 !== void 0 && this.config.show_ticket_80 !== null) {
        return this.config.show_ticket_80;
      }
      return false;
    }
  },
  methods: {
    async loadPDF() {
      this.URL = null;
      let URLExists = this.URLs.find((x) => x.format === this.format);
      if (URLExists) {
        this.URL = URLExists.URL;
      } else {
        this.URL = await this.preview(this.format);
        this.URLs = [...this.URLs, { format: this.format, URL: this.URL }];
      }
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.URLs = [];
      this.URL = null;
    },
    async changeFormat() {
      await this.loadPDF();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": true, "width": "100%", "fullscreen": true, "show-close": false, "custom-class": "d-own" }, on: { "open": _vm.loadPDF } }, [_c("div", { staticStyle: { "width": "100%", "height": "100%", "display": "grid", "grid-template-rows": "auto 1fr auto" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6 mb-2" }, [_c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "dusk": "document_type_id", "popper-class": "el-select-document_type" }, on: { "change": _vm.changeFormat }, model: { value: _vm.format, callback: function($$v) {
    _vm.format = $$v;
  }, expression: "format" } }, [_c("el-option", { attrs: { "value": "a4", "label": "A4" } }), _vm.ShowTicket80 ? _c("el-option", { attrs: { "value": "ticket", "label": "80MM" } }) : _vm._e(), _vm.ShowTicket58 ? _c("el-option", { attrs: { "value": "ticket_58", "label": "58MM" } }) : _vm._e(), _c("el-option", { attrs: { "value": "a5", "label": "A5" } })], 1)], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 container-tabs" }, [_c("iframe", { attrs: { "src": _vm.URL, "type": "application/pdf", "width": "100%", "height": "100%" } })])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)])], 1);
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
const DocumentFormPreview = __component__.exports;
export {
  DocumentFormPreview as D
};
