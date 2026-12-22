import CertificatesForm from "./form-ec00691f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { c as companyEnvironment, l as loadCompanyEnvironment } from "./environment_state-29a0d275.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
const _sfc_main = {
  mixins: [deletable],
  components: { CertificatesForm },
  data() {
    return {
      resource: "certificates",
      recordId: null,
      record: {},
      config_system_env: false,
      environment: companyEnvironment
    };
  },
  computed: {
    showCertificate() {
      return this.environment.loaded && !this.environment.send_document_to_pse;
    }
  },
  created() {
    loadCompanyEnvironment(this.$http);
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/record`).then((response) => {
        this.record = response.data.certificate;
        this.config_system_env = response.data.config_system_env;
      });
    },
    clickDelete() {
      this.destroy(`/${this.resource}`).then(() => {
        this.$eventHub.$emit("reloadData");
        this.$eventHub.$emit("reloadDataCompany");
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.showCertificate ? _c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_vm.record ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_c("tr", [_c("td", [_vm._v(_vm._s(_vm.record))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "title": "Eliminar", "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDelete.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])])])])]) : _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("certificates-form", { attrs: { "recordId": _vm.recordId, "disabled": !_vm.config_system_env } })], 1)])])]) : _vm._e();
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Certificado")])]);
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
