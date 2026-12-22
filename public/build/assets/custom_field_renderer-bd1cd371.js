import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  name: "CustomFieldsRenderer",
  props: {
    // Tipo de documento para filtrar campos habilitados
    documentType: {
      type: String,
      required: true,
      validator: function(value) {
        return ["documents", "sale_notes", "dispatches", "order_notes", "quotations"].includes(value);
      }
    },
    // Datos del formulario (v-model.sync)
    formData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      customFields: [],
      loading: false,
      validationErrors: []
      // Almacena errores de validación
    };
  },
  computed: {
    // Alias para facilitar el acceso a formData
    data: {
      get() {
        return this.formData;
      },
      set(value) {
        this.$emit("update:formData", value);
      }
    }
  },
  created() {
    this.loadCustomFields();
  },
  methods: {
    /**
     * Cargar campos personalizados habilitados para este tipo de documento
     */
    loadCustomFields() {
      this.loading = true;
      const endpoint = this.getTypeEndpoint();
      const request = endpoint ? this.$http.get(`/configurations/custom-fields/${endpoint}`) : this.$http.post("/configurations/custom-fields/records", {
        column: "name",
        value: ""
      });
      request.then((response) => {
        const enabledField = this.getEnabledFieldName();
        this.customFields = (response.data.data || []).filter((field) => field[enabledField]).sort((a, b) => a.order - b.order);
        this.customFields.forEach((field) => {
          if (!(field.slug in this.formData)) {
            if (field.type === "checkbox") {
              this.$set(this.formData, field.slug, []);
            } else {
              this.$set(this.formData, field.slug, null);
            }
          }
        });
        this.loading = false;
      }).catch((error) => {
        console.error("Error cargando campos personalizados:", error);
        this.loading = false;
      });
    },
    getTypeEndpoint() {
      const map = {
        "documents": "documents",
        "sale_notes": "sale-notes",
        "dispatches": "dispatches",
        "order_notes": "order-notes",
        "quotations": "quotations"
      };
      return map[this.documentType] || null;
    },
    /**
     * Obtener el nombre del campo booleano según el tipo de documento
     * @returns {string}
     */
    getEnabledFieldName() {
      const map = {
        "documents": "enabled_for_documents",
        "sale_notes": "enabled_for_sale_notes",
        "dispatches": "enabled_for_dispatches",
        "order_notes": "enabled_for_order_notes",
        "quotations": "enabled_for_quotations"
      };
      return map[this.documentType] || "enabled_for_documents";
    },
    /**
     * Normalizar opciones: soporta tanto array como string con comas/newlines
     * Útil para datos guardados antes de la actualización
     * @param {Array|String} options
     * @returns {Array}
     */
    normalizeOptions(options) {
      if (!options)
        return [];
      if (Array.isArray(options)) {
        if (options.length === 1 && typeof options[0] === "string" && options[0].includes(",")) {
          return options[0].split(",").map((opt) => opt.trim()).filter((opt) => opt.length > 0);
        }
        return options;
      }
      if (typeof options === "string") {
        return options.split(/[\n,]/).map((opt) => opt.trim()).filter((opt) => opt.length > 0);
      }
      return [];
    },
    /**
     * Validar que todos los campos requeridos estén rellenos
     * @returns {Object} { valid: boolean, errors: Array }
     */
    validateRequiredFields() {
      const errors = [];
      this.customFields.forEach((field) => {
        if (field.required) {
          const value = this.formData[field.slug];
          if (value === null || value === void 0 || value === "") {
            errors.push(`${field.name} es requerido`);
          }
          if (Array.isArray(value) && value.length === 0) {
            errors.push(`${field.name} es requerido`);
          }
        }
      });
      this.validationErrors = errors;
      return {
        valid: errors.length === 0,
        errors
      };
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.customFields.length > 0 ? _c("div", { staticClass: "row p-0 py-1 py-md-2 px-md-2 m-0 mx-1" }, [_vm._m(0), _vm._l(_vm.customFields, function(field) {
    return _c("div", { key: field.id, staticClass: "col-md-4" }, [field.type === "text" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "placeholder": `Ingresa ${field.name}`, "required": field.required }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, $$v);
    }, expression: "data[field.slug]" } })], 1) : field.type === "number" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "type": "number", "placeholder": `Ingresa ${field.name}`, "required": field.required }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, _vm._n($$v));
    }, expression: "data[field.slug]" } })], 1) : field.type === "textarea" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": `Ingresa ${field.name}`, "required": field.required }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, $$v);
    }, expression: "data[field.slug]" } })], 1) : field.type === "select" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-select", { attrs: { "placeholder": `Selecciona ${field.name}`, "required": field.required, "clearable": "" }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, $$v);
    }, expression: "data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
      return _c("el-option", { key: option, attrs: { "label": option, "value": option } });
    }), 1)], 1) : field.type === "checkbox" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-checkbox-group", { attrs: { "required": field.required }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, $$v);
    }, expression: "data[field.slug]" } }, _vm._l(_vm.normalizeOptions(field.options), function(option) {
      return _c("el-checkbox", { key: option, attrs: { "label": option, "value": option } });
    }), 1)], 1) : field.type === "date" ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(field.name) + " "), field.required ? _c("span", { staticClass: "text-danger" }, [_vm._v("*")]) : _vm._e()]), _c("el-date-picker", { attrs: { "type": "date", "placeholder": `Selecciona ${field.name}`, "required": field.required, "format": "yyyy-MM-dd", "value-format": "yyyy-MM-dd" }, model: { value: _vm.data[field.slug], callback: function($$v) {
      _vm.$set(_vm.data, field.slug, $$v);
    }, expression: "data[field.slug]" } })], 1) : _vm._e()]);
  })], 2) : _vm._e();
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12" }, [_c("hr"), _c("h5", { staticClass: "mb-0" }, [_vm._v("Campos Personalizados")])]);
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
const CustomFieldsRenderer = __component__.exports;
export {
  CustomFieldsRenderer as C
};
