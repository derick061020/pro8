import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  mixins: [deletable],
  data() {
    return {
      headers: headers_token,
      showButtons: false,
      resources: "certificates-qztray",
      form: {}
    };
  },
  created() {
    this.initForm();
    this.getRecordCertificatesQzTray();
  },
  methods: {
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.form[response.type] = response.name;
        this.showButtons = true;
      } else {
        this.$message({ message: "Error al subir el archivo", type: "error" });
      }
    },
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    },
    initForm() {
      this.form = {
        digital_qztray: null,
        private_qztray: null
      };
    },
    getRecordCertificatesQzTray() {
      this.$http.get(`/${this.resources}/record`).then((response) => {
        let certificates = response.data.record[0];
        if (certificates.digital_certificate_qztray || certificates.private_certificate_qztray) {
          this.showButtons = true;
        }
        this.form.digital_qztray = certificates.digital_certificate_qztray ? certificates.digital_certificate_qztray : null;
        this.form.private_qztray = certificates.private_certificate_qztray ? certificates.private_certificate_qztray : null;
      });
    },
    async removeCertificateQzTray() {
      await this.destroy(`/${this.resources}`);
      this.showButtons = false;
      this.getRecordCertificatesQzTray();
    },
    clickDownload() {
      window.open("/certificates-qztray/download", "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_vm._m(1), _vm.record ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", [_c("tr", [_c("td", [_vm._v(_vm._s(_vm.record))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "title": "Eliminar", "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDelete.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])])])])]) : _c("div", { staticClass: "row text-center mx-auto" }, [_c("div", { staticClass: "col-md-6 col-12" }, [_c("label", [_vm._v("Digital Certificate")]), _c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.digital_qztray, callback: function($$v) {
    _vm.$set(_vm.form, "digital_qztray", $$v);
  }, expression: "form.digital_qztray" } }, [_c("el-upload", { ref: "digitalqz", attrs: { "slot": "append", "name": "digital_qztray", "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "multiple": false, "action": "/certificates-qztray/uploads" }, slot: "append" }, [_c("el-button", { attrs: { "icon": "el-icon-upload", "type": "primary" } })], 1)], 1)], 1), _c("div", { staticClass: "col-lg-6 col-12" }, [_c("span", [_vm._v("Private Key")]), _c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.private_qztray, callback: function($$v) {
    _vm.$set(_vm.form, "private_qztray", $$v);
  }, expression: "form.private_qztray" } }, [_c("el-upload", { ref: "privateqz", attrs: { "slot": "append", "data": { "digital_qztray": null }, "name": "private_qztray", "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "multiple": false, "action": "/certificates-qztray/uploads" }, slot: "append" }, [_c("el-button", { attrs: { "icon": "el-icon-upload", "type": "primary" } })], 1)], 1)], 1), _vm.showButtons ? _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-12 text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad btn-shad-text me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.removeCertificateQzTray.apply(null, arguments);
  } } }, [_vm._v("Eliminar")]), _c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload();
  } } }, [_vm._v("Descargar Zip")])])]) : _vm._e()])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Certificado Qz Tray")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", [_vm._v("Se tiene que ingresar los dos archivos generados en los certificados de Qz Tray "), _c("strong", [_vm._v(" (Es importante que se coloque los dos certificados) ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Archivo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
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
const index = __component__.exports;
export {
  index as default
};
