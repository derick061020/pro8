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
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
      }
    });
    await this.$http.get(`/${this.resource}/getFormats`).then((response) => {
      if (response.data !== "")
        this.formatos = response.data.filter((r) => this.imageGuide(r.formats));
    });
  },
  methods: {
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
      this.$http.get(`/${this.resource}/addSeeder`).then((response) => {
        this.$message.success(response.data.message);
        location.reload();
      });
    },
    viewImage($value) {
      this.template = $value;
      this.modalImage = true;
    },
    imageGuide(folder) {
      let url = this.path.origin + "/templates/pdf/" + folder + "/image_guide.png";
      var http = new XMLHttpRequest();
      http.open("HEAD", url, false);
      http.send();
      console.log(http.status);
      return http.status != 404;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.addSeeder } }, [_c("i", { staticClass: "el-icon-refresh" }), _vm._v(" Actualizar listado")])])]), _c("div", { staticClass: "card" }, [_vm._m(2), _c("div", { staticClass: "card-body pt-0 pb-5" }, [_c("h3", [_vm._v("Plantilla actual: "), _c("a", { staticClass: "text-secondary", attrs: { "href": "#" + _vm.form.formats } }, [_vm._v(_vm._s(_vm.form.formats))])]), _c("div", { staticClass: "row" }, _vm._l(_vm.formatos, function(o, index) {
    return _c("div", { staticClass: "col-md-3 my-2" }, [_c("el-card", { attrs: { "body-style": { padding: "0px" }, "id": o.formats } }, [_c("a", { on: { "click": function($event) {
      return _vm.viewImage(o.formats);
    } } }, [_c("img", { staticClass: "image", staticStyle: { "width": "100%" }, attrs: { "src": _vm.path.origin + "/templates/pdf/" + o.formats + "/image_guide.png" } })]), _c("div", { staticStyle: { "padding": "14px" } }, [_c("span", { staticClass: "text-center" }, [_vm._v(_vm._s(o.formats))]), _c("div", { staticClass: "bottom clearfix text-right" }, [_c("el-radio", { attrs: { "label": o.formats }, on: { "change": function($event) {
      return _vm.changeFormat(o.formats);
    } }, model: { value: _vm.form.formats, callback: function($$v) {
      _vm.$set(_vm.form, "formats", $$v);
    }, expression: "form.formats" } }, [_vm.form.formats == o.formats ? _c("span", [_vm._v("Activo")]) : _c("span", [_vm._v("Activar")])])], 1)])])], 1);
  }), 0)])]), _c("el-dialog", { attrs: { "visible": _vm.modalImage, "width": "60" }, on: { "update:visible": function($event) {
    _vm.modalImage = $event;
  } } }, [_c("span", [_c("img", { staticClass: "image", staticStyle: { "width": "100%" }, attrs: { "src": _vm.path.origin + "/templates/pdf/" + _vm.template + "/image_guide.png" } })]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Plantilla PDF")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Selección de plantilla de impresión para guías de remisión")])]);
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
const pdf_guide_templates = __component__.exports;
export {
  pdf_guide_templates as default
};
