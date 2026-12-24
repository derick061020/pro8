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
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  components: {
    DataTable,
    DispatchOptions,
    FormGenerateDocument,
    ModalGenerateCPE
  },
  props: ["configuration"],
  data() {
    return {
      resource: "dispatches",
      showDialogOptions: false,
      recordId: null,
      showDialogGenerateDocument: false,
      showModalGenerateCPE: false,
      customFieldColumns: []
    };
  },
  created() {
    this.$setStorage("configuration", this.configuration);
    this.loadCustomFieldsColumns();
  },
  methods: {
    go(url) {
      window.location.href = url;
    },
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
    clickVoided(id) {
      this.$confirm(
        "Esta anulación es únicamente interna y no tiene efecto ante SUNAT. Si la guía descontó stock, se restaurará en inventario.",
        "Anular guía de remisión",
        {
          confirmButtonText: "Anular",
          cancelButtonText: "Cancelar",
          type: "warning"
        }
      ).then(() => {
        this.$http.get(`/${this.resource}/anulate/${id}`).then((res) => {
          if (res.data.success) {
            this.$message.success(
              res.data.message || "Se anuló correctamente el registro"
            );
            this.$eventHub.$emit("reloadData");
          } else {
            this.$message.error(
              res.data.message || "Error al intentar anular"
            );
          }
        }).catch((error) => {
          if (error.response && error.response.status === 500) {
            this.$message.error(
              "Error al intentar anular"
            );
          } else if (error.response) {
            this.$message.error(
              error.response.data.message || "Error al intentar anular"
            );
          }
        });
      }).catch(() => {
      });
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
    },
    async loadCustomFieldsColumns() {
      try {
        const response = await this.$http.get(
          "/configurations/custom-fields/dispatches"
        );
        this.customFieldColumns = (response.data.data || []).map((field) => ({
          ...field,
          visible: field.visible !== void 0 ? field.visible : true
        }));
      } catch (error) {
        console.error("Error cargando columnas de campos personalizados:", error);
        this.customFieldColumns = [];
      }
    },
    updateCustomFieldColumns() {
    },
    isEditableCustomField(field) {
      return [
        "text",
        "number",
        "textarea",
        "select",
        "checkbox",
        "date"
      ].includes(field.type);
    },
    normalizeOptions(options) {
      if (!options)
        return [];
      if (Array.isArray(options)) {
        if (options.length === 1 && typeof options[0] === "string" && options[0].includes(",")) {
          return options[0].split(",").map((opt) => opt.trim()).filter((opt) => opt.length > 0);
        }
        return options;
      }
      if (typeof options === "string") {
        return options.split(/[,\n]/).map((opt) => opt.trim()).filter((opt) => opt.length > 0);
      }
      return [];
    },
    ensureCustomFieldsData(row, field = null) {
      if (!row.custom_fields_data || typeof row.custom_fields_data !== "object") {
        this.$set(row, "custom_fields_data", {});
      }
      if (field && field.type === "checkbox" && row.custom_fields_data[field.slug] === void 0) {
        this.$set(row.custom_fields_data, field.slug, []);
      }
      return row.custom_fields_data;
    },
    saveCustomFieldValue(row, field) {
      this.ensureCustomFieldsData(row, field);
      if (field.type === "checkbox" && !Array.isArray(row.custom_fields_data[field.slug])) {
        this.$set(row.custom_fields_data, field.slug, []);
      }
      this.$http.post("/dispatches/custom-fields/update", {
        id: row.id,
        custom_fields_data: row.custom_fields_data
      }).then((response) => {
        if (response.data.success) {
          if (response.data.data !== void 0) {
            this.$set(row, "custom_fields_data", response.data.data);
          }
          this.$message.success("Campo personalizado actualizado correctamente.");
        }
      }).catch((error) => {
        console.error("Error guardando campo personalizado:", error);
        this.$message.error("No se pudo actualizar el campo personalizado.");
      });
    },
    formatCustomFieldValue(value) {
      if (value === null || value === void 0 || value === "") {
        return "";
      }
      if (Array.isArray(value)) {
        return value.join(", ");
      }
      if (typeof value === "object") {
        return JSON.stringify(value);
      }
      return value;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dispatches" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]), _c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showModalGenerateCPE = true;
  } } }, [_vm._v("Generar comprobante desde múltiples guías")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "slot": "showhide", "hide-on-click": false }, slot: "showhide" }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { staticStyle: { "min-width": "220px" }, attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("div", { staticStyle: { "max-height": "520px", "overflow-y": "auto" } }, [_c("el-dropdown-item", { attrs: { "divided": "", "disabled": "" } }, [_c("strong", [_vm._v("Campos personalizados")])]), _vm._l(_vm.customFieldColumns, function(field) {
    return _c("el-dropdown-item", { key: `custom-field-${field.id}` }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.updateCustomFieldColumns();
    } }, model: { value: field.visible, callback: function($$v) {
      _vm.$set(field, "visible", $$v);
    }, expression: "field.visible" } }, [_vm._v(_vm._s(field.name))])], 1);
  })], 2)])], 1)], 1), _c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { "text-danger": row.state_type_id === "11" } }, [_c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_issue)) + " ")]), !row.customer_id ? [_c("td", [_c("small", [_vm._v(_vm._s(row.transfer_reason_type.description))])])] : [_c("td", [_vm._v(" " + _vm._s(row.customer_name) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.customer_number))])])], _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_c("span", { staticClass: "badge bg-secondary text-white", class: {
      "bg-secondary": row.state_type_id === "01",
      "bg-info": row.state_type_id === "03",
      "bg-success": row.state_type_id === "05",
      "bg-secondary": row.state_type_id === "07",
      "bg-dark": row.state_type_id === "09"
    } }, [_vm._v(_vm._s(row.state_type_description))]), row.sunat_error_response && Object.keys(row.sunat_error_response).length > 0 ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm.credentialAlert(row.sunat_error_response) ? [_vm._v(" " + _vm._s(_vm.credentialAlert(row.sunat_error_response)) + " ")] : [_c("strong", [_vm._v("Código:")]), _vm._v(" " + _vm._s(row.sunat_error_response.codigo)), _c("br"), _c("strong", [_vm._v("Descripción:")]), _vm._v(" " + _vm._s(row.sunat_error_response.descripcion)), _c("br"), _c("strong", [_vm._v("Mensaje:")]), _vm._v(" " + _vm._s(row.sunat_error_response.mensaje) + " ")]], 2), _c("i", { staticClass: "fas fa-exclamation-triangle text-warning ms-1", staticStyle: { "cursor": "pointer" } })]) : _vm._e()], 1), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.date_of_shipping)) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._l(row.documents, function(row2, index3) {
      return [_c("label", { key: index3, staticClass: "d-block" }, [_vm._v(_vm._s(row2.description))])];
    })], 2), _vm._l(_vm.customFieldColumns, function(field) {
      return field.visible ? _c("td", { key: field.id, staticClass: "text-start" }, [_vm.isEditableCustomField(field) ? [field.type === "text" ? [_c("el-input", { attrs: { "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, $$v);
      }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "number" ? [_c("el-input", { attrs: { "type": "number", "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, _vm._n($$v));
      }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "textarea" ? [_c("el-input", { attrs: { "type": "textarea", "rows": 2, "size": "small", "placeholder": field.name }, on: { "blur": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, $$v);
      }, expression: "row.custom_fields_data[field.slug]" } })] : field.type === "select" ? [_c("el-select", { attrs: { "size": "small", "clearable": "", "placeholder": field.name }, on: { "change": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, $$v);
      }, expression: "row.custom_fields_data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
        return _c("el-option", { key: option, attrs: { "label": option, "value": option } });
      }), 1)] : field.type === "checkbox" ? [_c("el-checkbox-group", { on: { "change": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, $$v);
      }, expression: "row.custom_fields_data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
        return _c("el-checkbox", { key: option, attrs: { "label": option, "value": option } }, [_vm._v(" " + _vm._s(option) + " ")]);
      }), 1)] : field.type === "date" ? [_c("el-date-picker", { attrs: { "type": "date", "format": "yyyy-MM-dd", "value-format": "yyyy-MM-dd", "size": "small", "placeholder": field.name }, on: { "change": function($event) {
        return _vm.saveCustomFieldValue(row, field);
      } }, model: { value: row.custom_fields_data[field.slug], callback: function($$v) {
        _vm.$set(row.custom_fields_data, field.slug, $$v);
      }, expression: "row.custom_fields_data[field.slug]" } })] : [_vm._v(" " + _vm._s(_vm.formatCustomFieldValue(row.custom_fields_data[field.slug])) + " ")]] : [_vm._v(" " + _vm._s(_vm.formatCustomFieldValue(row.custom_fields_data[field.slug])) + " ")]], 2) : _vm._e();
    }), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_xml);
    } } }, [_vm._v(" XML ")]), row.btn_pdf ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_pdf);
    } } }, [_vm._v(" PDF ")]) : _vm._e(), row.has_cdr ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownload(row.download_external_cdr);
    } } }, [_vm._v(" CDR ")]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [row.btn_generate_document ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.onGenerateDocument(row.id);
    } } }, [_vm._v(" Generar comprobante ")]) : _vm._e(), row.btn_status_ticket ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.btnStatusTicket(row.external_id);
    } } }, [_vm._v(" Consultar ticket ")]) : _vm._e(), _c("el-dropdown", { attrs: { "trigger": "click", "size": "small" } }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [row.btn_send ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.sendSunat(row.external_id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-send me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 14l11 -11" } }), _c("path", { attrs: { "d": "M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" } })]), _vm._v(" Enviar a Sunat ")]) : _vm._e(), row.btn_edit ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.go(`/dispatches/create_new/dispatch/${row.id}`);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.clickOptions(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")]), row.btn_voided ? _c("el-dropdown-item", { staticClass: "text-danger option-delete dispatch-void-item", nativeOn: { "click": function($event) {
      return _vm.clickVoided(row.id);
    } } }, [_c("span", { staticClass: "dispatch-void-item-content" }, [_c("span", { staticClass: "dispatch-void-item-label" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x-circle me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("circle", { attrs: { "cx": "12", "cy": "12", "r": "9" } }), _c("line", { attrs: { "x1": "15", "y1": "9", "x2": "9", "y2": "15" } }), _c("line", { attrs: { "x1": "9", "y1": "9", "x2": "15", "y2": "15" } })]), _vm._v(" Anular ")]), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Anulación solo interna."), _c("br"), _vm._v(" No se comunica a SUNAT. ")]), _c("i", { staticClass: "fas fa-info-circle text-info dispatch-void-info-icon", on: { "click": function($event) {
      $event.stopPropagation();
      $event.preventDefault();
    } } })])], 1)]) : _vm._e()], 1)], 1)], 1)], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v("Fecha Emisión")]), _c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha Envío")]), _c("th", { staticClass: "text-center" }, [_vm._v("N° Comprobante")]), _vm._l(_vm.customFieldColumns, function(field) {
    return field.visible ? _c("th", { key: field.id, staticClass: "text-start" }, [_vm._v(" " + _vm._s(field.name) + " ")]) : _vm._e();
  }), _c("th", { staticClass: "text-center" }, [_vm._v("Descargas")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acciones")])], 2), _c("tr")])], 1)]), _c("dispatch-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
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
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Guías de remisión")])])]);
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
