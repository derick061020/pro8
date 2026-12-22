import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId", "typeUser"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "cash",
      errors: {},
      form: {},
      user: {},
      all_departments: [],
      all_provinces: [],
      all_districts: [],
      provinces: [],
      districts: [],
      identity_document_types: [],
      users: []
    };
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.users = response.data.users;
      this.user = response.data.user;
    });
    this.initForm();
  },
  computed: {
    disableUser() {
      if (this.typeUser == "admin") {
        return false;
      }
      return true;
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        user_id: this.user.id,
        // user: null,
        date_opening: null,
        time_opening: null,
        date_closed: null,
        time_closed: null,
        beginning_balance: 0,
        final_balance: 0,
        income: 0,
        state: true,
        reference_number: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Caja chica POS" : "Aperturar Caja chica POS";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      } else {
        this.form.user_id = this.user.id;
      }
    },
    async openingCashCkeck() {
      let response = await this.$http.get(`/${this.resource}/opening_cash_check/${this.form.user_id}`).then((response2) => {
        let cash = response2.data.cash;
        return cash ? true : false;
      });
      return response;
    },
    async submit() {
      this.loading_submit = true;
      if (!this.recordId) {
        if (await this.openingCashCkeck()) {
          this.$message({
            message: "No puede crear caja chica, porfavor cierre caja chica para el usuario definido",
            type: "warning",
            duration: 5e3
          });
          this.loading_submit = false;
          return false;
        }
      }
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.form.user_id === this.user.id)
            this.$eventHub.$emit("openCash");
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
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
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor")]), _c("el-select", { attrs: { "disabled": _vm.disableUser }, model: { value: _vm.form.user_id, callback: function($$v) {
    _vm.$set(_vm.form, "user_id", $$v);
  }, expression: "form.user_id" } }, _vm._l(_vm.users, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.name } });
  }), 1), _vm.errors.user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.beginning_balance } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Saldo inicial")]), _c("el-input", { model: { value: _vm.form.beginning_balance, callback: function($$v) {
    _vm.$set(_vm.form, "beginning_balance", $$v);
  }, expression: "form.beginning_balance" } }), _vm.errors.beginning_balance ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.beginning_balance[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.reference_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de Referencia")]), _c("el-input", { attrs: { "maxlength": 10 }, model: { value: _vm.form.reference_number, callback: function($$v) {
    _vm.$set(_vm.form, "reference_number", $$v);
  }, expression: "form.reference_number" } }), _vm.errors.reference_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.reference_number[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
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
const CashForm = __component__$1.exports;
const _sfc_main = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      titleDialog: "Enviar correo",
      loading: false,
      resource: "cash",
      errors: {},
      form: {}
    };
  },
  async created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        email: null,
        cash_id: null
      };
    },
    async create() {
      this.form.cash_id = this.recordId;
    },
    clickSendEmail() {
      if (!this.form.email) {
        return this.$message.error("Ingrese un correo");
      }
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading = false;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "append-to-body": "" }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-message", "loading": _vm.loading }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar")])], 1), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)]);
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
const CashOptions = __component__.exports;
export {
  CashForm as C,
  CashOptions as a
};
