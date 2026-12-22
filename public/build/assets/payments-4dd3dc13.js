import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { D as DocumentOptions } from "./options-92095151.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const payments_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["showDialog", "documentId", "external", "configuration"],
  mixins: [deletable, paymentDestinations],
  components: {
    DocumentOptions
  },
  data() {
    return {
      title: null,
      resource: "sale_note_payments",
      records: [],
      payment_destinations: [],
      payment_method_types: [],
      headers: headers_token,
      index_file: null,
      fileList: [],
      showAddButton: true,
      loadingFetch: false,
      document: {},
      showDialogOptions: false,
      showDialogClose: false,
      type: "sale"
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.payment_destinations = response.data.payment_destinations;
      this.payment_method_types = response.data.payment_method_types;
    });
  },
  methods: {
    clickDownloadFile(filename) {
      window.open(
        `/finances/payment-file/download-file/${filename}/sale_notes`,
        "_blank"
      );
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.index_file = response.data.index;
        this.records[this.index_file].filename = response.data.filename;
        this.records[this.index_file].temp_path = response.data.temp_path;
      } else {
        this.cleanFileList();
        this.$message.error(response.message || "No se pudo cargar el archivo.");
      }
    },
    onUploadError(error, file, fileList) {
      this.cleanFileList();
      this.$message.error(this.getRequestErrorMessage(error));
    },
    getRequestErrorMessage(error) {
      const data = error && error.response ? error.response.data : null;
      if (typeof data === "string" && data.trim()) {
        return data;
      }
      if (data && data.message) {
        return data.message;
      }
      if (error && error.message) {
        return error.message;
      }
      return "Ocurrió un error al procesar la solicitud.";
    },
    cleanFileList() {
      this.fileList = [];
    },
    handleRemove(file, fileList) {
      this.records[this.index_file].filename = null;
      this.records[this.index_file].temp_path = null;
      this.fileList = [];
      this.index_file = null;
    },
    initForm() {
      this.records = [];
      this.fileList = [];
      this.showAddButton = true;
    },
    async getData() {
      this.loadingFetch = true;
      this.initForm();
      await this.$http.get(`/${this.resource}/document/${this.documentId}`).then((response) => {
        this.document = response.data;
        this.title = "Pagos del comprobante: " + this.document.number_full;
      });
      await this.$http.get(`/${this.resource}/records/${this.documentId}`).then((response) => {
        this.records = response.data.data;
      });
      this.loadingFetch = false;
    },
    clickAddRow() {
      this.records.push({
        id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: null,
        payment_destination_id: null,
        reference: null,
        filename: null,
        temp_path: null,
        payment: 0,
        errors: {},
        loading: false
      });
      this.showAddButton = false;
    },
    clickCancel(index) {
      this.records.splice(index, 1);
      this.showAddButton = true;
      this.fileList = [];
    },
    clickSubmit(index) {
      if (this.records[index].payment > parseFloat(this.document.total_difference)) {
        this.$message.error("El monto ingresado supera al monto pendiente de pago, verifique.");
        return;
      }
      if (this.records[index].loading) {
        return;
      }
      this.records[index].loading = true;
      let paid = false;
      if (parseFloat(this.records[index].payment) == parseFloat(this.document.total_difference)) {
        paid = true;
      }
      let form = {
        id: this.records[index].id,
        sale_note_id: this.documentId,
        date_of_payment: this.records[index].date_of_payment,
        payment_method_type_id: this.records[index].payment_method_type_id,
        payment_destination_id: this.records[index].payment_destination_id,
        reference: this.records[index].reference,
        filename: this.records[index].filename,
        temp_path: this.records[index].temp_path,
        payment: this.records[index].payment,
        paid
      };
      this.$http.post(`/${this.resource}`, form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getData();
          this.$eventHub.$emit("reloadData");
          this.showAddButton = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.cashRuleShown)
          return;
        if (error.response && error.response.status === 422 && error.response.data && !error.response.data.message) {
          this.records[index].errors = error.response.data;
        } else {
          this.$message.error(this.getRequestErrorMessage(error));
        }
      }).finally(() => {
        if (this.records[index]) {
          this.records[index].loading = false;
        }
      });
    },
    // filterDocumentType(row){
    //
    //     if(row.contingency){
    //         this.document_types = _.filter(this.all_document_types, item => (item.id == '01' || item.id =='03'))
    //         row.document_type_id = (this.document_types.length > 0)?this.document_types[0].id:null
    //     }else{
    //         row.document_type_id = null
    //         this.document_types = this.all_document_types
    //     }
    // },
    // initDocumentTypes(){
    //     this.document_types = (this.all_document_types.length > 0) ? this.all_document_types : []
    // },
    close() {
      this.$emit("update:showDialog", false);
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => {
          this.getData();
          this.$eventHub.$emit("reloadData");
        }
        // this.initDocumentTypes()
      );
    },
    clickPrint(external_id) {
      window.open(`/sale-notes/print/${external_id}/a4`, "_blank");
    },
    clickOptions() {
      this.showDialogOptions = true;
      this.showDialogClose = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog, "width": "65%", "close-on-click-modal": false, "close-on-press-escape": false }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.records.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive table-sm" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Fecha de pago")]), _c("th", [_vm._v("Método de pago")]), _c("th", [_vm._v("Destino")]), _c("th", [_vm._v("Referencia")]), _c("th", [_vm._v("Archivo")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto")]), _vm.external ? [_c("th", [_vm._v("Imprimir")])] : _vm._e(), _c("th")], 2)]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [row.id ? [_c("td", [_vm._v("PAGO-" + _vm._s(row.id))]), _c("td", [_vm._v(_vm._s(row.date_of_payment))]), _c("td", [_vm._v(_vm._s(row.payment_method_type_description))]), _c("td", [_vm._v(_vm._s(row.destination_description))]), _c("td", [_vm._v(_vm._s(row.reference))]), _c("td", { staticClass: "text-center" }, [row.filename ? _c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadFile(row.filename);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-download", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 17v-6" } }), _c("path", { attrs: { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" } })])]) : _vm._e()]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.payment))]), _vm.external ? [_c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOptions();
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-upload", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 11v6" } }), _c("path", { attrs: { "d": "M9.5 13.5l2.5 -2.5l2.5 2.5" } })])])])] : _vm._e(), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])] : [_c("td"), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.date_of_payment } }, [_c("el-date-picker", { attrs: { "type": "date", "clearable": false, "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd" }, model: { value: row.date_of_payment, callback: function($$v) {
      _vm.$set(row, "date_of_payment", $$v);
    }, expression: "row.date_of_payment" } }), row.errors.date_of_payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.date_of_payment[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_method_type_id } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onPaymentMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.collectable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    }), 1), row.errors.payment_method_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_method_type_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_destination_id } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1), row.errors.payment_destination_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_destination_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.reference } }, [_c("el-input", { on: { "focus": function($event) {
      return $event.target.select();
    } }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } }), row.errors.reference ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.reference[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0" }, [_c("el-upload", { attrs: { "data": { "index": index }, "headers": _vm.headers, "multiple": false, "on-remove": _vm.handleRemove, "action": `/finances/payment-file/upload`, "show-file-list": true, "file-list": _vm.fileList, "on-success": _vm.onSuccess, "on-error": _vm.onUploadError, "limit": 1 } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_c("i", { staticClass: "fas fa-file-upload" })])], 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment } }, [_c("el-input", { on: { "focus": function($event) {
      return $event.target.select();
    } }, model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }), row.errors.payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment[0]) } }) : _vm._e()], 1)]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info me-1", attrs: { "type": "button", "disabled": row.loading }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickSubmit(index);
    } } }, [!row.loading ? _c("i", { staticClass: "fa fa-check" }) : _c("i", { staticClass: "fa fa-spinner fa-spin" })]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "disabled": row.loading }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]], 2);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL PAGADO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_paid))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL A PAGAR")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("PENDIENTE DE PAGO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_difference))]), _c("td")])])])])]) : _vm._e(), _vm.showAddButton && _vm.document.total_difference > 0 ? _c("div", { staticClass: "col-md-12 text-center pt-2" }, [_c("el-button", { attrs: { "loading": _vm.loadingFetch, "type": "primary", "icon": "el-icon-plus" }, on: { "click": _vm.clickAddRow } }, [_vm._v("Nuevo")])], 1) : _vm._e()])]), _c("document-options", { attrs: { "recordId": this.documentId, "showDialogOptions": _vm.showDialogOptions, "showClose": _vm.showDialogClose, "type": this.type, "configuration": this.configuration }, on: { "update:showDialogOptions": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog-options": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1);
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
const SaleNotePayments = __component__.exports;
export {
  SaleNotePayments as S
};
