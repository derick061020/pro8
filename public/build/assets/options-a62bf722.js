import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId", "showClose"],
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "retentions",
      errors: {},
      form: {}
    };
  },
  async created() {
    this.initForm();
  },
  methods: {
    clickDownload() {
      window.open(this.form.download_cdr, "_blank");
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        number_full: null,
        date_of_issue: null,
        download_cdr: null,
        response_message: null,
        response_type: null,
        state_type_id: "05"
      };
    },
    async create() {
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = "Retención: " + this.form.number_full;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewDocument() {
      this.clickClose();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "append-to-body": "" }, on: { "open": _vm.create } }, [_vm.form.response_message ? _c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { attrs: { "title": _vm.form.response_message, "type": _vm.form.response_type, "show-icon": "" } })], 1)]) : _vm._e(), _vm.form.state_type_id == "05" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 col-sm-12 text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload();
  } } }, [_c("i", { staticClass: "fa fa-file-download" })]), _c("p", [_vm._v("Descargar CDR")])])]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.showClose ? [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])] : [_c("el-button", { staticClass: "list second-buton", on: { "click": _vm.clickFinalize } }, [_vm._v("Ir al listado")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickNewDocument } }, [_vm._v("Nuevo comprobante")])]], 2)]);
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
const RetentionOptions = __component__.exports;
export {
  RetentionOptions as R
};
