import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialogOptions", "recordId", "showClose", "isUpdate", "configuration", "type"],
  components: {},
  data() {
    return {
      titleDialog: null,
      loading: false,
      resource: "finances/unpaid",
      errors: {},
      form: {},
      company: {},
      resource_document: null
    };
  },
  created() {
    this.loadConfiguration(this.$store);
    this.$store.commit("setConfiguration", this.configuration);
  },
  mounted() {
    this.initForm();
  },
  computed: {
    ...mapState([
      "config"
    ]),
    ShowTicket58: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_58 === void 0)
        return false;
      if (this.config.show_ticket_58 == null)
        return false;
      if (this.config.show_ticket_58 !== void 0 && this.config.show_ticket_58 !== null) {
        return this.config.show_ticket_58;
      }
      return false;
    },
    ShowTicket80: function() {
      if (this.config === void 0)
        return false;
      if (this.config == null)
        return false;
      if (this.config.show_ticket_80 === void 0)
        return false;
      if (this.config.show_ticket_80 == null)
        return false;
      if (this.config.show_ticket_80 !== void 0 && this.config.show_ticket_80 !== null) {
        return this.config.show_ticket_80;
      }
      return false;
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    initForm() {
      this.errors = {};
      this.form = {
        download_pdf: null,
        external_id: null,
        number: null,
        id: null,
        response_message: null,
        response_type: null,
        group_id: null
      };
      this.company = {
        soap_type_id: null
      };
    },
    async create() {
      await this.getCompany();
      await this.getRecord();
    },
    async getCompany() {
      this.loading = true;
      await this.$http.get(`/companies/record`).then((response) => {
        if (response.data !== "") {
          this.company = response.data.data;
        }
      }).finally(() => this.loading = false);
    },
    async getRecord() {
      this.loading = true;
      if (this.type == "sale" || this.type == "sale_note") {
        this.resource_document = "sale-notes";
      } else {
        this.resource_document = "documents";
      }
      await this.$http.get(`/${this.resource_document}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data || {};
        const number = this.form.number_full || this.form.full_number || this.form.number;
        this.titleDialog = "Comprobante de documento por cobrar: " + (number || "");
      }).finally(() => {
        this.loading = false;
      });
    },
    clickPrint(format) {
      const isSaleNote = this.type === "sale" || this.type === "sale_note";
      const externalId = this.form.external_id || this.form.sale_note && this.form.sale_note.external_id;
      const saleNoteUrls = {
        a4: this.form.print_a4,
        ticket: this.form.print_ticket,
        ticket_58: this.form.print_ticket_58,
        a5: this.form.print_a5
      };
      if (isSaleNote) {
        const url = saleNoteUrls[format] || (externalId ? `/sale-notes/print/${externalId}/${format}` : null);
        if (!url) {
          this.$message.error("No se encontró el identificador del comprobante.");
          return;
        }
        window.open(url, "_blank");
        return;
      }
      if (!externalId) {
        this.$message.error("No se encontró el identificador del comprobante.");
        return;
      }
      window.open(`/${this.resource}/print/${externalId}/${this.type}/${format}`, "_blank");
    },
    clickCloseUnpaid() {
      this.$emit("update:showDialogOptions", false);
      this.initForm();
    },
    closeUnpaid() {
      this.$emit("update:showDialogOptions", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialogOptions, "append-to-body": "", "width": "30%" }, on: { "open": _vm.create, "close": _vm.closeUnpaid } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("a4");
  } } }, [_c("i", { staticClass: "fa fa-file-alt" })]), _c("p", [_vm._v("A4")])]), _vm.ShowTicket80 ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("ticket");
  } } }, [_c("i", { staticClass: "fa fa-receipt" })]), _c("p", [_vm._v("80MM")])]) : _vm._e(), _vm.ShowTicket58 ? _c("div", { staticClass: "col text-center font-weight-bold mt-3" }, [_c("button", { staticClass: "btn btn-lg btn-info", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickPrint("ticket_58");
  } } }, [_c("i", { staticClass: "fa fa-receipt" })]), _c("p", [_vm._v("58MM")])]) : _vm._e()])])]);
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
const DocumentOptions = __component__.exports;
export {
  DocumentOptions as D
};
