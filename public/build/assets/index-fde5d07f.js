import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
const form_vue_vue_type_style_index_0_scoped_2514acb5_lang = "";
const _sfc_main$1 = {
  props: {
    showDialog: Boolean
  },
  data() {
    return {
      loading_submit: false,
      titleDialog: "Nuevo campo personalizado",
      errors: {},
      form_data: {
        id: null,
        name: "",
        type: "text",
        required: false,
        show_in_pdf: true,
        options: null
      },
      optionsText: ""
    };
  },
  created() {
    this.$root.$refs.CustomFieldForm = this;
  },
  methods: {
    create() {
      this.errors = {};
    },
    close() {
      this.$emit("update:showDialog", false);
      this.clearForm();
    },
    clearForm() {
      this.form_data = {
        id: null,
        name: "",
        type: "text",
        required: false,
        show_in_pdf: true,
        options: null
      };
      this.optionsText = "";
      this.errors = {};
    },
    edit(row) {
      this.form_data = {
        id: row.id,
        name: row.name,
        type: row.type,
        required: row.required,
        show_in_pdf: row.show_in_pdf !== void 0 ? row.show_in_pdf : true,
        options: row.options
      };
      if (row.options && Array.isArray(row.options)) {
        if (row.options.length === 1 && row.options[0].includes(",")) {
          this.optionsText = row.options[0].split(",").map((opt) => opt.trim()).join("\n");
        } else {
          this.optionsText = row.options.join("\n");
        }
      } else {
        this.optionsText = "";
      }
      this.titleDialog = "Editar campo personalizado";
      this.$emit("update:showDialog", true);
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      const data = {
        ...this.form_data
      };
      if (this.form_data.type === "select" || this.form_data.type === "checkbox") {
        if (this.optionsText.trim()) {
          data.options = this.optionsText.split(/[\n,]/).map((option) => option.trim()).filter((option) => option.length > 0);
        } else {
          data.options = null;
        }
      }
      this.$http.post("/configurations/custom-fields/store", data).then((response) => {
        this.$message.success(response.data.message);
        this.loading_submit = false;
        this.close();
        this.$emit("reload-data");
      }).catch((error) => {
        this.loading_submit = false;
        if (error.response && error.response.data && error.response.data.errors) {
          this.errors = error.response.data.errors;
          this.$message.error("Por favor verifica los errores en el formulario");
        } else {
          this.$message.error("Error al guardar el campo personalizado");
        }
      });
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "600px" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "Ej: Color, Talla, Modelo..." }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form_data.name, callback: function($$v) {
    _vm.$set(_vm.form_data, "name", $$v);
  }, expression: "form_data.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.type } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Tipo de Campo "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "placeholder": "Selecciona un tipo" }, model: { value: _vm.form_data.type, callback: function($$v) {
    _vm.$set(_vm.form_data, "type", $$v);
  }, expression: "form_data.type" } }, [_c("el-option", { attrs: { "label": "Texto", "value": "text" } }), _c("el-option", { attrs: { "label": "Número", "value": "number" } }), _c("el-option", { attrs: { "label": "Área de texto", "value": "textarea" } }), _c("el-option", { attrs: { "label": "Selección", "value": "select" } }), _c("el-option", { attrs: { "label": "Casilla de verificación", "value": "checkbox" } }), _c("el-option", { attrs: { "label": "Fecha", "value": "date" } })], 1), _vm.errors.type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.type[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "mt-3" }, [_vm._v(" Requerido ")]), _c("div", { staticClass: "mt-2" }, [_c("el-switch", { model: { value: _vm.form_data.required, callback: function($$v) {
    _vm.$set(_vm.form_data, "required", $$v);
  }, expression: "form_data.required" } }), _c("span", { staticClass: "ms-2" }, [_vm._v(_vm._s(_vm.form_data.required ? "Sí" : "No"))])], 1)])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "mt-3" }, [_vm._v(" Mostrar en PDF ")]), _c("div", { staticClass: "mt-2" }, [_c("el-switch", { model: { value: _vm.form_data.show_in_pdf, callback: function($$v) {
    _vm.$set(_vm.form_data, "show_in_pdf", $$v);
  }, expression: "form_data.show_in_pdf" } }), _c("span", { staticClass: "ms-2" }, [_vm._v(_vm._s(_vm.form_data.show_in_pdf ? "Sí" : "No"))])], 1)])])]), _vm.form_data.type === "select" || _vm.form_data.type === "checkbox" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.options } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Opciones "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "type": "textarea", "placeholder": "Opción 1&#10;Opción 2&#10;Opción 3&#10;&#10;O con comas: Opción 1, Opción 2, Opción 3", "rows": "4" }, model: { value: _vm.optionsText, callback: function($$v) {
    _vm.optionsText = $$v;
  }, expression: "optionsText" } }), _c("small", { staticClass: "form-text text-muted" }, [_vm._v(" Ingresa opciones separadas por líneas nuevas o comas ")]), _vm.errors.options ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.options[0]) } }) : _vm._e()], 1)])]) : _vm._e()])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("button", { staticClass: "btn btn-sm btn-secondary", attrs: { "disabled": _vm.loading_submit, "type": "button" }, on: { "click": _vm.close } }, [_vm._v(" Cancelar ")]), _c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "disabled": _vm.loading_submit, "type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm.loading_submit ? _c("span", { staticClass: "spinner-border spinner-border-sm me-2" }) : _vm._e(), _vm._v(" " + _vm._s(_vm.loading_submit ? "Guardando..." : "Guardar") + " ")])])]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "2514acb5",
  null,
  null
);
const CustomFieldForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_7b4b8e76_lang = "";
const _sfc_main = {
  name: "CustomFieldsIndex",
  components: {
    CustomFieldForm
  },
  mixins: [deletable],
  data() {
    return {
      loading_submit: false,
      showDialog: false,
      records: [],
      current_page: 1,
      per_page: 20,
      total: 0,
      last_page: 1,
      can_add_new_product: true,
      fieldTypes: {
        "text": "Texto",
        "number": "Número",
        "textarea": "Área de texto",
        "select": "Selección",
        "checkbox": "Casilla de verificación",
        "date": "Fecha"
      }
    };
  },
  computed: {},
  created() {
    this.loadConfiguration();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  mounted() {
    this.getRecords();
  },
  methods: {
    loadConfiguration() {
      this.$http.get("/configurations/record").then((response) => {
        this.$setStorage("configuration", response.data);
      });
    },
    getRecords() {
      this.loading_submit = true;
      this.$http.post("/configurations/custom-fields/records", {
        column: "name",
        value: ""
      }).then((response) => {
        this.records = response.data.data;
        this.current_page = response.data.current_page;
        this.per_page = response.data.per_page;
        this.total = response.data.total;
        this.last_page = response.data.last_page;
        this.loading_submit = false;
      }).catch(() => {
        this.loading_submit = false;
      });
    },
    goToPage(page) {
      if (page >= 1 && page <= this.last_page) {
        this.current_page = page;
        this.getRecords();
      }
    },
    handleCurrentChange(page) {
      this.current_page = page;
      this.getRecords();
    },
    handleSizeChange(size) {
      this.per_page = size;
      this.current_page = 1;
      this.getRecords();
    },
    clickCreate() {
      this.showDialog = true;
    },
    clickEdit(row) {
      this.$root.$refs.CustomFieldForm.edit(row);
    },
    clickDelete(id) {
      this.$confirm("¿Deseas eliminar este campo personalizado?", "Confirmación", {
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.destroy(`/configurations/custom-fields/destroy/${id}`).then(() => {
          this.$message.success("Campo personalizado eliminado con éxito");
          this.getRecords();
        });
      }).catch(() => {
      });
    },
    toggleDocumentStatus(id, document, currentStatus) {
      this.loading_submit = true;
      this.$http.post("/configurations/custom-fields/update-document-status", {
        id,
        document,
        enabled: currentStatus
      }).then(() => {
        this.$message.success("Estado actualizado con éxito");
        this.loading_submit = false;
      }).catch(() => {
        this.$message.error("Error al actualizar el estado");
        this.loading_submit = false;
        this.getRecords();
      });
    },
    getTypeLabel(type) {
      return this.fieldTypes[type] || type;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-setting" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-medicine-syrup", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 21h8a1 1 0 0 0 1 -1v-10a3 3 0 0 0 -3 -3h-4a3 3 0 0 0 -3 3v10a1 1 0 0 0 1 1z" } }), _c("path", { attrs: { "d": "M10 14h4" } }), _c("path", { attrs: { "d": "M12 12v4" } }), _c("path", { attrs: { "d": "M10 7v-3a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.can_add_new_product ? _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")]) : _vm._e()])]), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(" " + _vm._s(_vm.getTypeLabel(row.type)) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.required ? "Sí" : "No") + " ")]), _c("td", [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleDocumentStatus(row.id, "documents", row.enabled_for_documents);
    } }, model: { value: row.enabled_for_documents, callback: function($$v) {
      _vm.$set(row, "enabled_for_documents", $$v);
    }, expression: "row.enabled_for_documents" } })], 1), _c("td", [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleDocumentStatus(row.id, "sale_notes", row.enabled_for_sale_notes);
    } }, model: { value: row.enabled_for_sale_notes, callback: function($$v) {
      _vm.$set(row, "enabled_for_sale_notes", $$v);
    }, expression: "row.enabled_for_sale_notes" } })], 1), _c("td", [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleDocumentStatus(row.id, "dispatches", row.enabled_for_dispatches);
    } }, model: { value: row.enabled_for_dispatches, callback: function($$v) {
      _vm.$set(row, "enabled_for_dispatches", $$v);
    }, expression: "row.enabled_for_dispatches" } })], 1), _c("td", [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleDocumentStatus(row.id, "order_notes", row.enabled_for_order_notes);
    } }, model: { value: row.enabled_for_order_notes, callback: function($$v) {
      _vm.$set(row, "enabled_for_order_notes", $$v);
    }, expression: "row.enabled_for_order_notes" } })], 1), _c("td", [_c("el-switch", { on: { "change": function($event) {
      return _vm.toggleDocumentStatus(row.id, "quotations", row.enabled_for_quotations);
    } }, model: { value: row.enabled_for_quotations, callback: function($$v) {
      _vm.$set(row, "enabled_for_quotations", $$v);
    }, expression: "row.enabled_for_quotations" } })], 1), _c("td", [_c("div", { staticClass: "btn-group", attrs: { "role": "group" } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEdit(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])])]);
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "9" } }, [_vm._v(" No hay campos personalizados registrados ")])]) : _vm._e()], 2)])]), _vm.total > 0 ? _c("div", {}, [_c("el-pagination", { attrs: { "current-page": _vm.current_page, "page-size": _vm.per_page, "page-sizes": [10, 20, 50, 100], "total": _vm.total, "layout": "total, prev, pager, next" }, on: { "current-change": _vm.handleCurrentChange, "size-change": _vm.handleSizeChange } })], 1) : _vm._e()])]), _c("custom-field-form", { attrs: { "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "reload-data": _vm.getRecords } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Campos Personalizados")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Tipo")]), _c("th", [_vm._v("Requerido")]), _c("th", [_vm._v("Factura/Boleta")]), _c("th", [_vm._v("Nota de venta")]), _c("th", [_vm._v("Guía de remisión")]), _c("th", [_vm._v("Pedido")]), _c("th", [_vm._v("Cotización")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "7b4b8e76",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
