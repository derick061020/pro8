import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { q as queryString } from "./base-f17dfd72.js";
import { d as draggable, S as Swal } from "./vue-clipboard-4d1accef.js";
const column_picker_vue_vue_type_style_index_0_scoped_b4262ba0_lang = "";
const _sfc_main$4 = {
  name: "ImportColumnPicker",
  components: { draggable },
  props: {
    columns: { type: Array, default: () => [] },
    groups: { type: Array, default: () => [] },
    value: { type: Array, default: () => [] },
    availableHint: { type: String, default: "Haz clic en una columna para agregarla al archivo" },
    activeHint: { type: String, default: "El Excel debe traer estas columnas en este orden. Arrastra para reordenar." }
  },
  data() {
    return {
      searchAvailable: "",
      searchActive: ""
    };
  },
  computed: {
    activeKeys() {
      return this.value || [];
    },
    byKey() {
      const map = {};
      this.columns.forEach((col) => {
        map[col.key] = col;
      });
      return map;
    },
    activeColumns() {
      return this.activeKeys.map((key) => this.byKey[key]).filter((col) => !!col);
    },
    activeColumnsDraggable: {
      get() {
        return this.activeColumns;
      },
      set(columns) {
        this.$emit("input", columns.map((col) => col.key));
      }
    },
    filteredAvailable() {
      const term = this.searchAvailable.trim().toLowerCase();
      if (!term)
        return this.columns;
      return this.columns.filter((col) => col.label.toLowerCase().includes(term));
    },
    /**
     * Columnas disponibles repartidas en bloques. Sin grupos definidos (o
     * mientras se busca) se devuelve un único bloque plano.
     */
    availableSections() {
      const columns = this.filteredAvailable;
      if (!this.groups.length) {
        return [{ key: "all", label: "", hint: null, columns }];
      }
      const sections = this.groups.map((group) => ({
        key: group.key,
        label: group.label,
        hint: group.hint,
        columns: columns.filter((col) => col.group === group.key)
      })).filter((section) => section.columns.length > 0);
      const grouped = this.groups.map((group) => group.key);
      const orphans = columns.filter((col) => grouped.indexOf(col.group) === -1);
      if (orphans.length) {
        sections.push({ key: "other", label: "Otros datos", hint: null, columns: orphans });
      }
      return sections;
    },
    filteredActive() {
      const term = this.searchActive.trim().toLowerCase();
      if (!term)
        return this.activeColumns;
      return this.activeColumns.filter((col) => col.label.toLowerCase().includes(term));
    }
  },
  methods: {
    isActive(key) {
      return this.activeKeys.indexOf(key) !== -1;
    },
    toggle(key) {
      const column = this.byKey[key];
      if (this.isActive(key)) {
        if (column && column.required) {
          this.$message.warning(`"${column.label}" es obligatoria para este formato`);
          return;
        }
        this.remove(key);
        return;
      }
      this.$emit("input", this.activeKeys.concat([key]));
    },
    remove(key) {
      const column = this.byKey[key];
      if (column && column.required)
        return;
      this.$emit("input", this.activeKeys.filter((k) => k !== key));
    },
    allSelected(section) {
      return section.columns.every((col) => this.isActive(col.key));
    },
    toggleGroup(section) {
      if (this.allSelected(section)) {
        const removable = section.columns.filter((col) => !col.required).map((col) => col.key);
        this.$emit("input", this.activeKeys.filter((key) => removable.indexOf(key) === -1));
        return;
      }
      const missing = section.columns.map((col) => col.key).filter((key) => !this.isActive(key));
      this.$emit("input", this.activeKeys.concat(missing));
    },
    /** Letra de la columna en el Excel (A, B, C...) */
    letterOf(key) {
      let index = this.activeKeys.indexOf(key);
      if (index < 0)
        return "-";
      let letter = "";
      index += 1;
      while (index > 0) {
        const remainder = (index - 1) % 26;
        letter = String.fromCharCode(65 + remainder) + letter;
        index = Math.floor((index - remainder - 1) / 26);
      }
      return letter;
    }
  }
};
var _sfc_render$4 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "dp-wrap" }, [_c("div", { staticClass: "dp-panel" }, [_c("div", { staticClass: "dp-panel__head" }, [_c("span", { staticClass: "dp-panel__label" }, [_vm._v("Disponibles")]), _c("el-tooltip", { attrs: { "content": _vm.availableHint, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question dp-panel__help" })]), _c("span", { staticClass: "dp-panel__count" }, [_vm._v(_vm._s(_vm.activeKeys.length) + " / " + _vm._s(_vm.columns.length))])], 1), _c("div", { staticClass: "dp-panel__search" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("path", { attrs: { "d": "m21 21-4.3-4.3" } })]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.searchAvailable, expression: "searchAvailable" }], staticClass: "dp-search-input", attrs: { "placeholder": "Buscar..." }, domProps: { "value": _vm.searchAvailable }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.searchAvailable = $event.target.value;
  } } })]), _c("div", { staticClass: "dp-panel__list" }, [_vm._l(_vm.availableSections, function(section) {
    return [section.label ? _c("div", { key: "g-" + section.key, staticClass: "dp-group" }, [_c("div", { staticClass: "dp-group__title" }, [_c("span", [_vm._v(" " + _vm._s(section.label) + " "), section.hint ? _c("el-tooltip", { attrs: { "content": section.hint, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question dp-panel__help" })]) : _vm._e()], 1), _c("button", { staticClass: "dp-group__toggle", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.toggleGroup(section);
    } } }, [_vm._v(" " + _vm._s(_vm.allSelected(section) ? "Quitar" : "Todas") + " ")])])]) : _vm._e(), _vm._l(section.columns, function(col) {
      return _c("div", { key: col.key, staticClass: "dp-item dp-item--toggle", class: { "dp-item--checked": _vm.isActive(col.key) }, on: { "click": function($event) {
        return _vm.toggle(col.key);
      } } }, [_c("span", { staticClass: "dp-item__title" }, [_vm._v(" " + _vm._s(col.label) + " "), col.hint ? _c("el-tooltip", { attrs: { "content": col.hint, "placement": "top" } }, [_c("span", { staticClass: "dp-item__info", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("svg", { staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "12", "cy": "12", "r": "10" } }), _c("path", { attrs: { "d": "M12 16v-4" } }), _c("path", { attrs: { "d": "M12 8h.01" } })])])]) : _vm._e(), col.required ? _c("el-tooltip", { attrs: { "content": "Obligatoria", "placement": "top" } }, [_c("i", { staticClass: "el-icon-lock dp-item__req" })]) : _vm._e()], 1), _c("el-checkbox", { staticClass: "dp-item__check", attrs: { "value": _vm.isActive(col.key) }, nativeOn: { "click": function($event) {
        $event.preventDefault();
      } } })], 1);
    })];
  }), _vm.filteredAvailable.length === 0 ? _c("p", { staticClass: "dp-panel__empty" }, [_vm._v("Sin resultados")]) : _vm._e()], 2)]), _c("div", { staticClass: "dp-panel" }, [_c("div", { staticClass: "dp-panel__head" }, [_c("span", { staticClass: "dp-panel__label" }, [_vm._v("En tu Excel")]), _c("el-tooltip", { attrs: { "content": _vm.activeHint, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question dp-panel__help" })]), _c("span", { staticClass: "dp-panel__count" }, [_vm._v(_vm._s(_vm.activeKeys.length))])], 1), _c("div", { staticClass: "dp-panel__search" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("path", { attrs: { "d": "m21 21-4.3-4.3" } })]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.searchActive, expression: "searchActive" }], staticClass: "dp-search-input", attrs: { "placeholder": "Buscar..." }, domProps: { "value": _vm.searchActive }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.searchActive = $event.target.value;
  } } })]), _c("div", { staticClass: "dp-panel__list" }, [_c("draggable", { attrs: { "handle": ".drag-handle", "animation": "150", "ghost-class": "dp-item--ghost", "disabled": _vm.searchActive !== "" }, model: { value: _vm.activeColumnsDraggable, callback: function($$v) {
    _vm.activeColumnsDraggable = $$v;
  }, expression: "activeColumnsDraggable" } }, _vm._l(_vm.filteredActive, function(col, index) {
    return _c("div", { key: col.key, staticClass: "dp-item dp-item--active" }, [_c("span", { staticClass: "drag-handle" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } })])]), _c("span", { staticClass: "dp-item__letter" }, [_vm._v(_vm._s(_vm.letterOf(col.key)))]), _c("span", { staticClass: "dp-item__title" }, [_vm._v(_vm._s(col.label))]), !col.required ? _c("button", { staticClass: "dp-item__remove", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.remove(col.key);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "18", "y1": "6", "x2": "6", "y2": "18" } }), _c("line", { attrs: { "x1": "6", "y1": "6", "x2": "18", "y2": "18" } })])]) : _c("el-tooltip", { attrs: { "content": "Obligatoria", "placement": "top" } }, [_c("span", { staticClass: "dp-item__lock" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "11", "width": "18", "height": "11", "rx": "2", "ry": "2" } }), _c("path", { attrs: { "d": "M7 11V7a5 5 0 0 1 10 0v4" } })])])])], 1);
  }), 0), _vm.filteredActive.length === 0 ? _c("p", { staticClass: "dp-panel__empty" }, [_vm._v(" Aún no has elegido columnas ")]) : _vm._e()], 1)])]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  "b4262ba0",
  null,
  null
);
const ImportColumnPicker = __component__$4.exports;
const import_dialog_vue_vue_type_style_index_0_scoped_d501698a_lang = "";
const _sfc_main$3 = {
  name: "ImportDialog",
  components: { ImportColumnPicker },
  props: {
    showDialog: { type: Boolean, default: false },
    title: { type: String, default: "Importar" },
    /** Clave del formato en el catálogo del backend */
    format: { type: String, required: true },
    /** Endpoint POST que recibe file + columns (+ scopes) + establishment_id */
    action: { type: String, required: true },
    /** Exige elegir establecimiento en cada archivo, además de lo que pida el formato */
    destinationRequired: { type: Boolean, default: false },
    /** Etiqueta de la opción "sin establecimiento" */
    allOptionLabel: { type: String, default: "Todos los establecimientos" },
    destinationHint: { type: String, default: "" },
    /**
     * Validación adicional propia del formato.
     * Recibe (claves activas, catálogo) y devuelve el mensaje de error o null.
     */
    selectionValidator: { type: Function, default: null },
    /** Acepta además el comprimido de la exportación (.zip con Excel y/o fotos) */
    acceptZip: { type: Boolean, default: false },
    /** Permite descargar la plantilla con la hoja "Series" */
    seriesTemplate: { type: Boolean, default: false }
  },
  data() {
    return {
      loading_tables: false,
      processing: false,
      columns: [],
      groups: [],
      formatRequired: [],
      scopes: [],
      activeScopes: [],
      establishmentColumns: [],
      activeKeys: [],
      establishments: [],
      files: [],
      bulk_establishment_id: null,
      uid: 0,
      with_series: false,
      dragging: false
    };
  },
  computed: {
    storageKey() {
      return `import_columns:${this.format}`;
    },
    hasScopes() {
      return this.scopes.length > 0;
    },
    catalogOrder() {
      const order = {};
      this.columns.forEach((col, index) => {
        order[col.key] = index;
      });
      return order;
    },
    /** Obligatorias del formato más las de los ámbitos activos */
    requiredKeys() {
      let keys = this.formatRequired.slice();
      this.scopes.forEach((scope) => {
        if (this.isScopeActive(scope.key)) {
          keys = keys.concat(scope.required || []);
        }
      });
      return keys.filter((key, index) => keys.indexOf(key) === index);
    },
    /** Columnas permitidas con los ámbitos activos */
    allowedKeys() {
      if (!this.hasScopes) {
        return this.columns.map((col) => col.key);
      }
      const groups = ["key"].concat(this.activeScopes);
      const keys = this.columns.filter((col) => groups.indexOf(col.group) !== -1).map((col) => col.key).concat(this.requiredKeys);
      return keys.filter((key, index) => keys.indexOf(key) === index);
    },
    pickerColumns() {
      if (!this.hasScopes) {
        return this.columns;
      }
      return this.columns.filter((col) => this.allowedKeys.indexOf(col.key) !== -1).map((col) => Object.assign({}, col, {
        required: this.requiredKeys.indexOf(col.key) !== -1
      }));
    },
    pickerGroups() {
      if (!this.hasScopes) {
        return this.groups;
      }
      return this.groups.filter((group) => group.key === "key" || this.isScopeActive(group.key));
    },
    pendingCount() {
      return this.files.filter((row) => row.status !== "success").length;
    },
    /** Reglas pendientes de los ámbitos (espejo de la validación del backend) */
    selectionErrors() {
      if (!this.columns.length)
        return [];
      const errors = [];
      const has = (key) => this.activeKeys.indexOf(key) !== -1;
      if (this.hasScopes) {
        if (!this.activeScopes.length) {
          errors.push("Elija al menos un ámbito a importar.");
        }
        this.scopes.forEach((scope) => {
          if (!this.isScopeActive(scope.key))
            return;
          const missing = (scope.required || []).filter((key) => !has(key));
          if (missing.length) {
            const labels = missing.map((key) => this.labelOf(key)).join(", ");
            errors.push(`${scope.label}: faltan columnas obligatorias: ${labels}.`);
          }
          (scope.at_least_one || []).forEach((rule) => {
            if (!rule.keys.some(has))
              errors.push(rule.message);
          });
        });
      }
      if (this.selectionValidator) {
        const error = this.selectionValidator(this.activeKeys, this.columns);
        if (error)
          errors.push(error);
      }
      return errors;
    },
    /**
     * Avisos que no bloquean: columnas sin las cuales un ámbito solo puede
     * actualizar registros existentes.
     */
    selectionNotices() {
      if (!this.hasScopes || !this.columns.length)
        return [];
      const notices = [];
      this.scopes.forEach((scope) => {
        if (!this.isScopeActive(scope.key))
          return;
        const missing = (scope.create_required || []).filter((key) => this.activeKeys.indexOf(key) === -1);
        if (!missing.length)
          return;
        const labels = missing.map((key) => this.labelOf(key)).join(", ");
        notices.push(
          `${scope.label}: sin ${labels} solo se actualizarán los existentes; los códigos internos nuevos se reportarán como error.`
        );
      });
      return notices;
    },
    selectionError() {
      return this.selectionErrors.length ? this.selectionErrors[0] : null;
    },
    destinationIsRequired() {
      if (this.destinationRequired)
        return true;
      return this.establishmentColumns.some((key) => this.activeKeys.indexOf(key) !== -1);
    },
    destinationTooltip() {
      const base = "Puedes subir varios archivos y enviar cada uno a un establecimiento.";
      return this.destinationHint ? `${base} ${this.destinationHint}` : base;
    }
  },
  watch: {
    destinationIsRequired(required) {
      if (!required)
        return;
      const single = this.establishments.length === 1 ? this.establishments[0].id : null;
      this.files.forEach((row) => {
        if (!row.establishment_id && row.status !== "success")
          row.establishment_id = single;
      });
      if (this.bulk_establishment_id === 0)
        this.bulk_establishment_id = null;
    }
  },
  methods: {
    async onOpen() {
      this.files = [];
      this.bulk_establishment_id = null;
      await this.onFetchColumns();
    },
    async onFetchColumns() {
      this.loading_tables = true;
      try {
        const response = await this.$http.get("/items/import/columns");
        const config = (response.data.formats || {})[this.format] || {};
        this.columns = config.columns || [];
        this.groups = config.groups || [];
        this.formatRequired = config.required || [];
        this.scopes = config.scopes || [];
        this.establishmentColumns = config.establishment_columns || [];
        this.establishments = response.data.establishments || [];
        this.restoreSelection(config);
      } catch (e) {
        this.$message.error("No se pudo obtener la configuración de columnas");
      } finally {
        this.loading_tables = false;
      }
    },
    /**
     * Recupera la última selección del usuario, descartando columnas y
     * ámbitos que ya no existen y forzando las obligatorias.
     */
    restoreSelection(config) {
      let stored = null;
      try {
        stored = JSON.parse(localStorage.getItem(this.storageKey));
      } catch (e) {
        stored = null;
      }
      const storedKeys = Array.isArray(stored) ? stored : stored && stored.keys || [];
      const storedScopes = stored && !Array.isArray(stored) ? stored.scopes || [] : [];
      if (this.hasScopes) {
        const available = this.scopes.filter((scope) => scope.available).map((scope) => scope.key);
        const scopes = storedScopes.filter((key) => available.indexOf(key) !== -1);
        this.activeScopes = scopes.length ? scopes : config.default_scopes || [];
      } else {
        this.activeScopes = [];
      }
      let keys = storedKeys.filter((key) => this.allowedKeys.indexOf(key) !== -1);
      if (!keys.length) {
        keys = this.hasScopes ? this.defaultKeysForScopes(this.activeScopes) : config.defaults || this.columns.map((col) => col.key);
      }
      this.activeKeys = this.insertInCatalogOrder(keys, this.requiredKeys);
    },
    isScopeActive(key) {
      return this.activeScopes.indexOf(key) !== -1;
    },
    labelOf(key) {
      const column = this.columns.find((col) => col.key === key);
      return column ? column.label : key;
    },
    defaultKeysForScope(scope) {
      const required = scope.required || [];
      return this.columns.filter((col) => required.indexOf(col.key) !== -1 || col.group === scope.key && col.default).map((col) => col.key);
    },
    defaultKeysForScopes(scopeKeys) {
      let keys = this.formatRequired.slice();
      this.scopes.filter((scope) => scopeKeys.indexOf(scope.key) !== -1).forEach((scope) => {
        keys = this.insertInCatalogOrder(keys, this.defaultKeysForScope(scope));
      });
      return this.insertInCatalogOrder([], keys);
    },
    /**
     * Inserta columnas nuevas respetando el orden del catálogo sin mover las
     * que el usuario ya ordenó a mano.
     */
    insertInCatalogOrder(keys, newKeys) {
      const order = this.catalogOrder;
      const result = keys.slice();
      newKeys.forEach((key) => {
        if (result.indexOf(key) !== -1 || order[key] === void 0)
          return;
        const position = result.findIndex((existing) => {
          const existingOrder = order[existing] === void 0 ? Infinity : order[existing];
          return existingOrder > order[key];
        });
        if (position === -1) {
          result.push(key);
        } else {
          result.splice(position, 0, key);
        }
      });
      return result;
    },
    toggleScope(scope) {
      if (!scope.available || this.processing)
        return;
      if (this.isScopeActive(scope.key)) {
        this.activeScopes = this.activeScopes.filter((key) => key !== scope.key);
        this.$nextTick(() => {
          this.onColumnsChange(this.activeKeys.filter((key) => this.allowedKeys.indexOf(key) !== -1));
        });
        return;
      }
      this.activeScopes = this.scopes.map((item) => item.key).filter((key) => key === scope.key || this.isScopeActive(key));
      this.onColumnsChange(this.insertInCatalogOrder(this.activeKeys, this.defaultKeysForScope(scope)));
    },
    onColumnsChange(keys) {
      this.activeKeys = this.insertInCatalogOrder(keys, this.requiredKeys);
      this.persistSelection();
    },
    persistSelection() {
      try {
        const value = this.hasScopes ? { scopes: this.activeScopes, keys: this.activeKeys } : this.activeKeys;
        localStorage.setItem(this.storageKey, JSON.stringify(value));
      } catch (e) {
      }
    },
    resetColumns() {
      try {
        localStorage.removeItem(this.storageKey);
      } catch (e) {
      }
      this.onFetchColumns();
    },
    downloadFormat() {
      if (!this.activeKeys.length) {
        this.$message.warning("Elija al menos una columna");
        return;
      }
      if (this.selectionError) {
        this.$message.warning(this.selectionError);
        return;
      }
      const params = [`columns=${encodeURIComponent(this.activeKeys.join(","))}`];
      if (this.hasScopes) {
        params.push(`scopes=${encodeURIComponent(this.activeScopes.join(","))}`);
      }
      if (this.seriesTemplate && this.with_series) {
        params.push("series=1");
      }
      window.open(`/items/import/format/${this.format}?${params.join("&")}`, "_blank");
    },
    pickFiles() {
      this.$refs.fileInput.click();
    },
    onFilesSelected(event) {
      this.addFiles(event.target.files);
      event.target.value = "";
    },
    onDrop(event) {
      this.dragging = false;
      if (this.processing)
        return;
      this.addFiles(event.dataTransfer ? event.dataTransfer.files : []);
    },
    addFiles(fileList) {
      const selected = Array.from(fileList || []);
      selected.forEach((file) => {
        const valid = this.acceptZip ? /\.(xlsx|zip)$/i : /\.xlsx$/i;
        if (!valid.test(file.name)) {
          this.$message.warning(`"${file.name}" no es un archivo .xlsx${this.acceptZip ? " ni .zip" : ""}. Ábralo en Excel y guárdelo como "Libro de Excel (.xlsx)".`);
          return;
        }
        const duplicated = this.files.some((row) => row.name === file.name && row.size === file.size);
        if (duplicated)
          return;
        this.files.push({
          uid: ++this.uid,
          file,
          name: file.name,
          size: file.size,
          establishment_id: this.defaultDestination(),
          status: "pending",
          message: ""
        });
      });
    },
    /**
     * Destino sugerido para un archivo nuevo: lo último elegido en "aplicar
     * a todos", el único establecimiento disponible, o sin destino.
     */
    defaultDestination() {
      if (this.bulk_establishment_id !== null)
        return this.bulk_establishment_id;
      if (this.establishments.length === 1)
        return this.establishments[0].id;
      return this.destinationIsRequired ? null : 0;
    },
    removeFile(uid) {
      this.files = this.files.filter((row) => row.uid !== uid);
    },
    applyToAll(value) {
      this.files.forEach((row) => {
        if (row.status !== "success")
          row.establishment_id = value;
      });
    },
    statusLabel(row) {
      const labels = {
        pending: "Pendiente",
        uploading: "Procesando...",
        success: "Procesado",
        error: "Error"
      };
      return labels[row.status] || row.status;
    },
    statusIcon(row) {
      const icons = {
        uploading: "el-icon-loading",
        success: "el-icon-circle-check",
        error: "el-icon-circle-close"
      };
      return icons[row.status] || "el-icon-time";
    },
    humanSize(bytes) {
      if (!bytes)
        return "";
      const kb = bytes / 1024;
      return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`;
    },
    async submit() {
      if (!this.activeKeys.length) {
        this.$message.warning("Elija las columnas que trae el archivo");
        return;
      }
      if (this.selectionError) {
        this.$message.warning(this.selectionError);
        return;
      }
      if (!this.files.length) {
        this.$message.warning("Agregue al menos un archivo");
        return;
      }
      const pending = this.files.filter((row) => row.status !== "success");
      if (!pending.length) {
        this.$message.info("Todos los archivos ya fueron procesados");
        return;
      }
      if (this.destinationIsRequired && pending.some((row) => !row.establishment_id)) {
        this.$message.warning("Seleccione el establecimiento de destino de cada archivo");
        return;
      }
      this.processing = true;
      let succeeded = 0;
      for (const row of pending) {
        row.status = "uploading";
        row.message = "";
        const formData = new FormData();
        formData.append("file", row.file);
        formData.append("columns", JSON.stringify(this.activeKeys));
        if (this.hasScopes) {
          formData.append("scopes", JSON.stringify(this.activeScopes));
        }
        if (row.establishment_id) {
          formData.append("establishment_id", row.establishment_id);
        }
        try {
          const response = await this.$http.post(this.action, formData);
          const data = response.data || {};
          if (data.success) {
            row.status = "success";
            row.message = this.summarize(data);
            succeeded += 1;
          } else {
            row.status = "error";
            row.message = data.message || "No se pudo procesar el archivo";
          }
        } catch (error) {
          row.status = "error";
          row.message = this.requestErrorMessage(error);
        }
      }
      this.processing = false;
      if (succeeded) {
        this.$eventHub.$emit("reloadData");
        this.$eventHub.$emit("reloadTables");
        this.$message.success(`${succeeded} archivo(s) procesado(s) correctamente`);
      }
      const failed = this.files.filter((row) => row.status === "error");
      if (failed.length) {
        this.$message({
          message: `${failed.length} archivo(s) con error. Revise el detalle en la lista.`,
          type: "error",
          duration: 8e3,
          showClose: true
        });
      }
    },
    summarize(response) {
      const data = response.data || {};
      if (data.message)
        return data.message;
      const parts = [];
      if (data.registered !== void 0)
        parts.push(`${data.registered} fila(s) procesada(s)`);
      if (data.updated)
        parts.push(`${data.updated} actualizado(s)`);
      if (data.created)
        parts.push(`${data.created} creado(s)`);
      if (data.skipped)
        parts.push(`${data.skipped} omitido(s)`);
      if (data.not_found)
        parts.push(`${data.not_found} no encontrado(s)`);
      if (data.establishment)
        parts.push(data.establishment);
      return parts.length ? parts.join(" · ") : response.message || "Listo";
    },
    requestErrorMessage(error) {
      const response = error && error.response ? error.response : null;
      if (response && response.data) {
        if (response.data.message)
          return response.data.message;
        if (response.data.errors) {
          const first = Object.values(response.data.errors)[0];
          if (Array.isArray(first))
            return first[0];
        }
      }
      if (response && response.status === 413) {
        return "El archivo excede el tamaño máximo permitido por el servidor";
      }
      return "No se pudo importar el archivo. Verifique el formato e intente nuevamente.";
    },
    close() {
      this.$emit("update:showDialog", false);
      this.files = [];
      this.processing = false;
    }
  }
};
var _sfc_render$3 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.title, "visible": _vm.showDialog, "width": "900px", "custom-class": "imp-dialog" }, on: { "close": _vm.close, "open": _vm.onOpen } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_tables, expression: "loading_tables" }], staticClass: "imp-body" }, [_vm._t("notes"), _vm.hasScopes ? _c("section", { staticClass: "imp-section" }, [_c("header", { staticClass: "imp-section__head" }, [_c("span", { staticClass: "imp-section__num" }, [_vm._v("1")]), _c("span", { staticClass: "imp-section__title" }, [_vm._v("¿Qué vas a importar?")]), _c("el-tooltip", { attrs: { "content": "Cada opción agrega sus columnas obligatorias", "placement": "top" } }, [_c("i", { staticClass: "el-icon-question imp-help" })])], 1), _c("div", { staticClass: "imp-scopes" }, _vm._l(_vm.scopes, function(scope) {
    return _c("el-tooltip", { key: scope.key, attrs: { "content": scope.available ? scope.hint : scope.unavailable_reason, "disabled": !(scope.available ? scope.hint : scope.unavailable_reason), "placement": "top" } }, [_c("span", { staticClass: "imp-scope-wrap" }, [_c("el-button", { staticClass: "imp-scope", attrs: { "size": "small", "type": _vm.isScopeActive(scope.key) ? "primary" : "", "disabled": _vm.processing || !scope.available }, on: { "click": function($event) {
      return _vm.toggleScope(scope);
    } } }, [_c("i", { class: _vm.isScopeActive(scope.key) ? "el-icon-check" : "el-icon-plus" }), _vm._v(" " + _vm._s(scope.label) + " ")])], 1)]);
  }), 1)]) : _vm._e(), _c("section", { staticClass: "imp-section" }, [_c("header", { staticClass: "imp-section__head" }, [_c("span", { staticClass: "imp-section__num" }, [_vm._v(_vm._s(_vm.hasScopes ? 2 : 1))]), _c("span", { staticClass: "imp-section__title" }, [_vm._v("Columnas del Excel")]), _c("el-tooltip", { attrs: { "content": "Elige qué datos trae el archivo y en qué orden", "placement": "top" } }, [_c("i", { staticClass: "el-icon-question imp-help" })]), _c("el-button", { staticClass: "imp-section__action btn btn-sm", attrs: { "type": "text" }, on: { "click": _vm.resetColumns } }, [_vm._v(" Restablecer ")])], 1), _c("import-column-picker", { attrs: { "columns": _vm.pickerColumns, "groups": _vm.pickerGroups, "value": _vm.activeKeys }, on: { "input": _vm.onColumnsChange } }), _vm.selectionErrors.length ? _c("div", { staticClass: "imp-callout imp-callout--warning" }, [_c("i", { staticClass: "el-icon-warning" }), _c("div", _vm._l(_vm.selectionErrors, function(message, index) {
    return _c("div", { key: index }, [_vm._v(_vm._s(message))]);
  }), 0)]) : _vm._e(), _vm.selectionNotices.length ? _c("div", { staticClass: "imp-callout imp-callout--info" }, [_c("i", { staticClass: "el-icon-info" }), _c("div", _vm._l(_vm.selectionNotices, function(message, index) {
    return _c("div", { key: index }, [_vm._v(_vm._s(message))]);
  }), 0)]) : _vm._e(), _c("div", { staticClass: "imp-format" }, [_c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.downloadFormat.apply(null, arguments);
  } } }, [_c("i", { staticClass: "el-icon-download" }), _vm._v(" Descargar formato (" + _vm._s(_vm.activeKeys.length) + " columnas) ")]), _vm.seriesTemplate ? _c("el-checkbox", { model: { value: _vm.with_series, callback: function($$v) {
    _vm.with_series = $$v;
  }, expression: "with_series" } }, [_vm._v(" Con hoja de series ")]) : _vm._e()], 1)], 1), _c("section", { staticClass: "imp-section" }, [_c("header", { staticClass: "imp-section__head" }, [_c("span", { staticClass: "imp-section__num" }, [_vm._v(_vm._s(_vm.hasScopes ? 3 : 2))]), _c("span", { staticClass: "imp-section__title" }, [_vm._v("Archivos")]), _c("el-tooltip", { attrs: { "content": _vm.destinationTooltip, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question imp-help" })]), _vm.destinationIsRequired ? _c("span", { staticClass: "imp-section__tag" }, [_vm._v("Establecimiento obligatorio")]) : _vm._e()], 1), _c("input", { ref: "fileInput", staticStyle: { "display": "none" }, attrs: { "type": "file", "multiple": "", "accept": _vm.acceptZip ? ".xlsx,.zip" : ".xlsx" }, on: { "change": _vm.onFilesSelected } }), !_vm.files.length ? _c("button", { staticClass: "imp-drop", class: { "imp-drop--over": _vm.dragging }, attrs: { "type": "button" }, on: { "click": _vm.pickFiles, "dragover": function($event) {
    $event.preventDefault();
    _vm.dragging = true;
  }, "dragleave": function($event) {
    $event.preventDefault();
    _vm.dragging = false;
  }, "drop": function($event) {
    $event.preventDefault();
    return _vm.onDrop.apply(null, arguments);
  } } }, [_c("i", { staticClass: "el-icon-upload imp-drop__icon" }), _c("span", { staticClass: "imp-drop__title" }, [_vm._v("Arrastra tus archivos o haz clic para elegirlos")]), _c("small", { staticClass: "imp-drop__hint" }, [_vm._v(_vm._s(_vm.acceptZip ? ".xlsx o .zip" : ".xlsx") + " · puedes subir varios")])]) : [_c("div", { staticClass: "imp-files", class: { "imp-files--over": _vm.dragging }, on: { "dragover": function($event) {
    $event.preventDefault();
    _vm.dragging = true;
  }, "dragleave": function($event) {
    $event.preventDefault();
    _vm.dragging = false;
  }, "drop": function($event) {
    $event.preventDefault();
    return _vm.onDrop.apply(null, arguments);
  } } }, [_c("div", { staticClass: "imp-files__bar" }, [_c("el-button", { attrs: { "size": "small", "icon": "el-icon-plus", "disabled": _vm.processing }, on: { "click": _vm.pickFiles } }, [_vm._v(" Agregar ")]), _vm.files.length > 1 ? _c("div", { staticClass: "imp-files__bulk" }, [_c("span", [_vm._v("Todos a:")]), _c("el-select", { attrs: { "size": "small", "placeholder": "Establecimiento" }, on: { "change": _vm.applyToAll }, model: { value: _vm.bulk_establishment_id, callback: function($$v) {
    _vm.bulk_establishment_id = $$v;
  }, expression: "bulk_establishment_id" } }, [!_vm.destinationIsRequired ? _c("el-option", { attrs: { "label": _vm.allOptionLabel, "value": 0 } }) : _vm._e(), _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "label": e.description, "value": e.id } });
  })], 2)], 1) : _vm._e()], 1), _vm._l(_vm.files, function(row) {
    return _c("div", { key: row.uid, staticClass: "imp-file" }, [_c("i", { staticClass: "el-icon-document imp-file__icon" }), _c("div", { staticClass: "imp-file__info" }, [_c("span", { staticClass: "imp-file__name", attrs: { "title": row.name } }, [_vm._v(_vm._s(row.name))]), _c("small", { staticClass: "imp-file__meta" }, [_c("span", { staticClass: "imp-status", class: "imp-status--" + row.status }, [_c("i", { class: _vm.statusIcon(row) }), _vm._v(" " + _vm._s(_vm.statusLabel(row)) + " ")]), _vm._v(" · " + _vm._s(_vm.humanSize(row.size)) + " ")]), row.message ? _c("small", { staticClass: "imp-file__message", attrs: { "title": row.message } }, [_vm._v(_vm._s(row.message))]) : _vm._e()]), _c("el-select", { staticClass: "imp-file__dest", attrs: { "size": "small", "placeholder": "Establecimiento", "disabled": _vm.processing || row.status === "success" }, model: { value: row.establishment_id, callback: function($$v) {
      _vm.$set(row, "establishment_id", $$v);
    }, expression: "row.establishment_id" } }, [!_vm.destinationIsRequired ? _c("el-option", { attrs: { "label": _vm.allOptionLabel, "value": 0 } }) : _vm._e(), _vm._l(_vm.establishments, function(e) {
      return _c("el-option", { key: e.id, attrs: { "label": e.description, "value": e.id } });
    })], 2), _c("el-tooltip", { attrs: { "content": "Quitar", "placement": "top" } }, [_c("button", { staticClass: "imp-file__remove", attrs: { "type": "button", "disabled": _vm.processing }, on: { "click": function($event) {
      return _vm.removeFile(row.uid);
    } } }, [_c("i", { staticClass: "el-icon-close" })])])], 1);
  })], 2)]], 2), _vm._t("extra")], 2), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.processing, "disabled": !_vm.pendingCount }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submit();
  } } }, [_vm._v(" Procesar" + _vm._s(_vm.pendingCount > 1 ? " " + _vm.pendingCount + " archivos" : "") + " ")])], 1)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "d501698a",
  null,
  null
);
const ImportDialog = __component__$3.exports;
const import_vue_vue_type_style_index_0_scoped_58e66f69_lang = "";
const _sfc_main$2 = {
  components: { ImportDialog },
  props: ["showDialog"],
  data() {
    return {
      headers: headers_token,
      legacyPanel: [],
      loading_submit_price: false,
      showRules: false
    };
  },
  methods: {
    async submitPriceEstablishment() {
      this.loading_submit_price = true;
      await this.$refs.upload_establishment.submit();
      this.loading_submit_price = false;
    },
    successUploadEstablishment(response) {
      this.loading_submit_price = false;
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.$refs.upload_establishment.clearFiles();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload() {
      this.loading_submit_price = false;
      this.$message.error("No se pudo importar el archivo por almacén");
    },
    downloadFormat() {
      window.open("/items/prices-establishment-format/export", "_blank");
    }
  }
};
var _sfc_render$2 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("import-dialog", { attrs: { "show-dialog": _vm.showDialog, "title": "Importar productos", "format": "products", "action": "/items/import/products", "accept-zip": "", "series-template": "", "all-option-label": "Sin establecimiento", "destination-hint": "Es obligatorio si importas stock, precio por establecimiento o stock de variaciones." }, on: { "update:showDialog": function($event) {
    return _vm.$emit("update:showDialog", $event);
  } } }, [_c("template", { slot: "notes" }, [_c("div", { staticClass: "imp-rules" }, [_c("div", { staticClass: "imp-rules__lead" }, [_c("i", { staticClass: "el-icon-info" }), _c("span", [_vm._v("El "), _c("strong", [_vm._v("código interno")]), _vm._v(" decide si el producto se crea o se actualiza.")]), _c("button", { staticClass: "imp-rules__toggle", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.showRules = !_vm.showRules;
  } } }, [_vm._v(" " + _vm._s(_vm.showRules ? "Ocultar" : "Ver reglas") + " "), _c("i", { class: _vm.showRules ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]), _c("ul", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRules, expression: "showRules" }], staticClass: "imp-rules__list" }, [_c("li", [_vm._v("Las celdas vacías no borran lo guardado.")]), _c("li", [_vm._v("Para cambiar precios basta el código interno y las columnas de precio.")]), _c("li", [_vm._v("El stock queda igual al del Excel; la diferencia pasa al kardex.")]), _c("li", [_vm._v("Las variaciones se crean o actualizan, nunca se eliminan.")]), _c("li", [_vm._v("Series: una fila por serie en la hoja «Series»; el stock es el total final.")]), _c("li", [_vm._v("Un .zip de la exportación asigna las fotos por código interno.")])])])]), _c("template", { slot: "extra" }, [_c("el-collapse", { staticClass: "imp-legacy", model: { value: _vm.legacyPanel, callback: function($$v) {
    _vm.legacyPanel = $$v;
  }, expression: "legacyPanel" } }, [_c("el-collapse-item", { attrs: { "name": "legacy" } }, [_c("template", { slot: "title" }, [_vm._v(" Otro formato: un precio por almacén en columnas ")]), _c("div", { staticClass: "imp-legacy__row" }, [_c("el-upload", { ref: "upload_establishment", attrs: { "headers": _vm.headers, "action": "/items/import/items-update-prices-establishment", "show-file-list": true, "auto-upload": false, "multiple": false, "limit": 1, "on-error": _vm.errorUpload, "on-success": _vm.successUploadEstablishment } }, [_c("el-button", { attrs: { "slot": "trigger", "size": "small", "icon": "el-icon-document" }, slot: "trigger" }, [_vm._v("Elegir archivo (xlsx)")])], 1), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.downloadFormat.apply(null, arguments);
  } } }, [_c("i", { staticClass: "el-icon-download" }), _vm._v(" Descargar formato ")]), _c("el-button", { staticClass: "imp-legacy__submit", attrs: { "type": "primary", "size": "small", "loading": _vm.loading_submit_price }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submitPriceEstablishment();
  } } }, [_vm._v(" Procesar ")])], 1)], 2)], 1)], 1)], 2);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "58e66f69",
  null,
  null
);
const ItemsImport = __component__$2.exports;
const export_vue_vue_type_style_index_0_scoped_913d8ec6_lang = "";
const STORAGE_KEY = "items_export_columns";
const FORMAT_OPTIONS = [
  {
    key: "excel",
    label: "Excel (.xlsx)",
    hint: "Reporte de productos; también sirve para volver a importar.",
    columnsHint: "Elige qué datos exportar y en qué orden. Con las mismas columnas y orden, el archivo se puede volver a importar para actualizar los productos."
  },
  {
    key: "woocommerce",
    label: "WooCommerce (.csv)",
    hint: "CSV listo para el importador de productos de WooCommerce.",
    columnsHint: "Los encabezados usan los nombres de WooCommerce, así se asignan solos al importar."
  }
];
const _sfc_main$1 = {
  components: { ImportColumnPicker },
  props: [
    "showDialog",
    "pharmacy"
  ],
  data() {
    return {
      loading_submit: false,
      loading_columns: false,
      resource: "items",
      formatOptions: FORMAT_OPTIONS,
      format: "excel",
      formats: {},
      columns: [],
      groups: [],
      defaults: [],
      establishmentColumns: [],
      establishments: [],
      activeKeys: [],
      form: {}
    };
  },
  computed: {
    currentFormat() {
      return this.formatOptions.find((option) => option.key === this.format) || this.formatOptions[0];
    },
    storageKey() {
      return this.format === "excel" ? STORAGE_KEY : `${STORAGE_KEY}_${this.format}`;
    },
    fromPharmacy() {
      return this.pharmacy === true;
    },
    requiredKeys() {
      return this.columns.filter((col) => col.required).map((col) => col.key);
    },
    usesEstablishment() {
      return this.establishmentColumns.some((key) => this.activeKeys.indexOf(key) !== -1);
    },
    allOptionLabel() {
      return this.usesEstablishment ? "Todos los almacenes (stock total)" : "No aplica";
    },
    establishmentRequired() {
      return this.activeKeys.indexOf("warehouse_price") !== -1;
    },
    establishmentTooltip() {
      return this.usesEstablishment ? "Define el stock y el precio en el establecimiento que se exportan" : "Se activa al elegir columnas de stock o precio por establecimiento";
    },
    selectionError() {
      if (this.loading_columns)
        return null;
      if (!this.activeKeys.length)
        return "Elige al menos una columna para exportar.";
      if (this.activeKeys.indexOf("warehouse_price") !== -1 && !this.form.establishment_id) {
        return "Elige un establecimiento para exportar el precio en el establecimiento.";
      }
      return null;
    }
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        establishment_id: null,
        active: "all",
        include_variations: false,
        with_images: false
      };
    },
    async onOpen() {
      this.initForm();
      this.loading_columns = true;
      try {
        const response = await this.$http.get(`/${this.resource}/export/columns`);
        this.formats = response.data.formats || {};
        this.establishments = response.data.establishments || [];
        if (this.establishments.length === 1) {
          this.form.establishment_id = this.establishments[0].id;
        }
        this.loadFormat();
      } catch (e) {
        this.$message.error("No se pudo obtener la configuración de columnas");
      } finally {
        this.loading_columns = false;
      }
    },
    changeFormat(format) {
      if (this.format === format)
        return;
      this.saveSelection();
      this.format = format;
      this.loadFormat();
    },
    loadFormat() {
      const config = this.formats[this.format] || {};
      this.columns = config.columns || [];
      this.groups = config.groups || [];
      this.defaults = config.defaults || [];
      this.establishmentColumns = config.establishment_columns || [];
      this.restoreSelection();
    },
    saveSelection() {
      if (!this.activeKeys.length)
        return;
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.activeKeys));
      } catch (e) {
      }
    },
    /**
     * Recupera la última selección del usuario descartando columnas que
     * ya no existen (listas de precios desactivadas, etc.).
     */
    restoreSelection() {
      let stored = null;
      try {
        stored = JSON.parse(localStorage.getItem(this.storageKey));
      } catch (e) {
        stored = null;
      }
      const available = this.columns.map((col) => col.key);
      const keys = Array.isArray(stored) ? stored.filter((key) => available.indexOf(key) !== -1) : [];
      this.activeKeys = this.withRequired(keys.length ? keys : this.defaults);
    },
    withRequired(keys) {
      const missing = this.requiredKeys.filter((key) => keys.indexOf(key) === -1);
      return missing.concat(keys);
    },
    resetColumns() {
      this.activeKeys = this.withRequired(this.defaults.slice());
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    submit() {
      if (this.selectionError) {
        this.$message.warning(this.selectionError);
        return;
      }
      this.saveSelection();
      this.loading_submit = true;
      const query = queryString.stringify({
        isPharmacy: this.fromPharmacy,
        period: "all",
        format: this.format,
        columns: this.activeKeys.join(","),
        establishment_id: this.usesEstablishment ? this.form.establishment_id : null,
        active: this.form.active,
        include_variations: this.format === "excel" ? this.form.include_variations : null,
        with_images: this.format === "excel" && this.form.with_images ? 1 : null
      }, { skipNull: true });
      if (!(this.format === "excel" && this.form.with_images)) {
        window.open(`/${this.resource}/export/?${query}`, "_blank");
        this.loading_submit = false;
        this.close();
        return;
      }
      this.$http.get(`/${this.resource}/export/?${query}`, { responseType: "blob" }).then(async (response) => {
        const type = response.headers["content-type"] || "";
        if (type.includes("application/json")) {
          const body = JSON.parse(await response.data.text());
          this.$message.error(body.message || "No se pudo exportar los productos.");
          return;
        }
        const disposition = response.headers["content-disposition"] || "";
        const match = /filename="?([^";]+)"?/i.exec(disposition);
        const filename = match ? match[1] : "Productos.zip";
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        this.close();
      }).catch(async (error) => {
        let message = "No se pudo exportar los productos.";
        const data = error.response && error.response.data;
        if (data && typeof data.text === "function") {
          try {
            const body = JSON.parse(await data.text());
            if (body.message) {
              message = body.message;
            }
          } catch (e) {
          }
        }
        this.$message.error(message);
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$1 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": "Exportar Productos", "visible": _vm.showDialog, "width": "900px" }, on: { "close": _vm.close, "open": _vm.onOpen } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_columns, expression: "loading_columns" }], staticClass: "exp-body" }, [_c("section", { staticClass: "exp-section" }, [_c("header", { staticClass: "exp-section__head" }, [_c("span", { staticClass: "exp-section__num" }, [_vm._v("1")]), _c("span", { staticClass: "exp-section__title" }, [_vm._v("Formato")]), _c("el-tooltip", { attrs: { "content": "Cada formato recuerda su propia selección de columnas", "placement": "top" } }, [_c("i", { staticClass: "el-icon-question exp-help" })])], 1), _c("div", { staticClass: "exp-formats" }, _vm._l(_vm.formatOptions, function(option) {
    return _c("el-tooltip", { key: option.key, attrs: { "content": option.hint, "placement": "top" } }, [_c("span", { staticClass: "exp-format-wrap" }, [_c("el-button", { staticClass: "exp-format", attrs: { "size": "small", "type": _vm.format === option.key ? "primary" : "", "disabled": _vm.loading_submit }, on: { "click": function($event) {
      return _vm.changeFormat(option.key);
    } } }, [_c("i", { class: _vm.format === option.key ? "el-icon-check" : "el-icon-document" }), _vm._v(" " + _vm._s(option.label) + " ")])], 1)]);
  }), 1)]), _c("section", { staticClass: "exp-section" }, [_c("header", { staticClass: "exp-section__head" }, [_c("span", { staticClass: "exp-section__num" }, [_vm._v("2")]), _c("span", { staticClass: "exp-section__title" }, [_vm._v("Columnas del archivo")]), _c("el-tooltip", { attrs: { "content": _vm.currentFormat.columnsHint, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question exp-help" })]), _c("el-button", { staticClass: "exp-section__action btn btn-sm", attrs: { "type": "text" }, on: { "click": _vm.resetColumns } }, [_vm._v(" Restablecer ")])], 1), _c("import-column-picker", { attrs: { "columns": _vm.columns, "groups": _vm.groups, "available-hint": "Haz clic en una columna para agregarla al archivo", "active-hint": "El archivo tendrá estas columnas en este orden. Arrastra para reordenar." }, model: { value: _vm.activeKeys, callback: function($$v) {
    _vm.activeKeys = $$v;
  }, expression: "activeKeys" } }), _vm.format === "woocommerce" ? _c("div", { staticClass: "exp-callout exp-callout--info" }, [_c("i", { staticClass: "el-icon-info" }), _c("div", [_vm._v("Solo se exportan productos simples (sin variaciones).")])]) : _vm._e()], 1), _c("section", { staticClass: "exp-section" }, [_c("header", { staticClass: "exp-section__head" }, [_c("span", { staticClass: "exp-section__num" }, [_vm._v("3")]), _c("span", { staticClass: "exp-section__title" }, [_vm._v("Opciones")]), _vm.establishmentRequired ? _c("span", { staticClass: "exp-section__tag" }, [_vm._v("Establecimiento obligatorio")]) : _vm._e()]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-md-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Establecimiento "), _c("el-tooltip", { attrs: { "content": _vm.establishmentTooltip, "placement": "top" } }, [_c("i", { staticClass: "el-icon-question exp-help" })])], 1), _c("el-select", { attrs: { "disabled": !_vm.usesEstablishment, "clearable": _vm.establishments.length > 1 && !_vm.establishmentRequired, "placeholder": _vm.allOptionLabel }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-md-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("el-select", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "all" } }), _c("el-option", { attrs: { "label": "Solo activos", "value": "active" } }), _c("el-option", { attrs: { "label": "Solo inactivos", "value": "inactive" } })], 1)], 1)])]), _vm.format === "excel" ? _c("div", { staticClass: "exp-checks" }, [_c("el-checkbox", { model: { value: _vm.form.include_variations, callback: function($$v) {
    _vm.$set(_vm.form, "include_variations", $$v);
  }, expression: "form.include_variations" } }, [_vm._v(" Incluir variaciones como filas ")]), _c("el-checkbox", { model: { value: _vm.form.with_images, callback: function($$v) {
    _vm.$set(_vm.form, "with_images", $$v);
  }, expression: "form.with_images" } }, [_vm._v(" Incluir imágenes ")])], 1) : _vm._e(), _vm.format === "excel" && _vm.form.with_images ? _c("div", { staticClass: "exp-callout exp-callout--info" }, [_c("i", { staticClass: "el-icon-info" }), _c("div", [_vm._v("Se descargará un .zip con el Excel y las fotos. Cada foto lleva el código interno del producto.")])]) : _vm._e(), _vm.selectionError ? _c("div", { staticClass: "exp-callout exp-callout--warning" }, [_c("i", { staticClass: "el-icon-warning" }), _c("div", [_vm._v(_vm._s(_vm.selectionError))])]) : _vm._e()])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "disabled": _vm.loading_columns || !!_vm.selectionError }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.submit();
  } } }, [_vm._v(" Exportar" + _vm._s(_vm.activeKeys.length ? " " + _vm.activeKeys.length + " columnas" : "") + " ")])], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "913d8ec6",
  null,
  null
);
const ItemsExport = __component__$1.exports;
const export_barcode_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "showDialog",
    "pharmacy"
  ],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      resource: "items",
      errors: {},
      rangeMin: 1,
      rangeMax: 1,
      max_item: 1,
      type: 0,
      fromPharmacy: false,
      types: [
        { "id": 0, "description": "Normal" },
        { "id": 1, "description": "Impresión 5cm x 2.5cm" }
      ]
    };
  },
  computed: {
    sliderRange: {
      get() {
        return [this.rangeMin, this.rangeMax];
      },
      set(value) {
        this.rangeMin = value[0];
        this.rangeMax = value[1];
      }
    }
  },
  created() {
    if (this.pharmacy !== void 0 && this.pharmacy === true) {
      this.fromPharmacy = true;
    }
    this.initForm();
  },
  methods: {
    initForm() {
      this.lastItem();
      this.errors = {};
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    syncFromInputs() {
      if (this.rangeMin > this.rangeMax) {
        this.rangeMax = this.rangeMin;
      }
      if (this.rangeMax < this.rangeMin) {
        this.rangeMin = this.rangeMax;
      }
    },
    showNoResultsAlert(message) {
      return Swal.fire({
        icon: "warning",
        title: "Sin resultados",
        text: message,
        confirmButtonText: "Entendido",
        customClass: {
          container: "barcode-export-swal-container"
        },
        didOpen: () => {
          const container = document.querySelector(".barcode-export-swal-container");
          if (container) {
            container.style.zIndex = "100000";
          }
        }
      });
    },
    async submit() {
      this.loading_submit = true;
      this.syncFromInputs();
      try {
        const params = {
          isPharmacy: this.fromPharmacy,
          0: this.rangeMin,
          1: this.rangeMax,
          full: this.type == 1
        };
        const { data } = await this.$http.get(`/${this.resource}/export/barcode/count`, { params });
        if (!data.count) {
          await this.showNoResultsAlert(data.message);
          return;
        }
        const query = queryString.stringify({
          isPharmacy: this.fromPharmacy,
          0: this.rangeMin,
          1: this.rangeMax
        });
        const endpoint = this.type == 1 ? "barcode_full" : "barcode";
        window.open(`/${this.resource}/export/${endpoint}/?${query}`, "_blank");
        this.$emit("update:showDialog", false);
        this.initForm();
      } catch (error) {
        this.$message.error("No se pudo validar el rango de exportación.");
      } finally {
        this.loading_submit = false;
      }
    },
    lastItem() {
      this.$http.get(`${this.resource}/export/barcode/last`, {
        params: {
          isPharmacy: this.fromPharmacy
        }
      }).then((response) => {
        let total = parseInt(response.data.data, 10);
        if (isNaN(total) || total < 1) {
          total = 1;
        }
        this.max_item = total;
        this.rangeMin = 1;
        this.rangeMax = total;
      });
    }
  }
};
var _sfc_render = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "visible": _vm.showDialog, "close-on-click-modal": false, "title": "Codigo de barras" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("el-select", { model: { value: _vm.type, callback: function($$v) {
    _vm.type = $$v;
  }, expression: "type" } }, _vm._l(_vm.types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Desde el Número "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Este número especifica el campo ID del item.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { attrs: { "max": _vm.max_item, "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.syncFromInputs }, model: { value: _vm.rangeMin, callback: function($$v) {
    _vm.rangeMin = $$v;
  }, expression: "rangeMin" } })], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Hasta el Número "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Este número especifica el campo ID del item.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { attrs: { "max": _vm.max_item, "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.syncFromInputs }, model: { value: _vm.rangeMax, callback: function($$v) {
    _vm.rangeMax = $$v;
  }, expression: "rangeMax" } })], 1)]), _c("div", { staticClass: "col-12" }, [[_c("label", { staticClass: "control-label" }, [_vm._v(" Seleccione rango de impresión "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Seleccione el rango de id para los items. Seleccionar una cantidad muy alta puede causar lentitud en el servidor", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-slider", { attrs: { "max": _vm.max_item, "min": 1, "range": "" }, model: { value: _vm.sliderRange, callback: function($$v) {
    _vm.sliderRange = $$v;
  }, expression: "sliderRange" } })]], 2)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Procesar ")])], 1)]);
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
const ItemsExportBarcode = __component__.exports;
export {
  ItemsImport as I,
  ItemsExport as a,
  ItemsExportBarcode as b,
  ImportDialog as c
};
