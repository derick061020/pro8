import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
const _sfc_main$3 = {
  // mixins: [serviceNumber],
  props: ["showDialog", "identity_document_types", "api_service_token", "sexs", "civil_status"],
  data() {
    return {
      titleDialog: "Nuevo Huesped",
      form: {},
      errors: {},
      loading_submit: false,
      resource: "bussiness_turns"
    };
  },
  computed: {
    maxLength: function() {
      if (this.identity_document_type_id === "1") {
        return 8;
      } else {
        return 12;
      }
    }
  },
  async created() {
  },
  methods: {
    create() {
      this.initForm();
    },
    initForm() {
      this.form = {
        identity_document_type_id: "1",
        number: "",
        name: null,
        sex: null,
        ocupation: null,
        age: null,
        civil_status: null,
        nacionality: null,
        origin: null
      };
    },
    async submit() {
      await this.$http.post(`/${this.resource}/validate_hotel_guest`, this.form).then((response) => {
        if (response.data.success) {
          this.$emit("addRowGuest", this.form);
          this.close();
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
    searchCustomer() {
      this.searchServiceNumberByType();
    },
    async searchServiceNumberByType() {
      if (this.form.number === "") {
        this.$message.error("Ingresar el número a buscar");
        return;
      }
      let identity_document_type_name = "";
      if (this.form.identity_document_type_id === "1") {
        identity_document_type_name = "dni";
      }
      this.loading_search = true;
      let response = await this.$http.get(`/services/${identity_document_type_name}/${this.form.number}`);
      if (response.data.success) {
        console.log(response);
        let data = response.data.data;
        this.form.name = data.name;
        this.form.sex = data.sex == "Masculino" ? "M" : "F";
      } else {
        this.$message.error(response.data.message);
      }
      this.loading_search = false;
    },
    searchNumber(data) {
      if (data) {
        this.form.name = data.nombre_completo;
        this.form.sex = data.sexo == "MASCULINO" ? "M" : "F";
      }
    },
    close() {
      this.errors = {};
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$3 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "filterable": "", "popper-class": "el-select-identity_document_type", "dusk": "identity_document_type_id" }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombres y Apellidos")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sex } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sexo")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.sex, callback: function($$v) {
    _vm.$set(_vm.form, "sex", $$v);
  }, expression: "form.sex" } }, _vm._l(_vm.sexs, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.sex ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sex[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ocupation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ocupación")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.ocupation, callback: function($$v) {
    _vm.$set(_vm.form, "ocupation", $$v);
  }, expression: "form.ocupation" } }), _vm.errors.ocupation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ocupation[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.age } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Edad")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.age, callback: function($$v) {
    _vm.$set(_vm.form, "age", $$v);
  }, expression: "form.age" } }), _vm.errors.age ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.age[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.civil_status } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado civil")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.civil_status, callback: function($$v) {
    _vm.$set(_vm.form, "civil_status", $$v);
  }, expression: "form.civil_status" } }, _vm._l(_vm.civil_status, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.civil_status ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.civil_status[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.nacionality } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nacionalidad")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.nacionality, callback: function($$v) {
    _vm.$set(_vm.form, "nacionality", $$v);
  }, expression: "form.nacionality" } }), _vm.errors.nacionality ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.nacionality[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Procedencia")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.origin, callback: function($$v) {
    _vm.$set(_vm.form, "origin", $$v);
  }, expression: "form.origin" } }), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const Guest = __component__$3.exports;
const _sfc_main$2 = {
  // mixins: [serviceNumber],
  components: { Guest },
  props: ["showDialog", "hotel"],
  data() {
    return {
      titleDialog: "Datos personales para reserva de hospedaje",
      loading_submit: false,
      errors: {},
      resource: "bussiness_turns",
      company: {},
      configuration: {},
      identity_document_types: [],
      api_service_token: false,
      sexs: [],
      civil_status: [],
      cards_brand: [],
      room_types: [],
      name: null,
      identity_document_type_id: "1",
      sex: null,
      loading_search: false,
      showDialogGuest: false,
      guests: []
    };
  },
  computed: {
    maxLength: function() {
      if (this.identity_document_type_id === "1") {
        return 8;
      } else {
        return 12;
      }
    }
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.identity_document_types = response.data.identity_document_types;
      this.api_service_token = response.data.api_service_token;
      this.sexs = response.data.sexs;
      this.civil_status = response.data.civil_status;
      this.room_types = response.data.room_types;
    });
  },
  methods: {
    initVars() {
      this.name = null;
      this.identity_document_type_id = "1";
      this.sex = null;
    },
    create() {
      if (_.isEmpty(this.hotel)) {
        this.initVars();
      }
    },
    async submit() {
      this.hotel.name = this.name;
      this.hotel.sex = this.sex;
      this.hotel.identity_document_type_id = this.identity_document_type_id;
      this.hotel.guests = JSON.stringify(this.guests);
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/validate_hotel`, this.hotel).then((response) => {
        if (response.data.success) {
          this.$emit("addDocumentHotel", this.hotel);
          this.close(false);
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
    close(flag) {
      if (flag)
        this.$emit("addDocumentHotel", {});
      this.errors = {};
      this.$emit("update:showDialog", false);
    },
    searchCustomer() {
      this.searchServiceNumberByType();
    },
    async searchServiceNumberByType() {
      if (this.hotel.number === "") {
        this.$message.error("Ingresar el número a buscar");
        return;
      }
      let identity_document_type_name = "";
      if (this.identity_document_type_id === "1") {
        identity_document_type_name = "dni";
      }
      this.loading_search = true;
      let response = await this.$http.get(`/services/${identity_document_type_name}/${this.hotel.number}`);
      if (response.data.success) {
        let data = response.data.data;
        this.name = data.name;
        this.sex = data.sex == "Masculino" ? "M" : "F";
      } else {
        this.$message.error(response.data.message);
      }
      this.loading_search = false;
    },
    searchNumber(data) {
      if (data) {
        this.name = data.nombre_completo;
        this.sex = data.sexo == "MASCULINO" ? "M" : "F";
      }
    },
    addRowGuest(row) {
      this.guests.push(row);
    },
    clickCancelGuest(index) {
      this.guests.splice(index, 1);
    }
  }
};
var _sfc_render$2 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "filterable": "", "popper-class": "el-select-identity_document_type", "dusk": "identity_document_type_id" }, model: { value: _vm.identity_document_type_id, callback: function($$v) {
    _vm.identity_document_type_id = $$v;
  }, expression: "identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.hotel.number, callback: function($$v) {
    _vm.$set(_vm.hotel, "number", $$v);
  }, expression: "hotel.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombres y Apellidos")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.name, callback: function($$v) {
    _vm.name = $$v;
  }, expression: "name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sex } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sexo")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.sex, callback: function($$v) {
    _vm.sex = $$v;
  }, expression: "sex" } }, _vm._l(_vm.sexs, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.sex ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sex[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ocupation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ocupación")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.hotel.ocupation, callback: function($$v) {
    _vm.$set(_vm.hotel, "ocupation", $$v);
  }, expression: "hotel.ocupation" } }), _vm.errors.ocupation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ocupation[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.age } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Edad")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.hotel.age, callback: function($$v) {
    _vm.$set(_vm.hotel, "age", $$v);
  }, expression: "hotel.age" } }), _vm.errors.age ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.age[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.civil_status } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado civil")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.hotel.civil_status, callback: function($$v) {
    _vm.$set(_vm.hotel, "civil_status", $$v);
  }, expression: "hotel.civil_status" } }, _vm._l(_vm.civil_status, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.civil_status ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.civil_status[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.room_type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo habitación")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.hotel.room_type, callback: function($$v) {
    _vm.$set(_vm.hotel, "room_type", $$v);
  }, expression: "hotel.room_type" } }, _vm._l(_vm.room_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.room_type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.room_type[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.room_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Habitación")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.hotel.room_number, callback: function($$v) {
    _vm.$set(_vm.hotel, "room_number", $$v);
  }, expression: "hotel.room_number" } }), _vm.errors.room_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.room_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.nacionality } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nacionalidad")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.hotel.nacionality, callback: function($$v) {
    _vm.$set(_vm.hotel, "nacionality", $$v);
  }, expression: "hotel.nacionality" } }), _vm.errors.nacionality ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.nacionality[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Procedencia")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.hotel.origin, callback: function($$v) {
    _vm.$set(_vm.hotel, "origin", $$v);
  }, expression: "hotel.origin" } }), _vm.errors.origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_entry } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha Ingreso")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.hotel.date_entry, callback: function($$v) {
    _vm.$set(_vm.hotel, "date_entry", $$v);
  }, expression: "hotel.date_entry" } }), _vm.errors.date_entry ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_entry[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_entry } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora Ingreso")]), _c("el-time-picker", { attrs: { "value-format": "HH:mm:ss" }, model: { value: _vm.hotel.time_entry, callback: function($$v) {
    _vm.$set(_vm.hotel, "time_entry", $$v);
  }, expression: "hotel.time_entry" } }), _vm.errors.time_entry ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_entry[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_exit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha Salida")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.hotel.date_exit, callback: function($$v) {
    _vm.$set(_vm.hotel, "date_exit", $$v);
  }, expression: "hotel.date_exit" } }), _vm.errors.date_exit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_exit[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.time_exit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora Salida")]), _c("el-time-picker", { attrs: { "value-format": "HH:mm:ss" }, model: { value: _vm.hotel.time_exit, callback: function($$v) {
    _vm.$set(_vm.hotel, "time_exit", $$v);
  }, expression: "hotel.time_exit" } }), _vm.errors.time_exit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_exit[0]) } }) : _vm._e()], 1)])]), _vm._v(" "), _c("br"), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("table", { attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_c("th", [_vm._v("Tipo Doc. ")]), _c("th", [_vm._v("Número ")]), _c("th", [_vm._v("Nombres ")]), _c("th", [_vm._v("Sexo ")]), _c("th", [_vm._v("Ocupación ")]), _c("th", [_vm._v("Origen ")]), _c("th", { attrs: { "width": "15%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogGuest = true;
  } } }, [_vm._v("[+ Agregar hueped]")])])])]), _c("tbody", _vm._l(_vm.guests, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", [_vm._v(_vm._s(row.identity_document_type_id))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.sex))]), _c("td", [_vm._v(_vm._s(row.ocupation))]), _c("td", [_vm._v(_vm._s(row.origin))]), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancelGuest(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]), _c("br")]);
  }), 0)])])])])]), _c("guest", { attrs: { "showDialog": _vm.showDialogGuest, "identity_document_types": _vm.identity_document_types, "api_service_token": _vm.api_service_token, "sexs": _vm.sexs, "civil_status": _vm.civil_status }, on: { "update:showDialog": function($event) {
    _vm.showDialogGuest = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogGuest = $event;
  }, "addRowGuest": _vm.addRowGuest } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close(true);
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)], 1);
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
const DocumentHotelForm = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog", "transport"],
  data() {
    return {
      titleDialog: "Datos para transporte de pasajeros",
      loading_submit: false,
      errors: {},
      form: {},
      resource: "bussiness_turns",
      company: {},
      configuration: {},
      identity_document_types: [],
      locations: []
    };
  },
  computed: {
    maxLength: function() {
      if (this.transport.identity_document_type_id === "1") {
        return 8;
      } else {
        return 12;
      }
    }
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables/transports`).then((response) => {
      this.identity_document_types = response.data.identity_document_types;
      this.locations = response.data.locations;
    });
  },
  methods: {
    create() {
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/validate_transports`, this.transport).then((response) => {
        if (response.data.success) {
          this.$emit("addDocumentTransport", this.transport);
          this.close(false);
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
    close(flag) {
      if (flag)
        this.$emit("addDocumentTransport", {});
      this.errors = {};
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad")]), _c("el-select", { attrs: { "filterable": "", "popper-class": "el-select-identity_document_type" }, model: { value: _vm.transport.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.transport, "identity_document_type_id", $$v);
  }, expression: "transport.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number_identity_document } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número documento")]), _c("el-input", { attrs: { "maxlength": _vm.maxLength }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.number_identity_document, callback: function($$v) {
    _vm.$set(_vm.transport, "number_identity_document", $$v);
  }, expression: "transport.number_identity_document" } }), _vm.errors.number_identity_document ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number_identity_document[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.passenger_fullname } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombres y Apellidos")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.passenger_fullname, callback: function($$v) {
    _vm.$set(_vm.transport, "passenger_fullname", $$v);
  }, expression: "transport.passenger_fullname" } }), _vm.errors.passenger_fullname ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.passenger_fullname[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seat_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Asiento")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.seat_number, callback: function($$v) {
    _vm.$set(_vm.transport, "seat_number", $$v);
  }, expression: "transport.seat_number" } }), _vm.errors.seat_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.seat_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.passenger_manifest } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Manifiesto pasajeros")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.passenger_manifest, callback: function($$v) {
    _vm.$set(_vm.transport, "passenger_manifest", $$v);
  }, expression: "transport.passenger_manifest" } }), _vm.errors.passenger_manifest ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.passenger_manifest[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.start_date } }, [_c("label", { staticClass: "control-label" }, [_vm._v("F. Inicio programado")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.start_date, callback: function($$v) {
    _vm.$set(_vm.transport, "start_date", $$v);
  }, expression: "transport.start_date" } }), _vm.errors.start_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.start_date[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.start_time } }, [_c("label", { staticClass: "control-label" }, [_vm._v("H. Inicio programado")]), _c("el-time-picker", { attrs: { "value-format": "HH:mm:ss" }, model: { value: _vm.transport.start_time, callback: function($$v) {
    _vm.$set(_vm.transport, "start_time", $$v);
  }, expression: "transport.start_time" } }), _vm.errors.start_time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.start_time[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin_district_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo Origen")]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.transport.origin_district_id, callback: function($$v) {
    _vm.$set(_vm.transport, "origin_district_id", $$v);
  }, expression: "transport.origin_district_id" } }), _vm.errors.origin_district_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin_district_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin_address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección detallada de origen")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.origin_address, callback: function($$v) {
    _vm.$set(_vm.transport, "origin_address", $$v);
  }, expression: "transport.origin_address" } }), _vm.errors.origin_address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin_address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.destinatation_district_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo Destino")]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.transport.destinatation_district_id, callback: function($$v) {
    _vm.$set(_vm.transport, "destinatation_district_id", $$v);
  }, expression: "transport.destinatation_district_id" } }), _vm.errors.destinatation_district_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.destinatation_district_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.destinatation_address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección detallada de llegada")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.transport.destinatation_address, callback: function($$v) {
    _vm.$set(_vm.transport, "destinatation_address", $$v);
  }, expression: "transport.destinatation_address" } }), _vm.errors.destinatation_address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.destinatation_address[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close(true);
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
const DocumentTransportForm = __component__$1.exports;
const detraction_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["showDialog", "detraction", "total", "currencyTypeIdActive", "operationTypeId", "exchangeRateSale", "isUpdateDocument", "detractionDecimalQuantity", "configuration"],
  data() {
    return {
      headers: headers_token,
      resource: "documents",
      dialogVisible: false,
      load: false,
      imageUrl: "",
      form: {},
      title: "Registrar datos de detracción",
      cat_payment_method_types: [],
      payment_method_type: null,
      detraction_types: [],
      locations: [],
      all_detraction_types: [],
      detraction_invoice_amount: 0,
      loading_tables: false,
      tables_promise: null
    };
  },
  created() {
    this.initForm();
    this.$eventHub.$on("eventInitForm", () => {
      this.initForm();
    });
  },
  mounted() {
  },
  computed: {
    ...mapState([
      "config"
    ])
  },
  methods: {
    getDetractionRound() {
      return 0;
    },
    async changeDetractionType() {
      let detraction_type = _.find(this.detraction_types, (item) => String(item.id) === String(this.detraction.detraction_type_id));
      if (detraction_type) {
        const percentage = parseFloat(detraction_type.percentage) || 0;
        const total = parseFloat(this.total) || 0;
        const rate = parseFloat(this.exchangeRateSale) || 1;
        const round = this.getDetractionRound();
        const amount = this.currencyTypeIdActive == "PEN" ? _.round(total * (percentage / 100), round) : _.round(total * rate * (percentage / 100), round);
        this.$set(this.detraction, "percentage", percentage);
        this.$set(this.detraction, "amount", amount);
      }
    },
    validateDetraction() {
      let detraction = this.detraction;
      if (!detraction.detraction_type_id)
        return { success: false, message: "El campo bien o servicio sujeto a detracción es obligatorio" };
      if (!this.payment_method_type)
        return { success: false, message: "El campo método de pago - detracción es obligatorio" };
      if (!detraction.bank_account)
        return { success: false, message: "El campo cuenta bancaria es obligatorio" };
      if (this.operationTypeId == "1004") {
        if (detraction.detraction_type_id != "027")
          return { success: false, message: "El campo Bienes y servicios sujetos a detracciones debe ser: Servicio de transporte de carga" };
        if (!detraction.origin_location_id)
          return { success: false, message: "El campo Ubigeo origen es obligatorio" };
        if (!detraction.origin_address)
          return { success: false, message: "El campo Dirección origen es obligatorio" };
        if (!detraction.delivery_location_id)
          return { success: false, message: "El campo Ubigeo destino es obligatorio" };
        if (!detraction.delivery_address)
          return { success: false, message: "El campo Dirección destino es obligatorio" };
        if (!detraction.reference_value_service)
          return { success: false, message: "El campo Valor referencial servicio de transporte es obligatorio" };
        if (!detraction.reference_value_effective_load)
          return { success: false, message: "El campo Valor referencia carga efectiva es obligatorio" };
        if (!detraction.reference_value_payload)
          return { success: false, message: "El campo Valor referencial carga útil es obligatorio" };
        if (!detraction.trip_detail)
          return { success: false, message: "El campo Detalle del viaje es obligatorio" };
      } else {
        if (detraction.detraction_type_id == "027")
          return { success: false, message: "El campo Bienes y servicios sujetos a detracciones debe ser diferente de: Servicio de transporte de carga" };
      }
      return { success: true };
    },
    onSuccess(response, file, fileList) {
      if (response.success) {
        this.form.image = response.data.filename;
        this.form.imageUrl = response.data.temp_image;
        this.form.temp_path = response.data.temp_path;
        this.detraction.image_pay_constancy = this.form;
      } else {
        this.$message.error(response.message);
      }
    },
    // Catalogos al primer open; se reintenta si falla
    ensureTables() {
      if (!this.tables_promise) {
        this.loading_tables = true;
        this.tables_promise = this.$http.get(`/${this.resource}/detraction/tables`).then((response) => {
          this.all_detraction_types = response.data.detraction_types;
          this.cat_payment_method_types = response.data.cat_payment_method_types;
          this.locations = response.data.locations;
        }).catch((error) => {
          this.tables_promise = null;
          console.log(error);
        }).finally(() => {
          this.loading_tables = false;
        });
      }
      return this.tables_promise;
    },
    async create() {
      this.$message.warning("Sujeta a detracción");
      await this.ensureTables();
      await this.filterDetractionTypes();
      await this.setDataUpdateDocument();
    },
    setDataUpdateDocument() {
      if (this.isUpdateDocument) {
        this.payment_method_type = this.detraction.payment_method_id;
        if (!this.form.temp_path && this.detraction.image_pay_constancy) {
          this.form.imageUrl = `/storage/uploads/image_detractions/${this.detraction.image_pay_constancy}`;
        }
      }
    },
    filterDetractionTypes() {
      this.detraction_types = _.filter(this.all_detraction_types, { operation_type_id: this.operationTypeId });
    },
    initForm() {
      this.form = {
        image: null,
        imageUrl: null,
        temp_path: null
      };
      this.imageUrl = null;
      this.payment_method_type = "001";
    },
    changePaymentMethod() {
      this.detraction.payment_method_id = this.payment_method_type;
    },
    async clickCancel() {
      await this.initForm();
      this.$emit("addDocumentDetraction", {});
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    async submit() {
      let val_detraction = await this.validateDetraction();
      if (!val_detraction.success)
        return this.$message.error(val_detraction.message);
      this.detraction.payment_method_id = this.payment_method_type;
      this.detraction.has_data_detraction = true;
      await this.$emit("addDocumentDetraction", this.detraction);
      await this.$emit("update:showDialog", false);
    },
    changeAmountDetraction() {
      let round = this.getDetractionRound();
      if (_.round(this.detraction.reference_value_service * (parseFloat(this.detraction.percentage) / 100), round) > this.detraction.amount) {
        this.detraction_invoice_amount = this.detraction.amount;
        this.detraction.amount = _.round(this.detraction.reference_value_service * (parseFloat(this.detraction.percentage) / 100), round);
      } else {
        this.detraction.amount = this.detraction_invoice_amount;
      }
    }
  }
};
var _sfc_render = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "text-left", attrs: { "title": _vm.title, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "open": _vm.ensureTables, "opened": _vm.create, "close": _vm.close } }, [_vm.detraction ? _c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_tables, expression: "loading_tables" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Bienes y servicios sujetos a detracciones"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeDetractionType }, model: { value: _vm.detraction.detraction_type_id, callback: function($$v) {
    _vm.$set(_vm.detraction, "detraction_type_id", $$v);
  }, expression: "detraction.detraction_type_id" } }, _vm._l(_vm.detraction_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": `${option.description} - ${option.percentage}%` } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Método pago - Detracción"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { ref: "select_payment", attrs: { "filterable": "" }, on: { "change": _vm.changePaymentMethod }, model: { value: _vm.payment_method_type, callback: function($$v) {
    _vm.payment_method_type = $$v;
  }, expression: "payment_method_type" } }, _vm._l(_vm.cat_payment_method_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": `${option.description}` } });
  }), 1)], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "short-div col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Cta Detracciones"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.detraction.bank_account, callback: function($$v) {
    _vm.$set(_vm.detraction, "bank_account", $$v);
  }, expression: "detraction.bank_account" } })], 1)]), _c("div", { staticClass: "short-div col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Constancia de pago - detracción")]), _c("el-input", { model: { value: _vm.detraction.pay_constancy, callback: function($$v) {
    _vm.$set(_vm.detraction, "pay_constancy", $$v);
  }, expression: "detraction.pay_constancy" } })], 1)]), _c("div", { staticClass: "short-div col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto de la detracción "), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Se calcula automaticamente en base al total del comprobante", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.detraction.amount, callback: function($$v) {
    _vm.$set(_vm.detraction, "amount", $$v);
  }, expression: "detraction.amount" } })], 1)])])]), _c("div", { staticClass: "col-md-6" }, [_vm.configuration && _vm.configuration.enabled_guarantee_fund ? _c("div", { staticClass: "short-div col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fondo de garantía ")]), _c("el-input", { model: { value: _vm.detraction.guarantee_fund, callback: function($$v) {
    _vm.$set(_vm.detraction, "guarantee_fund", $$v);
  }, expression: "detraction.guarantee_fund" } })], 1)]) : _vm._e(), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Imagen constancia")]), _c("el-upload", { staticClass: "uploader", attrs: { "headers": _vm.headers, "action": `/documents/pay-constancy/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.imageUrl ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.imageUrl } }) : _c("i", { staticClass: "el-icon-plus uploader-icon" })])], 1)])]), _vm.operationTypeId == "1004" ? [_c("h6", [_vm._v("DETALLE - SERVICIOS DE TRANSPORTE DE CARGA")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo origen"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.detraction.origin_location_id, callback: function($$v) {
    _vm.$set(_vm.detraction, "origin_location_id", $$v);
  }, expression: "detraction.origin_location_id" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección origen"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { model: { value: _vm.detraction.origin_address, callback: function($$v) {
    _vm.$set(_vm.detraction, "origin_address", $$v);
  }, expression: "detraction.origin_address" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo destino"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.detraction.delivery_location_id, callback: function($$v) {
    _vm.$set(_vm.detraction, "delivery_location_id", $$v);
  }, expression: "detraction.delivery_location_id" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección destino"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { model: { value: _vm.detraction.delivery_address, callback: function($$v) {
    _vm.$set(_vm.detraction, "delivery_address", $$v);
  }, expression: "detraction.delivery_address" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Valor referencial servicio de transporte"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input-number", { attrs: { "precision": 2, "step": 1, "min": 0.01 }, on: { "change": _vm.changeAmountDetraction }, model: { value: _vm.detraction.reference_value_service, callback: function($$v) {
    _vm.$set(_vm.detraction, "reference_value_service", $$v);
  }, expression: "detraction.reference_value_service" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Valor referencia carga efectiva"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input-number", { attrs: { "precision": 2, "step": 1, "min": 0.01 }, model: { value: _vm.detraction.reference_value_effective_load, callback: function($$v) {
    _vm.$set(_vm.detraction, "reference_value_effective_load", $$v);
  }, expression: "detraction.reference_value_effective_load" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Valor referencial carga útil"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input-number", { attrs: { "precision": 2, "step": 1, "min": 0.01 }, model: { value: _vm.detraction.reference_value_payload, callback: function($$v) {
    _vm.$set(_vm.detraction, "reference_value_payload", $$v);
  }, expression: "detraction.reference_value_payload" } })], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Detalle del viaje"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-input", { attrs: { "type": "textarea" }, model: { value: _vm.detraction.trip_detail, callback: function($$v) {
    _vm.$set(_vm.detraction, "trip_detail", $$v);
  }, expression: "detraction.trip_detail" } })], 1)])])] : _vm._e()], 2)]) : _vm._e(), _vm.detraction ? _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancel();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm._v("Guardar")])], 1) : _vm._e()]);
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
const DocumentDetraction = __component__.exports;
export {
  DocumentHotelForm as D,
  DocumentDetraction as a,
  DocumentTransportForm as b
};
