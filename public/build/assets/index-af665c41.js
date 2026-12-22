import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$1 = {
  props: [
    "showDialog",
    "recordId"
  ],
  data() {
    return {
      parent: null,
      loading_submit: false,
      titleDialog: null,
      titleTabDialog: null,
      typeDialog: null,
      resource: "workers",
      errors: {},
      form: {},
      identity_document_types: [],
      activeName: "first"
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.identity_document_types = response.data.identity_document_types;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        identity_document_type_id: "1",
        number: null,
        name: null,
        birth_date: moment().format("YYYY-MM-DD"),
        admission_date: moment().format("YYYY-MM-DD"),
        occupation: null,
        address: null,
        email: null,
        telephone: null
      };
    },
    create() {
      this.titleDialog = this.recordId ? "Editar empleado" : "Nuevo empleado";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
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
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    changeIdentityDocType() {
    },
    searchNumber(data) {
      this.form.name = this.form.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
      if (data.address)
        this.form.address = data.address;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": true }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "dusk": "identity_document_type_id", "filterable": "", "popper-class": "el-select-identity_document_type" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.birth_date } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha nacimiento "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-date-picker", { attrs: { "type": "date", "clearable": false, "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.birth_date, callback: function($$v) {
    _vm.$set(_vm.form, "birth_date", $$v);
  }, expression: "form.birth_date" } }), _vm.errors.birth_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.birth_date[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.admission_date } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha ingreso "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.admission_date, callback: function($$v) {
    _vm.$set(_vm.form, "admission_date", $$v);
  }, expression: "form.admission_date" } }), _vm.errors.admission_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.admission_date[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.occupation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cargo "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { model: { value: _vm.form.occupation, callback: function($$v) {
    _vm.$set(_vm.form, "occupation", $$v);
  }, expression: "form.occupation" } }), _vm.errors.occupation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.occupation[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { attrs: { "dusk": "address" }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { attrs: { "dusk": "telephone" }, model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico")]), _c("el-input", { attrs: { "dusk": "email" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const WorkerForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  mixins: [deletable],
  components: { WorkerForm, DataTable },
  data() {
    return {
      title: null,
      showDialog: false,
      resource: "workers",
      recordId: null
    };
  },
  created() {
    this.title = "Empleados";
  },
  methods: {
    formatDate(date) {
      if (!date)
        return null;
      const parsedDate = moment(date);
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY") : null;
    },
    handleDropdownCommand(command, row) {
      switch (command) {
        case "edit":
          this.clickCreate(row.id);
          break;
        case "delete":
          this.clickDelete(row.id);
          break;
      }
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/workers" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.document_type))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.number))]), _c("td", { staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.admission_date)) + " ")]), _c("td", [_vm._v(_vm._s(row.occupation))]), _c("td", { staticClass: "text-end" }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
      return _vm.handleDropdownCommand($event, row);
    } } }, [_c("el-button", { staticClass: "btn btn-default btn-sm btn-dropdown-toggle", attrs: { "size": "mini", "native-type": "button" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": "edit" } }, [_vm._v(" Editar ")]), _c("el-dropdown-item", { attrs: { "command": "delete" } }, [_vm._v(" Eliminar ")])], 1)], 1)], 1)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-start" }, [_vm._v("Tipo de documento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Número")]), _c("th", { staticClass: "text-start" }, [_vm._v("Fecha admisión")]), _c("th", [_vm._v("Cargo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1), _c("worker-form", { attrs: { "recordId": _vm.recordId, "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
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
const index = __component__.exports;
export {
  index as default
};
