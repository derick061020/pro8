import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const logo_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "url",
    "path_logo",
    "position_class"
  ],
  data() {
    return {
      headers: headers_token,
      dialogVisible: false,
      load: false,
      imageUrl: ""
    };
  },
  mounted() {
  },
  computed: {
    ...mapState([
      "company"
    ]),
    src() {
      if (this.path_logo != "")
        return this.path_logo;
      return "/logo/tulogo.png";
    },
    div_src() {
      if (this.position_class != "") {
        return this.position_class;
      } else {
        this.position_class = "text-center";
        return this.position_class;
      }
    }
  },
  methods: {
    ...mapActions([
      "loadCompany",
      "loadConfiguration"
    ]),
    beforeUpload(file) {
      const isIMG = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/jpg" || file.type === "image/webp";
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isIMG)
        this.$message.error("La imagen no es valida!");
      if (!isLt2M)
        this.$message.error("La imagen excede los 2MB!");
      return isIMG && isLt2M;
    },
    preview(file) {
      this.imageUrl = URL.createObjectURL(file.raw);
    },
    upload() {
      this.$refs.upload.submit();
    },
    successUpload(response, file, fileList) {
      this.imageUrl = URL.createObjectURL(file.raw);
      if (response.success) {
        this.$message.success(response.message);
        location.href = this.url;
        return;
      }
      this.$message({ message: "Error al subir el archivo", type: "error" });
      this.imageUrl = "";
    },
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticStyle: { "color": "#CCC", "cursor": "pointer" }, attrs: { "div_src": _vm.div_src }, on: { "click": function($event) {
    _vm.dialogVisible = true;
  } } }, [_c("img", { staticClass: "img-fluid", staticStyle: { "max-height": "70px" }, attrs: { "src": _vm.src } })]), _c("div", {}, [_c("el-dialog", { staticClass: "text-left", attrs: { "title": "Logo", "visible": _vm.dialogVisible }, on: { "update:visible": function($event) {
    _vm.dialogVisible = $event;
  } } }, [_c("p", { staticClass: "text-center" }, [_vm._v("* Se recomienda resoluciones 700x300.")]), _c("div", { staticClass: "text-center" }, [_c("el-upload", { ref: "upload", staticClass: "uploader", attrs: { "slot": "append", "auto-upload": false, "headers": _vm.headers, "data": { "type": "logo" }, "action": "/companies/uploads", "show-file-list": false, "before-upload": _vm.beforeUpload, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "on-change": _vm.preview }, slot: "append" }, [_vm.imageUrl ? _c("img", { attrs: { "width": "100%", "src": _vm.imageUrl, "alt": "" } }) : _c("i", { staticClass: "el-icon-plus uploader-icon" })])], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    _vm.dialogVisible = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "disabled": _vm.imageUrl == "" }, on: { "click": _vm.upload } }, [_vm._v("Aplicar")])], 1)])], 1)]);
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
const Logo = __component__.exports;
export {
  Logo as default
};
