import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      titleDialog: null,
      loading_submit: false,
      resource: null,
      errors: {},
      form: {
        sales_note: [{}]
      },
      group_id: null
    };
  },
  computed: {
    hasSaleNote: function() {
      if (this.form !== void 0 && this.form.sales_note !== void 0 && this.form.sales_note.length > 0) {
        return true;
      }
      return false;
    }
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.loading_submit = false, this.group_id = null, this.errors = {}, this.form = {
        date_of_reference: null,
        summary_status_type_id: "3",
        sales_note: [{}],
        documents: [
          {
            document_id: null,
            description: null
          }
        ]
      };
    },
    create() {
      this.$http.get(`/documents/record/${this.recordId}`).then((response) => {
        let document = response.data.data;
        this.group_id = document.group_id;
        this.form.date_of_reference = document.date_of_issue;
        this.form.documents[0].document_id = document.id;
        this.titleDialog = "Comprobante: " + document.number;
        this.form.sales_note = document.sales_note;
      });
    },
    submit() {
      this.loading_submit = true;
      this.resource = this.group_id === "01" ? "voided" : "summaries";
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$eventHub.$emit("reloadData");
          this.$message.success(response.data.message);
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
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors[`documents.0.description`] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción del motivo de anulación")]), _c("el-input", { attrs: { "dusk": "description" }, model: { value: _vm.form.documents[0].description, callback: function($$v) {
    _vm.$set(_vm.form.documents[0], "description", $$v);
  }, expression: "form.documents[0].description" } }), _vm.errors[`documents.0.description`] ? [_c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors[`documents.0.description`][0]) } })] : _vm._e()], 2)])])]), _c("div", { staticClass: "row form-actions mt-4" }, [_c("div", { staticClass: "col-12" }, [_c("b", { staticClass: "text-danger" }, [_vm._v("Recuerda completar la anulación en la sección de Anulaciones")])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "danger", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "dusk": "annulment-voided", "loading": _vm.loading_submit } }, [_vm._v(" Anular ")])], 1)]);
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
const DocumentsVoided = __component__.exports;
export {
  DocumentsVoided as D
};
