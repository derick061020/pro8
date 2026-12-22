import { D as DriverForm } from "./form-384edd0f.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { I as ImportModal } from "./ImportModal-82e7e9d1.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./functions-36dc29db.js";
import "./functions-fb58c2e1.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  name: "DispatchDriverIndex",
  mixins: [deletable],
  props: ["typeUser"],
  components: {
    DriversForm: DriverForm,
    DataTable,
    ImportModal
  },
  data() {
    return {
      title: null,
      showDialog: false,
      resource: "drivers",
      recordId: null,
      showImportDrivers: false
    };
  },
  created() {
    this.title = "Conductores";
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
    },
    reloadDrivers() {
      this.$eventHub.$emit("reloadData");
    },
    toggleActiveDriver(row) {
      this.$http.post(`/drivers/${row.id}/toggle`, { is_active: row.is_active }).then((response) => {
        if (response.data.success) {
          this.$eventHub.$emit("reloadData");
        } else {
          row.is_active = !row.is_active;
          console.error("Error al actualizar el estado");
        }
      }).catch((error) => {
        row.is_active = !row.is_active;
        this.axiosError(error);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/drivers" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showImportDrivers = true;
  } } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Importar Excel ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.document_type))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.number))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.license))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.is_default))]), _c("td", { staticClass: "text-center" }, [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleActiveDriver(row);
    } }, model: { value: row.is_active, callback: function($$v) {
      _vm.$set(row, "is_active", $$v);
    }, expression: "row.is_active" } })], 1), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-info me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_vm._v("Editar ")]), _vm.typeUser === "admin" ? [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad me-1", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])] : _vm._e()], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-start" }, [_vm._v("Tipo de documento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Número")]), _c("th", { staticClass: "text-center" }, [_vm._v("Licencia")]), _c("th", { staticClass: "text-center" }, [_vm._v("Predeterminado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])])], 1), _c("drivers-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "success": _vm.successCreate } }), _c("import-modal", { attrs: { "visible": _vm.showImportDrivers, "title": "Importar Conductores", "upload-url": "/drivers/import", "download-url": "/drivers/download-format" }, on: { "update:visible": function($event) {
    _vm.showImportDrivers = $event;
  }, "imported": _vm.reloadDrivers } })], 1)]);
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
