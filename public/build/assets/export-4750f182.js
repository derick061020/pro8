import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading: false,
      loading_submit: false,
      titleDialog: null,
      resource: "account",
      errors: {},
      form: {},
      bank_accounts: [],
      document_types: []
    };
  },
  created() {
    this.initForm();
  },
  computed: {
    bank_accounts_usd() {
      return this.bank_accounts.filter((el) => el.currency_type_id === "USD");
    },
    bank_accounts_pen() {
      return this.bank_accounts.filter((el) => el.currency_type_id === "PEN");
    },
    canAddRow() {
      return this.form.records && this.form.records.length < this.document_types.length;
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        records: []
      };
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Configuración de EJB" : "Nueva Configuración de EJB";
      this.loading = true;
      await this.getRecords();
      this.loading = false;
    },
    async getRecords() {
      await this.$http.get("/account/tables-ejb").then((response) => {
        this.bank_accounts = response.data.banks;
        this.document_types = response.data.document_types;
        this.form.records = (response.data.records || []).map((record) => ({
          document_type_id: record.document_type_id,
          account_soles_id: record.bank_account_pen_id,
          account_dolares_id: record.bank_account_usd_id
        }));
      });
    },
    availableDocumentTypes(index) {
      const selected = this.form.records.filter((row, i) => i !== index && row.document_type_id).map((row) => row.document_type_id);
      return this.document_types.filter((option) => !selected.includes(option.id));
    },
    documentTypeShort(document_type_id) {
      const documentType = this.document_types.find((el) => el.id === document_type_id);
      return documentType ? documentType.short : "";
    },
    addRow() {
      if (!this.canAddRow) {
        this.$message.warning(`Solo se pueden registrar ${this.document_types.length} tipos de documento.`);
        return;
      }
      this.form.records.push({
        document_type_id: null,
        account_soles_id: null,
        account_dolares_id: null
      });
    },
    removeRow(index) {
      this.form.records.splice(index, 1);
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/ejb`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "text-end mb-2" }, [_c("el-button", { attrs: { "type": "primary", "size": "small", "icon": "el-icon-plus", "disabled": !_vm.canAddRow }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.addRow.apply(null, arguments);
  } } }, [_vm._v(" Agregar ")])], 1), _c("table", { staticClass: "table table-bordered" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Tipo")]), _c("th", [_vm._v("Descripción tipo documento")]), _c("th", [_vm._v("Cuenta Soles")]), _c("th", [_vm._v("Cuenta Dolares")]), _c("th", { staticClass: "text-center", attrs: { "width": "60" } }, [_vm._v("Acciones")])])]), _c("tbody", [!_vm.form.records.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "5" } }, [_vm._v(" Sin registros. Use «Agregar» para crear uno. ")])]) : _vm._e(), _vm._l(_vm.form.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("span", [_vm._v(_vm._s(_vm.documentTypeShort(row.document_type_id)))])]), _c("td", [_c("el-select", { staticClass: "w-100", attrs: { "filterable": "" }, model: { value: row.document_type_id, callback: function($$v) {
      _vm.$set(row, "document_type_id", $$v);
    }, expression: "row.document_type_id" } }, _vm._l(_vm.availableDocumentTypes(index), function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-select", { staticClass: "w-100", attrs: { "filterable": "", "clearable": "" }, model: { value: row.account_soles_id, callback: function($$v) {
      _vm.$set(row, "account_soles_id", $$v);
    }, expression: "row.account_soles_id" } }, _vm._l(_vm.bank_accounts_pen, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-select", { staticClass: "w-100", attrs: { "filterable": "", "clearable": "" }, model: { value: row.account_dolares_id, callback: function($$v) {
      _vm.$set(row, "account_dolares_id", $$v);
    }, expression: "row.account_dolares_id" } }, _vm._l(_vm.bank_accounts_usd, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.removeRow(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  })], 2)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const AccountFormEjb = __component__$1.exports;
const _sfc_main = {
  components: { AccountFormEjb },
  data() {
    return {
      loading: false,
      loading_submit: false,
      showDialog: false,
      recordId: null,
      title: null,
      resource: "account",
      // establishments: [],
      // document_types: [],
      // series: [],
      error: {},
      form: {}
      // pickerOptionsDates: {
      //     disabledDate: (time) => {
      //         time = moment(time).format('YYYY-MM-DD')
      //         return this.form.date_start > time
      //     }
      // },
      // pickerOptionsMonths: {
      //     disabledDate: (time) => {
      //         time = moment(time).format('YYYY-MM')
      //         return this.form.month_start > time
      //     }
      // },
    };
  },
  async created() {
    this.initForm();
    this.title = "Exportar";
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        // establishment_id: 'all',
        // document_type_id: 'all',
        // series: 'all',
        // period: 'month',
        // date_start: moment().format('YYYY-MM-DD'),
        // date_end: moment().format('YYYY-MM-DD'),
        month: moment().format("YYYY-MM"),
        // month_end: moment().format('YYYY-MM'),
        type: "concar"
      };
    },
    // resetForm() {
    //     this.form.establishment_id = (this.establishments.length > 0)?this.establishments[0].id:'all'
    // },
    // changeDocumentType() {
    //     this.form.series = 'all'
    //     if (this.form.document_type_id) {
    //         let establishment = _.find(this.establishments, {'id': this.form.establishment_id})
    //         this.series = _.filter(establishment.series, {'document_type_id': this.form.document_type_id})
    //     } else {
    //         this.series = []
    //     }
    // },
    // changeDisabledDates() {
    //     if (this.form.date_end < this.form.date_start) {
    //         this.form.date_end = this.form.date_start
    //     }
    // },
    // changeDisabledMonths() {
    //     if (this.form.month_end < this.form.month_start) {
    //         this.form.month_end = this.form.month_start
    //     }
    // },
    clickConfiguration(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDownload() {
      this.loading_submit = true;
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/download?${query}`, "_blank");
      this.loading_submit = false;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("div", [_c("h2", [_c("a", { attrs: { "href": "account" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-chart-histogram", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 3v18h18" } }), _c("path", { attrs: { "d": "M20 18v3" } }), _c("path", { attrs: { "d": "M16 16v5" } }), _c("path", { attrs: { "d": "M12 13v8" } }), _c("path", { attrs: { "d": "M8 16v5" } }), _c("path", { attrs: { "d": "M3 11c6 0 5 -5 9 -5s3 5 9 5" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "tab-content-default row-new w-100 m-0 p-0 mt-4" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-date-picker", { attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, model: { value: _vm.form.month, callback: function($$v) {
    _vm.$set(_vm.form, "month", $$v);
  }, expression: "form.month" } })], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Exportar a")]), _c("div", { staticClass: "d-flex align-items-center" }, [_c("el-select", { staticClass: "flex-grow-1", model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, [_c("el-option", { key: "concar", attrs: { "value": "concar", "label": "CONCAR" } }), _c("el-option", { key: "concar_simple", attrs: { "value": "concar_simple", "label": "CONCAR SIMPLE" } }), _c("el-option", { key: "siscont", attrs: { "value": "siscont", "label": "SISCONT" } }), _c("el-option", { key: "siscont", attrs: { "value": "siscont_excel", "label": "SISCONT EXCEL" } }), _c("el-option", { key: "foxcont", attrs: { "value": "foxcont", "label": "FOXCONT" } }), _c("el-option", { key: "contasis", attrs: { "value": "contasis", "label": "CONTASIS" } }), _c("el-option", { key: "adsoft", attrs: { "value": "adsoft", "label": "ADSOFT" } }), _c("el-option", { key: "sumerius", attrs: { "value": "sumerius", "label": "SUMERIUS" } }), _c("el-option", { key: "starsoft", attrs: { "value": "starsoft", "label": "STARSOFT" } }), _c("el-option", { key: "ejb", attrs: { "value": "ejb_excel", "label": "EJB EXCEL" } })], 1), _vm.form.type === "ejb_excel" ? _c("el-tooltip", { attrs: { "content": "Configuración", "effect": "dark", "placement": "top" } }, [_c("el-button", { staticClass: "ms-2", attrs: { "icon": "el-icon-setting" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickConfiguration();
  } } })], 1) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { staticClass: "btn btn-primary btn-submit-default me-3 mb-3", attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload.apply(null, arguments);
  } } }, [_vm.loading_submit ? [_vm._v(" Generando... ")] : [_vm._v(" Generar ")]], 2)], 1)])]), _c("account-form-ejb", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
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
const _export = __component__.exports;
export {
  _export as default
};
