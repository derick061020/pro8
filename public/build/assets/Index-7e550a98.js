import { D as DataTable, F as FormGenerateDocument, M as ModalGenerateCPE } from "./ModalGenerateCPE-09d9d8f4.js";
import { d as dispatchCredentialAlert } from "./dispatch-credential-alert-7f00ba76.js";
import { D as DispatchOptions } from "./options-67cd7f1a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-9013fab9.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./base-f17dfd72.js";
import "./vue-clipboard-4d1accef.js";
import "./payment-destinations-2d4c05f4.js";
import "./payment-destinations-65fab7a6.js";
import "./options-088b8349.js";
import "./vuex-5d38ee4a.js";
import "./index-bb6ed83d.js";
import "./QrApiTemplate-9f0b1137.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
import "./options-60c378da.js";
import "./functions-fb58c2e1.js";
import "./functions-0f200c6c.js";
const Index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  name: "DispatchCarrierIndex",
  components: {
    DataTable,
    DispatchOptions,
    FormGenerateDocument,
    ModalGenerateCPE
  },
  props: ["configuration"],
  data() {
    return {
      resource: "dispatch_carrier",
      showDialogOptions: false,
      recordId: null,
      showDialogGenerateDocument: false,
      showModalGenerateCPE: false
    };
  },
  created() {
    this.$setStorage("configuration", this.configuration);
  },
  methods: {
    formatDate(date) {
      if (!date)
        return null;
      const parsedDate = moment(date);
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY") : null;
    },
    credentialAlert: dispatchCredentialAlert,
    showSentSunat(row) {
      let data = row.soap_shipping_response;
      if (this.configuration.auto_send_dispatchs_to_sunat === true)
        return false;
      if (data === void 0 || data === null)
        return true;
      if (data.sent === null || data.sent === false)
        return true;
      return false;
    },
    async sendSunat(external_id) {
      await this.$http.get(`/service/dispatch/send/${external_id}`).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$notify.success({
            title: "Se ha realizado el envio",
            message: data.message
          });
        } else {
          this.$notify.error({
            title: "Envio no realizado",
            message: data.message
          });
        }
      }).then(() => {
      });
      this.$eventHub.$emit("reloadData");
    },
    onGenerateDocument(dispatchId) {
      this.recordId = dispatchId;
      this.showDialogGenerateDocument = true;
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickDownload(download) {
      window.open(download, "_blank");
    },
    clickPrint(external_id) {
      window.open(`/print/dispatch/${external_id}/a4`, "_blank");
    },
    btnStatusTicket(external_id) {
      this.$http.post(`/dispatches/status_ticket`, {
        external_id
      }).then((result) => {
        let data = result.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
        this.$eventHub.$emit("reloadData");
      }).catch(() => {
        this.$notify.success({
          title: "Error",
          message: "Error desconocido"
        });
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dispatch_carrier" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index, row }) {
    return _c("tr", { class: { "text-danger": row.state_type_id === "11" } }, [_c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_issue)) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.sender_name) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.sender_number))])]), _c("td", [_vm._v(" " + _vm._s(row.receiver_name) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.receiver_number))])]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_c("span", { staticClass: "badge bg-secondary text-white", class: {
      "bg-secondary": row.state_type_id === "01",
      "bg-info": row.state_type_id === "03",
      "bg-success": row.state_type_id === "05",
      "bg-secondary": row.state_type_id === "07",
      "bg-dark": row.state_type_id === "09"
    } }, [_vm._v(_vm._s(row.state_type_description))]), row.sunat_error_response && Object.keys(row.sunat_error_response).length > 0 ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm.credentialAlert(row.sunat_error_response) ? [_vm._v(" " + _vm._s(_vm.credentialAlert(row.sunat_error_response)) + " ")] : [_c("strong", [_vm._v("Código:")]), _vm._v(" " + _vm._s(row.sunat_error_response.codigo)), _c("br"), _c("strong", [_vm._v("Descripción:")]), _vm._v(" " + _vm._s(row.sunat_error_response.descripcion)), _c("br"), _c("strong", [_vm._v("Mensaje:")]), _vm._v(" " + _vm._s(row.sunat_error_response.mensaje) + " ")]], 2), _c("i", { staticClass: "fas fa-exclamation-triangle text-warning ms-1", staticStyle: { "cursor": "pointer" } })]) : _vm._e()], 1), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_shipping)) + " ")]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_xml);
    } } }, [_vm._v(" XML ")]), row.btn_pdf ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_pdf);
    } } }, [_vm._v(" PDF ")]) : _vm._e(), row.has_cdr ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_cdr);
    } } }, [_vm._v(" CDR ")]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [row.btn_status_ticket ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.btnStatusTicket(row.external_id);
    } } }, [_vm._v(" Consultar ticket ")]) : _vm._e(), row.btn_options ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOptions(row.id);
    } } }, [_vm._v(" Opciones ")]) : _vm._e(), row.btn_send ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.sendSunat(row.external_id);
    } } }, [_vm._v(" Enviar a Sunat ")]) : _vm._e()])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Remitente")]), _c("th", [_vm._v("Destinatario")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha Envío")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descargas")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acciones")])])])], 1)]), _c("dispatch-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("FormGenerateDocument", { attrs: { "showDialog": _vm.showDialogGenerateDocument, "recordId": _vm.recordId, "showClose": true, "showGenerate": true, "configuration": _vm.configuration }, on: { "update:showDialog": function($event) {
    _vm.showDialogGenerateDocument = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogGenerateDocument = $event;
  } } }), _c("ModalGenerateCPE", { attrs: { "show": _vm.showModalGenerateCPE }, on: { "update:show": function($event) {
    _vm.showModalGenerateCPE = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Guias de remisión del transportista")])])]);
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
const Index = __component__.exports;
export {
  Index as default
};
