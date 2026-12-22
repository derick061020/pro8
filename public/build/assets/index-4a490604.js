import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
const reasonTypes = [
  { id: "expense", description: "Gasto", resource: "expense-reasons" },
  { id: "income", description: "Ingreso", resource: "income-reasons" }
];
const _sfc_main$1 = {
  props: ["showDialog", "recordId", "recordType"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      types: reasonTypes,
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        type: null,
        description: null
      };
    },
    getResource(type) {
      return reasonTypes.find((row) => row.id === type).resource;
    },
    create() {
      this.titleDialog = this.recordId ? "Editar motivo" : "Nuevo motivo";
      if (this.recordId) {
        this.form.type = this.recordType;
        this.$http.get(`/${this.getResource(this.recordType)}/record/${this.recordId}`).then((response) => {
          this.form = { ...response.data, type: this.recordType };
        });
      }
    },
    submit() {
      if (!this.form.type) {
        this.errors = { type: ["El campo tipo es obligatorio."] };
        return;
      }
      this.loading_submit = true;
      this.$http.post(`/${this.getResource(this.form.type)}`, {
        id: this.form.id,
        description: this.form.description
      }).then((response) => {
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
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo")]), _c("el-select", { attrs: { "disabled": !!_vm.recordId }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, _vm._l(_vm.types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.type[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const ReasonsForm = __component__$1.exports;
const _sfc_main = {
  mixins: [deletable],
  props: ["typeUser"],
  components: { ReasonsForm },
  data() {
    return {
      showDialog: false,
      recordId: null,
      recordType: null,
      records: [],
      types: reasonTypes,
      isVisible: false,
      search: {
        description: "",
        type: null
      }
    };
  },
  computed: {
    filteredRecords() {
      const description = this.normalizeText(this.search.description);
      return this.records.filter((row) => {
        if (this.search.type && row.type !== this.search.type)
          return false;
        return this.normalizeText(row.description).includes(description);
      });
    }
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    getData() {
      Promise.all(reasonTypes.map((type) => this.$http.get(`/${type.resource}/records`))).then((responses) => {
        let records = [];
        responses.forEach((response, index2) => {
          const type = reasonTypes[index2];
          response.data.data.forEach((row) => {
            records.push({ ...row, type: type.id, type_description: type.description });
          });
        });
        this.records = records;
      });
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    normalizeText(text) {
      return (text || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    },
    canDelete(row) {
      return this.typeUser === "admin" && !(row.type === "income" && row.id == 1);
    },
    clickCreate(row = null) {
      this.recordId = row ? row.id : null;
      this.recordType = row ? row.type : null;
      this.showDialog = true;
    },
    clickDelete(row) {
      const type = reasonTypes.find((type2) => type2.id === row.type);
      this.destroy(`/${type.resource}/${row.id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "row tab-content-default row-new bg-transparent", staticStyle: { "background": "transparent !important" } }, [_c("div", { staticClass: "col-12 ui-sortable" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("div", { staticClass: "row mt-2 mt-md-0 mb-3 px-2" }, [_c("div", { staticClass: "col-12 col-md-6 col-lg-4" }, [_c("el-input", { attrs: { "placeholder": "Buscar por descripción", "prefix-icon": "el-icon-search", "clearable": "" }, model: { value: _vm.search.description, callback: function($$v) {
    _vm.$set(_vm.search, "description", $$v);
  }, expression: "search.description" } })], 1), _c("div", { staticClass: "col-12 col-md-4 col-lg-3 mt-2 mt-md-0" }, [_c("el-select", { attrs: { "placeholder": "Todos los tipos", "clearable": "" }, model: { value: _vm.search.type, callback: function($$v) {
    _vm.$set(_vm.search, "type", $$v);
  }, expression: "search.type" } }, _vm._l(_vm.types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", [_vm.records.length > 0 && _vm.filteredRecords.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center", attrs: { "colspan": "4" } }, [_vm._v("No se encontraron motivos")])]) : _vm._e(), _vm._l(_vm.filteredRecords, function(row, index2) {
    return _c("tr", { key: `${row.type}-${row.id}` }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", [_vm._v(_vm._s(row.type_description))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.canDelete(row) ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  })], 2)])])]), _c("reasons-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId, "recordType": _vm.recordType }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Motivos de ingresos / Gastos ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Tipo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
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
