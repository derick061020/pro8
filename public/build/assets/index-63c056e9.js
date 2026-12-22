import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main$2 = {
  props: {
    errors_person_id: Array,
    isDisabled: {
      type: Boolean,
      default: false
    },
    isClearable: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      required: false,
      default: "customers"
    }
  },
  data() {
    return {
      records: [],
      all_records: [],
      loading_search: false,
      init_search_length: 2,
      person_id: null
    };
  },
  created() {
    this.initData();
  },
  computed: {
    isCustomer() {
      return this.type === "customers";
    }
  },
  methods: {
    cleanValue() {
      this.person_id = null;
    },
    changePerson() {
      this.$emit("changePerson", this.person_id);
    },
    async initData() {
      await this.getData().then((response) => {
        this.all_records = response.data;
        this.filterRecords();
      });
    },
    async getData(params = "") {
      return await this.$http.get(`/persons/search-data/${this.type}?${params}`);
    },
    async searchRemoteData(input) {
      if (input.length >= this.init_search_length) {
        this.loading_search = true;
        const parameters = `input=${input}`;
        await this.getData(parameters).then((response) => this.setDataFromResponse(response));
      } else {
        this.filterRecords();
      }
    },
    setDataFromResponse(response) {
      this.records = response.data;
      this.loading_search = false;
      if (this.records.length == 0)
        this.filterRecords();
    },
    async searchDataById(id) {
      const parameters = `id=${id}`;
      await this.getData(parameters).then((response) => this.setDataFromResponse(response));
    },
    setValueFromUpdate(id) {
      this.person_id = id;
      this.searchDataById(id);
    },
    filterRecords() {
      this.records = this.all_records;
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(_vm.isCustomer ? "Cliente" : "Proveedor") + " "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": `Escribir al menos ${_vm.init_search_length} caracteres para buscar`, "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { staticClass: "full", attrs: { "filterable": "", "remote": "", "disabled": _vm.isDisabled, "placeholder": "Escriba el nombre o número de documento", "remote-method": _vm.searchRemoteData, "clearable": _vm.isClearable, "loading": _vm.loading_search }, on: { "change": _vm.changePerson }, model: { value: _vm.person_id, callback: function($$v) {
    _vm.person_id = $$v;
  }, expression: "person_id" } }, _vm._l(_vm.records, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.search_full_name } });
  }), 1), _vm.errors_person_id ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors_person_id[0]) } }) : _vm._e()], 1);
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
const SearchPersons = __component__$2.exports;
const _sfc_main$1 = {
  components: { SearchPersons },
  props: ["showDialog", "recordId"],
  data() {
    return {
      loadingSearch: false,
      loading_submit: false,
      titleDialog: null,
      resource: "dispatch_addresses",
      errors: {},
      form: {},
      locations: [],
      loading: false
    };
  },
  async created() {
    await this.getTables();
    this.initForm();
  },
  methods: {
    changePerson(person_id) {
      this.form.person_id = person_id;
    },
    async getTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.locations = response.data.locations;
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        person_id: null,
        address: null,
        location_id: [],
        is_default: false,
        is_active: true,
        establishment_code: "0000"
      };
    },
    async create() {
      this.titleDialog = this.recordId ? "Actualizar dirección" : "Registrar dirección";
      this.initForm();
      await this.getRecord();
    },
    async getRecord() {
      if (this.recordId) {
        this.loading = true;
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.setDataComponents();
        }).then(() => {
          this.loading = false;
        });
      }
    },
    setDataComponents() {
      this.$refs.search_persons.setValueFromUpdate(this.form.person_id);
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$emit("success", response.data.id);
          this.clickClose();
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
    async clickSearch() {
      this.loadingSearch = true;
      await this.$http.get(`/dispatch_addresses/search/${this.form.person_id}`).then((response) => {
        let res = response.data;
        if (res.success) {
          this.form.address = res.data.address;
          this.form.location_id = res.data.location_id;
        } else {
          this.$message.error(res.message);
        }
      }).catch((error) => {
        console.log(error.response);
      }).finally(() => {
        this.loadingSearch = false;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.cleanDataComponents();
    },
    cleanDataComponents() {
      if (this.$refs.search_persons)
        this.$refs.search_persons.cleanValue();
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "" }, on: { "close": _vm.clickClose, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("search-persons", { ref: "search_persons", attrs: { "errors_person_id": _vm.errors.person_id, "isDisabled": _vm.recordId != null }, on: { "changePerson": _vm.changePerson } })], 1), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }, [_vm.form.person_id ? _c("el-button", { attrs: { "slot": "append", "type": "primary", "loading": _vm.loadingSearch, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSearch.apply(null, arguments);
  } }, slot: "append" }, [_vm._v("Buscar ")]) : _vm._e()], 1), _vm.errors.address ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.location_id, callback: function($$v) {
    _vm.$set(_vm.form, "location_id", $$v);
  }, expression: "form.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursaaal")]), _c("el-input", { model: { value: _vm.form.establishment_code, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_code", $$v);
  }, expression: "form.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClose.apply(null, arguments);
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
const DispatchAddressForm = __component__$1.exports;
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { DataTable, DispatchAddressForm },
  data() {
    return {
      title: null,
      showDialog: false,
      resource: "dispatch_addresses",
      recordId: null
    };
  },
  created() {
    this.title = "Direcciones de llegada";
  },
  methods: {
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    successCreate() {
      this.$eventHub.$emit("reloadData");
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card mt-3" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index2))]), _c("td", { staticClass: "text-left" }, [_vm._v(_vm._s(row.person_name)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.person_number) } })]), _c("td", { staticClass: "text-left" }, [_vm._v(_vm._s(row.address))]), _c("td", { staticClass: "text-left" }, [_vm._v(_vm._s(row.location_name))]), _c("td", { staticClass: "text-left" }, [_vm._v(_vm._s(row.establishment_code))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.typeUser === "admin" ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-left" }, [_vm._v("Cliente")]), _c("th", { staticClass: "text-left" }, [_vm._v("Dirección")]), _c("th", { staticClass: "text-left" }, [_vm._v("Ubigeo")]), _c("th", { staticClass: "text-left" }, [_vm._v("Código")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1), _c("dispatch-address-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "success": _vm.successCreate } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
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
