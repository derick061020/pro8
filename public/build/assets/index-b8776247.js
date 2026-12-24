import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { s as serviceNumber } from "./functions-0f200c6c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./SuscriptionsDataTable-782cede3.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
const _sfc_main$2 = {
  mixins: [
    serviceNumber
  ],
  props: [
    "showDialog",
    "type",
    "recordId",
    "external",
    "input_person",
    "userId"
  ],
  data() {
    return {
      document_type_id: "1",
      parent: null,
      loading_submit: false,
      loading_data: false,
      titleDialog: null,
      titleTabDialog: null,
      typeDialog: null,
      // resource: 'persons',
      errors: {},
      form: {
        id: null,
        host: null,
        ip: null,
        user: null,
        password: null
      },
      indexitem: null,
      activeName: "first"
    };
  },
  async created() {
    this.loadConfiguration();
    await this.initForm();
  },
  computed: {
    ...mapState([
      "config",
      "resource",
      "person",
      "parentPerson"
    ])
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    initForm() {
      this.indexitem = null;
      this.errors = {};
      this.form = {
        id: null,
        host: null,
        ip: null,
        user: null,
        password: null
      };
    },
    async opened() {
    },
    create() {
      this.loadConfiguration();
      this.titleTabDialog = "Datos del servidor";
      this.loading_data = true;
      this.indexitem = null;
      if (this.person) {
        let index2 = this.person.indexi;
        if (isNaN(index2) !== true) {
          this.indexitem = index2;
        }
      }
      if (this.indexitem == null) {
        delete this.indexitem;
      }
      this.activeName = "first";
      if (this.recordId) {
        let param = {
          person: this.recordId
        };
        this.$http.post(`/full_suscription/${this.resource}/record/server`, param).then((response) => {
          this.form = {
            ...response.data.data,
            ...this.person
          };
          if (this.person && this.person.indexi !== null) {
            this.form.indexi = this.person.indexi;
          }
        }).then(() => {
        }).finally(() => {
          this.loading_data = false;
        });
      } else {
        this.loading_data = false;
      }
    },
    validateDigits() {
      const pattern_number = new RegExp("^[0-9]+$", "i");
      if (this.form.identity_document_type_id === "6") {
        if (this.form.number.length !== 11) {
          return {
            success: false,
            message: `El campo número debe tener 11 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (this.form.identity_document_type_id === "1") {
        if (this.form.number.length !== 8) {
          return {
            success: false,
            message: `El campo número debe tener 8 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (["4", "7", "0"].includes(this.form.identity_document_type_id)) {
        const pattern = new RegExp("^[A-Z0-9-]+$", "i");
        if (!pattern.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número no cumple con el formato establecido`
          };
        }
      }
      return {
        success: true
      };
    },
    async submit() {
      let val_digits = await this.validateDigits();
      if (!val_digits.success) {
        return this.$message.error(val_digits.message);
      }
      this.loading_submit = true;
      this.form.person_id = parseInt(this.parent);
      if (this.person && this.person.indexi) {
        this.form.indexi = this.person.indexi;
      }
      if (this.indexitem !== null) {
        this.form.indexi = this.indexitem;
        delete this.indexitem;
      }
      this.$store.commit("setPerson", this.form);
      this.$emit("add", this.form);
      this.close();
      return null;
    },
    close() {
      this.loading_submit = false;
      this.$eventHub.$emit("initInputPerson");
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickRemoveAddress(index2) {
      this.form.addresses.splice(index2, 1);
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "append-to-body": true, "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create, "opened": _vm.opened } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" " + _vm._s(_vm.titleTabDialog) + " ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.host } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Host ")]), _c("el-input", { attrs: { "disabled": _vm.loading_data, "dusk": "host" }, model: { value: _vm.form.host, callback: function($$v) {
    _vm.$set(_vm.form, "host", $$v);
  }, expression: "form.host" } }), _vm.errors.host ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.host[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ip } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ip ")]), _c("el-input", { attrs: { "disabled": _vm.loading_data, "dusk": "ip" }, model: { value: _vm.form.ip, callback: function($$v) {
    _vm.$set(_vm.form, "ip", $$v);
  }, expression: "form.ip" } }), _vm.errors.ip ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ip[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.user } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usuario ")]), _c("el-input", { attrs: { "disabled": _vm.loading_data, "dusk": "user" }, model: { value: _vm.form.user, callback: function($$v) {
    _vm.$set(_vm.form, "user", $$v);
  }, expression: "form.user" } }), _vm.errors.user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Contraseña ")]), _c("el-input", { attrs: { "disabled": _vm.loading_data, "dusk": "user" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)])])])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "disabled": _vm.loading_data, "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const PersonForm = __component__$2.exports;
const _sfc_main$1 = {
  components: {
    PersonForm
  },
  mixins: [serviceNumber],
  props: ["showDialog", "recordId", "external"],
  data() {
    return {
      recordIdChildren: null,
      loading_submit: false,
      titleDialog: null,
      showDialogChildren: false,
      errors: {},
      type: "customers",
      tabActive: "first",
      form: {
        number: ""
      },
      countries: [],
      all_departments: [],
      all_provinces: [],
      all_districts: [],
      provinces: [],
      districts: [],
      identity_document_types: [],
      api_service_token: null,
      person_types: [],
      locations: []
    };
  },
  created() {
    this.initForm();
    this.$http.post(`/full_suscription/${this.resource}/tables`, {}).then((response) => {
      this.$store.commit("setConfiguration", response.data.configuration);
      this.countries = response.data.countries;
      this.all_departments = response.data.departments;
      this.all_provinces = response.data.provinces;
      this.all_districts = response.data.districts;
      this.identity_document_types = response.data.identity_document_types;
      this.api_service_token = response.data.api_service_token;
      this.countries = response.data.countries;
      this.all_departments = response.data.departments;
      this.all_provinces = response.data.provinces;
      this.all_districts = response.data.districts;
      this.person_types = response.data.person_types;
      this.identity_document_types = response.data.identity_document_types;
      this.locations = response.data.locations;
    }).finally(() => {
      if (this.api_service_token === false && this.config.api_service_token !== void 0 && this.config.api_service_token !== null) {
        this.api_service_token = this.config.api_service_token;
      }
    });
  },
  computed: {
    ...mapState([
      "config",
      "resource",
      "person",
      "parentPerson"
    ]),
    maxLength: function() {
      if (this.form.identity_document_type_id === "066") {
        return 11;
      }
      if (this.form.identity_document_type_id === "061") {
        return 8;
      }
    }
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    getContact() {
      if (this.form.contact === void 0 || this.form.contact === null) {
        this.form.contact = {
          full_name: "",
          phone: ""
        };
      }
      if (this.form.contact.full_name === void 0 || this.form.contact.full_name === null) {
        this.form.contact.full_name = "";
      }
      if (this.form.contact.phone === void 0 || this.form.contact.phone === null) {
        this.form.contact.phone = "";
      }
    },
    initForm() {
      this.tabActive = "first";
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "1",
        number: "",
        name: null,
        trade_name: null,
        country_id: "PE",
        department_id: null,
        province_id: null,
        district_id: null,
        address: null,
        telephone: null,
        email: null,
        type: "customers",
        credit_days: 0,
        condition: null,
        state: null,
        perception_agent: false,
        percentage_perception: 0,
        person_type_id: null,
        comment: null,
        addresses: [],
        contact: {
          full_name: null,
          phone: null
        },
        optional_email: [],
        discord_user: null,
        slack_channel: null,
        discord_channel: null,
        gitlab_user: null
      };
      this.$store.commit("setParentPerson", this.form);
    },
    create() {
      this.form.identity_document_type_id = "1";
      this.initForm();
      this.parent = this.form.id;
      this.titleDialog = this.recordId ? "Editar Cliente" : "Nuevo Cliente";
      if (this.recordId) {
        this.getData();
      }
    },
    getData() {
      this.$http.post(`/full_suscription/${this.resource}/record`, {
        person: this.recordId
      }).then((response) => {
        this.form = response.data.data;
        this.getContact();
        this.$store.commit("setParentPerson", response.data.data);
        this.filterProvinces();
        this.filterDistricts();
      });
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/full_suscription/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.external) {
            this.$eventHub.$emit(
              "reloadDataCustomers",
              response.data.id
            );
          } else {
            this.$eventHub.$emit("reloadData");
          }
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
    },
    searchCustomer() {
      this.searchServiceNumberByType();
    },
    clickAddItem() {
      this.$store.commit("setPerson", {});
      this.recordItem = null;
      this.showDialogChildren = true;
    },
    ediItem(row, index2) {
      row.indexi = index2;
      this.$store.commit("setPerson", row);
      this.recordIdChildren = row.id;
      this.showDialogChildren = true;
    },
    clickRemoveItem(index2) {
      this.form.servers.splice(index2, 1);
    },
    getTextDocumentType(identity_document_type_id) {
      let doc = _.find(this.identity_document_types, {
        id: identity_document_type_id
      });
      if (doc !== void 0) {
        return doc.description;
      }
      return "-";
    },
    addRow(data) {
      if (this.form.servers === void 0)
        this.form.servers = [];
      let index2 = null;
      if (data.indexi !== void 0) {
        index2 = data.indexi;
      }
      if (index2 !== null) {
        this.form.servers[index2] = data;
      } else {
        this.form.servers.push(data);
      }
      this.$store.commit("setPerson", {});
    },
    setDataDefaultCustomer() {
      if (this.form.identity_document_type_id == "0") {
        this.form.number = "99999999";
        this.form.name = "Clientes - Varios";
      } else {
        this.form.number = "";
        this.form.name = null;
      }
    },
    changeIdentityDocType() {
      this.recordId == null ? this.setDataDefaultCustomer() : null;
    },
    searchNumber(data) {
      this.form.name = this.form.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
      this.form.trade_name = this.form.identity_document_type_id === "6" ? data.nombre_o_razon_social : "";
      this.form.location_id = data.ubigeo;
      this.form.address = data.direccion;
      this.form.department_id = data.ubigeo ? data.ubigeo[0] != "-" ? data.ubigeo[0] : null : null;
      this.form.province_id = data.ubigeo ? data.ubigeo[1] != "-" ? data.ubigeo[1] : null : null;
      this.form.district_id = data.ubigeo ? data.ubigeo[2] != "-" ? data.ubigeo[2] : null : null;
      this.form.condition = data.condicion;
      this.form.state = data.estado;
      this.filterProvinces();
      this.filterDistricts();
    },
    clickAddAddress() {
      this.form.addresses.push({
        id: null,
        country_id: "PE",
        location_id: [],
        address: null,
        email: null,
        phone: null,
        main: false
      });
    },
    validateEmail(email) {
      var re = /\S+@\S+\.\S+/;
      return re.test(email);
    },
    updateEmail() {
      this.temp_optional_email = this.form.optional_email;
    },
    removeEmail(email) {
      if (this.form.optional_email === void 0)
        this.form.optional_email = [];
      this.form.optional_email = this.form.optional_email.filter(function(item) {
        return item.email !== email.email;
      });
      this.updateEmail();
    },
    checkEmail() {
      this.errors.temp_email = null;
      if (this.temp_email === null) {
        return false;
      }
      if (this.temp_email === void 0) {
        return false;
      }
      let email = this.temp_email;
      if (this.validateEmail(email)) {
        if (this.form.optional_email !== void 0) {
          let tem = _.find(this.form.optional_email, {
            email
          });
          if (tem === void 0) {
            return true;
          }
        }
      }
      return false;
    },
    clickAddMail() {
      if (this.form.optional_email === void 0)
        this.form.optional_email = [];
      if (this.checkEmail() === true) {
        let email = this.temp_email;
        this.form.optional_email.push({ email });
        this.updateEmail();
        this.temp_email = null;
      }
    },
    validateDigits() {
      const pattern_number = new RegExp("^[0-9]+$", "i");
      if (this.form.identity_document_type_id === "6") {
        if (this.form.number.length !== 11) {
          return {
            success: false,
            message: `El campo número debe tener 11 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (this.form.identity_document_type_id === "1") {
        if (this.form.number.length !== 8) {
          return {
            success: false,
            message: `El campo número debe tener 8 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (["4", "7", "0"].includes(this.form.identity_document_type_id)) {
        const pattern = new RegExp("^[A-Z0-9-]+$", "i");
        if (!pattern.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número no cumple con el formato establecido`
          };
        }
      }
      return {
        success: true
      };
    },
    clickRemoveAddress(index2) {
      this.form.addresses.splice(index2, 1);
    },
    saveZone() {
      this.form_zone.add = false;
      this.$http.post(`/zones`, this.form_zone).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.zones.push(response.data.data);
          this.form_zone.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("el-tabs", { model: { value: _vm.tabActive, callback: function($$v) {
    _vm.tabActive = $$v;
  }, expression: "tabActive" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Datos del cliente ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: {
    "has-danger": _vm.errors.identity_document_type_id
  } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "dusk": "identity_document_type_id", "filterable": "", "popper-class": "el-select-identity_document_type" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Número ")]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código interno")]), _c("el-input", { model: { value: _vm.form.internal_code, callback: function($$v) {
    _vm.$set(_vm.form, "internal_code", $$v);
  }, expression: "form.internal_code" } }), _vm.errors.internal_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.trade_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre Comercial ")]), _c("el-input", { attrs: { "dusk": "trade_name" }, model: { value: _vm.form.trade_name, callback: function($$v) {
    _vm.$set(_vm.form, "trade_name", $$v);
  }, expression: "form.trade_name" } }), _vm.errors.trade_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.trade_name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_vm.form.state ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado del Contribuyente")]), _vm.form.state == "ACTIVO" ? [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.state}`, "show-icon": "", "type": "success" } })] : [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.state}`, "show-icon": "", "type": "error" } })]], 2)]) : _vm._e(), _vm.form.condition ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición del Contribuyente")]), _vm.form.condition == "HABIDO" ? [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.condition}`, "show-icon": "", "type": "success" } })] : [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.condition}`, "show-icon": "", "type": "error" } })]], 2)]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Dirección")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "dusk": "country_id", "filterable": "" }, model: { value: _vm.form.country_id, callback: function($$v) {
    _vm.$set(_vm.form, "country_id", $$v);
  }, expression: "form.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.department_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Departamento")]), _c("el-select", { attrs: { "dusk": "department_id", "filterable": "", "popper-class": "el-select-departments" }, on: { "change": _vm.filterProvince }, model: { value: _vm.form.department_id, callback: function($$v) {
    _vm.$set(_vm.form, "department_id", $$v);
  }, expression: "form.department_id" } }, _vm._l(_vm.all_departments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.department_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.department_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.province_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Provincia")]), _c("el-select", { attrs: { "dusk": "province_id", "filterable": "", "popper-class": "el-select-provinces" }, on: { "change": _vm.filterDistrict }, model: { value: _vm.form.province_id, callback: function($$v) {
    _vm.$set(_vm.form, "province_id", $$v);
  }, expression: "form.province_id" } }, _vm._l(_vm.provinces, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.province_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.province_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.province_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Distrito")]), _c("el-select", { attrs: { "dusk": "district_id", "filterable": "", "popper-class": "el-select-districts" }, model: { value: _vm.form.district_id, callback: function($$v) {
    _vm.$set(_vm.form, "district_id", $$v);
  }, expression: "form.district_id" } }, _vm._l(_vm.districts, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.district_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.district_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { attrs: { "dusk": "address" }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { attrs: { "dusk": "telephone" }, model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { attrs: { "dusk": "email" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row m-t-10" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("el-button", { staticClass: "btn-add-address", attrs: { "icon": "el-icon-plus", "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAddress();
  } } }, [_vm._v(" Agregar dirección ")])], 1)]), _vm._l(_vm.form.addresses, function(row, index2) {
    return _c("div", { staticClass: "row m-t-10" }, [_c("div", { staticClass: "col-md-12" }, [index2 === 0 ? _c("label", { staticClass: "control-label" }, [_vm._v(" Dirección principal ")]) : _c("label", { staticClass: "control-label" }, [_vm._v(" Dirección secundaria # " + _vm._s(index2) + " "), _c("el-button", { staticClass: "btn-default-danger", attrs: { "icon": "el-icon-minus", "size": "mini" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAddress(index2);
    } } }, [_vm._v("Eliminar dirección ")])], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: row.country_id, callback: function($$v) {
      _vm.$set(row, "country_id", $$v);
    }, expression: "row.country_id" } }, _vm._l(_vm.countries, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { attrs: { "clearable": true, "options": _vm.locations, "filterable": "" }, model: { value: row.location_id, callback: function($$v) {
      _vm.$set(row, "location_id", $$v);
    }, expression: "row.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: row.address, callback: function($$v) {
      _vm.$set(row, "address", $$v);
    }, expression: "row.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.phone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: row.phone, callback: function($$v) {
      _vm.$set(row, "phone", $$v);
    }, expression: "row.phone" } }), _vm.errors.phone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.phone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { model: { value: row.email, callback: function($$v) {
      _vm.$set(row, "email", $$v);
    }, expression: "row.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])]);
  })], 2), _c("el-tab-pane", { attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Otros Datos")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("h4", [_vm._v("Contacto")])]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contact } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre y Apellido")]), _c("el-input", { model: { value: _vm.form.contact.full_name, callback: function($$v) {
    _vm.$set(_vm.form.contact, "full_name", $$v);
  }, expression: "form.contact.full_name" } }), _vm.errors.contact ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contact[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contact } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: _vm.form.contact.phone, callback: function($$v) {
    _vm.$set(_vm.form.contact, "phone", $$v);
  }, expression: "form.contact.phone" } }), _vm.errors.contact ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contact[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.website } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sitio Web")]), _c("el-input", { model: { value: _vm.form.website, callback: function($$v) {
    _vm.$set(_vm.form, "website", $$v);
  }, expression: "form.website" } }), _vm.errors.website ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.website[0]) } }) : _vm._e()], 1)])])]), _c("el-tab-pane", { attrs: { "name": "four" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Datos Servidor ")]), _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.gitlab_user } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usuario Gitlab ")]), _c("el-input", { attrs: { "dusk": "gitlab_user" }, model: { value: _vm.form.gitlab_user, callback: function($$v) {
    _vm.$set(_vm.form, "gitlab_user", $$v);
  }, expression: "form.gitlab_user" } }), _vm.errors.gitlab_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.gitlab_user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.slack_channel } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre del canal Slack ")]), _c("el-input", { attrs: { "dusk": "slack_channel" }, model: { value: _vm.form.slack_channel, callback: function($$v) {
    _vm.$set(_vm.form, "slack_channel", $$v);
  }, expression: "form.slack_channel" } }), _vm.errors.slack_channel ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.slack_channel[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.discord_user } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usuario de discord ")]), _c("el-input", { attrs: { "dusk": "discord_user" }, model: { value: _vm.form.discord_user, callback: function($$v) {
    _vm.$set(_vm.form, "discord_user", $$v);
  }, expression: "form.discord_user" } }), _vm.errors.discord_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.discord_user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.discord_channel } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre del canal Discord ")]), _c("el-input", { attrs: { "dusk": "discord_channel" }, model: { value: _vm.form.discord_channel, callback: function($$v) {
    _vm.$set(_vm.form, "discord_channel", $$v);
  }, expression: "form.discord_channel" } }), _vm.errors.discord_channel ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.discord_channel[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v(" Host ")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v(" IP ")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v(" User ")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v(" Password ")]), _c("th")])]), _vm.form.servers !== void 0 && _vm.form.servers.length > 0 ? _c("tbody", [_vm._l(_vm.form.servers, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_vm._v(" " + _vm._s(row.host) + " ")]), _c("td", [_vm._v(_vm._s(row.ip))]), _c("td", [_vm._v(_vm._s(row.user))]), _c("td", [_vm._v(_vm._s(row.password))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.ediItem(row, index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(
        index2
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("tr", [_c("td", { attrs: { "colspan": "9" } })])], 2) : _vm._e()])])]), _c("div", { staticClass: "col-12 text-center" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": _vm.clickAddItem } }, [_vm._v(" + Agregar Servidor ")])])])])])])], 1)], 1), _c("person-form", { attrs: { "userId": _vm.form.id, "recordId": _vm.recordIdChildren, "reload-data": _vm.getData, "showDialog": _vm.showDialogChildren, "type": "customers" }, on: { "update:showDialog": function($event) {
    _vm.showDialogChildren = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogChildren = $event;
  }, "add": _vm.addRow } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v(" Cancelar ")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v(" Guardar ")])], 1)], 1);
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
const CustomersForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "configurations",
    "listtype"
  ],
  mixins: [
    deletable
  ],
  components: {
    CustomersForm,
    DataTable
  },
  data() {
    return {
      showDialog: false,
      recordId: null,
      type: null,
      typeText: "Clientes"
    };
  },
  computed: {
    ...mapState([
      "config",
      "resource"
      /*
      'countries',
      'all_departments',
      'all_provinces',
      'all_districts',
      'identity_document_types',
      'locations',
      */
    ])
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.$store.commit("setResource", "client");
    this.getCommonData();
    if (this.listtype !== void 0) {
      this.type = this.listtype;
      if (this.type == "parent") {
        this.typeText = "Padres";
      } else if (this.type == "children") {
        this.typeText = "Hijos";
      }
    }
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    getRowId(row) {
      if (row.parent_id > 0) {
        return row.parent_id;
      }
      return row.id;
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    getCommonData() {
      this.$http.post("CommonData", {}).then((response) => {
        this.$store.commit("setCurrencyTypes", response.data.currency_types);
        this.$store.commit("setAffectationIgvTypes", response.data.affectation_igv_types);
        this.$store.commit("setUnitTypes", response.data.unit_types);
        this.$store.commit("setPaymentMethodTypes", response.data.payments_credit);
      });
    },
    getPersonData() {
      this.$http.post(`/full_suscription/${this.resource}/tables`).then((response) => {
        this.api_service_token = response.data.api_service_token;
        this.$store.commit("setConfiguration", response.data.configuration);
        this.$store.commit("setCountries", response.data.countrie);
        this.$store.commit("setAllDepartments", response.data.departments);
        this.$store.commit("setAllProvinces", response.data.provinces);
        this.$store.commit("setAllDistricts", response.data.districts);
        this.$store.commit("setIdentityDocumentTypes", response.data.identity_document_types);
        this.$store.commit("setLocations", response.data.locations);
        this.$store.commit("setPersonTypes", response.data.person_types);
        this.loadConfiguration();
      });
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/full_suscription/client" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-month", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" } }), _c("path", { attrs: { "d": "M16 3v4" } }), _c("path", { attrs: { "d": "M8 3v4" } }), _c("path", { attrs: { "d": "M4 11h16" } }), _c("path", { attrs: { "d": "M7 14h.013" } }), _c("path", { attrs: { "d": "M10.01 14h.005" } }), _c("path", { attrs: { "d": "M13.01 14h.005" } }), _c("path", { attrs: { "d": "M16.015 14h.005" } }), _c("path", { attrs: { "d": "M13.015 17h.005" } }), _c("path", { attrs: { "d": "M7.01 17h.005" } }), _c("path", { attrs: { "d": "M10.01 17h.005" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "extraquery": { users: _vm.type } }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.discord_channel) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.name) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.document_type) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.number) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.telephone) + " ")]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(row.email) + " ")]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      _vm.clickCreate(_vm.getRowId(row));
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", { staticClass: "text-start" }, [_vm._v(" Canal ")]), _c("th", { staticClass: "text-start" }, [_vm._v(" Nombre ")]), _c("th", { staticClass: "text-start" }, [_vm._v(" Documento ")]), _c("th", { staticClass: "text-end" }, [_vm._v(" Número ")]), _c("th", { staticClass: "text-end" }, [_vm._v(" Teléfono ")]), _c("th", { staticClass: "text-start" }, [_vm._v(" Correo ")]), _c("th", { staticClass: "text-end" }, [_vm._v(" Acciones ")])]), _c("tr")])], 1), _c("customers-form", { attrs: { "recordId": _vm.recordId, "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Listado de Clientes ")])])]);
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
