import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["path_image"],
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      form: {},
      formatos: [],
      path: location,
      modalImage: false,
      template: ""
    };
  },
  async created() {
    await this.$http.get(`/${this.resource}/preprinted/getFormats`).then((response) => {
      if (response.data !== "")
        this.formatos = response.data;
    });
  },
  methods: {
    showPdf(template) {
      let body = {
        base_pdf_template: template
      };
      this.$http.post(`/${this.resource}/preprinted/generateDispatch`, body).then((response) => {
        window.open(`/${this.resource}/preprinted/` + response.data, "_blank");
      });
    },
    changeFormat(value) {
      this.modalImage = false;
      this.formatos = {
        formats: value
      };
      this.$http.post(`/${this.resource}/changeFormat`, this.formatos).then((response) => {
        this.$message.success(response.data.message);
        location.reload();
      });
    },
    addSeeder() {
      this.$http.get(`/${this.resource}/preprinted/addSeeder`).then((response) => {
        this.$message.success(response.data.message);
        location.reload();
      });
    },
    viewImage($value) {
      this.template = $value;
      this.modalImage = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.addSeeder } }, [_c("i", { staticClass: "el-icon-refresh" }), _vm._v(" Actualizar listado ")])])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body pt-0 pb-5" }, [_c("div", { staticClass: "row" }, _vm._l(_vm.formatos, function(o, index) {
    return _c("div", { staticClass: "col-md-3 my-2" }, [_c("el-card", { attrs: { "body-style": { padding: "0px" }, "id": o.formats } }, [_c("a", { on: { "click": function($event) {
      return _vm.viewImage(o.formats);
    } } }, [_c("img", { staticClass: "image", staticStyle: { "width": "100%" }, attrs: { "src": _vm.path.origin + "/templates/preprinted_pdf/" + o.formats + "/image.png" } })]), _c("div", { staticStyle: { "padding": "14px" } }, [_c("span", { staticClass: "text-center" }, [_vm._v(_vm._s(o.formats))]), _c("div", { staticClass: "bottom clearfix text-end" }, [_c("el-button", { staticClass: "second-buton button", attrs: { "type": "submit" }, on: { "click": function($event) {
      return _vm.showPdf(o.formats);
    } } }, [_vm._v("Imprimir")])], 1)])])], 1);
  }), 0)])]), _c("el-dialog", { attrs: { "visible": _vm.modalImage, "width": "60" }, on: { "update:visible": function($event) {
    _vm.modalImage = $event;
  } } }, [_c("span", [_c("img", { staticClass: "image", staticStyle: { "width": "100%" }, attrs: { "src": _vm.path.origin + "/templates/preprinted_pdf/" + _vm.template + "/image.png" } })]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    _vm.modalImage = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    return _vm.changeFormat(_vm.template);
  } } }, [_vm._v("Activar")])], 1)])], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Formatos Pre Impresos")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Selección de plantilla de impresión para imprimir")])])]);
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
const pdf_preprinted_templates = __component__.exports;
export {
  pdf_preprinted_templates as default
};
