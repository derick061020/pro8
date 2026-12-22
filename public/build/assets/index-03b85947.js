import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["showDialog"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      formatUrl: "/formats/product_variables.xlsx",
      errors: {},
      importErrors: [],
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.importErrors = [];
      this.form = {
        file: null
      };
    },
    create() {
      this.titleDialog = "Importar atributos";
    },
    async submit() {
      this.loading_submit = true;
      this.importErrors = [];
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
      if (this.$refs.upload) {
        this.$refs.upload.clearFiles();
      }
    },
    successUpload(response) {
      if (response.success) {
        this.$message.success(response.message);
        this.importErrors = response.data && response.data.errors || [];
        this.$emit("imported");
        if (this.importErrors.length === 0) {
          if (this.$refs.upload) {
            this.$refs.upload.clearFiles();
          }
          this.close();
        }
      } else {
        this.$message({ message: response.message, type: "error" });
        this.importErrors = this.splitErrors(response.message);
      }
    },
    errorUpload() {
      this.$message.error("Error al importar el archivo");
    },
    splitErrors(message) {
      if (!message) {
        return [];
      }
      return String(message).split(" | ").filter(Boolean);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("a", { attrs: { "href": _vm.formatUrl, "target": "_blank" } }, [_vm._v("Descargar formato de ejemplo")])]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Crea de forma masiva los "), _c("strong", [_vm._v("atributos y sus valores")]), _vm._v(" (catálogo). No vincula variaciones con productos. ")]), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Columnas: "), _c("code", [_vm._v("Nombre")]), _vm._v(", "), _c("code", [_vm._v("Tipo")]), _vm._v(" (lista o color), "), _c("code", [_vm._v("Valor")]), _vm._v(" (uno por fila o varios separados por coma), ")]), _c("small", { staticClass: "text-muted d-block" }, [_c("code", [_vm._v("Color")]), _vm._v(" (#RRGGBB), "), _c("code", [_vm._v("Orden")]), _vm._v(", "), _c("code", [_vm._v("Activo")]), _vm._v(" (1 o 0). ")])]), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-group text-center", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "action": "/product-variables/import", "show-file-list": true, "auto-upload": false, "multiple": false, "accept": ".xlsx,.xls", "on-error": _vm.errorUpload, "limit": 1, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1)]), _vm.importErrors.length > 0 ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-alert", { attrs: { "title": "Filas con error", "type": "warning", "closable": false, "show-icon": "" } }, [_c("ul", { staticClass: "mb-0 ps-3" }, _vm._l(_vm.importErrors, function(message, index2) {
    return _c("li", { key: "import-error-" + index2 }, [_vm._v(" " + _vm._s(message) + " ")]);
  }), 0)])], 1) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const ProductVariablesImport = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_8f600611_lang = "";
const DEFAULT_COLOR = "#409EFF";
const COLOR_NAMES = {
  "rojo": "#E53935",
  "rojo oscuro": "#8E1414",
  "vino": "#6D1B2E",
  "guinda": "#6D1B2E",
  "granate": "#7B1E1E",
  "coral": "#FF7F50",
  "salmon": "#FA8072",
  "naranja": "#FB8C00",
  "anaranjado": "#FB8C00",
  "mandarina": "#F4711F",
  "durazno": "#FFCBA4",
  "amarillo": "#FDD835",
  "mostaza": "#D4A017",
  "dorado": "#D4AF37",
  "oro": "#D4AF37",
  "ocre": "#CC7722",
  "verde": "#43A047",
  "verde claro": "#81C784",
  "verde oscuro": "#1B5E20",
  "verde limon": "#B2D732",
  "limon": "#B2D732",
  "menta": "#98E2C6",
  "oliva": "#808000",
  "esmeralda": "#0F9D58",
  "turquesa": "#1ABC9C",
  "aqua": "#00FFFF",
  "cian": "#00BCD4",
  "celeste": "#4FC3F7",
  "azul": "#1E88E5",
  "azul claro": "#64B5F6",
  "azul oscuro": "#0D47A1",
  "azul marino": "#1A237E",
  "marino": "#1A237E",
  "indigo": "#3F51B5",
  "morado": "#8E24AA",
  "purpura": "#6A1B9A",
  "violeta": "#7B1FA2",
  "lila": "#B39DDB",
  "lavanda": "#B57EDC",
  "magenta": "#D81B60",
  "fucsia": "#E91E8C",
  "rosado": "#F06292",
  "rosa": "#F06292",
  "palo rosa": "#E8B4B8",
  "marron": "#795548",
  "cafe": "#795548",
  "chocolate": "#5D4037",
  "terracota": "#C56E4E",
  "camel": "#C19A6B",
  "beige": "#E8DCC4",
  "crema": "#F3E9D2",
  "arena": "#D9CBA3",
  "khaki": "#C3B091",
  "caqui": "#C3B091",
  "hueso": "#F2EDE4",
  "blanco": "#FFFFFF",
  "gris": "#9E9E9E",
  "gris claro": "#D5D8DC",
  "gris oscuro": "#4F4F4F",
  "plateado": "#C0C0C0",
  "plata": "#C0C0C0",
  "negro": "#111111"
};
const _sfc_main = {
  name: "TenantProductVariablesIndex",
  components: {
    ProductVariablesImport
  },
  data() {
    return {
      resource: "product-variables",
      records: [],
      loading: false,
      loading_submit: false,
      showDialogForm: false,
      showImportDialog: false,
      errors: {},
      form: {},
      new_value: { value: "", color: DEFAULT_COLOR },
      color_touched: false
    };
  },
  watch: {
    "new_value.value"(value) {
      if (this.form.value_type !== "color" || this.color_touched) {
        return;
      }
      const last = (value || "").split(",").pop();
      const color = this.colorFromName(last);
      if (color) {
        this.new_value.color = color;
      }
    }
  },
  computed: {
    titleForm() {
      return this.form.id ? `Editar variable · ${this.form.name || ""}` : "Nueva variable";
    },
    valueErrors() {
      const messages = {};
      Object.keys(this.errors).forEach((key) => {
        if (key.startsWith("values")) {
          messages[key] = this.errors[key][0];
        }
      });
      return messages;
    }
  },
  created() {
    this.initForm();
    this.load();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        value_type: "list",
        values: []
      };
      this.new_value = { value: "", color: DEFAULT_COLOR };
      this.color_touched = false;
    },
    colorFromName(name) {
      const key = (name || "").toString().normalize("NFD").toLowerCase().replace(/[^a-z0-9 #]/g, "").replace(/\s+/g, " ").trim();
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(key)) {
        return key.toUpperCase();
      }
      return COLOR_NAMES[key] || COLOR_NAMES[key.replace(/s$/, "")] || null;
    },
    load() {
      this.loading = true;
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data || [];
      }).then(() => {
        this.loading = false;
      });
    },
    clickCreate() {
      this.initForm();
      this.showDialogForm = true;
    },
    clickEdit(row) {
      this.errors = {};
      this.form = {
        id: row.id,
        name: row.name,
        value_type: row.value_type,
        values: row.values.map((value) => ({ ...value }))
      };
      this.new_value = { value: "", color: DEFAULT_COLOR };
      this.color_touched = false;
      this.showDialogForm = true;
    },
    cancelEdit() {
      this.showDialogForm = false;
      this.initForm();
    },
    addValue() {
      const values = (this.new_value.value || "").split(",").map((value) => value.trim()).filter((value) => value !== "");
      if (values.length === 0) {
        return this.$message.warning("Escribe un valor primero");
      }
      const skipped = [];
      values.forEach((value) => {
        const exists = this.form.values.some((row2) => row2.value.toLowerCase() === value.toLowerCase());
        if (exists) {
          skipped.push(value);
          return;
        }
        const row = { id: null, value, active: true };
        if (this.form.value_type === "color") {
          row.color = !this.color_touched && this.colorFromName(value) || this.new_value.color;
        }
        this.form.values.push(row);
      });
      if (skipped.length > 0) {
        this.$message.warning(`Ya existe${skipped.length !== 1 ? "n" : ""}: ${skipped.join(", ")}`);
      }
      this.new_value.value = "";
      this.color_touched = false;
    },
    removeValue(index2) {
      this.form.values.splice(index2, 1);
    },
    submit() {
      this.errors = {};
      if (this.form.values.length === 0) {
        return this.$message.warning("Agrega al menos un valor");
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          (response.data.warnings || []).forEach((warning) => {
            this.$message.warning(warning);
          });
          this.showDialogForm = false;
          this.initForm();
          this.load();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || error.response.data;
        } else {
          this.$message.error("Error inesperado al guardar la variable");
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    toggleActive(row) {
      this.$http.post(`/${this.resource}/toggle/${row.id}`).then((response) => {
        if (response.data.success) {
          row.active = !row.active;
          this.$message.success(response.data.message);
        }
      }).catch(() => {
        this.$message.error("No se pudo cambiar el estado de la variable");
      });
    },
    clickDelete(row) {
      this.$confirm(`¿Eliminar la variable "${row.name}" y sus valores?`, "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.$http.delete(`/${this.resource}/${row.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.load();
          } else {
            this.$message.error(response.data.message);
          }
        });
      }).catch(() => {
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-settings" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-clipboard-list", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" } }), _c("path", { attrs: { "d": "M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2" } }), _c("path", { attrs: { "d": "M9 12l.01 0" } }), _c("path", { attrs: { "d": "M13 12l2 0" } }), _c("path", { attrs: { "d": "M9 16l.01 0" } }), _c("path", { attrs: { "d": "M13 16l2 0" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showImportDialog = true;
  } } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Importar ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nueva variable ")])])]), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", { staticClass: "align-middle" }, [_c("el-switch", { attrs: { "value": row.active }, on: { "change": function($event) {
      return _vm.toggleActive(row);
    } } })], 1), _c("td", { staticClass: "align-middle" }, [_c("span", { staticClass: "fw-semibold" }, [_vm._v(_vm._s(row.name))]), row.items_count > 0 ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Usada en " + _vm._s(row.items_count) + " producto" + _vm._s(row.items_count !== 1 ? "s" : "") + " ")]) : _vm._e()]), _c("td", { staticClass: "align-middle" }, [_c("el-tag", { attrs: { "size": "mini", "effect": "plain", "type": row.value_type === "color" ? "warning" : "primary" } }, [_vm._v(" " + _vm._s(row.value_type === "color" ? "Con color" : "Lista") + " ")])], 1), _c("td", { staticClass: "align-middle" }, _vm._l(row.values, function(value) {
      return _c("el-tag", { key: value.id, staticClass: "me-1 mb-1", attrs: { "size": "mini", "effect": "plain", "type": "info" } }, [row.value_type === "color" ? _c("span", { staticClass: "pv-color-dot", style: { background: value.color } }) : _vm._e(), _vm._v(_vm._s(value.value) + " ")]);
    }), 1), _c("td", { staticClass: "align-middle text-end text-nowrap" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button", "plain": "", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEdit(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "plain": "", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), !_vm.loading && _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-3", attrs: { "colspan": "5" } }, [_vm._v("Aún no hay variables registradas")])]) : _vm._e()], 2)])])])]), _c("el-dialog", { attrs: { "title": _vm.titleForm, "visible": _vm.showDialogForm, "close-on-click-modal": false, "width": "540px", "top": "7vh" }, on: { "close": _vm.cancelEdit } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la variable")]), _c("el-input", { attrs: { "placeholder": "Ej: Talla, Color, Material" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.value_type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de valor")]), _c("el-select", { model: { value: _vm.form.value_type, callback: function($$v) {
    _vm.$set(_vm.form, "value_type", $$v);
  }, expression: "form.value_type" } }, [_c("el-option", { attrs: { "label": "Lista simple", "value": "list" } }), _c("el-option", { attrs: { "label": "Lista con color", "value": "color" } })], 1), _vm.errors.value_type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.value_type[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "mt-2" }, [_vm._v("Valores de la variable")]), _c("div", { staticClass: "pv-add-row mb-2" }, [_c("el-input", { attrs: { "placeholder": "Ej: S, M, L (separa con comas para agregar varios)" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    return _vm.addValue.apply(null, arguments);
  } }, model: { value: _vm.new_value.value, callback: function($$v) {
    _vm.$set(_vm.new_value, "value", $$v);
  }, expression: "new_value.value" } }), _vm.form.value_type === "color" ? _c("label", { staticClass: "pv-color-input", attrs: { "title": "Color del valor" } }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.new_value.color, expression: "new_value.color" }], attrs: { "type": "color" }, domProps: { "value": _vm.new_value.color }, on: { "input": [function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.new_value, "color", $event.target.value);
  }, function($event) {
    _vm.color_touched = true;
  }] } })]) : _vm._e(), _c("el-button", { attrs: { "plain": "" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.addValue.apply(null, arguments);
  } } }, [_vm._v("+ Agregar")])], 1), _c("div", _vm._l(_vm.form.values, function(value, index2) {
    return _c("el-tag", { key: "draft-value-" + index2, staticClass: "me-1 mb-1", attrs: { "size": "small", "effect": "plain", "closable": "", "type": value.active === false ? "info" : "" }, on: { "close": function($event) {
      return _vm.removeValue(index2);
    } } }, [_vm.form.value_type === "color" ? _c("span", { staticClass: "pv-color-dot", style: { background: value.color } }) : _vm._e(), _vm._v(_vm._s(value.value) + " ")]);
  }), 1), _vm._l(_vm.valueErrors, function(message, key) {
    return _c("small", { key: "value-error-" + key, staticClass: "form-control-feedback text-danger d-block", domProps: { "textContent": _vm._s(message) } });
  }), _c("p", { staticClass: "text-muted mb-0" }, [_c("small", [_vm._v("Escribe un valor y presiona Enter o el botón Agregar. Quita valores con la ✕ de cada uno.")])])], 2)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cancelEdit.apply(null, arguments);
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar variable")])], 1)]), _c("product-variables-import", { attrs: { "showDialog": _vm.showImportDialog }, on: { "update:showDialog": function($event) {
    _vm.showImportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showImportDialog = $event;
  }, "imported": _vm.load } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Atributos de productos")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "70px" } }, [_vm._v("Activo")]), _c("th", { staticStyle: { "width": "22%" } }, [_vm._v("Nombre")]), _c("th", { staticStyle: { "width": "110px" } }, [_vm._v("Tipo")]), _c("th", [_vm._v("Valores")]), _c("th", { staticClass: "text-end", staticStyle: { "width": "100px" } }, [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "8f600611",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
