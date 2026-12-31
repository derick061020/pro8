import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { s as serviceNumber } from "./functions-0f200c6c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
const _sfc_main$1 = {
  mixins: [serviceNumber],
  props: [
    "showDialog"
  ],
  data() {
    return {
      parent: null,
      loading_submit: false,
      titleDialog: "Nuevo Consignado",
      titleTabDialog: null,
      typeDialog: null,
      resource: "consigneds",
      errors: {},
      api_service_token: true,
      form: {},
      person_types: [],
      identity_document_types: [],
      activeName: "first"
    };
  },
  async created() {
    this.loadConfiguration();
    await this.initTables();
    await this.initForm();
  },
  computed: {
    ...mapState([
      "config",
      "person",
      "parentPerson"
    ])
  },
  methods: {
    // Busca en la ruta completa (departamento / provincia / distrito), sin mayúsculas ni tildes
    customFilterMethod(node, keyword) {
      const normalize = (value) => (value || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      return normalize(node.text || node.label).includes(normalize(keyword).trim());
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    async initTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.identity_document_types = response.data.identity_document_types;
      }).finally(() => {
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "1",
        number: "",
        name: null
      };
    },
    async opened() {
    },
    create() {
      this.titleDialog = this.recordId ? "Editar Consignado" : "Nuevo Consignado";
      this.titleTabDialog = "Datos de Consignado";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        }).then(() => {
        });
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
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadDataConsigned");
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
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    changeIdentityDocType() {
      this.recordId == null ? this.setDataDefaultCustomer() : null;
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
    close() {
      this.$eventHub.$emit("initInputPerson");
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    async searchNumber(data) {
      this.form.name = data.name;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": true }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(_vm._s(_vm.titleTabDialog))]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "dusk": "identity_document_type_id", "filterable": "", "popper-class": "el-select-identity_document_type" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])])])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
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
const ConsignedForm = __component__$1.exports;
const form_vue_vue_type_style_index_0_scoped_469ce0ae_lang = "";
const form_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  mixins: [serviceNumber],
  props: [
    "showDialog",
    "type",
    "recordId",
    "external",
    "document_type_id",
    "input_person",
    "parentId",
    "is_dispatch"
  ],
  components: { ConsignedForm },
  data() {
    return {
      form_zone: { add: false, name: null, id: null },
      parent: null,
      loading_submit: false,
      isVariousClientsProtected: false,
      titleDialog: null,
      titleTabDialog: null,
      typeDialog: null,
      resource: "persons",
      showDialogConsignedForm: false,
      errors: {},
      api_service_token: false,
      // Los campos de la direccion principal viven en addresses[0]; estos inputs
      // quedan ocultos y se rellenan por espejo desde esa fila.
      show_main_address_fields: false,
      form: {
        optional_email: []
      },
      temp_optional_email: [],
      temp_email: null,
      countries: [],
      zones: [],
      sellers: [],
      all_departments: [],
      all_provinces: [],
      all_districts: [],
      provinces: [],
      districts: [],
      locations: [],
      consigneds: [],
      person_types: [],
      identity_document_types: [],
      discount_types: [],
      activeName: "first",
      config_regex_password_user: false,
      establishments: [],
      loading_establishments: false,
      principal_establishment_code: null,
      loading_tables: false,
      tables_promise: null,
      // el modal de consignado se monta recien al abrirlo por primera vez
      consigned_form_rendered: false
    };
  },
  created() {
    this.loadConfiguration();
    this.initForm();
    this.$eventHub.$on("reloadDataConsigned", () => {
      if (this.tables_promise)
        this.getConsigneds();
    });
  },
  computed: {
    // Textos de la ficha según sea cliente o proveedor
    personLabel() {
      return this.type === "suppliers" ? "proveedor" : "cliente";
    },
    ...mapState([
      "config",
      "person",
      "parentPerson"
    ]),
    canQueryEstablishments() {
      return this.api_service_token != false && this.form.identity_document_type_id === "6" && !!this.form.name && !!this.form.number && this.form.number.length === 11;
    },
    establishmentsNote() {
      const selected = this.establishments.filter((e) => e.selected).length;
      const principal = this.establishments.find((e) => e.codigo === this.principal_establishment_code);
      if (!principal)
        return "Selecciona una dirección principal.";
      return `Principal <b>N° ${principal.codigo}</b> · se guardarán <b>${selected} dirección(es)</b>.`;
    },
    addressesBadgeCount() {
      const rows = this.form.addresses || [];
      const hasMain = !!(this.form.address && Array.isArray(this.form.location_id) && this.form.location_id.length === 3 && this.form.location_id.every((x) => x));
      const mainAlreadyInRows = rows.some((row) => row.main === true);
      if (rows.length === 0)
        return hasMain ? 1 : 0;
      return rows.length + (hasMain && !mainAlreadyInRows ? 1 : 0);
    }
  },
  watch: {
    showDialogConsignedForm(value) {
      if (value)
        this.consigned_form_rendered = true;
    },
    "config.enable_consigned": function(value) {
      if (value && this.tables_promise)
        this.getConsigneds();
    },
    "form.country_id": function(newValue) {
      if (newValue !== "PE" && this.form.location_id && this.form.location_id.length > 0) {
        this.form.location_id = [];
      }
    },
    // addresses[0] es la direccion principal: cualquier cambio se refleja en las
    // columnas de la persona, que ahora no tienen inputs visibles.
    "form.addresses": {
      deep: true,
      handler() {
        this.syncMainAddressToForm();
      }
    }
  },
  methods: {
    handleCloseDialog() {
      if (this.hasUnsavedChanges()) {
        this.$confirm("¿Estás seguro de cerrar el formulario? Se perderán los datos no guardados.", "Confirmar", {
          confirmButtonText: "Cerrar sin guardar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.forceCloseDialog();
        }).catch(() => {
        });
      } else {
        this.forceCloseDialog();
      }
    },
    // Catalogos al primer open (en paralelo); se reintenta si falla
    ensureTables() {
      if (!this.tables_promise) {
        this.loading_tables = true;
        const requests = [
          this.$http.get(`/${this.resource}/tables`).then((response) => {
            this.api_service_token = response.data.api_service_token;
            this.countries = response.data.countries;
            this.zones = response.data.zones;
            this.sellers = response.data.sellers;
            this.all_departments = response.data.departments;
            this.all_provinces = response.data.provinces;
            this.all_districts = response.data.districts;
            this.identity_document_types = response.data.identity_document_types;
            this.locations = response.data.locations;
            this.person_types = response.data.person_types;
            this.discount_types = response.data.discount_types;
          }).finally(() => {
            if (this.api_service_token === false && this.config) {
              if (this.config.api_service_token !== void 0) {
                this.api_service_token = this.config.api_service_token;
              }
            }
          })
        ];
        if (!this.config || this.config.enable_consigned !== false) {
          requests.push(this.getConsigneds());
        }
        this.tables_promise = Promise.all(requests).catch((error) => {
          this.tables_promise = null;
          console.log(error);
        }).finally(() => {
          this.loading_tables = false;
        });
      }
      return this.tables_promise;
    },
    getConsigneds() {
      return this.$http.get(`/consigneds/data`).then((response) => {
        this.consigneds = response.data.data;
      }).catch((error) => {
      }).then(() => {
      });
    },
    forceCloseDialog() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    hasUnsavedChanges() {
      return JSON.stringify(this.form) !== this.originalForm;
    },
    // Busca en la ruta completa (departamento / provincia / distrito), sin mayúsculas ni tildes
    customFilterMethod(node, keyword) {
      const normalize = (value) => (value || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      return normalize(node.text || node.label).includes(normalize(keyword).trim());
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        type: this.type,
        credit_days: 0,
        identity_document_type_id: "6",
        number: "",
        name: null,
        trade_name: null,
        country_id: "PE",
        nationality_id: "PE",
        location_id: [],
        password: null,
        password_confirmation: null,
        address: null,
        telephone: null,
        condition: null,
        state: null,
        email: null,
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
        has_discount: false,
        discount_type: "01",
        is_agent_retention: false,
        discount_amount: 0,
        establishment_code: "0000"
      };
      this.updateEmail();
      this.resetEstablishments();
      this.ensureMainAddressRow();
      this.mainContactAtLoad = { phone: "", email: "" };
      this.originalForm = JSON.stringify(this.form);
    },
    async opened() {
      await this.ensureTables();
      if (this.external && this.input_person) {
        if (this.form.number.length === 8 || this.form.number.length === 11) {
          await this.$eventHub.$emit("enableClickSearch");
        }
      }
    },
    async create() {
      const tables = this.ensureTables();
      this.parent = 0;
      if (this.parentId !== void 0) {
        this.parent = this.parentId;
      }
      if (this.external) {
        if (this.document_type_id === "01") {
          this.form.identity_document_type_id = "6";
        }
        if (this.document_type_id === "03") {
          this.form.identity_document_type_id = "1";
        }
        if (this.input_person) {
          if (typeof this.input_person === "string") {
            this.form.name = this.input_person;
          } else {
            this.form.identity_document_type_id = this.input_person.identity_document_type_id ? this.input_person.identity_document_type_id : this.form.identity_document_type_id;
            this.form.number = this.input_person.number ? this.input_person.number : "";
          }
        }
      }
      if (this.type === "customers") {
        this.titleDialog = this.recordId ? "Editar Cliente" : "Nuevo Cliente";
        this.titleTabDialog = "Datos Básicos";
        this.typeDialog = "Tipo de cliente";
      }
      if (this.type === "suppliers") {
        this.titleDialog = this.recordId ? "Editar Proveedor" : "Nuevo Proveedor";
        this.titleTabDialog = "Datos del proveedor";
        this.typeDialog = "Tipo de proveedor";
      }
      this.isVariousClientsProtected = false;
      if (this.recordId) {
        await Promise.all([
          tables,
          this.$http.get(`/${this.resource}/record/${this.recordId}`)
        ]).then(([, response]) => {
          this.form = response.data.data;
          this.isVariousClientsProtected = this.isVariousClientsForm(this.form);
          if (response.data.data.contact == null) {
            this.form.contact = {
              full_name: null,
              phone: null
            };
          }
          this.form.location_id = this.normalizeAddressLocationId(
            this.form.location_id,
            this.form.department_id,
            this.form.province_id,
            this.form.district_id
          );
          this.normalizeFormAddresses();
          this.filterProvinces();
          this.filterDistricts();
        }).then(() => {
          this.updateEmail();
        });
      }
    },
    normalizeAddressLocationId(locationId, departmentId, provinceId, districtId) {
      const filtered = Array.isArray(locationId) ? locationId.filter((value) => value !== null && value !== "" && value !== void 0) : [];
      if (filtered.length === 3) {
        return filtered;
      }
      if (departmentId && provinceId && districtId) {
        return [departmentId, provinceId, districtId];
      }
      return [];
    },
    normalizeFormAddresses() {
      if (!Array.isArray(this.form.addresses)) {
        this.form.addresses = [];
        this.ensureMainAddressRow();
        this.rememberMainContact();
        return;
      }
      this.form.addresses = this.form.addresses.map((row) => ({
        ...row,
        location_id: this.normalizeAddressLocationId(
          row.location_id,
          row.department_id,
          row.province_id,
          row.district_id
        )
      }));
      this.ensureMainAddressRow();
      this.rememberMainContact();
    },
    // Teléfono/correo de la dirección principal al abrir la ficha: si el usuario los
    // borra, la persona también debe quedar sin ellos (Junior 31/12: no se podía
    // quitar el celular de un cliente, preferFilled lo reponía).
    rememberMainContact() {
      const row = (this.form.addresses || [])[0] || {};
      this.mainContactAtLoad = { phone: row.phone || "", email: row.email || "" };
    },
    buildDefaultAddressRow(main = false) {
      return {
        "id": null,
        "country_id": "PE",
        "location_id": [],
        "address": null,
        "email": null,
        "phone": null,
        "main": main,
        "establishment_code": main ? this.form.establishment_code || "0000" : "0000",
        "has_consigned": false,
        "consigned_id": null
      };
    },
    ensureMainAddressRow() {
      if (!Array.isArray(this.form.addresses))
        this.form.addresses = [];
      if (this.form.addresses.length > 0 && this.form.addresses[0].main === true)
        return;
      const existing = this.form.addresses.find((row) => row.main === true);
      if (existing) {
        this.moveMainAddressFirst(existing);
        return;
      }
      this.form.addresses.unshift({
        ...this.buildDefaultAddressRow(true),
        ...this.buildMainAddressPayload(),
        main: true
      });
    },
    syncMainAddressToForm() {
      const row = (this.form.addresses || [])[0];
      if (!row || row.main !== true)
        return;
      const rowLocation = Array.isArray(row.location_id) ? row.location_id : [];
      this.form.country_id = row.country_id || this.form.country_id || "PE";
      if (this.hasAddressValue(rowLocation)) {
        this.form.location_id = [...rowLocation];
      } else if (!this.hasAddressValue(this.form.location_id)) {
        this.form.location_id = [];
      }
      this.form.address = this.preferFilled(row.address, this.form.address);
      this.form.establishment_code = this.preferFilled(row.establishment_code, this.form.establishment_code);
      const atLoad = this.mainContactAtLoad || {};
      this.form.telephone = !this.hasAddressValue(row.phone) && this.hasAddressValue(atLoad.phone) ? null : this.preferFilled(row.phone, this.form.telephone);
      this.form.email = !this.hasAddressValue(row.email) && this.hasAddressValue(atLoad.email) ? null : this.preferFilled(row.email, this.form.email);
    },
    preferFilled(rowValue, formValue) {
      if (this.hasAddressValue(rowValue))
        return rowValue;
      return this.hasAddressValue(formValue) ? formValue : null;
    },
    isPersonWithOptionalAddress() {
      const typeId = String(this.form.identity_document_type_id ?? "");
      if (["1", "4", "7", "0"].includes(typeId))
        return true;
      const number = (this.form.number || "").toString().trim();
      return typeId === "6" && number.startsWith("10");
    },
    isEmptyAddressRow(row) {
      if (!row)
        return true;
      if (row.id)
        return false;
      return !this.hasAddressValue(row.address) && !this.hasAddressValue(row.phone) && !this.hasAddressValue(row.email) && !this.hasAddressValue(row.location_id);
    },
    hasAddressValue(value) {
      if (value === null || value === void 0)
        return false;
      if (Array.isArray(value))
        return value.length > 0 && value.every((item) => item);
      if (typeof value === "string")
        return value.trim() !== "";
      return true;
    },
    onlyFilledValues(source) {
      const filled = {};
      Object.keys(source).forEach((key) => {
        if (this.hasAddressValue(source[key]))
          filled[key] = source[key];
      });
      return filled;
    },
    buildMainAddressPayload(overrides = {}) {
      return this.onlyFilledValues({
        address: this.form.address,
        location_id: this.form.location_id,
        phone: this.form.telephone,
        email: this.form.email,
        country_id: this.form.country_id,
        establishment_code: this.form.establishment_code,
        ...this.onlyFilledValues(overrides)
      });
    },
    findMainAddressRow(payload) {
      const rows = this.form.addresses;
      const normalize = (value) => (value || "").toString().trim().toLowerCase();
      return rows.find((row) => row.main === true) || rows.find((row) => normalize(row.address) === normalize(payload.address)) || null;
    },
    upsertMainAddress(overrides = {}) {
      if (!Array.isArray(this.form.addresses))
        this.form.addresses = [];
      const payload = this.buildMainAddressPayload(overrides);
      if (!this.hasAddressValue(payload.address))
        return;
      const existing = this.findMainAddressRow(payload);
      if (existing) {
        Object.keys(payload).forEach((key) => this.$set(existing, key, payload[key]));
        this.$set(existing, "main", true);
        this.moveMainAddressFirst(existing);
        return;
      }
      const country_id = payload.country_id || "PE";
      const location_id = payload.location_id || [];
      if (country_id === "PE" && (location_id.length !== 3 || !location_id.every((item) => item)))
        return;
      this.form.addresses.unshift({
        "id": null,
        "country_id": "PE",
        "location_id": [],
        "address": null,
        "email": null,
        "phone": null,
        "main": true,
        "establishment_code": "0000",
        "has_consigned": false,
        "consigned_id": null,
        ...payload
      });
    },
    moveMainAddressFirst(row) {
      const index = this.form.addresses.indexOf(row);
      if (index <= 0)
        return;
      this.form.addresses.splice(index, 1);
      this.form.addresses.unshift(row);
    },
    clickAddAddress() {
      this.form.addresses.push(this.buildDefaultAddressRow(false));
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
          let tem = _.find(this.form.optional_email, { "email": email });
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
        this.form.optional_email.push(
          { email }
        );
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
    isVariousClientsForm(form) {
      if (!form || this.type !== "customers") {
        return false;
      }
      return String(form.identity_document_type_id) === "0" && String(form.number) === "99999999";
    },
    async submit() {
      if (this.isVariousClientsProtected) {
        return this.$message.warning("Clientes - Varios es un registro del sistema y no se puede editar.");
      }
      let val_digits = await this.validateDigits();
      if (!val_digits.success) {
        return this.$message.error(val_digits.message);
      }
      if (!this.config || !this.config.enable_discount_by_customer) {
        this.form.has_discount = false;
      }
      if (!this.form.has_discount) {
        this.form.discount_type = "01";
        this.form.discount_amount = 0;
      }
      this.upsertMainAddress();
      const requires_address = !this.isPersonWithOptionalAddress();
      if (requires_address) {
        if (!this.hasAddressValue(this.form.address)) {
          return this.$message.error("Falta registrar la dirección principal");
        }
        const main_location_id = this.form.location_id || [];
        if (this.form.country_id === "PE" && (main_location_id.length !== 3 || !main_location_id.every((value) => value))) {
          return this.$message.error("Falta registrar el ubigeo en la Dirección principal");
        }
      }
      let hasErrorInAdditionalAddresses = false;
      let addressWithError = null;
      if (requires_address && this.form.addresses && this.form.addresses.length > 0) {
        for (let i = 0; i < this.form.addresses.length; i++) {
          const address = this.form.addresses[i];
          if (this.isEmptyAddressRow(address))
            continue;
          if (address.country_id === "PE" && (!address.location_id || address.location_id.length !== 3 || !address.location_id.every((value) => value))) {
            hasErrorInAdditionalAddresses = true;
            addressWithError = i;
            break;
          }
        }
      }
      if (hasErrorInAdditionalAddresses) {
        const label = addressWithError === 0 ? "la Dirección principal" : `la Dirección secundaria #${addressWithError}`;
        return this.$message.error(`Falta registrar el ubigeo en ${label}`);
      }
      this.loading_submit = true;
      this.form.parent_id = parseInt(this.parent);
      const payload = {
        ...this.form,
        addresses: (this.form.addresses || []).filter((row) => !this.isEmptyAddressRow(row))
      };
      await this.$http.post(`/${this.resource}`, payload).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.external) {
            this.$eventHub.$emit("reloadDataPersons", response.data.id);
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
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    changeIdentityDocType() {
      this.recordId == null ? this.setDataDefaultCustomer() : null;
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
    close() {
      this.$eventHub.$emit("initInputPerson");
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    searchNumber(data) {
      this.resetEstablishments();
      this.form.name = data.name;
      if (data.trade_name)
        this.form.trade_name = data.trade_name;
      this.form.location_id = data.location_id;
      this.form.address = data.address;
      this.form.condition = data.condition;
      this.form.state = data.state;
      this.form.is_agent_retention = data.is_agent_retention;
      this.setPrincipalFromRuc(data);
      this.upsertMainAddress({ phone: data.telefono });
    },
    clickRemoveAddress(index) {
      this.form.addresses.splice(index, 1);
    },
    resetEstablishments() {
      this.establishments = [];
      this.principal_establishment_code = null;
      this.loading_establishments = false;
    },
    isEstablishmentRegistered(code) {
      if (!this.recordId)
        return false;
      if (this.form.establishment_code && this.form.establishment_code === code)
        return true;
      return (this.form.addresses || []).some((a) => a.id && a.establishment_code === code);
    },
    setPrincipalFromRuc(data) {
      const location_id = Array.isArray(data.location_id) ? data.location_id : [];
      const code = this.form.establishment_code || "0000";
      const has_address = !!data.address && location_id.length === 3;
      const row = {
        codigo: code,
        tipo: "Domicilio Fiscal",
        direccion: data.address || null,
        direccion_completa: data.address || null,
        location_id,
        has_address,
        is_ruc_principal: true,
        selected: true,
        registered: this.isEstablishmentRegistered(code)
      };
      this.establishments = [row];
      this.principal_establishment_code = code;
      this.syncAddressesFromEstablishments();
    },
    mapApiEstablishment(item) {
      const direccion = (item.direccion || "").trim();
      const ubigeo = Array.isArray(item.ubigeo) ? item.ubigeo : [];
      const location_id = ubigeo.length === 3 ? ubigeo : [];
      const has_address = direccion !== "" && direccion !== "-" && location_id.length === 3;
      return {
        codigo: item.codigo || null,
        tipo: item.tipo_de_establecimiento || null,
        direccion: has_address ? direccion : null,
        location_id,
        has_address,
        selected: false,
        registered: this.isEstablishmentRegistered(item.codigo)
      };
    },
    async consultEstablishments() {
      if (!this.form.number || this.form.number.length !== 11) {
        return this.$message.error("Ingresar un RUC válido de 11 dígitos");
      }
      this.loading_establishments = true;
      try {
        const response = await this.$http.get(`/service/ruc-establecimientos/${this.form.number}`);
        if (response.data.success) {
          const anexos = response.data.data || [];
          const rucPrincipal = this.establishments.find((e) => e.is_ruc_principal);
          const merged = [];
          if (rucPrincipal)
            merged.push(rucPrincipal);
          anexos.forEach((item) => {
            const est = this.mapApiEstablishment(item);
            if (merged.some((m) => m.codigo === est.codigo))
              return;
            merged.push(est);
          });
          if (merged.length === 0) {
            return this.$message.info("No se encontraron establecimientos para este RUC");
          }
          this.establishments = merged;
          const principal = merged.find((e) => e.is_ruc_principal && e.has_address && !e.registered) || merged.find((e) => e.has_address && !e.registered) || merged.find((e) => e.has_address) || merged[0];
          this.principal_establishment_code = principal ? principal.codigo : null;
          this.selectOnlyPrincipal();
        } else {
          this.$message.info(response.data.message || "No se encontraron establecimientos anexos");
        }
      } catch (error) {
        console.log(error);
        this.$message.error("Error al consultar los establecimientos");
      } finally {
        this.loading_establishments = false;
      }
    },
    selectOnlyPrincipal() {
      this.establishments.forEach((e) => {
        e.selected = e.codigo === this.principal_establishment_code;
      });
      this.syncAddressesFromEstablishments();
    },
    selectAllEstablishments() {
      this.establishments.forEach((e) => {
        e.selected = e.has_address && !e.registered;
      });
      const principal = this.establishments.find((e) => e.codigo === this.principal_establishment_code);
      if (principal)
        principal.selected = true;
      this.syncAddressesFromEstablishments();
    },
    onToggleEstablishment(est) {
      if (est.codigo === this.principal_establishment_code && !est.selected) {
        est.selected = true;
        return;
      }
      this.syncAddressesFromEstablishments();
    },
    setAsPrincipal(est) {
      if (!est.has_address || est.registered)
        return;
      this.principal_establishment_code = est.codigo;
      est.selected = true;
      this.syncAddressesFromEstablishments();
    },
    buildAddressFromEstablishment(est, main) {
      return {
        id: null,
        country_id: "PE",
        location_id: est.location_id,
        address: est.direccion,
        email: null,
        phone: null,
        main,
        establishment_code: est.codigo,
        has_consigned: false,
        consigned_id: null,
        from_sunat_establishment: true
      };
    },
    syncAddressesFromEstablishments() {
      const principal = this.establishments.find((e) => e.codigo === this.principal_establishment_code);
      if (principal) {
        this.form.address = principal.direccion;
        this.form.location_id = principal.location_id;
        this.form.establishment_code = principal.codigo;
      }
      const preserved = (this.form.addresses || []).filter((a) => !a.from_sunat_establishment);
      const secondary = this.establishments.filter((e) => e.selected && e.codigo !== this.principal_establishment_code && e.has_address && !e.registered).map((e) => this.buildAddressFromEstablishment(e, false));
      this.form.addresses = [...preserved, ...secondary];
      this.ensureMainAddressRow();
      this.upsertMainAddress();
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
    },
    handleCountryChange(row, index) {
      if (row.country_id !== "PE" && row.location_id && row.location_id.length > 0) {
        this.$set(this.form.addresses[index], "location_id", []);
      }
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": true, "custom-class": "tour-person-form", "close-on-press-escape": false }, on: { "open": _vm.create, "opened": _vm.opened, "close": _vm.handleCloseDialog } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_tables, expression: "loading_tables" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(_vm._s(_vm.titleTabDialog))]), _c("div", { staticClass: "row mb-3 section-header section-header-first" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Identificación")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos de documento y nombre del " + _vm._s(_vm.personLabel))])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "dusk": "identity_document_type_id", "filterable": "", "popper-class": "el-select-identity_document_type" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nacionalidad")]), _c("el-select", { attrs: { "dusk": "country_id", "filterable": "" }, model: { value: _vm.form.nationality_id, callback: function($$v) {
    _vm.$set(_vm.form, "nationality_id", $$v);
  }, expression: "form.nationality_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Datos generales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Nombre y datos comerciales del " + _vm._s(_vm.personLabel))])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.trade_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre comercial")]), _c("el-input", { attrs: { "dusk": "trade_name" }, model: { value: _vm.form.trade_name, callback: function($$v) {
    _vm.$set(_vm.form, "trade_name", $$v);
  }, expression: "form.trade_name" } }), _vm.errors.trade_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.trade_name[0]) } }) : _vm._e()], 1)])]), _vm.canQueryEstablishments ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-12 text-end" }, [_c("el-button", { staticClass: "btn-query-establishments", attrs: { "icon": "el-icon-office-building", "size": "small", "loading": _vm.loading_establishments }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.consultEstablishments.apply(null, arguments);
  } } }, [_vm._v(" Consultar establecimientos ")])], 1)]) : _vm._e(), _vm.establishments.length > 0 ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "establishments-panel" }, [_c("div", { staticClass: "establishments-head" }, [_c("div", { staticClass: "establishments-title" }, [_vm._v(" Establecimientos "), _c("el-tag", { attrs: { "size": "mini", "type": "success" } }, [_vm._v(_vm._s(_vm.establishments.length) + " encontrados")])], 1), _c("div", { staticClass: "establishments-presets" }, [_c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.selectAllEstablishments.apply(null, arguments);
  } } }, [_vm._v("Todas")]), _c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.selectOnlyPrincipal.apply(null, arguments);
  } } }, [_vm._v("Solo principal")])], 1)]), _c("div", { staticClass: "establishments-rows" }, _vm._l(_vm.establishments, function(est) {
    return _c("div", { key: est.codigo, staticClass: "establishment-row", class: { "is-dim": !est.has_address || est.registered } }, [_c("el-checkbox", { attrs: { "disabled": !est.has_address || est.registered || est.codigo === _vm.principal_establishment_code }, on: { "change": function($event) {
      return _vm.onToggleEstablishment(est);
    } }, model: { value: est.selected, callback: function($$v) {
      _vm.$set(est, "selected", $$v);
    }, expression: "est.selected" } }), _c("span", { staticClass: "est-badge", class: est.codigo === _vm.principal_establishment_code ? "principal" : "sucursal" }, [_vm._v(" " + _vm._s(est.codigo === _vm.principal_establishment_code ? "Principal" : "Sucursal") + " ")]), _c("span", { staticClass: "est-addr", class: { "warn": !est.has_address } }, [_vm._v(" " + _vm._s(est.direccion || "Sin dirección registrada") + " ")]), est.registered ? _c("el-tag", { staticClass: "est-registered", attrs: { "size": "mini", "type": "info" } }, [_vm._v("Registrado")]) : _vm._e(), _c("el-tooltip", { attrs: { "content": est.codigo === _vm.principal_establishment_code ? "Dirección principal" : "Marcar como principal", "placement": "top" } }, [_c("el-switch", { staticClass: "est-switch", attrs: { "value": est.codigo === _vm.principal_establishment_code, "disabled": !est.has_address || est.registered || est.codigo === _vm.principal_establishment_code }, on: { "change": function($event) {
      return _vm.setAsPrincipal(est);
    } } })], 1), _c("span", { staticClass: "est-code" }, [_vm._v("N° " + _vm._s(est.codigo))])], 1);
  }), 0), _c("div", { staticClass: "establishments-note", domProps: { "innerHTML": _vm._s(_vm.establishmentsNote) } })])])]) : _vm._e(), _c("div", { staticClass: "row mt-3" }, [_vm.form.state ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado del Contribuyente")]), _vm.form.state == "ACTIVO" ? [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.state}`, "show-icon": "", "type": "success" } })] : [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.state}`, "show-icon": "", "type": "error" } })]], 2)]) : _vm._e(), _vm.form.condition ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición del Contribuyente")]), _vm.form.condition == "HABIDO" ? [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.condition}`, "show-icon": "", "type": "success" } })] : [_c("el-alert", { attrs: { "closable": false, "title": `${_vm.form.condition}`, "show-icon": "", "type": "error" } })]], 2)]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Dirección "), _vm.addressesBadgeCount > 0 ? _c("span", { staticClass: "tab-count-badge" }, [_vm._v(_vm._s(_vm.addressesBadgeCount))]) : _vm._e()]), _vm.show_main_address_fields ? [_c("div", { staticClass: "row mb-3 section-header section-header-first" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Dirección principal")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos de ubicación, país, ubigeo y dirección de contacto")])])]), _c("div", { staticClass: "subsection-panel" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 mb-2" }, [_c("h6", { staticClass: "section-subtitle-sm" }, [_vm._v("Ubicación")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.country_id, callback: function($$v) {
    _vm.$set(_vm.form, "country_id", $$v);
  }, expression: "form.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-9" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ubigeo "), _vm.form.country_id === "PE" && !_vm.isPersonWithOptionalAddress() ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-cascader", { attrs: { "clearable": true, "options": _vm.locations, "filterable": "", "disabled": _vm.form.country_id !== "PE", "filter-method": _vm.customFilterMethod }, model: { value: _vm.form.location_id, callback: function($$v) {
    _vm.$set(_vm.form, "location_id", $$v);
  }, expression: "form.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e(), _vm.form.country_id === "PE" && !_vm.isPersonWithOptionalAddress() ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Campo obligatorio ")]) : _vm.form.country_id === "PE" ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Opcional ")]) : _vm._e(), _vm.form.country_id !== "PE" ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Ubigeo solo disponible para Perú ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { attrs: { "dusk": "address" }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursal")]), _c("el-input", { attrs: { "dusk": "establishment_code" }, model: { value: _vm.form.establishment_code, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_code", $$v);
  }, expression: "form.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-12 mb-2" }, [_c("h6", { staticClass: "section-subtitle-sm" }, [_vm._v("Detalles de dirección")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { attrs: { "dusk": "telephone" }, model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { attrs: { "dusk": "email" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correos opcionales ")]), _c("el-input", { attrs: { "dusk": "email" }, on: { "change": function($event) {
    return _vm.checkEmail();
  } }, model: { value: _vm.temp_email, callback: function($$v) {
    _vm.temp_email = $$v;
  }, expression: "temp_email" } }), _vm.temp_email != null && _vm.temp_email.length > 1 && _vm.checkEmail() == true ? _c("el-button", { attrs: { "icon": "el-icon-plus", "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddMail();
  } } }, [_vm._v(" Agregar Correo ")]) : _vm._e(), _vm.temp_optional_email !== void 0 && _vm.temp_optional_email.length > 0 ? _c("label", { staticClass: "control-label" }, _vm._l(_vm.temp_optional_email, function(mail) {
    return _c("el-tag", { key: mail.email, attrs: { "closable": true, "type": "success" }, on: { "close": function($event) {
      return _vm.removeEmail(mail);
    } } }, [_vm._v(" " + _vm._s(mail.email) + " ")]);
  }), 1) : _vm._e(), _vm.errors.temp_email && _vm.errors.temp_email.length > 0 ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.temp_email) } }) : _vm._e(), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])])])] : _vm._e(), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Direcciones")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("La primera es la dirección principal; puede agregar una o varias secundarias")])])]), _c("div", { staticClass: "row mt-1" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("el-button", { staticClass: "btn-add-address", attrs: { "icon": "el-icon-plus", "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAddress();
  } } }, [_vm._v(" Agregar dirección ")])], 1)]), _vm._l(_vm.form.addresses, function(row, index) {
    return _c("div", { key: "person-address-" + index, staticClass: "address-card" }, [_c("div", { staticClass: "address-card__header" }, [_c("span", { staticClass: "address-card__title" }, [index === 0 ? [_vm._v("Dirección principal")] : [_vm._v("Dirección secundaria #" + _vm._s(index))]], 2), index !== 0 ? _c("el-button", { staticClass: "address-card__remove", attrs: { "type": "danger", "plain": "", "icon": "el-icon-delete", "size": "mini" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAddress(index);
    } } }, [_vm._v(" Eliminar dirección ")]) : _vm._e()], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
      return _vm.handleCountryChange(row, index);
    } }, model: { value: row.country_id, callback: function($$v) {
      _vm.$set(row, "country_id", $$v);
    }, expression: "row.country_id" } }, _vm._l(_vm.countries, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ubigeo "), row.country_id === "PE" && !_vm.isPersonWithOptionalAddress() ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-cascader", { key: `address-ubigeo-${index}-${_vm.locations.length}`, attrs: { "clearable": true, "options": _vm.locations, "disabled": row.country_id !== "PE", "filterable": "", "filter-method": _vm.customFilterMethod }, model: { value: row.location_id, callback: function($$v) {
      _vm.$set(row, "location_id", $$v);
    }, expression: "row.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e(), row.country_id === "PE" && !_vm.isPersonWithOptionalAddress() ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Campo obligatorio ")]) : row.country_id === "PE" ? _c("small", { staticClass: "text-muted" }, [_vm._v(" Opcional ")]) : _c("small", { staticClass: "text-muted" }, [_vm._v(" Ubigeo solo disponible para Perú ")])], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: row.address, callback: function($$v) {
      _vm.$set(row, "address", $$v);
    }, expression: "row.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursal")]), _c("el-input", { model: { value: row.establishment_code, callback: function($$v) {
      _vm.$set(row, "establishment_code", $$v);
    }, expression: "row.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.phone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: row.phone, callback: function($$v) {
      _vm.$set(row, "phone", $$v);
    }, expression: "row.phone" } }), _vm.errors.phone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.phone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { model: { value: row.email, callback: function($$v) {
      _vm.$set(row, "email", $$v);
    }, expression: "row.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _vm.config && _vm.config.enable_consigned ? _c("div", { staticClass: "col-md-6 center-el-checkbox" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_consigned } }, [_c("el-checkbox", { model: { value: row.has_consigned, callback: function($$v) {
      _vm.$set(row, "has_consigned", $$v);
    }, expression: "row.has_consigned" } }, [_vm._v("¿Agregar consignado?")]), _c("br"), _vm.errors.has_consigned ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_consigned[0]) } }) : _vm._e()], 1)]) : _vm._e(), row.has_consigned && _vm.config && _vm.config.enable_consigned ? _c("div", { staticClass: "col-12 col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.consigned_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Consignado "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      _vm.showDialogConsignedForm = true;
    } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { staticClass: "w-100", attrs: { "filterable": "", "placeholder": "Seleccionar consignado" }, model: { value: row.consigned_id, callback: function($$v) {
      _vm.$set(row, "consigned_id", $$v);
    }, expression: "row.consigned_id" } }, _vm._l(_vm.consigneds, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
    }), 1), _vm.errors.consigned_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.consigned_id[0]) } }) : _vm._e()], 1)]) : _vm._e()])]);
  })], 2), _c("el-tab-pane", { attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Contacto")]), _c("div", { staticClass: "row mb-3 section-header section-header-first" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Contacto")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Información de persona de contacto y canales de comunicación")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contact } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre y Apellido")]), _c("el-input", { model: { value: _vm.form.contact.full_name, callback: function($$v) {
    _vm.$set(_vm.form.contact, "full_name", $$v);
  }, expression: "form.contact.full_name" } }), _vm.errors.contact ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contact[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.website } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sitio Web")]), _c("el-input", { model: { value: _vm.form.website, callback: function($$v) {
    _vm.$set(_vm.form, "website", $$v);
  }, expression: "form.website" } }), _vm.errors.website ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.website[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contact } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: _vm.form.contact.phone, callback: function($$v) {
    _vm.$set(_vm.form.contact, "phone", $$v);
  }, expression: "form.contact.phone" } }), _vm.errors.contact ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contact[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group contact-observation", class: { "has-danger": _vm.errors.observation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "type": "textarea", "rows": 8 }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } }), _vm.errors.observation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observation[0]) } }) : _vm._e()], 1)])])]), _c("el-tab-pane", { attrs: { "name": "fourth" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Avanzado")]), _c("div", { staticClass: "row mb-3 section-header section-header-first" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Crédito y Facturación")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Configuraciones de días de crédito y condiciones especiales")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.credit_days } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Días de crédito")]), _c("el-input-number", { attrs: { "controls": false, "min": 0, "precision": 0 }, model: { value: _vm.form.credit_days, callback: function($$v) {
    _vm.$set(_vm.form, "credit_days", $$v);
  }, expression: "form.credit_days" } }), _vm.errors.credit_days ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.credit_days[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Clasificación")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Tipo de " + _vm._s(_vm.personLabel) + " y agente de retención")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.person_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.typeDialog))]), _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.person_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_type_id", $$v);
  }, expression: "form.person_type_id" } }, _vm._l(_vm.person_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.person_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.person_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 center-el-checkbox" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.is_agent_retention } }, [_c("el-checkbox", { model: { value: _vm.form.is_agent_retention, callback: function($$v) {
    _vm.$set(_vm.form, "is_agent_retention", $$v);
  }, expression: "form.is_agent_retention" } }, [_vm._v("Es agente de retención")]), _c("br"), _vm.errors.is_agent_retention ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.is_agent_retention[0]) } }) : _vm._e()], 1)]), _vm.type === "suppliers" ? _c("div", { staticClass: "col-md-4 center-el-checkbox" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_agent } }, [_c("el-checkbox", { model: { value: _vm.form.perception_agent, callback: function($$v) {
    _vm.$set(_vm.form, "perception_agent", $$v);
  }, expression: "form.perception_agent" } }, [_vm._v("Es agente de percepción")]), _c("br"), _vm.errors.perception_agent ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_agent[0]) } }) : _vm._e()], 1)]) : _vm._e()]), _vm.form.perception_agent && _vm.type === "suppliers" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje de percepción")]), _c("el-input", { model: { value: _vm.form.percentage_perception, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_perception", $$v);
  }, expression: "form.percentage_perception" } })], 1)])]) : _vm._e(), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Identificadores")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Códigos internos y de barra para integraciones")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código interno")]), _c("el-input", { model: { value: _vm.form.internal_code, callback: function($$v) {
    _vm.$set(_vm.form, "internal_code", $$v);
  }, expression: "form.internal_code" } }), _vm.errors.internal_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.barcode } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barra")]), _c("el-input", { model: { value: _vm.form.barcode, callback: function($$v) {
    _vm.$set(_vm.form, "barcode", $$v);
  }, expression: "form.barcode" } }), _vm.errors.barcode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.barcode[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Vendedor asignado")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.form.seller_id, callback: function($$v) {
    _vm.$set(_vm.form, "seller_id", $$v);
  }, expression: "form.seller_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } }, [_vm._v(_vm._s(option.name))]);
  }), 1)], 1)])]), _c("div", { staticClass: "row mt-3 section-header" }, [_c("div", { staticClass: "col-12" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Acceso al portal")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Credenciales de usuario (solo clientes)")])])]), _c("div", { staticClass: "row" }, [_vm.type === "customers" ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña "), _vm.config_regex_password_user ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("FORMATO DE CONTRASEÑA")]), _c("br"), _c("br"), _vm._v(" La contraseña debe contener al menos una letra minúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos una letra mayúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos un dígito."), _c("br"), _vm._v(" La contraseña debe contener al menos un carácter especial [@.$!%*#?&-]."), _c("br")])]) : _vm._e()], 1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.type === "customers" ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_confirmation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Confirmar contraseña")]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password_confirmation, callback: function($$v) {
    _vm.$set(_vm.form, "password_confirmation", $$v);
  }, expression: "form.password_confirmation" } }), _vm.errors.password_confirmation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_confirmation[0]) } }) : _vm._e()], 1)]) : _vm._e()])])], 1)], 1), _vm.isVariousClientsProtected ? _c("el-alert", { staticClass: "mb-3", attrs: { "type": "info", "closable": false, "title": "Clientes - Varios es un registro por defecto del sistema y no se puede editar." } }) : _vm._e()], 1), _vm.consigned_form_rendered ? _c("consigned-form", { attrs: { "recordId": _vm.recordId, "showDialog": _vm.showDialogConsignedForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogConsignedForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogConsignedForm = $event;
  } } }) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.handleCloseDialog();
  } } }, [_vm._v("Cancelar")]), !_vm.isVariousClientsProtected ? _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")]) : _vm._e()], 1)], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "469ce0ae",
  null,
  null
);
const PersonForm = __component__.exports;
export {
  PersonForm as default
};
