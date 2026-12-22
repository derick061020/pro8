import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  mixins: [deletable],
  components: { DataTable },
  data() {
    return {
      resource: "voided",
      showDialog: false,
      records: [],
      loading_submit_voided: false
    };
  },
  created() {
  },
  methods: {
    formatDate(date) {
      if (!date)
        return null;
      const parsedDate = moment(date);
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY") : null;
    },
    clickTicket(type, id) {
      this.$http.get(`/${type}/status/${id}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error(error.response.data.message);
      });
    },
    clickDelete(type, id) {
      this.destroy(`/${type}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDownload(download) {
      window.open(download, "_blank");
    },
    consultVoided() {
      this.loading_submit_voided = true;
      this.$http.get(`/voided/status_masive`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error("Sucedio un error");
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit_voided = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "voided" }, [_c("header", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/voided" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-unknown", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M12 17v.01" } }), _c("path", { attrs: { "d": "M12 14a1.5 1.5 0 1 0 -1.14 -2.474" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.consultVoided.apply(null, arguments);
  } } }, [_c("button", { staticClass: "btn btn-custom mt-2 me-2", attrs: { "native-type": "submit", "type": "primary", "loading": _vm.loading_submit_voided } }, [_vm._v("Consultar documentos ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: {
      "text-danger": row.state_type_id === "05",
      "text-warning": row.state_type_id === "03"
    } }, [_c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_issue)) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_reference)) + " ")]), _c("td", [_vm._v(_vm._s(row.identifier))]), _c("td", [_vm._v(_vm._s(row.ticket))]), _c("td", [_vm._v(_vm._s(row.state_type_description))]), _c("td", { staticClass: "text-center" }, [row.has_xml ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_xml);
    } } }, [_vm._v(" XML ")]) : _vm._e(), row.has_cdr ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_cdr);
    } } }, [_vm._v(" CDR ")]) : _vm._e()]), _c("td", { staticClass: "text-end" }, [_c("el-tooltip", { attrs: { "content": "Completar anulación", "placement": "top" } }, [row.btn_ticket ? _c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text", attrs: { "type": "button", "dusk": "consult-voided" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickTicket(row.type, row.id);
    } } }, [_vm._v(" Enviar Baja ")]) : _vm._e()])], 1)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("F.Emisión")]), _c("th", { staticClass: "text-start" }, [_vm._v("F.E.Comprobante")]), _c("th", [_vm._v("Identificador")]), _c("th", [_vm._v("Ticket")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descargas")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Anulaciones")])])]);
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
