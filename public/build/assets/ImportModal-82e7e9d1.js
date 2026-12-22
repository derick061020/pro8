import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const ImportModal_vue_vue_type_style_index_0_scoped_50ae8237_lang = "";
const _sfc_main = {
  name: "ImportModal",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "Importar desde Excel"
    },
    uploadUrl: {
      type: String,
      required: true
    },
    downloadUrl: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      uploading: false,
      headers: {
        "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').getAttribute("content")
      }
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit("update:visible", val);
      }
    }
  },
  methods: {
    downloadTemplate() {
      window.location.href = this.downloadUrl;
    },
    beforeUpload(file) {
      const hasValidExt = /\.(xlsx|xls)$/i.test(file.name);
      const validMimes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "application/wps-office.xlsx",
        "application/octet-stream",
        "application/zip",
        "application/x-zip-compressed"
      ];
      const isExcel = hasValidExt || validMimes.includes(file.type);
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isExcel) {
        this.$message.error("El archivo debe ser un Excel (.xlsx o .xls)");
        return false;
      }
      if (!isLt5M) {
        this.$message.error("El archivo no debe pesar más de 5MB");
        return false;
      }
      return true;
    },
    submitUpload() {
      this.uploading = true;
      this.$refs.upload.submit();
    },
    handleSuccess(response) {
      this.uploading = false;
      if (response.success) {
        this.$message.success(response.message);
        this.$emit("imported");
        this.handleClose();
      } else {
        this.$message.error(response.message || "Error al importar");
      }
    },
    handleError(err) {
      this.uploading = false;
      this.$message.error("Error al subir el archivo");
      console.error(err);
    },
    handleClose() {
      this.$refs.upload.clearFiles();
      this.uploading = false;
      this.$emit("update:visible", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.dialogVisible, "width": "550px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.dialogVisible = $event;
  }, "close": _vm.handleClose } }, [_c("div", { staticClass: "import-content" }, [_c("div", { staticClass: "info-section" }, [_c("div", { staticClass: "info-header" }, [_c("i", { staticClass: "el-icon-info" }), _c("span", [_vm._v("Instrucciones")])]), _c("p", { staticClass: "info-text" }, [_vm._v(" Descarga la plantilla, llénala con tus datos y súbela para importar masivamente. ")])]), _c("div", { staticClass: "download-section" }, [_c("a", { staticClass: "download-link", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.downloadTemplate.apply(null, arguments);
  } } }, [_vm._v(" Descargar formato de ejemplo para importar "), _c("i", { staticClass: "el-icon-download" })])]), _c("div", { staticClass: "upload-section" }, [_c("el-upload", { ref: "upload", attrs: { "action": _vm.uploadUrl, "headers": _vm.headers, "on-success": _vm.handleSuccess, "on-error": _vm.handleError, "before-upload": _vm.beforeUpload, "auto-upload": false, "limit": 1, "show-file-list": true, "accept": ".xlsx,.xls" } }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-folder-opened" } }, [_vm._v(" Seleccione un archivo (.xlsx) ")]), _c("div", { staticClass: "el-upload__tip", attrs: { "slot": "tip" }, slot: "tip" }, [_vm._v(" Solo archivos Excel (.xlsx, .xls) ")])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": _vm.handleClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.uploading }, on: { "click": _vm.submitUpload } }, [_vm._v(" Importar ")])], 1)]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "50ae8237",
  null,
  null
);
const ImportModal = __component__.exports;
export {
  ImportModal as I
};
