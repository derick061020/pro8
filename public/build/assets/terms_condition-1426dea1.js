import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  components: { "vue-ckeditor": VueCkeditor.component },
  props: ["showDialog", "form"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Términos y condiciones",
      editors: {
        classic: ClassicEditor
      }
    };
  },
  created() {
  },
  methods: {
    onDialogOpen() {
      this.applyInitialEditorContent();
    },
    applyInitialEditorContent(retries = 40) {
      if (retries <= 0)
        return;
      const editor = this.$refs.editor;
      if (!editor || !editor.instance) {
        setTimeout(() => this.applyInitialEditorContent(retries - 1), 25);
        return;
      }
      const value = this.form && this.form.terms_condition || "";
      if (editor.instance.getData() !== value) {
        editor.instance.setData(value);
      }
    },
    clickSubmit() {
      this.$eventHub.$emit("submitFormConfigurations", this.form);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "destroy-on-close": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.onDialogOpen } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_vm.showDialog ? _c("vue-ckeditor", { ref: "editor", attrs: { "type": "classic", "editors": _vm.editors }, model: { value: _vm.form.terms_condition, callback: function($$v) {
    _vm.$set(_vm.form, "terms_condition", $$v);
  }, expression: "form.terms_condition" } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)]);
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
const TermsCondition = __component__.exports;
export {
  TermsCondition as T
};
