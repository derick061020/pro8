import { T as TermsCondition } from "./terms_condition-1426dea1.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { e as evolutionState, l as loadEvolutionState } from "./whatsappEvolution-04beb65a.js";
import { b as buhoprinter } from "./buhoprinter-2113fb80.js";
import { c as collectableMethods } from "./payment-destinations-65fab7a6.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
const _sfc_main$e = {
  components: { "vue-ckeditor": VueCkeditor.component },
  props: ["showDialog", "form"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      editors: {
        classic: ClassicEditor
      }
    };
  },
  methods: {
    onDialogOpen() {
      this.applyInitialEditorContent();
    },
    applyInitialEditorContent(retries = 40) {
      if (retries <= 0)
        return;
      const editor = this.$refs.editor;
      if (!editor || !editor.instance) {
        setTimeout(() => this.applyInitialEditorContent(retries - 1), 25);
        return;
      }
      const value = this.form && this.form.terms_condition_sale || "";
      if (editor.instance.getData() !== value) {
        editor.instance.setData(value);
      }
    },
    clickSubmit() {
      this.$eventHub.$emit("submitFormConfigurations", this.form);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$e = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Términos y condiciones - Ventas", "visible": _vm.showDialog, "append-to-body": "", "destroy-on-close": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.onDialogOpen } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_vm.showDialog ? _c("vue-ckeditor", { ref: "editor", attrs: { "type": "classic", "editors": _vm.editors }, model: { value: _vm.form.terms_condition_sale, callback: function($$v) {
    _vm.$set(_vm.form, "terms_condition_sale", $$v);
  }, expression: "form.terms_condition_sale" } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$e = [];
var __component__$e = /* @__PURE__ */ normalizeComponent(
  _sfc_main$e,
  _sfc_render$e,
  _sfc_staticRenderFns$e,
  false,
  null,
  null,
  null,
  null
);
const TermsConditionSale = __component__$e.exports;
const _sfc_main$d = {
  components: { "vue-ckeditor": VueCkeditor.component },
  props: ["showDialog", "form"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      editors: {
        classic: ClassicEditor
      }
    };
  },
  methods: {
    onDialogOpen() {
      this.applyInitialEditorContent();
    },
    applyInitialEditorContent(retries = 40) {
      if (retries <= 0)
        return;
      const editor = this.$refs.editor;
      if (!editor || !editor.instance) {
        setTimeout(() => this.applyInitialEditorContent(retries - 1), 25);
        return;
      }
      const value = this.form && this.form.legend_footer_sale || "";
      if (editor.instance.getData() !== value) {
        editor.instance.setData(value);
      }
    },
    clickSubmit() {
      this.$eventHub.$emit("submitFormConfigurations", this.form);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$d = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Leyenda footer - Ventas", "visible": _vm.showDialog, "append-to-body": "", "destroy-on-close": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.onDialogOpen } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_vm.showDialog ? _c("vue-ckeditor", { ref: "editor", attrs: { "type": "classic", "editors": _vm.editors }, model: { value: _vm.form.legend_footer_sale, callback: function($$v) {
    _vm.$set(_vm.form, "legend_footer_sale", $$v);
  }, expression: "form.legend_footer_sale" } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$d = [];
var __component__$d = /* @__PURE__ */ normalizeComponent(
  _sfc_main$d,
  _sfc_render$d,
  _sfc_staticRenderFns$d,
  false,
  null,
  null,
  null,
  null
);
const LegendFooterSale = __component__$d.exports;
const _sfc_main$c = {
  props: ["showDialog", "form"],
  data() {
    return {
      showImportDialog: false,
      recordId: null,
      titleDialog: "Configurar cargo"
    };
  },
  created() {
  },
  methods: {
    clickSubmit() {
      this.$eventHub.$emit("submitFormConfigurations", this.form);
      this.close();
    },
    create() {
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$c = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh", "width": "30%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Aplicar cargo automático ")]), _c("el-switch", { model: { value: _vm.form.active_allowance_charge, callback: function($$v) {
    _vm.$set(_vm.form, "active_allowance_charge", $$v);
  }, expression: "form.active_allowance_charge" } }), _c("small", { staticClass: "form-control-feedback" })], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.active_allowance_charge, expression: "form.active_allowance_charge" }], staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje")]), _c("div", { staticClass: "form-group" }, [_c("el-input-number", { attrs: { "min": 0.01, "precision": 2, "max": 99 }, model: { value: _vm.form.percentage_allowance_charge, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_allowance_charge", $$v);
  }, expression: "form.percentage_allowance_charge" } }), _c("small", { staticClass: "form-control-feedback" })], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$c = [];
var __component__$c = /* @__PURE__ */ normalizeComponent(
  _sfc_main$c,
  _sfc_render$c,
  _sfc_staticRenderFns$c,
  false,
  null,
  null,
  null,
  null
);
const AllowanceCharge = __component__$c.exports;
const _sfc_main$b = {
  props: [],
  data() {
    return {
      resource: "report_configurations",
      records: [],
      loading: false,
      errors: {}
    };
  },
  created() {
    this.getData();
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    submit(row) {
      this.loading = true;
      this.$http.post(`/${this.resource}`, row).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render$b = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "col-12" }, [_c("div", { staticClass: "table-responsive w-100" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_c("div", [_c("span", { staticClass: "route-path-reports" }, [_vm._v(" " + _vm._s(row.route_path) + " "), _c("a", { staticStyle: { "cursor": "pointer", "text-decoration": "none", "color": "inherit" }, attrs: { "href": row.route_path, "target": "_blank", "rel": "noopener", "title": `Ir a ${row.route_path}` } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-external-link ms-2", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" } }), _c("path", { attrs: { "d": "M11 13l9 -9" } }), _c("path", { attrs: { "d": "M15 4h5v5" } })])])])])]), _c("td", { staticClass: "text-center" }, [_c("el-switch", { on: { "change": function($event) {
      return _vm.submit(row);
    } }, model: { value: row.convert_pen, callback: function($$v) {
      _vm.$set(row, "convert_pen", $$v);
    }, expression: "row.convert_pen" } })], 1)]);
  }), 0)])])]);
};
var _sfc_staticRenderFns$b = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Ruta")]), _c("th", { staticClass: "text-center" }, [_vm._v("Convertir a Soles")])])]);
}];
var __component__$b = /* @__PURE__ */ normalizeComponent(
  _sfc_main$b,
  _sfc_render$b,
  _sfc_staticRenderFns$b,
  false,
  null,
  null,
  null,
  null
);
const ReportConfigurationsIndex = __component__$b.exports;
const _sfc_main$a = {
  props: ["showDialog"],
  data() {
    return {
      recordId: null,
      titleDialog: "Agregar imágenes",
      headers: headers_token,
      resource: "configurations",
      file_list: [],
      loading_submit: false
    };
  },
  created() {
  },
  methods: {
    onExceed() {
      this.$message.error("No puede cargar más de 4 imagénes.");
    },
    clearData() {
      if (this.$refs.upload_images)
        this.$refs.upload_images.clearFiles();
      this.file_list = [];
    },
    onRemove(file) {
      this.removeFile(file.uid);
    },
    onSuccess(response, file, fileList) {
      if (response.success) {
        const data = { ...response.data };
        data.url = data.temp_image;
        this.file_list.push(data);
      } else {
        this.removeFile(file.uid);
        this.removeCurrentFileList(fileList, file.uid);
        this.$message.error(response.message);
      }
    },
    removeCurrentFileList(fileList, uid) {
      _.remove(fileList, { uid });
    },
    removeFile(uid) {
      _.remove(this.file_list, (row) => {
        return row.uid === uid;
      });
    },
    cleanFileList() {
      this.file_list = [];
    },
    clickSubmit() {
      if (this.file_list.length == 0)
        return this.$message.error("Debe cargar al menos una imágen");
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/pdf-footer-images`, { images: this.file_list }).then((response) => {
        const data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        console.log(error);
      }).then(() => {
        this.loading_submit = false;
        this.close();
      });
    },
    create() {
      this.getImages();
    },
    getImages() {
      this.$http.get(`/${this.resource}/get-pdf-footer-images`).then((response) => {
        this.file_list = response.data;
      });
    },
    close() {
      this.clearData();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$a = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh", "width": "30%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-upload", { ref: "upload_images", attrs: { "list-type": "picture-card", "file-list": _vm.file_list, "headers": _vm.headers, "action": `/general-upload-temp-image`, "on-success": _vm.onSuccess, "on-remove": _vm.onRemove, "on-exceed": _vm.onExceed, "limit": 4 } }, [_c("i", { staticClass: "el-icon-plus" })])], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$a = [];
var __component__$a = /* @__PURE__ */ normalizeComponent(
  _sfc_main$a,
  _sfc_render$a,
  _sfc_staticRenderFns$a,
  false,
  null,
  null,
  null,
  null
);
const PdfFooterImages = __component__$a.exports;
const _sfc_main$9 = {
  props: [],
  data() {
    return {
      errors: {},
      form: {
        session_lifetime: 0,
        is_tenant_session_lifetime_enabled: false
      },
      resource: "configurations-session-lifetime"
    };
  },
  created() {
    this.getData();
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/data`).then((response) => {
        this.form = response.data;
      });
    },
    submit() {
      this.$http.post(`/${this.resource}`, this.form).then(async (response) => {
        const data = response.data;
        if (data.success) {
          this.$message.success(data.message);
          await this.sleep(800);
          location.reload();
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      });
    },
    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }
  }
};
var _sfc_render$9 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _vm.form.is_tenant_session_lifetime_enabled ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Duración de la sesión "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cerrar sesión del usuario por inactividad (1 - 24 horas)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.session_lifetime } }, [_c("el-input-number", { attrs: { "min": 1, "max": 24, "step": 1, "precision": 2 }, on: { "change": _vm.submit }, model: { value: _vm.form.session_lifetime, callback: function($$v) {
    _vm.$set(_vm.form, "session_lifetime", $$v);
  }, expression: "form.session_lifetime" } }), _vm.errors.session_lifetime ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.session_lifetime[0]) } }) : _vm._e()], 1)]) : _vm._e();
};
var _sfc_staticRenderFns$9 = [];
var __component__$9 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$9,
  _sfc_render$9,
  _sfc_staticRenderFns$9,
  false,
  null,
  null,
  null,
  null
);
const SessionLifetime = __component__$9.exports;
const price_labels_manager_vue_vue_type_style_index_0_scoped_9f1eaf03_lang = "";
const _sfc_main$8 = {
  name: "PriceLabelsManager",
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    configuration: {
      type: Object,
      required: false,
      default: null
    }
  },
  data() {
    return {
      labels: [],
      loading: false,
      localPrice1Label: ""
    };
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.loadLabels();
      }
    }
  },
  computed: {
    isMainDefault() {
      return !this.labels.some((l) => l.is_default);
    }
  },
  methods: {
    async loadLabels() {
      this.loading = true;
      try {
        const response = await this.$http.get("/price-labels");
        this.labels = response.data.data;
        if (this.configuration && this.configuration.price1_label !== void 0) {
          this.localPrice1Label = this.configuration.price1_label || "";
        }
      } catch (error) {
        this.$message.error("Error al cargar las etiquetas de precios");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async addNewLabel() {
      this.loading = true;
      try {
        const nextPosition = this.labels.length + 1;
        const response = await this.$http.post("/price-labels", {
          label: `Precio ${nextPosition}`,
          is_active: true
        });
        if (response.data.success) {
          this.labels.push(response.data.data);
          this.$message.success("Etiqueta creada correctamente");
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        this.$message.error("Error al crear la etiqueta");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async updateLabel(label) {
      if (!label.id)
        return;
      this.loading = true;
      try {
        const response = await this.$http.put(`/price-labels/${label.id}`, {
          label: label.label,
          is_active: label.is_active
        });
        if (response.data.success) {
          if (response.data.data) {
            label.is_default = !!response.data.data.is_default;
          }
          this.$message.success("Etiqueta actualizada correctamente");
          this.$emit("labels-updated");
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        this.$message.error("Error al actualizar la etiqueta");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async updateMainLabel() {
      this.loading = true;
      try {
        let payload;
        if (this.configuration && typeof this.configuration === "object") {
          payload = Object.assign({}, this.configuration, { price1_label: this.localPrice1Label });
        } else {
          payload = { price1_label: this.localPrice1Label };
        }
        const response = await this.$http.post("/configurations", payload);
        if (response.data && response.data.success) {
          this.$message.success("Etiqueta principal actualizada");
          this.$emit("labels-updated");
        } else {
          this.$message.error(response.data.message || "Error al actualizar");
        }
      } catch (error) {
        this.$message.error("Error al actualizar la etiqueta principal");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    confirmDelete(label) {
      this.$confirm(
        `¿Desea eliminar la etiqueta "${label.label}"?`,
        "Eliminar etiqueta",
        {
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }
      ).then(() => {
        this.deleteLabel(label);
      }).catch(() => {
      });
    },
    async setMainAsDefault() {
      if (this.isMainDefault)
        return;
      this.loading = true;
      try {
        const response = await this.$http.post("/price-labels/clear-default");
        if (response.data.success) {
          this.labels.forEach((l) => {
            l.is_default = false;
          });
          this.$message.success(response.data.message);
          this.$emit("labels-updated");
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        this.$message.error("Error al actualizar la etiqueta por defecto");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async toggleDefault(label) {
      if (!label.id)
        return;
      this.loading = true;
      try {
        const response = await this.$http.post(`/price-labels/${label.id}/set-default`);
        if (response.data.success) {
          const updated = response.data.data;
          this.labels.forEach((l) => {
            l.is_default = l.id === updated.id ? updated.is_default : false;
          });
          this.$message.success(response.data.message);
          this.$emit("labels-updated");
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        this.$message.error("Error al actualizar la etiqueta por defecto");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async deleteLabel(label) {
      var _a, _b;
      this.loading = true;
      try {
        const response = await this.$http.delete(`/price-labels/${label.id}`);
        if (response.data.success) {
          const index = this.labels.findIndex((l) => l.id === label.id);
          if (index > -1) {
            this.labels.splice(index, 1);
          }
          this.labels.forEach((l, idx) => {
            l.position = idx + 1;
          });
          this.$message.success("Etiqueta eliminada correctamente");
          this.$emit("labels-updated");
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        const message = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al eliminar la etiqueta";
        this.$message.error(message);
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$8 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "title": "Gestionar Etiquetas de Precios", "width": "70%", "append-to-body": "", "top": "5vh" }, on: { "close": _vm.close } }, [_c("div", { staticClass: "price-labels-manager" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-6 col-lg-4 mb-3 mb-3" }, [_c("div", { staticClass: "price-label-card border rounded p-3" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center mb-2" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Precio Principal")]), _vm.isMainDefault ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-star default-star is-default", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "currentColor", "title": "Ya es el precio por defecto" }, on: { "click": function($event) {
    !_vm.loading && _vm.setMainAsDefault();
  } } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })]) : _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-star default-star", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "title": "Marcar como por defecto" }, on: { "click": function($event) {
    !_vm.loading && _vm.setMainAsDefault();
  } } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245" } })])]), _vm.isMainDefault ? _c("el-tag", { attrs: { "type": "primary" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-star me-1", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "12", "height": "12", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })]), _vm._v(" POR DEFECTO ")]) : _vm._e()], 1), _c("el-input", { attrs: { "placeholder": "Precio principal", "disabled": _vm.loading }, on: { "change": _vm.updateMainLabel }, model: { value: _vm.localPrice1Label, callback: function($$v) {
    _vm.localPrice1Label = $$v;
  }, expression: "localPrice1Label" } })], 1)]), _vm._l(_vm.labels, function(label, index) {
    return _c("div", { key: label.id || `new-${index}`, staticClass: "col-sm-6 col-lg-4 mb-3" }, [_c("div", { staticClass: "price-label-card border rounded p-3" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center mb-2" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [_c("strong", { staticClass: "text-muted small" }, [_vm._v(" " + _vm._s(label.position) + " ")]), label.is_default ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-star default-star is-default", class: { "is-disabled": !label.is_active }, staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "currentColor", "title": !label.is_active ? "Activa la etiqueta para poder marcarla como por defecto" : "Quitar como por defecto" }, on: { "click": function($event) {
      !_vm.loading && label.is_active && _vm.toggleDefault(label);
    } } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })]) : _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-star default-star", class: { "is-disabled": !label.is_active }, staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "title": !label.is_active ? "Activa la etiqueta para poder marcarla como por defecto" : "Marcar como por defecto" }, on: { "click": function($event) {
      !_vm.loading && label.is_active && _vm.toggleDefault(label);
    } } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245" } })])]), _c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [label.is_default ? _c("el-tag", { attrs: { "type": "primary" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-star me-1", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "12", "height": "12", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })]), _vm._v(" POR DEFECTO ")]) : _vm._e(), _c("el-switch", { attrs: { "disabled": _vm.loading }, on: { "change": function($event) {
      return _vm.updateLabel(label);
    } }, model: { value: label.is_active, callback: function($$v) {
      _vm.$set(label, "is_active", $$v);
    }, expression: "label.is_active" } })], 1)]), _c("div", { staticClass: "d-flex align-items-center" }, [_c("el-input", { attrs: { "placeholder": "Ej: Precio Mayorista", "maxlength": "50", "show-word-limit": "", "disabled": _vm.loading }, on: { "blur": function($event) {
      return _vm.updateLabel(label);
    } }, model: { value: label.label, callback: function($$v) {
      _vm.$set(label, "label", $$v);
    }, expression: "label.label" } }), !label.is_original ? _c("button", { staticClass: "btn btn-sm btn-danger ms-2", attrs: { "disabled": _vm.loading, "title": "Eliminar etiqueta" }, on: { "click": function($event) {
      return _vm.confirmDelete(label);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()], 1), !label.is_active ? _c("div", { staticClass: "mt-1" }, [_c("small", { staticClass: "text-warning" }, [_c("i", { staticClass: "fas fa-exclamation-triangle" }), _vm._v(" Inactivo (no se mostrará en ventas) ")])]) : _vm._e()])]);
  }), _c("div", { staticClass: "col-md-4 mb-3" }, [_c("div", { staticClass: "price-label-card border rounded p-3 border-dashed d-flex align-items-center justify-content-center", staticStyle: { "min-height": "100px" } }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-plus", "disabled": _vm.loading }, on: { "click": _vm.addNewLabel } }, [_vm._v(" Añadir Etiqueta ")])], 1)])], 2)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton me-2", attrs: { "disabled": _vm.loading }, on: { "click": _vm.close } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$8 = [];
var __component__$8 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$8,
  _sfc_render$8,
  _sfc_staticRenderFns$8,
  false,
  null,
  "9f1eaf03",
  null,
  null
);
const PriceLabelsManager = __component__$8.exports;
const _sfc_main$7 = {
  name: "DeletePasswordConfig",
  data() {
    return {
      enabled: false,
      isAdmin: false,
      loading: false,
      form: { password: "", password_confirm: "", user_password: "" }
    };
  },
  created() {
    this.load();
  },
  methods: {
    async load() {
      const { data } = await this.$http.get("/configurations/delete-password");
      this.enabled = !!data.enabled;
      this.isAdmin = !!data.is_admin;
    },
    async save(disable) {
      if (!this.form.user_password)
        return this.$message.error("Ingrese su contraseña de usuario");
      if (!disable) {
        if ((this.form.password || "").length < 4)
          return this.$message.error("La clave debe tener al menos 4 caracteres");
        if (this.form.password !== this.form.password_confirm)
          return this.$message.error("Las claves no coinciden");
      }
      this.loading = true;
      try {
        const { data } = await this.$http.post("/configurations/delete-password", {
          password: disable ? "" : this.form.password,
          user_password: this.form.user_password
        });
        if (data.success) {
          this.$message.success(data.message);
          this.form = { password: "", password_confirm: "", user_password: "" };
          await this.load();
        } else {
          this.$message.error(data.message);
        }
      } catch (e) {
        const msg = e.response && e.response.data && (e.response.data.message || "");
        this.$message.error(msg || "No se pudo guardar");
      } finally {
        this.loading = false;
      }
    }
  }
};
var _sfc_render$7 = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body" }, [_vm._m(0), _c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Si la activa, cada vez que alguien elimine algo en el sistema (reservas, productos, pagos, comprobantes, etc.) se le pedirá esta clave. Así se evitan eliminaciones innecesarias. ")]), _c("p", { staticClass: "mb-3" }, [_vm._v(" Estado: "), _vm.enabled ? _c("el-tag", { attrs: { "type": "success" } }, [_vm._v("Activada")]) : _c("el-tag", { attrs: { "type": "info" } }, [_vm._v("Desactivada")])], 1), _vm.isAdmin ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4 mb-2" }, [_c("label", [_vm._v(_vm._s(_vm.enabled ? "Nueva clave" : "Clave"))]), _c("el-input", { attrs: { "type": "password", "show-password": "", "placeholder": "Mínimo 4 caracteres" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } })], 1), _c("div", { staticClass: "col-md-4 mb-2" }, [_c("label", [_vm._v("Repetir clave")]), _c("el-input", { attrs: { "type": "password", "show-password": "" }, model: { value: _vm.form.password_confirm, callback: function($$v) {
    _vm.$set(_vm.form, "password_confirm", $$v);
  }, expression: "form.password_confirm" } })], 1), _c("div", { staticClass: "col-md-4 mb-2" }, [_c("label", [_vm._v("Su contraseña de usuario (para confirmar)")]), _c("el-input", { attrs: { "type": "password", "show-password": "" }, model: { value: _vm.form.user_password, callback: function($$v) {
    _vm.$set(_vm.form, "user_password", $$v);
  }, expression: "form.user_password" } })], 1)]), _c("div", { staticClass: "mt-2" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": function($event) {
    return _vm.save(false);
  } } }, [_vm._v(_vm._s(_vm.enabled ? "Cambiar clave" : "Activar clave"))]), _vm.enabled ? _c("el-button", { attrs: { "type": "danger", "plain": "", "loading": _vm.loading }, on: { "click": function($event) {
    return _vm.save(true);
  } } }, [_vm._v("Desactivar")]) : _vm._e()], 1)] : _c("p", { staticClass: "text-muted" }, [_vm._v("Solo un administrador puede cambiar esta clave.")])], 2);
};
var _sfc_staticRenderFns$7 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Clave de eliminación")])]);
}];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  null,
  null,
  null
);
const DeletePasswordConfig = __component__$7.exports;
const _sfc_main$6 = {
  name: "WhatsappEvolutionConfig",
  data() {
    return {
      form: { url: "", api_key: "", instance: "", enabled: false, message: "" },
      defaultMessage: "",
      errors: {},
      hasKey: false,
      defaultServer: false,
      isAdmin: false,
      state: "loading",
      phone: null,
      name: null,
      qr: null,
      saving: false,
      connecting: false,
      loggingOut: false,
      showServer: false,
      pollTimer: null,
      qrTimer: null,
      branches: [],
      mainPhone: null,
      branchBusy: null,
      branchQr: { visible: false, id: null, name: "", qr: null },
      branchTimers: []
    };
  },
  computed: {
    previewMessage() {
      return String(this.form.message || this.defaultMessage || "").split("{numero}").join("B002-3731").split("{empresa}").join("su empresa");
    }
  },
  created() {
    this.load();
  },
  beforeDestroy() {
    this.stopPolling();
    this.stopBranchPolling();
  },
  methods: {
    load() {
      this.$http.get("/configurations/whatsapp-evolution").then(({ data }) => {
        this.form = { url: data.url || "", api_key: "", instance: data.instance, enabled: !!data.enabled, message: data.message || "" };
        this.defaultMessage = data.default_message || "";
        this.hasKey = data.has_key;
        this.defaultServer = data.default_server;
        this.isAdmin = data.is_admin;
        this.refreshState();
        if (this.isAdmin)
          this.loadBranches();
      });
    },
    loadBranches() {
      return this.$http.get("/configurations/whatsapp-evolution/branches").then(({ data }) => {
        this.branches = data.records || [];
        this.mainPhone = data.main_phone || null;
      }).catch(() => {
      });
    },
    branchConnect(b) {
      this.branchBusy = b.id;
      this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/connect`).then(({ data }) => {
        if (!data.success) {
          this.$message.error(data.message || "No se pudo conectar.");
          return;
        }
        if (data.state === "open") {
          this.$message.success("Esta sucursal ya tiene su WhatsApp conectado.");
          this.loadBranches();
          return;
        }
        this.branchQr = { visible: true, id: b.id, name: b.name, qr: data.qr || null };
        this.startBranchPolling(b);
      }).catch(() => {
        this.$message.error("No se pudo conectar con el servidor de WhatsApp.");
      }).finally(() => {
        this.branchBusy = null;
      });
    },
    startBranchPolling(b) {
      this.stopBranchPolling();
      this.branchTimers.push(setInterval(() => {
        this.$http.get(`/configurations/whatsapp-evolution/branches/${b.id}/state`).then(({ data }) => {
          if (data.state === "open") {
            this.$message.success(`WhatsApp de ${b.name} conectado.`);
            this.branchQr.visible = false;
            this.stopBranchPolling();
            this.loadBranches();
          }
        });
      }, 3e3));
      this.branchTimers.push(setInterval(() => {
        this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/connect`).then(({ data }) => {
          if (data.success && data.state !== "open" && data.qr)
            this.branchQr.qr = data.qr;
        });
      }, 3e4));
      this.branchTimers.push(setTimeout(() => this.stopBranchPolling(), 5 * 60 * 1e3));
    },
    stopBranchPolling() {
      this.branchTimers.forEach((t) => {
        clearInterval(t);
        clearTimeout(t);
      });
      this.branchTimers = [];
    },
    branchLogout(b) {
      this.$confirm(`¿Quitar el número propio de ${b.name}? Desde ahí sus mensajes saldrán por el número principal.`, "Quitar número", {
        type: "warning",
        confirmButtonText: "Quitar",
        cancelButtonText: "Cancelar"
      }).then(() => {
        this.branchBusy = "x" + b.id;
        this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/logout`).then(({ data }) => {
          data.success ? this.$message.success(data.message) : this.$message.error(data.message);
          this.loadBranches();
        }).finally(() => {
          this.branchBusy = null;
        });
      }).catch(() => {
      });
    },
    refreshState() {
      this.state = "loading";
      return this.$http.get("/configurations/whatsapp-evolution/state").then(({ data }) => {
        this.applyState(data);
      }).catch(() => {
        this.state = "error";
      });
    },
    applyState(data) {
      this.state = data.state || "close";
      this.phone = data.phone || null;
      this.name = data.name || null;
      if (this.state === "open") {
        this.qr = null;
        this.stopPolling();
      }
    },
    save() {
      this.saving = true;
      this.errors = {};
      const payload = { ...this.form };
      if (this.defaultServer && !this.showServer) {
        payload.url = "";
        payload.api_key = "";
      }
      return this.$http.post("/configurations/whatsapp-evolution", payload).then(({ data }) => {
        if (data.success) {
          this.$message.success(data.message);
          if (this.form.api_key)
            this.hasKey = true;
          this.form.api_key = "";
          evolutionState.enabled = !!this.form.enabled;
          this.refreshState();
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || error.response.data;
        } else {
          this.$message.error("No se pudo guardar.");
        }
      }).finally(() => {
        this.saving = false;
      });
    },
    async connect() {
      await this.save();
      if (Object.keys(this.errors).length)
        return;
      this.connecting = true;
      this.$http.post("/configurations/whatsapp-evolution/connect").then(({ data }) => {
        if (!data.success) {
          this.$message.error(data.message);
          return;
        }
        this.applyState(data);
        if (data.state !== "open") {
          this.qr = data.qr || null;
          if (!this.qr)
            this.$message.warning("El servidor no devolvió el QR, intente de nuevo en unos segundos.");
          this.startPolling();
        } else {
          this.$message.success("WhatsApp ya está conectado.");
        }
      }).catch(() => {
        this.$message.error("No se pudo conectar con el servidor de WhatsApp.");
      }).finally(() => {
        this.connecting = false;
      });
    },
    startPolling() {
      this.stopPolling();
      this.pollTimer = setInterval(() => {
        this.$http.get("/configurations/whatsapp-evolution/state").then(({ data }) => {
          if (data.state === "open") {
            this.applyState(data);
            this.$message.success("WhatsApp conectado.");
          }
        });
      }, 3e3);
      this.qrTimer = setInterval(() => {
        this.$http.post("/configurations/whatsapp-evolution/connect").then(({ data }) => {
          if (data.success && data.state !== "open" && data.qr)
            this.qr = data.qr;
          if (data.success && data.state === "open")
            this.applyState(data);
        });
      }, 3e4);
      setTimeout(() => this.stopPolling(), 5 * 60 * 1e3);
    },
    stopPolling() {
      if (this.pollTimer)
        clearInterval(this.pollTimer);
      if (this.qrTimer)
        clearInterval(this.qrTimer);
      this.pollTimer = this.qrTimer = null;
    },
    logout() {
      this.$confirm("¿Desconectar el WhatsApp? Dejarán de enviarse los comprobantes hasta que se vuelva a escanear el QR.", "Desconectar", {
        type: "warning",
        confirmButtonText: "Desconectar",
        cancelButtonText: "Cancelar"
      }).then(() => {
        this.loggingOut = true;
        this.$http.post("/configurations/whatsapp-evolution/logout").then(({ data }) => {
          data.success ? this.$message.success(data.message) : this.$message.error(data.message);
          this.refreshState();
        }).finally(() => {
          this.loggingOut = false;
        });
      }).catch(() => {
      });
    }
  }
};
var _sfc_render$6 = function render9() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body" }, [_vm._m(0), _vm._m(1), _c("p", { staticClass: "mb-3" }, [_vm._v(" Estado: "), _vm.state === "open" ? _c("el-tag", { attrs: { "type": "success" } }, [_vm._v("Conectado")]) : _vm.state === "connecting" ? _c("el-tag", { attrs: { "type": "warning" } }, [_vm._v("Esperando escaneo del QR")]) : _vm.state === "loading" ? _c("el-tag", { attrs: { "type": "info" } }, [_vm._v("Consultando…")]) : _vm.state === "unconfigured" ? _c("el-tag", { attrs: { "type": "info" } }, [_vm._v("Falta configurar el servidor")]) : _vm.state === "error" ? _c("el-tag", { attrs: { "type": "danger" } }, [_vm._v("Sin conexión con el servidor")]) : _c("el-tag", { attrs: { "type": "info" } }, [_vm._v("Desconectado")]), _vm.state === "open" && (_vm.phone || _vm.name) ? _c("span", { staticClass: "ms-2" }, [_c("i", { staticClass: "fab fa-whatsapp text-success" }), _vm._v(" " + _vm._s(_vm.phone) + " "), _vm.name ? _c("span", { staticClass: "text-muted" }, [_vm._v("(" + _vm._s(_vm.name) + ")")]) : _vm._e()]) : _vm._e(), _vm.state === "open" ? _c("el-tag", { staticClass: "ms-2", attrs: { "type": _vm.form.enabled ? "success" : "info", "effect": "plain" } }, [_vm._v(" Envío " + _vm._s(_vm.form.enabled ? "activado" : "desactivado") + " ")]) : _vm._e()], 1), _vm.isAdmin ? [_vm.defaultServer && !_vm.showServer ? _c("p", { staticClass: "mb-2" }, [_c("i", { staticClass: "fas fa-check-circle text-success" }), _vm._v(" El servidor de WhatsApp ya está configurado, solo falta conectar con el QR. "), _c("a", { staticClass: "small ms-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showServer = true;
  } } }, [_vm._v("Usar otro servidor")])]) : _vm._e(), _c("div", { staticClass: "row" }, [!_vm.defaultServer || _vm.showServer ? _c("div", { staticClass: "col-md-5 mb-2" }, [_c("label", [_vm._v("URL del servidor Evolution")]), _c("el-input", { attrs: { "autocomplete": "off", "name": "evolution_server_url", "placeholder": _vm.defaultServer ? "Servidor por defecto" : "https://evolution.midominio.com" }, model: { value: _vm.form.url, callback: function($$v) {
    _vm.$set(_vm.form, "url", $$v);
  }, expression: "form.url" } }), _vm.errors.url ? _c("small", { staticClass: "text-danger d-block" }, [_vm._v(_vm._s(_vm.errors.url[0]))]) : _vm._e()], 1) : _vm._e(), !_vm.defaultServer || _vm.showServer ? _c("div", { staticClass: "col-md-4 mb-2" }, [_c("label", [_vm._v("API key")]), _c("el-input", { attrs: { "type": "password", "show-password": "", "autocomplete": "new-password", "name": "evolution_api_key", "placeholder": _vm.hasKey ? "•••••••• (guardada)" : _vm.defaultServer ? "Servidor por defecto" : "API key del servidor" }, model: { value: _vm.form.api_key, callback: function($$v) {
    _vm.$set(_vm.form, "api_key", $$v);
  }, expression: "form.api_key" } }), _vm.errors.api_key ? _c("small", { staticClass: "text-danger d-block" }, [_vm._v(_vm._s(_vm.errors.api_key[0]))]) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", [_vm._v("Nombre de la instancia")]), _c("el-input", { attrs: { "autocomplete": "off", "name": "evolution_instance" }, model: { value: _vm.form.instance, callback: function($$v) {
    _vm.$set(_vm.form, "instance", $$v);
  }, expression: "form.instance" } }), _vm.errors.instance ? _c("small", { staticClass: "text-danger d-block" }, [_vm._v(_vm._s(_vm.errors.instance[0]))]) : _vm._e()], 1), _c("div", { staticClass: "col-12 mb-2" }, [_c("label", [_vm._v("Mensaje que acompaña al PDF")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "maxlength": "1000", "show-word-limit": "" }, model: { value: _vm.form.message, callback: function($$v) {
    _vm.$set(_vm.form, "message", $$v);
  }, expression: "form.message" } }), _c("small", { staticClass: "text-muted d-block mt-1" }, [_c("b", [_vm._v("{numero}")]), _vm._v(" se reemplaza por el número del comprobante (ej. B002-3731) y "), _c("b", [_vm._v("{empresa}")]), _vm._v(" por el nombre de la empresa. "), _c("a", { staticClass: "ms-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.form.message = _vm.defaultMessage;
  } } }, [_vm._v("Restaurar mensaje predeterminado")])]), _c("small", { staticClass: "d-block mt-1" }, [_c("span", { staticClass: "text-muted" }, [_vm._v("Vista previa:")]), _vm._v(" " + _vm._s(_vm.previewMessage) + " ")])], 1), _c("div", { staticClass: "col-12 mb-2" }, [_c("el-switch", { attrs: { "active-text": "Enviar comprobantes por este WhatsApp" }, model: { value: _vm.form.enabled, callback: function($$v) {
    _vm.$set(_vm.form, "enabled", $$v);
  }, expression: "form.enabled" } })], 1)]), _c("div", { staticClass: "mt-2" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.saving }, on: { "click": _vm.save } }, [_vm._v("Guardar")]), _c("el-button", { attrs: { "type": "success", "loading": _vm.connecting, "disabled": _vm.state === "open" }, on: { "click": _vm.connect } }, [_c("i", { staticClass: "fab fa-whatsapp" }), _vm._v(" Conectar con QR ")]), _c("el-button", { attrs: { "loading": _vm.state === "loading" }, on: { "click": _vm.refreshState } }, [_vm._v("Actualizar estado")]), _vm.state === "open" ? _c("el-button", { attrs: { "type": "danger", "plain": "", "loading": _vm.loggingOut }, on: { "click": _vm.logout } }, [_vm._v("Desconectar")]) : _vm._e()], 1), _vm.qr && _vm.state !== "open" ? _c("div", { staticClass: "mt-4 text-center" }, [_vm._m(2), _c("img", { staticStyle: { "width": "260px", "height": "260px", "border": "1px solid #ddd", "padding": "6px", "background": "#fff" }, attrs: { "src": _vm.qr, "alt": "QR de WhatsApp" } }), _c("p", { staticClass: "text-muted small mt-2" }, [_vm._v("El código se renueva solo cada 30 segundos.")])]) : _vm._e(), _vm.branches.length > 1 ? _c("div", { staticClass: "wa-branches mt-4" }, [_c("h6", { staticClass: "fw-semibold mb-1" }, [_vm._v("Número de WhatsApp por sucursal")]), _c("p", { staticClass: "text-muted small mb-2" }, [_vm._v(" Si una sucursal conecta su propio celular, los mensajes a sus huéspedes (bienvenida, avisos, comprobantes y respuestas de la bandeja) salen por ese número, y en su bandeja ve los chats de su número. Las sucursales sin número propio siguen usando el "), _c("b", [_vm._v("número principal")]), _vm._v(_vm._s(_vm.mainPhone ? " (" + _vm.mainPhone + ")" : "") + ". ")]), _c("table", { staticClass: "table table-sm mb-0" }, [_vm._m(3), _c("tbody", _vm._l(_vm.branches, function(b) {
    return _c("tr", { key: b.id }, [_c("td", { staticClass: "align-middle" }, [_c("b", [_vm._v(_vm._s(b.name))])]), _c("td", { staticClass: "align-middle" }, [b.state === "open" ? [_c("el-tag", { attrs: { "type": "success", "size": "small" } }, [_vm._v("Propio")]), _c("i", { staticClass: "fab fa-whatsapp text-success ml-1" }), _vm._v(" " + _vm._s(b.phone) + " ")] : b.instance ? [_c("el-tag", { attrs: { "type": "warning", "size": "small" } }, [_vm._v("Sin conectar")]), _c("span", { staticClass: "text-muted small ml-1" }, [_vm._v("mientras tanto usa el principal")])] : _c("span", { staticClass: "text-muted" }, [_vm._v("Usa el número principal")])], 2), _c("td", { staticClass: "align-middle text-right text-nowrap" }, [b.state !== "open" ? _c("el-button", { attrs: { "size": "mini", "type": "success", "loading": _vm.branchBusy === b.id }, on: { "click": function($event) {
      return _vm.branchConnect(b);
    } } }, [_c("i", { staticClass: "fab fa-whatsapp" }), _vm._v(" Conectar su número ")]) : _vm._e(), b.instance ? _c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "", "loading": _vm.branchBusy === "x" + b.id }, on: { "click": function($event) {
      return _vm.branchLogout(b);
    } } }, [_vm._v(" Quitar número propio ")]) : _vm._e()], 1)]);
  }), 0)])]) : _vm._e(), _c("el-dialog", { attrs: { "visible": _vm.branchQr.visible, "width": "380px", "append-to-body": "", "title": "WhatsApp de " + _vm.branchQr.name }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.branchQr, "visible", $event);
  }, "close": _vm.stopBranchPolling } }, [_c("div", { staticClass: "text-center" }, [_c("p", { staticClass: "mb-2" }, [_vm._v(" Con el celular de "), _c("b", [_vm._v("esta sucursal")]), _vm._v(" abra "), _c("b", [_vm._v("WhatsApp → Dispositivos vinculados → Vincular un dispositivo")]), _vm._v(" y escanee: ")]), _vm.branchQr.qr ? _c("img", { staticStyle: { "width": "260px", "height": "260px", "border": "1px solid #ddd", "padding": "6px", "background": "#fff" }, attrs: { "src": _vm.branchQr.qr, "alt": "QR de WhatsApp" } }) : _c("p", { staticClass: "text-muted" }, [_vm._v("Generando el código…")]), _c("p", { staticClass: "text-muted small mt-2" }, [_vm._v("El código se renueva solo cada 30 segundos.")])])])] : _c("p", { staticClass: "text-muted" }, [_vm._v("Solo un administrador puede conectar o cambiar el WhatsApp.")])], 2);
};
var _sfc_staticRenderFns$6 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("WhatsApp")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Conecte el WhatsApp de la empresa escaneando el código QR. Después, desde las opciones de cada factura, boleta, nota de venta o cotización, el botón "), _c("b", [_vm._v("Enviar")]), _vm._v(" manda el PDF como archivo adjunto al cliente, sin enlaces y sin abrir WhatsApp Web. ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "mb-2" }, [_vm._v(" En el celular abra "), _c("b", [_vm._v("WhatsApp → Dispositivos vinculados → Vincular un dispositivo")]), _vm._v(" y escanee este código. ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Sucursal")]), _c("th", [_vm._v("Número")]), _c("th", { staticClass: "text-right" }, [_vm._v("Acciones")])])]);
}];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const WhatsappEvolutionConfig = __component__$6.exports;
const _sfc_main$5 = {
  name: "HotelCheckinConfig",
  data() {
    return {
      loaded: false,
      isAdmin: false,
      saving: false,
      defaults: { enabled: true, from: "00:00", to: "04:59", checkout: "11:00" },
      form: { enabled: true, from: "00:00", to: "04:59", checkout: "11:00" }
    };
  },
  created() {
    this.$http.get("/hotels/settings/dawn-checkin").then(({ data }) => {
      this.form = { ...data.settings };
      this.defaults = { ...data.defaults };
      this.isAdmin = data.is_admin;
    }).catch(() => {
    }).finally(() => {
      this.loaded = true;
    });
  },
  methods: {
    restore() {
      this.form = { ...this.defaults };
    },
    save() {
      this.saving = true;
      this.$http.post("/hotels/settings/dawn-checkin", this.form).then(({ data }) => {
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo guardar.");
      }).finally(() => {
        this.saving = false;
      });
    }
  }
};
var _sfc_render$5 = function render10() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body" }, [_vm._m(0), _vm._m(1), _vm.loaded ? [_vm.isAdmin ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 mb-3" }, [_c("el-switch", { attrs: { "active-text": "Activado" }, model: { value: _vm.form.enabled, callback: function($$v) {
    _vm.$set(_vm.form, "enabled", $$v);
  }, expression: "form.enabled" } })], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", [_vm._v("Ingreso desde")]), _c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "00:00", step: "00:30", end: "23:30" }, "disabled": !_vm.form.enabled }, model: { value: _vm.form.from, callback: function($$v) {
    _vm.$set(_vm.form, "from", $$v);
  }, expression: "form.from" } })], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", [_vm._v("Ingreso hasta")]), _c("el-input", { attrs: { "placeholder": "04:59", "disabled": !_vm.form.enabled }, model: { value: _vm.form.to, callback: function($$v) {
    _vm.$set(_vm.form, "to", $$v);
  }, expression: "form.to" } })], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", [_vm._v("Hora de salida (mismo día)")]), _c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "06:00", step: "00:30", end: "18:00" }, "disabled": !_vm.form.enabled }, model: { value: _vm.form.checkout, callback: function($$v) {
    _vm.$set(_vm.form, "checkout", $$v);
  }, expression: "form.checkout" } })], 1), _c("div", { staticClass: "col-12 mt-2" }, [_vm.form.enabled ? _c("p", { staticClass: "mb-2" }, [_vm._v(" Ejemplo: entra a las "), _c("b", [_vm._v(_vm._s(_vm.form.from))]), _vm._v("–"), _c("b", [_vm._v(_vm._s(_vm.form.to))]), _vm._v(" → sale hoy a las "), _c("b", [_vm._v(_vm._s(_vm.form.checkout))]), _vm._v(". ")]) : _vm._e(), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving }, on: { "click": _vm.save } }, [_vm._v("Guardar")]), _c("el-button", { on: { "click": _vm.restore } }, [_vm._v("Valores por defecto")])], 1)]) : _c("p", { staticClass: "text-muted" }, [_vm._v(" Ingreso de " + _vm._s(_vm.form.from) + " a " + _vm._s(_vm.form.to) + " → salida el mismo día a las " + _vm._s(_vm.form.checkout) + " (" + _vm._s(_vm.form.enabled ? "activado" : "desactivado") + "). Solo un administrador puede cambiarlo. ")])] : _vm._e()], 2);
};
var _sfc_staticRenderFns$5 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Ingreso de madrugada")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Si el huésped ingresa dentro de este horario, su salida se calcula para "), _c("b", [_vm._v("ese mismo día")]), _vm._v(" a la hora indicada (se cobra 1 noche). Fuera de este horario la salida es al día siguiente como siempre. ")]);
}];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const HotelCheckinConfig = __component__$5.exports;
const hotel_settings_vue_vue_type_style_index_0_scoped_c0c792db_lang = "";
const _sfc_main$4 = {
  name: "HotelSettingsConfig",
  data() {
    return {
      igvInfo: null,
      loaded: false,
      saving: false,
      isAdmin: false,
      hasColumn: true,
      establishments: [],
      form: { wa_cleaning_phones: {}, wa_cleaning_groups: {}, wifi_by_establishment: {} },
      groups: [],
      loadingGroups: false,
      groupsError: ""
    };
  },
  computed: {
    waEnabled() {
      return evolutionState.enabled;
    }
  },
  created() {
    loadEvolutionState(this.$http);
    this.$http.get("/hotels/settings/general").then(({ data }) => {
      const settings = { ...data.settings };
      this.igvInfo = data.igv_31556 || null;
      const phones = Array.isArray(settings.wa_cleaning_phones) ? {} : { ...settings.wa_cleaning_phones };
      data.establishments.forEach((e) => {
        if (phones[e.id] === void 0)
          phones[e.id] = "";
      });
      settings.wa_cleaning_phones = phones;
      const groups = Array.isArray(settings.wa_cleaning_groups) ? {} : { ...settings.wa_cleaning_groups || {} };
      data.establishments.forEach((e) => {
        if (groups[e.id] === void 0)
          groups[e.id] = null;
      });
      settings.wa_cleaning_groups = groups;
      let occ = settings.wa_occupied_phones;
      occ = typeof occ === "string" ? { "0": occ } : Array.isArray(occ) || !occ ? {} : { ...occ };
      if (occ["0"] === void 0)
        occ["0"] = "";
      data.establishments.forEach((e) => {
        if (occ[e.id] === void 0)
          occ[e.id] = "";
      });
      settings.wa_occupied_phones = occ;
      const wifi = Array.isArray(settings.wifi_by_establishment) || !settings.wifi_by_establishment ? {} : { ...settings.wifi_by_establishment };
      data.establishments.forEach((e) => {
        const row = wifi[e.id] || {};
        wifi[e.id] = { user: row.user || "", password: row.password || "" };
      });
      settings.wifi_by_establishment = wifi;
      settings.invoice_descriptions = Array.isArray(settings.invoice_descriptions) ? [...settings.invoice_descriptions] : [];
      this.form = settings;
      this.establishments = data.establishments;
      this.isAdmin = data.is_admin;
      this.hasColumn = data.has_column;
    }).catch(() => {
    }).finally(() => {
      this.loaded = true;
    });
  },
  methods: {
    loadGroups() {
      this.loadingGroups = true;
      this.groupsError = "";
      this.$http.get("/hotels/settings/whatsapp-groups").then(({ data }) => {
        if (!data.success) {
          this.groupsError = data.message || "No se pudieron cargar los grupos.";
          return;
        }
        this.groups = data.groups || [];
        if (!this.groups.length)
          this.groupsError = "El WhatsApp conectado no está en ningún grupo.";
      }).catch(() => {
        this.groupsError = "No se pudieron cargar los grupos.";
      }).finally(() => {
        this.loadingGroups = false;
      });
    },
    groupOptions(establishmentId) {
      const current = this.form.wa_cleaning_groups && this.form.wa_cleaning_groups[establishmentId];
      if (current && !this.groups.find((g) => g.id === current)) {
        return [{ id: current, name: "Grupo guardado" }, ...this.groups];
      }
      return this.groups;
    },
    save() {
      this.saving = true;
      this.$http.post("/hotels/settings/general", this.form).then(({ data }) => {
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo guardar.");
      }).finally(() => {
        this.saving = false;
      });
    }
  }
};
var _sfc_render$4 = function render11() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body pt-0" }, [_vm.loaded ? [!_vm.hasColumn ? _c("p", { staticClass: "text-danger" }, [_vm._v("Falta actualizar la base de datos de esta empresa para guardar estas opciones.")]) : _vm._e(), _vm._m(0), _c("p", { staticClass: "text-muted mb-2" }, [_vm._v("Hora de salida que se pone sola al alquilar una habitación por día (y en las reservas de la web).")]), _c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-3" }, [_c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "05:00", step: "00:30", end: "20:00" }, "disabled": !_vm.isAdmin }, model: { value: _vm.form.checkout_time, callback: function($$v) {
    _vm.$set(_vm.form, "checkout_time", $$v);
  }, expression: "form.checkout_time" } })], 1)]), _vm._m(1), _c("p", { staticClass: "text-muted mb-2" }, [_vm._v("En Recepción sale un aviso cuando una caja lleva abierta más tiempo del indicado (el administrador ve las de todos los usuarios).")]), _c("div", { staticClass: "row mb-3 align-items-center" }, [_c("div", { staticClass: "col-md-3 mb-2" }, [_c("el-switch", { attrs: { "active-text": "Activado", "disabled": !_vm.isAdmin }, model: { value: _vm.form.cash_alert_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "cash_alert_enabled", $$v);
  }, expression: "form.cash_alert_enabled" } })], 1), _c("div", { staticClass: "col-md-4 mb-2" }, [_c("el-input-number", { attrs: { "min": 1, "max": 720, "disabled": !_vm.isAdmin || !_vm.form.cash_alert_enabled, "controls-position": "right" }, model: { value: _vm.form.cash_alert_hours, callback: function($$v) {
    _vm.$set(_vm.form, "cash_alert_hours", $$v);
  }, expression: "form.cash_alert_hours" } }), _c("span", { staticClass: "ms-2" }, [_vm._v("horas abierta")])], 1)]), _vm._m(2), _c("p", { staticClass: "text-muted mb-2" }, [_vm._v(" Se envían desde el WhatsApp conectado en la pestaña "), _c("b", [_vm._v("WhatsApp")]), _vm._v(", al celular registrado del cliente. "), !_vm.waEnabled ? _c("el-tag", { attrs: { "size": "mini", "type": "warning" } }, [_vm._v("El WhatsApp no está conectado/activado: estos mensajes no saldrán.")]) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Enviar el comprobante (boleta / factura / nota de venta) al dar salida" }, model: { value: _vm.form.wa_checkout_document, callback: function($$v) {
    _vm.$set(_vm.form, "wa_checkout_document", $$v);
  }, expression: "form.wa_checkout_document" } }), _c("small", { staticClass: "d-block text-muted mt-1" }, [_vm._v("Al generar el comprobante en la salida, el PDF se envía solo al celular del huésped con el mensaje de la pestaña WhatsApp.")])], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Mensaje de bienvenida al registrar el ingreso (WiFi y hora de salida)" }, model: { value: _vm.form.wa_welcome, callback: function($$v) {
    _vm.$set(_vm.form, "wa_welcome", $$v);
  }, expression: "form.wa_welcome" } }), _vm.form.wa_welcome ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Usuario del WiFi" + _vm._s(_vm.establishments.length > 1 ? " (general)" : ""))]), _c("el-input", { attrs: { "maxlength": "100", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wifi_user, callback: function($$v) {
    _vm.$set(_vm.form, "wifi_user", $$v);
  }, expression: "form.wifi_user" } })], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Clave del WiFi" + _vm._s(_vm.establishments.length > 1 ? " (general)" : ""))]), _c("el-input", { attrs: { "maxlength": "100", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wifi_password, callback: function($$v) {
    _vm.$set(_vm.form, "wifi_password", $$v);
  }, expression: "form.wifi_password" } })], 1), _vm._m(3), _vm.establishments.length > 1 ? [_vm._m(4), _vm._l(_vm.establishments, function(e) {
    return [_c("div", { key: "wu" + e.id, staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Usuario WiFi — " + _vm._s(e.description))]), _c("el-input", { attrs: { "maxlength": "100", "placeholder": _vm.form.wifi_user || "Usa el general", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wifi_by_establishment[e.id].user, callback: function($$v) {
      _vm.$set(_vm.form.wifi_by_establishment[e.id], "user", $$v);
    }, expression: "form.wifi_by_establishment[e.id].user" } })], 1), _c("div", { key: "wp" + e.id, staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Clave WiFi — " + _vm._s(e.description))]), _c("el-input", { attrs: { "maxlength": "100", "placeholder": _vm.form.wifi_password || "Usa la general", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wifi_by_establishment[e.id].password, callback: function($$v) {
      _vm.$set(_vm.form.wifi_by_establishment[e.id], "password", $$v);
    }, expression: "form.wifi_by_establishment[e.id].password" } })], 1)];
  })] : _vm._e(), _c("div", { staticClass: "col-12 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 6, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_welcome_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_welcome_message", $$v);
  }, expression: "form.wa_welcome_message" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("{cliente_completo} {cliente} {empresa} {habitacion} {wifi_usuario} {wifi_clave} {fecha} {hora_ingreso} {fecha_salida} {hora_salida}")])], 1)], 2) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Mensaje de agradecimiento al dar salida (con sus puntos acumulados)" }, model: { value: _vm.form.wa_goodbye, callback: function($$v) {
    _vm.$set(_vm.form, "wa_goodbye", $$v);
  }, expression: "form.wa_goodbye" } }), _vm.form.wa_goodbye ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-12 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 5, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_goodbye_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_goodbye_message", $$v);
  }, expression: "form.wa_goodbye_message" } }), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("{cliente} {cliente_completo} {empresa} {habitacion} {puntos} (puntos acumulados) {puntos_ganados} (ganados en esta estadía) {puntos_soles} (lo que valen en soles)")]), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Si el sistema por puntos está apagado o el cliente no tiene puntos, las líneas con {puntos} no se envían.")])], 1)]) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Recordatorio de reserva un día antes" }, model: { value: _vm.form.wa_reservation_reminder, callback: function($$v) {
    _vm.$set(_vm.form, "wa_reservation_reminder", $$v);
  }, expression: "form.wa_reservation_reminder" } }), _vm.form.wa_reservation_reminder ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Enviar desde las")]), _c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "07:00", step: "00:30", end: "22:00" }, "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_reservation_hour, callback: function($$v) {
    _vm.$set(_vm.form, "wa_reservation_hour", $$v);
  }, expression: "form.wa_reservation_hour" } })], 1), _c("div", { staticClass: "col-md-9 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 4, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_reservation_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_reservation_message", $$v);
  }, expression: "form.wa_reservation_message" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("{cliente} {empresa} {fecha} {hora_ingreso} {habitacion}")])], 1)]) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Aviso de hora de salida al huésped" }, model: { value: _vm.form.wa_checkout_reminder, callback: function($$v) {
    _vm.$set(_vm.form, "wa_checkout_reminder", $$v);
  }, expression: "form.wa_checkout_reminder" } }), _vm.form.wa_checkout_reminder ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Minutos antes de la salida")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 10, "max": 720, "step": 10, "controls-position": "right", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_checkout_minutes, callback: function($$v) {
    _vm.$set(_vm.form, "wa_checkout_minutes", $$v);
  }, expression: "form.wa_checkout_minutes" } })], 1), _c("div", { staticClass: "col-md-9 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 4, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_checkout_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_checkout_message", $$v);
  }, expression: "form.wa_checkout_message" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("{cliente} {empresa} {habitacion} {hora_salida} {fecha_salida}")])], 1)]) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Avisar a limpieza cuando una habitación pasa a LIMPIEZA" }, model: { value: _vm.form.wa_cleaning, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning", $$v);
  }, expression: "form.wa_cleaning" } }), _vm.form.wa_cleaning ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-12 mb-1" }, [_vm._m(5), _c("el-button", { staticClass: "ms-2", attrs: { "size": "mini", "loading": _vm.loadingGroups }, on: { "click": _vm.loadGroups } }, [_vm._v("Cargar mis grupos")]), _vm.groupsError ? _c("small", { staticClass: "text-danger ms-2" }, [_vm._v(_vm._s(_vm.groupsError))]) : _vm._e()], 1), _vm._l(_vm.establishments, function(e) {
    return [_c("div", { key: "g" + e.id, staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Grupo de limpieza — " + _vm._s(e.description))]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "clearable": "", "filterable": "", "disabled": !_vm.isAdmin, "placeholder": "Sin grupo (pulse Cargar mis grupos)" }, model: { value: _vm.form.wa_cleaning_groups[e.id], callback: function($$v) {
      _vm.$set(_vm.form.wa_cleaning_groups, e.id, $$v);
    }, expression: "form.wa_cleaning_groups[e.id]" } }, _vm._l(_vm.groupOptions(e.id), function(g) {
      return _c("el-option", { key: g.id, attrs: { "value": g.id, "label": g.name } });
    }), 1)], 1), _c("div", { key: "p" + e.id, staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Celulares de limpieza — " + _vm._s(e.description))]), _c("el-input", { attrs: { "placeholder": "999111222, 988777666", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_cleaning_phones[e.id], callback: function($$v) {
      _vm.$set(_vm.form.wa_cleaning_phones, e.id, $$v);
    }, expression: "form.wa_cleaning_phones[e.id]" } })], 1)];
  }), _c("div", { staticClass: "col-12 mb-2" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Solo en el horario del personal de limpieza" }, model: { value: _vm.form.wa_cleaning_hours, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning_hours", $$v);
  }, expression: "form.wa_cleaning_hours" } }), _vm.form.wa_cleaning_hours ? _c("div", { staticClass: "d-flex flex-wrap align-items-center mt-1", staticStyle: { "gap": "8px" } }, [_c("span", { staticClass: "small" }, [_vm._v("De")]), _c("el-time-select", { staticStyle: { "width": "120px" }, attrs: { "picker-options": { start: "00:00", step: "00:30", end: "23:30" }, "disabled": !_vm.isAdmin, "size": "small" }, model: { value: _vm.form.wa_cleaning_from, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning_from", $$v);
  }, expression: "form.wa_cleaning_from" } }), _c("span", { staticClass: "small" }, [_vm._v("a")]), _c("el-time-select", { staticStyle: { "width": "120px" }, attrs: { "picker-options": { start: "00:30", step: "00:30", end: "23:30" }, "disabled": !_vm.isAdmin, "size": "small" }, model: { value: _vm.form.wa_cleaning_to, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning_to", $$v);
  }, expression: "form.wa_cleaning_to" } })], 1) : _vm._e(), _vm.form.wa_cleaning_hours ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Fuera de ese horario (p. ej. salidas de madrugada) no se envía nada en el momento: al empezar el horario llega un solo mensaje con todas las habitaciones que quedaron pendientes de limpieza (o antes, si se asigna la limpieza). ")]) : _vm._e()], 1), _c("div", { staticClass: "col-12 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 4, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_cleaning_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning_message", $$v);
  }, expression: "form.wa_cleaning_message" } }), _c("el-switch", { staticClass: "d-block mb-1", attrs: { "disabled": !_vm.isAdmin, "active-text": "Avisar también quién hará la limpieza cuando se asigna" }, model: { value: _vm.form.wa_cleaning_assign, callback: function($$v) {
    _vm.$set(_vm.form, "wa_cleaning_assign", $$v);
  }, expression: "form.wa_cleaning_assign" } }), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("{habitacion} {sucursal} {hora} {limpiador}")]), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Al dar salida el aviso espera unos minutos: si en ese tiempo se asigna la limpieza, llega un solo mensaje con el nombre de quien limpia. Si el huésped sigue alojado (limpieza sin salida) el mensaje lo indica con su fecha de salida.")])], 1)], 2) : _vm._e()], 1), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Avisarme cuando se ocupa una habitación" }, model: { value: _vm.form.wa_occupied, callback: function($$v) {
    _vm.$set(_vm.form, "wa_occupied", $$v);
  }, expression: "form.wa_occupied" } }), _vm.form.wa_occupied ? _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Todas las sucursales (dueño)")]), _c("el-input", { attrs: { "placeholder": "999111222", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_occupied_phones["0"], callback: function($$v) {
    _vm.$set(_vm.form.wa_occupied_phones, "0", $$v);
  }, expression: "form.wa_occupied_phones['0']" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Recibe el aviso de cualquier sucursal.")])], 1), _vm._l(_vm.establishments, function(e) {
    return _c("div", { key: "occ" + e.id, staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Encargado de " + _vm._s(e.description))]), _c("el-input", { attrs: { "placeholder": "999111222, 988777666", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_occupied_phones[e.id], callback: function($$v) {
      _vm.$set(_vm.form.wa_occupied_phones, e.id, $$v);
    }, expression: "form.wa_occupied_phones[e.id]" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Solo las habitaciones de esta sucursal. Varios números con comas.")])], 1);
  }), _c("div", { staticClass: "col-12 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 5, "maxlength": "1000", "disabled": !_vm.isAdmin }, model: { value: _vm.form.wa_occupied_message, callback: function($$v) {
    _vm.$set(_vm.form, "wa_occupied_message", $$v);
  }, expression: "form.wa_occupied_message" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("{habitacion} {sucursal} {hora} {cliente} {duracion} {fecha_salida} {hora_salida} {total} {pagado} {metodo} {falta} {usuario}")])], 1)], 2) : _vm._e()], 1), _vm._m(6), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": 'Mostrar el botón "Guardar y emitir comprobante" al registrar el ingreso' }, model: { value: _vm.form.rent_emit_button, callback: function($$v) {
    _vm.$set(_vm.form, "rent_emit_button", $$v);
  }, expression: "form.rent_emit_button" } }), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("Apáguelo si prefiere que el comprobante se emita solo desde el Checkout, después de cobrar.")])], 1), _vm._m(7), _c("div", { staticClass: "hs-block" }, [_vm.igvInfo ? _c("div", { staticClass: "small mb-2" }, [_vm._v(" Sucursales acogidas: "), _c("b", [_vm._v(_vm._s((_vm.igvInfo.establishments || []).length ? _vm.igvInfo.establishments.join(", ") : "ninguna"))]), _c("span", { staticClass: "text-muted" }, [_vm._v('(se marca en Sucursales → editar → "Sujeto al IGV - Ley 31556")')]), _vm._v(". Hoy se aplica "), _c("b", [_vm._v(_vm._s((Number(_vm.igvInfo.today) * 100).toFixed(1)) + "%")]), _vm._v(". "), _c("div", { staticClass: "text-muted" }, [_vm._v("Tabla automática por fecha: "), _vm._l(_vm.igvInfo.rates, function(r, i) {
    return _c("span", { key: "igv" + i }, [_vm._v(_vm._s(r.start.slice(0, 4)) + ": " + _vm._s((r.rate * 100).toFixed(1)) + "%"), i < _vm.igvInfo.rates.length - 1 ? _c("span", [_vm._v(" · ")]) : _vm._e()]);
  })], 2)]) : _vm._e(), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Cambiar la tasa sola según la tabla de la ley (por fecha)" }, model: { value: _vm.form.igv_31556_auto, callback: function($$v) {
    _vm.$set(_vm.form, "igv_31556_auto", $$v);
  }, expression: "form.igv_31556_auto" } }), !_vm.form.igv_31556_auto ? _c("div", { staticClass: "d-flex flex-wrap align-items-center mt-2", staticStyle: { "gap": "8px" } }, [_c("span", [_vm._v("Tasa actual:")]), _c("el-input-number", { staticStyle: { "width": "130px" }, attrs: { "min": 0, "max": 18, "step": 0.5, "precision": 2, "size": "small", "controls-position": "right", "disabled": !_vm.isAdmin }, model: { value: _vm.form.igv_31556_base_rate, callback: function($$v) {
    _vm.$set(_vm.form, "igv_31556_base_rate", $$v);
  }, expression: "form.igv_31556_base_rate" } }), _c("span", [_vm._v("%")]), _c("small", { staticClass: "text-muted" }, [_vm._v("Se mantiene hasta que usted la cambie (cuando SUNAT disponga la nueva tasa).")])], 1) : _vm._e(), _c("div", { staticClass: "d-flex flex-wrap align-items-center mt-2", staticStyle: { "gap": "8px" } }, [_c("span", [_vm._v("Nueva tasa programada:")]), _c("el-input-number", { staticStyle: { "width": "130px" }, attrs: { "min": 0, "max": 18, "step": 0.5, "precision": 2, "size": "small", "controls-position": "right", "disabled": !_vm.isAdmin }, model: { value: _vm.form.igv_31556_manual_rate, callback: function($$v) {
    _vm.$set(_vm.form, "igv_31556_manual_rate", $$v);
  }, expression: "form.igv_31556_manual_rate" } }), _c("span", [_vm._v("% desde")]), _c("el-date-picker", { staticStyle: { "width": "150px" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "size": "small", "disabled": !_vm.isAdmin, "placeholder": "Fecha" }, model: { value: _vm.form.igv_31556_manual_from, callback: function($$v) {
    _vm.$set(_vm.form, "igv_31556_manual_from", $$v);
  }, expression: "form.igv_31556_manual_from" } }), _vm.isAdmin && (_vm.form.igv_31556_manual_rate || _vm.form.igv_31556_manual_from) ? _c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": function($event) {
    _vm.form.igv_31556_manual_rate = void 0;
    _vm.form.igv_31556_manual_from = "";
  } } }, [_vm._v("Quitar (volver a automático)")]) : _vm._e()], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("Opcional: desde esa fecha los comprobantes de las sucursales acogidas usan la nueva tasa. Así puede dejarla lista antes del día.")])], 1), _vm._m(8), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Bloquear la pantalla si el usuario no tiene la caja abierta" }, model: { value: _vm.form.cash_block, callback: function($$v) {
    _vm.$set(_vm.form, "cash_block", $$v);
  }, expression: "form.cash_block" } }), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v('Sale un aviso a pantalla completa con el botón "Abrir caja". Evita registrar cobros o productos sin caja (no aparecerían en ningún cierre). No bloquea Caja ni Configuración.')])], 1), _vm._m(9), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Mostrar aviso con sonido cuando llega un Yape o Plin" }, model: { value: _vm.form.yape_alerts, callback: function($$v) {
    _vm.$set(_vm.form, "yape_alerts", $$v);
  }, expression: "form.yape_alerts" } }), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("El celular que recibe los Yape manda cada notificación al sistema. La lista y los pasos para configurar el celular están en Hoteles → Avisos de Yape.")])], 1), _vm._m(10), _c("div", { staticClass: "hs-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Los puntos se ganan solo por la estadía (check-in)" }, model: { value: _vm.form.points_only_checkin, callback: function($$v) {
    _vm.$set(_vm.form, "points_only_checkin", $$v);
  }, expression: "form.points_only_checkin" } }), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("Encendido: las ventas (boletas, notas de venta, POS) no acumulan puntos; la estadía acumula solo con DNI y nunca si se facturó con factura. El canje sigue en el check-in y en las ventas.")])], 1), _vm._m(11), _c("div", { staticClass: "hs-block" }, [_c("div", { staticClass: "d-flex flex-wrap align-items-center", staticStyle: { "gap": "8px" } }, [_c("span", [_vm._v("Horas de estadía del ingreso momentáneo:")]), _c("el-input-number", { staticStyle: { "width": "120px" }, attrs: { "min": 0, "max": 24, "step": 1, "precision": 0, "size": "small", "controls-position": "right", "disabled": !_vm.isAdmin }, model: { value: _vm.form.momentary_hours, callback: function($$v) {
    _vm.$set(_vm.form, "momentary_hours", $$v);
  }, expression: "form.momentary_hours" } }), _c("span", [_vm._v("horas")])], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v('Al registrar el ingreso aparece la opción "Momentáneo": la salida se pone sola a estas horas y el precio lo escribe recepción (40, 50, 60…). Con 0 no aparece la opción.')])]), _vm._m(12), _c("p", { staticClass: "text-muted mb-2" }, [_vm._v("Opciones que aparecen en el Checkout al generar la boleta o factura, para elegir cómo sale la línea de la habitación.")]), _c("div", { staticClass: "hs-block" }, [_vm._l(_vm.form.invoice_descriptions, function(text, index) {
    return _c("div", { key: "desc" + index, staticClass: "d-flex mb-2", staticStyle: { "gap": "8px" } }, [_c("el-input", { attrs: { "maxlength": "250", "disabled": !_vm.isAdmin }, model: { value: _vm.form.invoice_descriptions[index], callback: function($$v) {
      _vm.$set(_vm.form.invoice_descriptions, index, $$v);
    }, expression: "form.invoice_descriptions[index]" } }), _vm.isAdmin ? _c("el-button", { attrs: { "icon": "el-icon-delete", "type": "danger", "plain": "" }, on: { "click": function($event) {
      return _vm.form.invoice_descriptions.splice(index, 1);
    } } }) : _vm._e()], 1);
  }), _vm.isAdmin ? _c("el-button", { attrs: { "size": "small", "icon": "el-icon-plus" }, on: { "click": function($event) {
    return _vm.form.invoice_descriptions.push("");
  } } }, [_vm._v("Agregar opción")]) : _vm._e(), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v("{categoria} (Matrimonial, Doble…) {habitacion} (número) {noches} (2 noches) {fechas} (19/12/2026 al 21/12/2026) {fecha_ingreso} {fecha_salida} {huesped} {dni}")])], 2), _vm.isAdmin ? _c("div", { staticClass: "mt-3" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.saving, "disabled": !_vm.hasColumn }, on: { "click": _vm.save } }, [_vm._v("Guardar opciones del hotel")])], 1) : _c("p", { staticClass: "text-muted mt-2" }, [_vm._v("Solo un administrador puede cambiar estas opciones.")])] : _vm._e()], 2);
};
var _sfc_staticRenderFns$4 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-2" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Hora de salida")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Aviso de caja abierta")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Mensajes automáticos por WhatsApp")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-6 mb-2" }, [_c("small", { staticClass: "text-muted d-block mt-md-4" }, [_vm._v("Si cambia la clave del WiFi, cámbiela solo aquí: el mensaje la toma sola.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 mb-1" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("WiFi de cada sucursal: al huésped le llega el de la sucursal de su habitación. Lo que deje vacío usa el WiFi general.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", { staticClass: "text-muted" }, [_vm._v("Puede enviar a un "), _c("b", [_vm._v("grupo de WhatsApp")]), _vm._v(" (el WhatsApp de la empresa debe estar dentro del grupo), a celulares sueltos, o a ambos.")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Registro de ingreso")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("IGV para hospedaje (Ley 31556)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Caja cerrada")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Avisos de Yape")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Puntos")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Momentáneo")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-3" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Descripción de la habitación en el comprobante")])]);
}];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  "c0c792db",
  null,
  null
);
const HotelSettingsConfig = __component__$4.exports;
const hotel_rate_rules_vue_vue_type_style_index_0_lang = "";
const EMPTY = () => ({
  id: null,
  name: "",
  type: "weekdays",
  weekdays: [5, 6],
  date_from: null,
  date_to: null,
  mode: "percent",
  value: 20,
  hotel_category_id: null,
  hotel_rate_id: null,
  priority: 0,
  active: true
});
const _sfc_main$3 = {
  name: "HotelRateRulesConfig",
  data() {
    return {
      loaded: false,
      hasTable: true,
      isAdmin: false,
      saving: false,
      dialog: false,
      rules: [],
      categories: [],
      rates: [],
      form: EMPTY(),
      weekDays: [
        { value: 1, label: "Lun" },
        { value: 2, label: "Mar" },
        { value: 3, label: "Mié" },
        { value: 4, label: "Jue" },
        { value: 5, label: "Vie" },
        { value: 6, label: "Sáb" },
        { value: 0, label: "Dom" }
      ]
    };
  },
  computed: {
    exampleText() {
      const v = Number(this.form.value) || 0;
      let p = 50;
      if (this.form.mode === "fixed")
        p = v;
      else if (this.form.mode === "amount")
        p = 50 + v;
      else
        p = 50 * (1 + v / 100);
      return `la noche sale a S/ ${Math.max(0, p).toFixed(2)}`;
    }
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      return this.$http.get("/hotels/settings/rate-rules").then(({ data }) => {
        this.hasTable = data.has_table;
        this.isAdmin = data.is_admin;
        this.rules = data.rules || [];
        this.categories = data.categories || [];
        this.rates = data.rates || [];
      }).catch(() => {
      }).finally(() => {
        this.loaded = true;
      });
    },
    whenText(r) {
      if (r.type === "season") {
        const f = (d) => (d || "").split("-").reverse().join("/");
        return `Del ${f(r.date_from)} al ${f(r.date_to)}`;
      }
      const names = { 0: "Dom", 1: "Lun", 2: "Mar", 3: "Mié", 4: "Jue", 5: "Vie", 6: "Sáb" };
      return "Noches de " + (r.weekdays || []).map((d) => names[d]).join(", ");
    },
    priceText(r) {
      const v = Number(r.value);
      if (r.mode === "fixed")
        return `S/ ${v.toFixed(2)} por noche`;
      if (r.mode === "amount")
        return `${v >= 0 ? "+" : "−"} S/ ${Math.abs(v).toFixed(2)}`;
      return `${v >= 0 ? "+" : "−"}${Math.abs(v)}%`;
    },
    appliesText(r) {
      const c = this.categories.find((x) => x.id === r.hotel_category_id);
      const t = this.rates.find((x) => x.id === r.hotel_rate_id);
      return [c ? c.description : "Todas las categorías", t ? t.description : null].filter(Boolean).join(" · ");
    },
    create() {
      this.form = EMPTY();
      this.dialog = true;
    },
    edit(row) {
      this.form = { ...EMPTY(), ...JSON.parse(JSON.stringify(row)) };
      this.dialog = true;
    },
    save() {
      this.saving = true;
      const url = this.form.id ? `/hotels/settings/rate-rules/${this.form.id}` : "/hotels/settings/rate-rules";
      this.$http.post(url, this.form).then(({ data }) => {
        if (data.success) {
          this.$message.success(data.message);
          this.dialog = false;
          this.load();
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        const d = error.response && error.response.data;
        const errors = d && d.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : d && d.message || "No se pudo guardar.");
      }).finally(() => {
        this.saving = false;
      });
    },
    remove(row) {
      this.$confirm(`¿Eliminar la tarifa automática "${row.name}"?`, "Eliminar", { type: "warning", confirmButtonText: "Eliminar", cancelButtonText: "Cancelar" }).then(() => this.$http.delete(`/hotels/settings/rate-rules/${row.id}`)).then(({ data }) => {
        this.$message.success(data.message);
        this.load();
      }).catch(() => {
      });
    }
  }
};
var _sfc_render$3 = function render12() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body pt-0" }, [_vm._m(0), _vm._m(1), _vm.loaded && !_vm.hasTable ? _c("p", { staticClass: "text-danger" }, [_vm._v("Falta actualizar la base de datos de esta empresa.")]) : _vm._e(), _vm.loaded ? _c("el-table", { staticClass: "mb-2", attrs: { "data": _vm.rules, "size": "mini", "border": "", "empty-text": "Sin tarifas automáticas" } }, [_c("el-table-column", { attrs: { "prop": "name", "label": "Nombre", "min-width": "140" } }), _c("el-table-column", { attrs: { "label": "Cuándo", "min-width": "170" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.whenText(row)))];
  } }], null, false, 3477771001) }), _c("el-table-column", { attrs: { "label": "Precio", "min-width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.priceText(row)))];
  } }], null, false, 4054056800) }), _c("el-table-column", { attrs: { "label": "Aplica a", "min-width": "130" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.appliesText(row)))];
  } }], null, false, 742514239) }), _c("el-table-column", { attrs: { "label": "Estado", "width": "85", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.active ? "success" : "info" } }, [_vm._v(_vm._s(row.active ? "Activa" : "Pausada"))])];
  } }], null, false, 1580141224) }), _vm.isAdmin ? _c("el-table-column", { attrs: { "label": "", "width": "120", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": function($event) {
      return _vm.edit(row);
    } } }, [_vm._v("Editar")]), _c("el-button", { staticClass: "text-danger", attrs: { "size": "mini", "type": "text" }, on: { "click": function($event) {
      return _vm.remove(row);
    } } }, [_vm._v("Eliminar")])];
  } }], null, false, 2196821941) }) : _vm._e()], 1) : _vm._e(), _vm.isAdmin && _vm.hasTable ? _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-plus" }, on: { "click": _vm.create } }, [_vm._v("Nueva tarifa automática")]) : _vm._e(), _c("el-dialog", { attrs: { "visible": _vm.dialog, "title": _vm.form.id ? "Editar tarifa automática" : "Nueva tarifa automática", "width": "560px", "append-to-body": "", "custom-class": "hrr-dialog" }, on: { "update:visible": function($event) {
    _vm.dialog = $event;
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 mb-2" }, [_c("label", [_vm._v("Nombre")]), _c("el-input", { attrs: { "placeholder": "Fin de semana, Fiestas patrias…", "maxlength": "100" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } })], 1), _c("div", { staticClass: "col-12 mb-2" }, [_c("el-radio-group", { attrs: { "size": "small" }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, [_c("el-radio-button", { attrs: { "label": "weekdays" } }, [_vm._v("Días de la semana")]), _c("el-radio-button", { attrs: { "label": "season" } }, [_vm._v("Temporada (fechas)")])], 1)], 1), _vm.form.type === "weekdays" ? _c("div", { staticClass: "col-12 mb-2" }, [_c("el-checkbox-group", { attrs: { "size": "small" }, model: { value: _vm.form.weekdays, callback: function($$v) {
    _vm.$set(_vm.form, "weekdays", $$v);
  }, expression: "form.weekdays" } }, _vm._l(_vm.weekDays, function(d) {
    return _c("el-checkbox-button", { key: d.value, attrs: { "label": d.value } }, [_vm._v(_vm._s(d.label))]);
  }), 1), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Es la noche que empieza ese día (viernes = la noche del viernes al sábado).")])], 1) : [_c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Desde")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy" }, model: { value: _vm.form.date_from, callback: function($$v) {
    _vm.$set(_vm.form, "date_from", $$v);
  }, expression: "form.date_from" } })], 1), _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Hasta")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy" }, model: { value: _vm.form.date_to, callback: function($$v) {
    _vm.$set(_vm.form, "date_to", $$v);
  }, expression: "form.date_to" } })], 1)], _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Cómo cambia el precio")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.mode, callback: function($$v) {
    _vm.$set(_vm.form, "mode", $$v);
  }, expression: "form.mode" } }, [_c("el-option", { attrs: { "value": "percent", "label": "Porcentaje sobre la tarifa (%)" } }), _c("el-option", { attrs: { "value": "amount", "label": "Sumar / restar soles" } }), _c("el-option", { attrs: { "value": "fixed", "label": "Precio fijo por noche" } })], 1)], 1), _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v(_vm._s(_vm.form.mode === "percent" ? "Porcentaje (use - para descuento)" : _vm.form.mode === "amount" ? "Soles (use - para restar)" : "Precio por noche S/"))]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "step": _vm.form.mode === "percent" ? 5 : 5, "precision": 2, "controls-position": "right" }, model: { value: _vm.form.value, callback: function($$v) {
    _vm.$set(_vm.form, "value", $$v);
  }, expression: "form.value" } })], 1), _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Categoría (opcional)")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "clearable": "", "placeholder": "Todas" }, model: { value: _vm.form.hotel_category_id, callback: function($$v) {
    _vm.$set(_vm.form, "hotel_category_id", $$v);
  }, expression: "form.hotel_category_id" } }, _vm._l(_vm.categories, function(c) {
    return _c("el-option", { key: c.id, attrs: { "value": c.id, "label": c.description } });
  }), 1)], 1), _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Tarifa (opcional)")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "clearable": "", "placeholder": "Todas" }, model: { value: _vm.form.hotel_rate_id, callback: function($$v) {
    _vm.$set(_vm.form, "hotel_rate_id", $$v);
  }, expression: "form.hotel_rate_id" } }, _vm._l(_vm.rates, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": r.description } });
  }), 1)], 1), _c("div", { staticClass: "col-6 mb-2" }, [_c("label", [_vm._v("Prioridad")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "max": 100, "controls-position": "right" }, model: { value: _vm.form.priority, callback: function($$v) {
    _vm.$set(_vm.form, "priority", $$v);
  }, expression: "form.priority" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Si dos reglas caen el mismo día, gana la de mayor prioridad.")])], 1), _c("div", { staticClass: "col-6 mb-2 d-flex align-items-center" }, [_c("el-switch", { attrs: { "active-text": "Activa" }, model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1), _c("div", { staticClass: "col-12" }, [_c("small", { staticClass: "text-success" }, [_vm._v("Ejemplo con tarifa S/ 50: " + _vm._s(_vm.exampleText))])])], 2), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.dialog = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving }, on: { "click": _vm.save } }, [_vm._v("Guardar")])], 1)])], 1);
};
var _sfc_staticRenderFns$3 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Tarifas automáticas")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted mb-2" }, [_vm._v(" El precio por noche sube o baja solo según la fecha: por "), _c("b", [_vm._v("días de la semana")]), _vm._v(" (p. ej. viernes y sábado +20%) o por "), _c("b", [_vm._v("temporada")]), _vm._v(" (p. ej. del 24/12 al 02/01 precio fijo S/ 90). Se aplica al alquilar por día, noche por noche, sobre la tarifa de la habitación. Si escribe un precio a mano o un precio personalizado, manda ese. ")]);
}];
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
const HotelRateRulesConfig = __component__$3.exports;
const hotel_bot_vue_vue_type_style_index_0_scoped_2ee7808a_lang = "";
const hotel_bot_vue_vue_type_style_index_1_lang = "";
const _sfc_main$2 = {
  name: "HotelBotConfig",
  data() {
    return {
      loaded: false,
      saving: false,
      testing: false,
      activating: false,
      hasColumn: true,
      isAdmin: false,
      apiKey: "",
      record: { establishments: [], items: [], stats: null },
      form: { notify_phones: {}, menu_item_ids: [] },
      chats: { visible: false, loading: false, loadingMessages: false, search: "", items: [], current: null, messages: [] }
    };
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      return this.$http.get("/hotels/settings/bot").then(({ data }) => {
        this.record = data;
        this.hasColumn = data.has_column;
        this.isAdmin = data.is_admin;
        const settings = { ...data.settings };
        let phones = settings.notify_phones;
        phones = Array.isArray(phones) || !phones ? {} : { ...phones };
        if (phones["0"] === void 0)
          phones["0"] = "";
        data.establishments.forEach((e) => {
          if (phones[e.id] === void 0)
            phones[e.id] = "";
        });
        settings.notify_phones = phones;
        settings.menu_item_ids = Array.isArray(settings.menu_item_ids) ? settings.menu_item_ids : [];
        this.form = settings;
      }).catch(() => {
      }).finally(() => {
        this.loaded = true;
      });
    },
    save() {
      this.saving = true;
      const payload = { ...this.form };
      if (this.apiKey.trim())
        payload.api_key = this.apiKey.trim();
      this.$http.post("/hotels/settings/bot", payload).then(({ data }) => {
        if (data.success) {
          this.$message.success(data.message);
          this.apiKey = "";
          this.load();
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors || {};
        const first = Object.values(errors)[0];
        this.$message.error(first && first[0] || "No se pudo guardar.");
      }).finally(() => {
        this.saving = false;
      });
    },
    testKey() {
      this.testing = true;
      this.$http.post("/hotels/settings/bot/test-key", { api_key: this.apiKey, model: this.form.model }).then(({ data }) => {
        this.$message({ type: data.success ? "success" : "error", message: data.message, duration: 6e3 });
      }).finally(() => {
        this.testing = false;
      });
    },
    removeKey() {
      this.$confirm("¿Quitar la API key? El asistente dejará de responder.", "API key", { type: "warning" }).then(() => {
        return this.$http.post("/hotels/settings/bot", { ...this.form, enabled: false, api_key: "__remove__" });
      }).then(() => {
        this.$message.success("API key quitada");
        this.load();
      }).catch(() => {
      });
    },
    activate() {
      this.activating = true;
      this.$http.post("/hotels/settings/bot/activate").then(({ data }) => {
        this.$message({ type: data.success ? "success" : "error", message: data.message });
        this.load();
      }).finally(() => {
        this.activating = false;
      });
    },
    uploadContacts(event) {
      const file = event.target.files[0];
      if (!file)
        return;
      const body = new FormData();
      body.append("file", file);
      this.$http.post("/hotels/settings/bot/contacts", body).then(({ data }) => {
        this.$message({ type: data.success ? "success" : "error", message: data.message, duration: 6e3 });
        this.load();
      }).catch(() => this.$message.error("No se pudo leer el archivo."));
      event.target.value = "";
    },
    clearContacts() {
      this.$confirm("¿Vaciar la lista de contactos? El asistente podría responderles.", "Contactos", { type: "warning" }).then(() => {
        return this.$http.post("/hotels/settings/bot/contacts/clear");
      }).then(() => this.load()).catch(() => {
      });
    },
    openChats() {
      this.chats.visible = true;
      this.loadChats();
    },
    loadChats() {
      this.chats.loading = true;
      this.$http.get("/hotels/settings/bot/chats", { params: { search: this.chats.search } }).then(({ data }) => {
        this.chats.items = data.chats || [];
        if (this.chats.current) {
          this.chats.current = this.chats.items.find((c) => c.id === this.chats.current.id) || this.chats.current;
        }
      }).finally(() => {
        this.chats.loading = false;
      });
    },
    openChat(chat) {
      this.chats.current = chat;
      this.chats.loadingMessages = true;
      this.$http.get(`/hotels/settings/bot/chats/${chat.id}`).then(({ data }) => {
        this.chats.messages = data.messages || [];
        this.$nextTick(() => {
          const el = this.$refs.thread;
          if (el)
            el.scrollTop = el.scrollHeight;
        });
      }).finally(() => {
        this.chats.loadingMessages = false;
      });
    },
    chatAction(action) {
      this.$http.post(`/hotels/settings/bot/chats/${this.chats.current.id}`, { action }).then(() => this.loadChats());
    }
  }
};
var _sfc_render$2 = function render13() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body pt-0" }, [_vm.loaded ? [_vm._m(0), _vm._m(1), !_vm.hasColumn ? _c("p", { staticClass: "text-danger" }, [_vm._v("Falta actualizar la base de datos de esta empresa.")]) : _vm._e(), _c("div", { staticClass: "mb-2 d-flex flex-wrap", staticStyle: { "gap": "6px" } }, [_c("el-tag", { attrs: { "size": "small", "type": _vm.record.whatsapp_ready ? "success" : "danger" } }, [_vm._v("WhatsApp " + _vm._s(_vm.record.whatsapp_ready ? "conectado" : "no activado"))]), _c("el-tag", { attrs: { "size": "small", "type": _vm.record.has_key ? "success" : "warning" } }, [_vm._v("API key de OpenAI " + _vm._s(_vm.record.has_key ? "guardada" : "pendiente"))]), _c("el-tag", { attrs: { "size": "small", "type": _vm.record.webhook_active ? "success" : "info" } }, [_vm._v(_vm._s(_vm.record.webhook_active ? "Recibiendo mensajes" : "Sin recibir mensajes"))]), _vm.record.stats ? _c("el-tag", { attrs: { "size": "small", "type": "info" } }, [_vm._v(_vm._s(_vm.record.stats.chats) + " conversaciones · " + _vm._s(_vm.record.stats.today) + " mensajes hoy")]) : _vm._e()], 1), _c("div", { staticClass: "hb-block" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Asistente activado" }, model: { value: _vm.form.enabled, callback: function($$v) {
    _vm.$set(_vm.form, "enabled", $$v);
  }, expression: "form.enabled" } }), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("API key de OpenAI")]), _c("el-input", { attrs: { "show-password": "", "autocomplete": "new-password", "disabled": !_vm.isAdmin, "placeholder": _vm.record.has_key ? "Guardada (escriba otra solo si quiere cambiarla)" : "sk-..." }, model: { value: _vm.apiKey, callback: function($$v) {
    _vm.apiKey = $$v;
  }, expression: "apiKey" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("Se crea en platform.openai.com → API keys. El consumo se paga a OpenAI (recargue saldo en Billing).")])], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Modelo")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "disabled": !_vm.isAdmin }, model: { value: _vm.form.model, callback: function($$v) {
    _vm.$set(_vm.form, "model", $$v);
  }, expression: "form.model" } }, [_c("el-option", { attrs: { "value": "gpt-4o-mini", "label": "gpt-4o-mini (recomendado, económico)" } }), _c("el-option", { attrs: { "value": "gpt-4.1-mini", "label": "gpt-4.1-mini" } }), _c("el-option", { attrs: { "value": "gpt-4o", "label": "gpt-4o (mejor, más caro)" } })], 1)], 1), _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Nombre del asistente")]), _c("el-input", { attrs: { "maxlength": "40", "disabled": !_vm.isAdmin }, model: { value: _vm.form.bot_name, callback: function($$v) {
    _vm.$set(_vm.form, "bot_name", $$v);
  }, expression: "form.bot_name" } })], 1), _vm.isAdmin ? _c("div", { staticClass: "col-12 mb-1" }, [_c("el-button", { attrs: { "size": "mini", "loading": _vm.testing }, on: { "click": _vm.testKey } }, [_vm._v("Probar API key")]), _vm.record.has_key ? _c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": _vm.removeKey } }, [_vm._v("Quitar la API key guardada")]) : _vm._e()], 1) : _vm._e()])], 1), _c("div", { staticClass: "hb-block" }, [_c("label", { staticClass: "fw-semibold" }, [_vm._v("Lo que el asistente sabe del hotel")]), _c("el-input", { attrs: { "type": "textarea", "rows": 6, "maxlength": "4000", "show-word-limit": "", "disabled": !_vm.isAdmin, "placeholder": "Horarios, cochera, wifi, desayuno, mascotas, cómo llegar, políticas de cancelación..." }, model: { value: _vm.form.info, callback: function($$v) {
    _vm.$set(_vm.form, "info", $$v);
  }, expression: "form.info" } }), _c("small", { staticClass: "text-muted d-block mb-2" }, [_vm._v("Las direcciones, teléfonos, tipos de habitación y precios ya los toma del sistema.")]), _c("label", { staticClass: "fw-semibold" }, [_vm._v("Cómo pagar el adelanto de una reserva")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "maxlength": "1500", "disabled": !_vm.isAdmin, "placeholder": "Ej.: Yape o Plin al 999 111 222 a nombre de ...; adelanto del 50%. Envíe la captura por este chat." }, model: { value: _vm.form.payment_info, callback: function($$v) {
    _vm.$set(_vm.form, "payment_info", $$v);
  }, expression: "form.payment_info" } })], 1), _c("div", { staticClass: "hb-block" }, [_c("label", { staticClass: "fw-semibold d-block mb-1" }, [_vm._v("Funciones")]), _c("div", { staticClass: "hb-switches" }, [_c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Registrar reservas (con constancia PDF)" }, model: { value: _vm.form.reservations, callback: function($$v) {
    _vm.$set(_vm.form, "reservations", $$v);
  }, expression: "form.reservations" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Cambiar fechas de una reserva" }, model: { value: _vm.form.change_dates, callback: function($$v) {
    _vm.$set(_vm.form, "change_dates", $$v);
  }, expression: "form.change_dates" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Servicio a la habitación (se carga a la cuenta)" }, model: { value: _vm.form.room_service, callback: function($$v) {
    _vm.$set(_vm.form, "room_service", $$v);
  }, expression: "form.room_service" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Pedidos a recepción (toallas, limpieza, extender...)" }, model: { value: _vm.form.guest_requests, callback: function($$v) {
    _vm.$set(_vm.form, "guest_requests", $$v);
  }, expression: "form.guest_requests" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Reenviar boletas y facturas" }, model: { value: _vm.form.documents, callback: function($$v) {
    _vm.$set(_vm.form, "documents", $$v);
  }, expression: "form.documents" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Leer capturas de Yape/Plin y reenviarlas a recepción" }, model: { value: _vm.form.read_payments, callback: function($$v) {
    _vm.$set(_vm.form, "read_payments", $$v);
  }, expression: "form.read_payments" } }), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "Entender audios" }, model: { value: _vm.form.audio, callback: function($$v) {
    _vm.$set(_vm.form, "audio", $$v);
  }, expression: "form.audio" } })], 1), _vm.form.room_service ? _c("div", { staticClass: "mt-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Productos para el servicio a la habitación (vacío = todos los productos)")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "multiple": "", "filterable": "", "collapse-tags": "", "disabled": !_vm.isAdmin, "placeholder": "Todos los productos" }, model: { value: _vm.form.menu_item_ids, callback: function($$v) {
    _vm.$set(_vm.form, "menu_item_ids", $$v);
  }, expression: "form.menu_item_ids" } }, _vm._l(_vm.record.items, function(i) {
    return _c("el-option", { key: i.id, attrs: { "value": i.id, "label": `${i.description} — S/ ${Number(i.sale_unit_price).toFixed(2)}` } });
  }), 1)], 1) : _vm._e()]), _c("div", { staticClass: "hb-block" }, [_c("label", { staticClass: "fw-semibold d-block" }, [_vm._v("Avisos a recepción")]), _c("small", { staticClass: "text-muted d-block mb-2" }, [_vm._v('Reservas, pedidos, capturas de pago y clientes que piden hablar con una persona. Vacío = los números de "Avisarme cuando se ocupa una habitación".')]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v("Todas las sucursales")]), _c("el-input", { attrs: { "placeholder": "999111222", "disabled": !_vm.isAdmin }, model: { value: _vm.form.notify_phones["0"], callback: function($$v) {
    _vm.$set(_vm.form.notify_phones, "0", $$v);
  }, expression: "form.notify_phones['0']" } })], 1), _vm._l(_vm.record.establishments, function(e) {
    return _c("div", { key: "n" + e.id, staticClass: "col-md-6 mb-2" }, [_c("label", { staticClass: "small" }, [_vm._v(_vm._s(e.description))]), _c("el-input", { attrs: { "placeholder": "999111222, 988777666", "disabled": !_vm.isAdmin }, model: { value: _vm.form.notify_phones[e.id], callback: function($$v) {
      _vm.$set(_vm.form.notify_phones, e.id, $$v);
    }, expression: "form.notify_phones[e.id]" } })], 1);
  })], 2)]), _c("div", { staticClass: "hb-block" }, [_c("label", { staticClass: "fw-semibold d-block" }, [_vm._v("A quién NO responde")]), _c("ul", { staticClass: "small text-muted mb-2 ps-3" }, [_c("li", [_vm._v("Grupos, el personal del hotel y los números de avisos (limpieza, recepción).")]), _c("li", [_vm._v("Si alguien de recepción escribe a mano en un chat desde el teléfono, el asistente se calla en ese chat por "), _c("el-input-number", { staticStyle: { "width": "90px" }, attrs: { "min": 1, "max": 168, "size": "mini", "controls-position": "right", "disabled": !_vm.isAdmin }, model: { value: _vm.form.pause_hours, callback: function($$v) {
    _vm.$set(_vm.form, "pause_hours", $$v);
  }, expression: "form.pause_hours" } }), _vm._v(" horas.")], 1)]), _c("el-switch", { attrs: { "disabled": !_vm.isAdmin, "active-text": "No responder a los contactos guardados en el teléfono del hotel" }, model: { value: _vm.form.skip_contacts, callback: function($$v) {
    _vm.$set(_vm.form, "skip_contacts", $$v);
  }, expression: "form.skip_contacts" } }), _c("div", { staticClass: "mt-1 small" }, [_c("b", [_vm._v(_vm._s(_vm.record.stats ? _vm.record.stats.contacts : 0))]), _vm._v(" contactos guardados. "), _vm.isAdmin ? [_c("label", { staticClass: "el-button el-button--mini ms-1 mb-0", staticStyle: { "cursor": "pointer" } }, [_vm._v(" Subir contactos (.vcf) "), _c("input", { staticStyle: { "display": "none" }, attrs: { "type": "file", "accept": ".vcf,text/vcard,text/x-vcard" }, on: { "change": _vm.uploadContacts } })]), _vm.record.stats && _vm.record.stats.contacts ? _c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": _vm.clearContacts } }, [_vm._v("Vaciar lista")]) : _vm._e()] : _vm._e(), _c("div", { staticClass: "text-muted" }, [_vm._v("Los contactos del WhatsApp se agregan solos cuando el teléfono los sincroniza. Para cargarlos todos de una vez: en el celular, Contactos → Exportar → archivo .vcf, y súbalo aquí.")])], 2), _c("label", { staticClass: "small mt-2" }, [_vm._v("Otros números a los que nunca responde")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2, "disabled": !_vm.isAdmin, "placeholder": "999111222, 988777666" }, model: { value: _vm.form.excluded_numbers, callback: function($$v) {
    _vm.$set(_vm.form, "excluded_numbers", $$v);
  }, expression: "form.excluded_numbers" } })], 1), _c("div", { staticClass: "mt-3 d-flex flex-wrap", staticStyle: { "gap": "8px" } }, [_vm.isAdmin ? _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving, "disabled": !_vm.hasColumn }, on: { "click": _vm.save } }, [_vm._v("Guardar asistente")]) : _vm._e(), _vm.isAdmin ? _c("el-button", { attrs: { "loading": _vm.activating }, on: { "click": _vm.activate } }, [_vm._v("Conectar WhatsApp con el asistente")]) : _vm._e(), _c("el-button", { attrs: { "icon": "el-icon-chat-dot-round" }, on: { "click": _vm.openChats } }, [_vm._v("Ver conversaciones")])], 1), !_vm.isAdmin ? _c("p", { staticClass: "text-muted mt-2" }, [_vm._v("Solo un administrador puede cambiar el asistente.")]) : _vm._e()] : _vm._e(), _c("el-dialog", { attrs: { "title": "Conversaciones del asistente", "visible": _vm.chats.visible, "width": "1000px", "custom-class": "hb-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.chats, "visible", $event);
  } } }, [_c("div", { staticClass: "hb-chats" }, [_c("div", { staticClass: "hb-list" }, [_c("el-input", { staticClass: "mb-2", attrs: { "size": "small", "placeholder": "Buscar nombre o número", "clearable": "" }, on: { "input": _vm.loadChats }, model: { value: _vm.chats.search, callback: function($$v) {
    _vm.$set(_vm.chats, "search", $$v);
  }, expression: "chats.search" } }), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.chats.loading, expression: "chats.loading" }] }, [_vm._l(_vm.chats.items, function(c) {
    return _c("div", { key: c.id, staticClass: "hb-chat", class: { active: _vm.chats.current && _vm.chats.current.id === c.id }, on: { "click": function($event) {
      return _vm.openChat(c);
    } } }, [_c("div", { staticClass: "d-flex justify-content-between" }, [_c("b", { staticClass: "text-truncate" }, [_vm._v(_vm._s(c.name))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(c.last_at))])]), _c("small", { staticClass: "text-muted d-block" }, [_vm._v(_vm._s(c.phone) + " "), c.paused ? _c("el-tag", { attrs: { "size": "mini", "type": "warning" } }, [_vm._v("pausado")]) : _vm._e(), c.excluded ? _c("el-tag", { attrs: { "size": "mini", "type": "info" } }, [_vm._v("excluido")]) : _vm._e()], 1), _c("small", { staticClass: "d-block text-truncate" }, [_vm._v(_vm._s(c.last))])]);
  }), !_vm.chats.items.length ? _c("p", { staticClass: "text-muted small" }, [_vm._v("Todavía no hay conversaciones.")]) : _vm._e()], 2)], 1), _c("div", { staticClass: "hb-messages" }, [_vm.chats.current ? [_c("div", { staticClass: "d-flex flex-wrap justify-content-between align-items-center mb-2", staticStyle: { "gap": "6px" } }, [_c("div", [_c("b", [_vm._v(_vm._s(_vm.chats.current.name))]), _vm._v(" "), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.chats.current.phone))]), _vm.chats.current.paused ? _c("small", { staticClass: "text-warning d-block" }, [_vm._v("Pausado hasta " + _vm._s(_vm.chats.current.paused_until) + " · " + _vm._s(_vm.chats.current.pause_reason))]) : _vm._e()]), _c("div", [!_vm.chats.current.paused ? _c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
    return _vm.chatAction("pause");
  } } }, [_vm._v("Pausar asistente")]) : _c("el-button", { attrs: { "size": "mini", "type": "success" }, on: { "click": function($event) {
    return _vm.chatAction("resume");
  } } }, [_vm._v("Reanudar asistente")]), !_vm.chats.current.excluded ? _c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
    return _vm.chatAction("exclude");
  } } }, [_vm._v("No responder nunca")]) : _c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
    return _vm.chatAction("include");
  } } }, [_vm._v("Volver a responder")])], 1)]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.chats.loadingMessages, expression: "chats.loadingMessages" }], ref: "thread", staticClass: "hb-thread" }, _vm._l(_vm.chats.messages, function(m, i) {
    return _c("div", { key: i, staticClass: "hb-msg", class: m.direction }, [_c("small", { staticClass: "hb-who" }, [_vm._v(_vm._s({ in: "Cliente", out: "Asistente", human: "Recepción (teléfono)" }[m.direction] || m.direction) + " · " + _vm._s(m.at))]), _c("div", { staticClass: "hb-body" }, [_vm._v(_vm._s(m.body))])]);
  }), 0)] : _c("p", { staticClass: "text-muted" }, [_vm._v("Elija una conversación.")])], 2)])])], 2);
};
var _sfc_staticRenderFns$2 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", { staticClass: "fw-semibold mb-1 mt-2" }, [_c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Asistente de WhatsApp (IA)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted mb-2" }, [_vm._v(" Responde solo, las 24 horas, en el WhatsApp del hotel (el de la pestaña "), _c("b", [_vm._v("WhatsApp")]), _vm._v("): disponibilidad y precios, reservas con constancia, cambio de fechas, servicio a la habitación, pedidos a recepción y reenvío de boletas/facturas. ")]);
}];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "2ee7808a",
  null,
  null
);
const HotelBotConfig = __component__$2.exports;
const _sfc_main$1 = {
  name: "PrintConfig",
  mixins: [buhoprinter],
  filters: {
    formatDate(value) {
      if (!value)
        return "—";
      return value.toString().replace("T", " ").substring(0, 16);
    }
  },
  data() {
    return {
      resource: "restaurant",
      form: {
        printer_enabled: false,
        printer_status: null
      },
      printers: [],
      directPrinterName: null,
      liveStatus: null,
      checking: false,
      saving: false,
      loading: false
    };
  },
  computed: {
    statusAlertClass() {
      const status = this.liveStatus || this.form.printer_status;
      if (status === "connected")
        return "alert-success";
      if (status === "disconnected")
        return "alert-danger";
      return "alert-secondary";
    },
    statusIconClass() {
      const status = this.liveStatus || this.form.printer_status;
      if (status === "connected")
        return "fa fa-check-circle text-success";
      if (status === "disconnected")
        return "fa fa-times-circle text-danger";
      return "fa fa-question-circle text-muted";
    }
  },
  mounted() {
    this.loadConfig();
  },
  methods: {
    async loadConfig() {
      this.loading = true;
      try {
        const { data } = await this.$http.get(`/${this.resource}/printers/config`);
        if (data.success) {
          const d = data.data;
          this.form.printer_enabled = d.printer_enabled;
          this.form.printer_status = d.printer_status;
          this.printers = d.printers || [];
          this.initDirectPrinter();
        }
      } catch (error) {
        console.error("Error al cargar config de impresión:", error);
      } finally {
        this.loading = false;
      }
    },
    async onTogglePrinterEnabled(value) {
      if (value) {
        await this.checkAndSync();
      } else {
        await this.saveConfig(false);
      }
    },
    async checkAndSync(silent = false) {
      this.checking = true;
      this.liveStatus = null;
      try {
        await this.startConnectionBuho();
        if (!this.isBuhoActive) {
          throw new Error("BuhoPrinter no está disponible en esta red");
        }
        this.liveStatus = "connected";
        await this.$http.post(`/${this.resource}/printers/status`, {
          printer_status: "connected"
        });
        this.form.printer_status = "connected";
        const buhoUrl = this.getBuhoBaseUrl();
        const configRes = await this.$http.post(`/${this.resource}/printers/configure`, {
          buhoprinter_host: buhoUrl
        });
        if (configRes.data.success) {
          await fetch(`${buhoUrl}/configure`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: configRes.data.payload
          });
        }
        const rawPrinters = await this.getBuhoPrintersWithDefaults();
        const syncRes = await this.$http.post(`/${this.resource}/printers/sync`, {
          printers: rawPrinters
        });
        if (syncRes.data.success) {
          this.printers = syncRes.data.printers;
          this.initDirectPrinter();
          if (!silent) {
            this.$message.success("BuhoPrinter conectado. Impresoras actualizadas.");
          }
        }
      } catch (error) {
        this.liveStatus = "disconnected";
        await this.$http.post(`/${this.resource}/printers/status`, { printer_status: "disconnected" }).catch(() => {
        });
        this.form.printer_status = "disconnected";
        if (!silent) {
          this.$message.error("No se pudo conectar con BuhoPrinter. Verifica que el servicio esté corriendo en esta PC.");
        }
        console.error("Error al verificar BuhoPrinter:", error);
      } finally {
        this.checking = false;
      }
    },
    async saveConfig(showMessage = true) {
      this.saving = true;
      try {
        const res = await this.$http.post(`/${this.resource}/printers/config`, {
          printer_enabled: this.form.printer_enabled
        });
        if (res.data.success && showMessage) {
          this.$message.success(res.data.message);
        }
      } catch (error) {
        this.$message.error("Error al guardar la configuración de impresión.");
        console.error(error);
      } finally {
        this.saving = false;
      }
    },
    /**
     * Inicializa la impresora para modo Directo.
     * Prioridad: localStorage → impresora predeterminada → primera de la lista.
     */
    initDirectPrinter() {
      var _a;
      const LS_KEY = "buho_direct_printer_name";
      const saved = localStorage.getItem(LS_KEY);
      if (saved && this.printers.find((p) => p.name === saved)) {
        this.directPrinterName = saved;
        return;
      }
      const defaultPrinter = this.printers.find((p) => p.is_default);
      this.directPrinterName = (defaultPrinter == null ? void 0 : defaultPrinter.name) || ((_a = this.printers[0]) == null ? void 0 : _a.name) || null;
      if (this.directPrinterName) {
        localStorage.setItem(LS_KEY, this.directPrinterName);
      }
    },
    saveDirectPrinter() {
      if (this.directPrinterName) {
        localStorage.setItem("buho_direct_printer_name", this.directPrinterName);
      }
    }
  }
};
var _sfc_render$1 = function render14() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-body h-100 buhoprinter-config" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("div", { staticClass: "tag-icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "26", "height": "26", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" } })])]), _c("div", { staticClass: "d-flex align-items-center justify-content-between gap-2 ms-3 w-100" }, [_c("div", { staticClass: "d-flex flex-column" }, [_c("h3", { staticClass: "text-primary fw-bold m-0" }, [_vm._v("Integración con BuhoPrinter")]), _c("div", { staticClass: "pt-1" }, [_c("el-tag", { staticClass: "mx-0", attrs: { "type": "primary" } }, [_vm._v("Servicio externo de impresión")])], 1)])])]), _vm._m(0), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "row info-text mb-3" }, [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Activar impresión con BuhoPrinter")]), _c("el-switch", { attrs: { "active-text": "Activo", "inactive-text": "Inactivo" }, on: { "change": _vm.onTogglePrinterEnabled }, model: { value: _vm.form.printer_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "printer_enabled", $$v);
  }, expression: "form.printer_enabled" } })], 1), _vm.form.printer_enabled ? [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v(" Impresora de este equipo "), _c("el-tooltip", { attrs: { "content": "Cada equipo puede elegir su propia impresora. La selección se guarda localmente en este navegador.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-1" })])], 1), _vm.printers.length > 0 ? [_c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Seleccione una impresora" }, on: { "change": _vm.saveDirectPrinter }, model: { value: _vm.directPrinterName, callback: function($$v) {
    _vm.directPrinterName = $$v;
  }, expression: "directPrinterName" } }, _vm._l(_vm.printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "value": p.name, "label": p.name } }, [_c("span", [_vm._v(_vm._s(p.name))])]);
  }), 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Guardada en este equipo/navegador. ")])] : _c("div", { staticClass: "alert alert-warning mt-1 mb-0 py-2" }, [_c("i", { staticClass: "fa fa-exclamation-triangle mr-1" }), _vm._v(" No hay impresoras sincronizadas. Usa "), _c("b", [_vm._v('"Verificar y actualizar"')]), _vm._v(" para detectarlas. ")])], 2)] : _vm._e()], 2), _vm.form.printer_enabled ? _c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-12 px-0" }, [_c("div", { staticClass: "alert m-0", class: _vm.statusAlertClass, attrs: { "role": "alert" } }, [_c("i", { staticClass: "me-2", class: _vm.statusIconClass }), _c("b", [_vm._v("Estado de última verificación:")]), _vm.checking ? _c("span", [_vm._v(" Verificando conexión con BuhoPrinter...")]) : _vm.liveStatus === "connected" ? _c("span", [_vm._v(" BuhoPrinter respondió correctamente en la última verificación.")]) : _vm.liveStatus === "disconnected" ? _c("span", [_vm._v(" No se pudo contactar a BuhoPrinter en la última verificación.")]) : _vm.form.printer_status === "connected" ? _c("span", [_vm._v(" Última verificación guardada: conexión exitosa.")]) : _vm.form.printer_status === "disconnected" ? _c("span", [_vm._v(" Última verificación guardada: sin conexión.")]) : _c("span", [_vm._v(" Sin verificación previa registrada.")]), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(" Este indicador refleja el resultado de la última vez que se verificó la conexión desde este panel, no el estado en tiempo real del servicio de impresión. ")])])])]) : _vm._e(), _vm.form.printer_enabled && _vm.printers.length > 0 ? [_c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-12 px-0" }, [_c("h5", { staticClass: "text-muted mb-2" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-printer me-1", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4" } }), _c("path", { attrs: { "d": "M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4" } })]), _vm._v(" Impresoras registradas (" + _vm._s(_vm.printers.length) + ") ")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm table-hover" }, [_vm._m(1), _c("tbody", _vm._l(_vm.printers, function(p) {
    return _c("tr", { key: p.name }, [_c("td", [_vm._v(_vm._s(p.name))]), _c("td", [p.is_default ? _c("el-tag", { attrs: { "type": "success", "size": "mini" } }, [_vm._v("Sí")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])], 1), _c("td", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm._f("formatDate")(p.last_seen_at)))])]);
  }), 0)])])])])] : _vm.form.printer_enabled && _vm.printers.length === 0 && !_vm.checking ? _c("div", { staticClass: "row mb-3" }, [_vm._m(2)]) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 px-0 d-flex" }, [_c("el-button", { attrs: { "type": "success", "loading": _vm.saving, "disabled": _vm.loading }, on: { "click": _vm.saveConfig } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-device-floppy", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2" } }), _c("path", { attrs: { "d": "M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M14 4l0 4l-6 0l0 -4" } })]), _vm._v(" Guardar configuración ")]), _c("el-button", { staticClass: "ms-2", attrs: { "type": "primary", "loading": _vm.checking, "disabled": !_vm.form.printer_enabled || _vm.loading }, on: { "click": _vm.checkAndSync } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-refresh", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Verificar y actualizar ")])], 1)])], 2);
};
var _sfc_staticRenderFns$1 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row py-3" }, [_c("div", { staticClass: "col-12 info-text" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" Activa esta opción para conectar la empresa con el servicio de impresión local BuhoPrinter. Al activar, el sistema detectará automáticamente el agente en esta red e intentará registrar las impresoras disponibles. ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Predeterminada")]), _c("th", [_vm._v("Última sincronización")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 px-0" }, [_c("div", { staticClass: "alert alert-info m-0" }, [_c("i", { staticClass: "fa fa-info-circle mr-1" }), _vm._v(" No hay impresoras registradas. Activa la opción y usa "), _c("b", [_vm._v('"Verificar y actualizar"')]), _vm._v(" para detectar las impresoras disponibles. ")])]);
}];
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
const PrintConfig = __component__$1.exports;
const form_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "typeUser",
    "configuration",
    "soapTypeId"
  ],
  components: {
    TermsCondition,
    TermsConditionSale,
    AllowanceCharge,
    ReportConfigurationsIndex,
    PdfFooterImages,
    SessionLifetime,
    LegendFooterSale,
    PriceLabelsManager,
    PrintConfig,
    DeletePasswordConfig,
    WhatsappEvolutionConfig,
    HotelCheckinConfig,
    HotelSettingsConfig,
    HotelBotConfig,
    HotelRateRulesConfig
  },
  mixins: [buhoprinter],
  computed: {
    posPaymentMethods() {
      return collectableMethods(this.posPaymentMethodTypes, this.posPaymentDestinations, this.form.currency_type_id);
    },
    ...mapState([
      "config"
    ]),
    validateDiscountAffectBase() {
      return this.form.global_discount_type_id === "02";
    },
    activeCurrencyTypes() {
      const list = this.config && this.config.currency_types ? this.config.currency_types : [];
      return list.filter((c) => !!c.active);
    },
    selectedDefaultDocument: {
      get() {
        if (this.form.default_document_type_03)
          return "03";
        if (this.form.default_document_type_80)
          return "80";
        return "01";
      },
      set(value) {
        this.form.default_document_type_03 = value === "03";
        this.form.default_document_type_80 = value === "80";
        this.submit();
      }
    },
    publicDocsAppUrl() {
      return window.location.origin + "/docs/app";
    }
  },
  data() {
    return {
      headers: headers_token,
      showDialogTermsCondition: false,
      showDialogTermsConditionSales: false,
      showDialogLegendFooterSales: false,
      showDialogPdfFooterImages: false,
      showDialogAllowanceCharge: false,
      showDialogPriceLabels: false,
      loading_submit: false,
      posPaymentMethodTypes: [],
      posPaymentDestinations: [],
      loadingPosPaymentMethods: false,
      posPaymentMethodsLoaded: false,
      savingPosPaymentMethod: false,
      docsAppUrlCopied: false,
      loading_test: false,
      resource: "configurations",
      errors: {},
      cash_report_catalog: [],
      form: {
        finances: {},
        visual: {},
        dispatches_address_text: false,
        restaurant_tip_factor: 0,
        smtp_host: "",
        smtp_port: null,
        smtp_user: "",
        smtp_password: "",
        smtp_encryption: ""
      },
      affectation_igv_types: [],
      global_discount_types: [],
      printers: [],
      loadingPrinters: false,
      placeholder: "",
      activeName: "second",
      loading_save_mail: false,
      advancedSearchQuery: "",
      advancedSearchMatchCount: 0,
      advancedSearchFrame: null
    };
  },
  watch: {
    // El botón Ayuda abre la guía en la sección de la pestaña activa
    activeName: {
      immediate: true,
      handler(tab) {
        const sections = {
          second: "visual",
          mail: "correo",
          third: "contable",
          fourth: "pdf",
          seven: "compras",
          eight: "pos",
          ten: "reportes",
          impresion: "buhoprinter",
          extra: "extra"
        };
        this.$eventHub.helpSection = sections[tab] || null;
      }
    }
  },
  beforeDestroy() {
    this.$eventHub.helpSection = null;
  },
  created() {
    this.$store.commit("setConfiguration", this.configuration);
    this.$store.commit("setTypeUser", this.typeUser);
    this.loadConfiguration();
    this.form = this.config;
  },
  mounted() {
    this.loadPosPaymentMethods(true);
    this.loadTables();
    this.loadCashReportCatalog();
    this.initForm();
    this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
        this.$store.commit("setConfiguration", this.form);
      }
      this.ensureDefaultCurrencyType();
      this.getInventoryConfig();
      if (this.form.auto_print) {
        this.loadOrSyncPrinters();
      }
    });
    this.events();
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab) {
      this.activeName = tab;
    }
    this.$nextTick(() => this.ensureAdvancedSearchKeyboard());
  },
  methods: {
    async loadPosPaymentMethods(visible) {
      if (!visible || this.posPaymentMethodsLoaded || this.loadingPosPaymentMethods)
        return;
      this.loadingPosPaymentMethods = true;
      try {
        const { data } = await this.$http.get("/pos/payment_tables");
        this.posPaymentMethodTypes = (data.payment_method_types || []).filter((method) => method.is_active !== false);
        this.posPaymentDestinations = data.payment_destinations || [];
        this.posPaymentMethodsLoaded = true;
      } catch (error) {
        this.$message.error("No se pudieron cargar los métodos de pago.");
      } finally {
        this.loadingPosPaymentMethods = false;
      }
    },
    async savePosDefaultPaymentMethod(value) {
      this.savingPosPaymentMethod = true;
      this.$delete(this.errors, "pos_default_payment_method_type_id");
      try {
        const { data } = await this.$http.post("/configurations/pos-default-payment-method", {
          pos_default_payment_method_type_id: value || null
        });
        if (!data.success) {
          this.$message.error(data.message || "No se pudo guardar el método de pago por defecto.");
          return;
        }
        this.$set(this.form, "pos_default_payment_method_type_id", data.pos_default_payment_method_type_id || null);
        this.$store.commit("setConfiguration", this.form);
        this.$message.success(data.message);
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || {};
        }
        this.$message.error("No se pudo guardar el método de pago por defecto. Inténtalo de nuevo.");
      } finally {
        this.savingPosPaymentMethod = false;
      }
    },
    ...mapActions([
      "loadConfiguration"
    ]),
    /**
     * En móvil el teclado a veces abre en modo numérico (por campos number
     * cercanos / heurística del navegador). Forzamos teclado de búsqueda.
     */
    ensureAdvancedSearchKeyboard() {
      const component = this.$refs.advancedSearchInput;
      const input = component && (component.$refs.input || component.$el && component.$el.querySelector("input"));
      if (!input)
        return;
      input.setAttribute("type", "search");
      input.setAttribute("inputmode", "search");
      input.setAttribute("enterkeyhint", "search");
      input.removeAttribute("pattern");
      input.removeAttribute("min");
      input.removeAttribute("max");
      input.removeAttribute("step");
    },
    normalizeAdvancedSearch(value) {
      return (value || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
    },
    advancedSynonymGroups() {
      return [
        ["sucursal", "sede", "establecimiento", "local", "tienda", "agencia", "punto de venta", "almacen"],
        ["almacen", "bodega", "deposito", "inventario", "stock", "existencia", "existencias", "kardex", "disponibilidad", "saldo", "ubicacion", "lote"],
        ["producto", "articulo", "item", "mercaderia", "mercancia", "genero", "bien", "catalogo", "existencia"],
        ["venta", "facturacion", "comercializacion", "transaccion", "operacion", "transferencia", "ingreso", "pedido"],
        ["comprobante", "documento", "factura", "boleta", "ticket", "recibo", "cpe", "nota de credito", "nota de debito"],
        ["cliente", "comprador", "consumidor", "adquirente", "contacto"],
        ["compra", "adquisicion", "abastecimiento", "aprovisionamiento", "pedido de compra"],
        ["proveedor", "suministrador", "abastecedor", "acreedor"],
        ["usuario", "cuenta", "operador", "perfil", "acceso", "credencial"],
        ["vendedor", "asesor", "comercial", "ejecutivo de ventas", "representante"],
        ["pago", "abono", "paga", "cobro", "reembolso", "reintegro", "amortizacion", "cancelacion"],
        ["caja", "efectivo", "dinero", "tesoreria", "arqueo", "apertura", "cierre", "turno"],
        ["reporte", "informe", "estadistica", "resumen", "consulta", "listado", "analisis"],
        ["cotizacion", "presupuesto", "proforma", "propuesta", "oferta", "estimacion"],
        ["guia", "guia de remision", "despacho", "envio", "traslado", "transporte", "transportista", "remitente"],
        ["devolucion", "retorno", "reintegro", "nota de credito", "anulacion", "reversion"],
        ["serie", "numeracion", "correlativo", "secuencia", "folio"],
        ["moneda", "divisa", "tipo de cambio", "cambio", "conversion"],
        ["banco", "entidad financiera", "cuenta bancaria", "banca"],
        ["credito", "financiamiento", "cuota", "pago diferido", "dias de credito", "plazo"],
        ["trabajador", "empleado", "personal", "vendedor", "colaborador"],
        ["configuracion", "ajuste", "preferencia", "parametro", "opcion", "personalizacion"],
        ["puntos", "sistema por puntos", "canje", "canjear", "fidelizacion", "lealtad", "recompensa", "acumulados"]
      ].map((group) => group.map(this.normalizeAdvancedSearch));
    },
    advancedQueryGroups(query) {
      const synonymGroups = this.advancedSynonymGroups();
      return this.normalizeAdvancedSearch(query).split(" ").filter(Boolean).map((token) => {
        const terms = synonymGroups.filter((group) => group.some((term) => term === token || term.includes(token) || token.includes(term))).reduce((all, group) => all.concat(group), [token]);
        return _.uniq(terms);
      });
    },
    advancedTextMatches(text, queryGroups) {
      const normalizedText = this.normalizeAdvancedSearch(text);
      return queryGroups.every((group) => group.some((term) => normalizedText.includes(term)));
    },
    scheduleAdvancedFilter() {
      if (this.advancedSearchFrame)
        cancelAnimationFrame(this.advancedSearchFrame);
      this.advancedSearchFrame = requestAnimationFrame(() => {
        this.advancedSearchFrame = null;
        this.applyAdvancedFilter();
      });
    },
    applyAdvancedFilter() {
      const tabsComponent = this.$refs.advancedSettings;
      const root = tabsComponent && tabsComponent.$el ? tabsComponent.$el : tabsComponent;
      if (!root)
        return;
      const query = this.normalizeAdvancedSearch(this.advancedSearchQuery);
      const panes = Array.from(root.querySelectorAll(":scope > .el-tabs__content > .el-tab-pane"));
      root.querySelectorAll(".advanced-filter-hidden").forEach((element) => element.classList.remove("advanced-filter-hidden"));
      panes.forEach((pane) => pane.classList.remove("advanced-pane-empty"));
      if (!query) {
        root.classList.remove("is-filtering");
        this.advancedSearchMatchCount = 0;
        return;
      }
      root.classList.add("is-filtering");
      const queryGroups = this.advancedQueryGroups(query);
      let matchCount = 0;
      panes.forEach((pane) => {
        let paneMatches = 0;
        const containers = Array.from(pane.querySelectorAll(".adv-conf-container")).filter((container) => !container.closest(".el-dialog__wrapper"));
        containers.forEach((container) => {
          const cardBody = container.closest(".card-body");
          const card = cardBody ? cardBody.parentElement : container.parentElement;
          const header = cardBody ? cardBody.querySelector(".header-card") : null;
          const headerMatchesLiteral = header ? this.normalizeAdvancedSearch(header.textContent).includes(query) : false;
          const options = Array.from(container.children).filter((child) => child.nodeType === 1);
          let cardMatches = 0;
          options.forEach((option) => {
            const matches = headerMatchesLiteral || this.advancedTextMatches(option.textContent, queryGroups);
            option.classList.toggle("advanced-filter-hidden", !matches);
            if (matches) {
              cardMatches++;
              paneMatches++;
              matchCount++;
            }
          });
          if (card)
            card.classList.toggle("advanced-filter-hidden", cardMatches === 0);
        });
        if (!containers.length) {
          const matches = this.advancedTextMatches(pane.textContent, queryGroups);
          paneMatches = matches ? 1 : 0;
          if (matches)
            matchCount++;
        }
        pane.classList.toggle("advanced-pane-empty", paneMatches === 0);
      });
      this.advancedSearchMatchCount = matchCount;
    },
    clearAdvancedSearch() {
      this.advancedSearchQuery = "";
      this.$nextTick(this.applyAdvancedFilter);
    },
    events() {
      this.$eventHub.$on("submitFormConfigurations", (form2) => {
        this.form = form2;
        this.submit();
      });
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.getRecord();
        this.form[response.type] = response.name;
      } else {
        this.$message({ message: "Error al subir el archivo", type: "error" });
      }
    },
    async getRecord() {
      await this.$http.get(`/${this.resource}/record`).then((response) => {
        if (response.data !== "") {
          this.form = response.data.data;
        }
      });
    },
    async loadTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.affectation_igv_types = response.data.affectation_igv_types;
        this.global_discount_types = response.data.global_discount_types;
        this.printers = response.data.printers || [];
      });
    },
    ensureDefaultCurrencyType() {
      const actives = this.activeCurrencyTypes;
      if (actives.length === 1) {
        let needsSubmit = false;
        if (this.form.currency_type_id !== actives[0].id) {
          this.form.currency_type_id = actives[0].id;
          needsSubmit = true;
        }
        if (this.form.change_currency_item) {
          this.form.change_currency_item = false;
          needsSubmit = true;
        }
        if (needsSubmit)
          this.submit();
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        send_auto: true,
        stock: true,
        cron: true,
        id: null,
        sunat_alternate_server: false,
        subtotal_account: null,
        decimal_quantity: null,
        date_format: "DD-MM-YYYY",
        time_format: "HH:mm:ss",
        amount_plastic_bag_taxes: 0.1,
        colums_grid_item: 4,
        affectation_igv_type_id: "10",
        global_igv_handling: true,
        global_discount_type_id: "02",
        enable_global_discount: false,
        default_discount_input_type: "amount",
        terms_condition: null,
        header_image: null,
        legend_footer: false,
        default_document_type_03: false,
        default_document_type_80: true,
        search_item_by_barcode: false,
        destination_sale: false,
        quotation_allow_seller_generate_sale: false,
        allow_edit_unit_price_to_seller: false,
        seller_can_create_product: false,
        seller_can_generate_sale_opportunities: false,
        seller_can_view_balance: true,
        finances: {},
        visual: {},
        show_ticket_80: true,
        show_ticket_58: false,
        update_document_on_dispaches: false,
        auto_send_dispatchs_to_sunat: true,
        is_pharmacy: false,
        active_warehouse_prices: false,
        search_item_by_series: false,
        change_free_affectation_igv: false,
        select_available_price_list: false,
        show_pdf_name: this.config.show_pdf_name,
        dispatches_address_text: this.config.dispatches_address_text,
        group_items_generate_document: false,
        enabled_global_igv_to_purchase: this.config.enabled_global_igv_to_purchase,
        set_address_by_establishment: false,
        smtp_host: "",
        smtp_port: null,
        smtp_user: "",
        smtp_password: "",
        smtp_encryption: "",
        permission_to_edit_cpe: false,
        name_product_pdf_to_xml: false,
        detraction_amount_rounded_int: false,
        validate_purchase_sale_unit_price: false,
        show_logo_by_establishment: false,
        shipping_time_days: 0,
        customer_filter_by_seller: false,
        checked_global_igv_to_purchase: false,
        checked_update_purchase_price: false,
        set_global_purchase_currency_items: true,
        set_unit_price_dispatch_related_record: false,
        restrict_voided_send: false,
        shipping_time_days_voided: 0,
        enabled_tips_pos: false,
        legend_forest_to_xml: false,
        change_currency_item: false,
        enabled_advanced_records_search: false,
        change_decimal_quantity_unit_price_pdf: false,
        decimal_quantity_unit_price_pdf: false,
        separate_cash_transactions: false,
        order_cash_income: false,
        generate_order_note_from_quotation: false,
        list_items_by_warehouse: false,
        regex_password_user: false,
        enabled_remember_change_password: false,
        quantity_month_remember_change_password: 0,
        ticket_single_shipment: true,
        hide_pdf_view_documents: false,
        auto_send_pdf_email: false,
        dashboard_sales: true,
        dashboard_products: false,
        dashboard_general: true,
        dashboard_clients: true,
        dashboard_goal_enabled: false,
        dashboard_goal_amount: 0,
        affect_all_documents: false,
        restrict_series_selection_seller: false,
        enabled_point_system: false,
        round_points_of_sale: false,
        point_system_sale_amount: 0,
        quantity_of_points: 0,
        points_discount_points: 1,
        points_discount_amount: 0,
        points_discount_minimum: 0,
        points_discount_max_percent: 100,
        show_complete_name_pos: false,
        enable_categories_products_view: false,
        restrict_seller_discount: false,
        sellers_discount_limit: 0,
        enabled_sales_agents: false,
        change_affectation_exonerated_igv: false,
        show_load_voucher: false,
        search_factory_code_items: false,
        register_series_invoice_xml: false,
        enable_discount_by_customer: false,
        show_item_discounts_charges_attributes: false,
        enabled_dispatch_ticket_pdf: false,
        price_selected_add_product: false,
        restrict_sale_items_cpe: false,
        show_convert_cpe_pos: false,
        order_node_advanced: false,
        remove_validation_email_establishments: false,
        select_establishment_bank_account: false,
        change_values_preview_document: false,
        search_items_main_form: false,
        show_all_item_details: false,
        add_description_to_document_item: false,
        show_item_description_pack: false,
        edit_name_product: false,
        show_weighted_cost_purchase: false,
        show_unify_amount_items: false,
        enabled_dispatch_ticket_pdf_individual: false,
        condition_sale_purchase_price_to_item: false,
        show_seller_in_pdf: true,
        show_bank_accounts_in_pdf: true,
        disable_retention_for_amount: false,
        restaurant_tip_factor: 0,
        price1_label: "Precio 1",
        price2_label: "Precio 2",
        price3_label: "Precio 3",
        printer_name_documents: null,
        stock_control: false,
        generate_internal_id: false,
        inventory_review: false,
        validate_stock_add_item: false,
        enable_help_center: false,
        enable_public_docs: true,
        enable_interactive_tours: false,
        enable_guided_tours: false,
        enable_sidebar_favorites: true,
        enable_sidebar_search: true
      };
    },
    UpdateFormPurchase(e) {
      this.form.enabled_global_igv_to_purchase = this.config.enabled_global_igv_to_purchase;
      this.submit();
    },
    submitConfigPurchase() {
      this.submit();
    },
    async getInventoryConfig() {
      await this.$http.get("/inventories/configuration/record").then((response) => {
        if (response.data && response.data.data) {
          const inv = response.data.data;
          this.$set(this.form, "stock_control", inv.stock_control || false);
          this.$set(this.form, "generate_internal_id", inv.generate_internal_id || false);
          this.$set(this.form, "inventory_review", inv.inventory_review || false);
          this.$set(this.form, "validate_stock_add_item", inv.validate_stock_add_item || false);
          this.$set(this.form, "inventory_configuration_id", inv.id || null);
        }
      });
    },
    submitInventoryConfig() {
      this.$http.post("/inventories/configuration", {
        id: this.form.inventory_configuration_id || null,
        stock_control: this.form.stock_control,
        generate_internal_id: this.form.generate_internal_id,
        inventory_review: this.form.inventory_review,
        validate_stock_add_item: this.form.validate_stock_add_item
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getInventoryConfig();
        } else {
          this.$message.error(response.data.message);
          this.getInventoryConfig();
        }
      }).catch((error) => {
        console.log(error);
      });
    },
    changeStockControl() {
      if (!this.form.stock_control) {
        this.form.validate_stock_add_item = false;
      }
      this.submitInventoryConfig();
    },
    changeDefaultDocumentType03() {
      if (this.form.default_document_type_03) {
        this.form.default_document_type_80 = false;
      }
      this.submit();
    },
    changeDefaultDocumentType80() {
      if (this.form.default_document_type_80) {
        this.form.default_document_type_03 = false;
      }
      this.submit();
    },
    /**
     * Maneja el cambio del switch de impresión automática.
     * Guarda la configuración y, si se activa, garantiza que haya impresoras disponibles.
     */
    async onChangeAutoPrint() {
      this.submit();
      if (this.form.auto_print) {
        await this.loadOrSyncPrinters();
      }
    },
    /**
     * Carga las impresoras desde el backend al activar impresión automática.
     *
     * Si no hay impresoras registradas aún, intenta detectar BuhoPrinter en
     * localhost (puertos 8181-8484), obtiene la lista con getBuhoPrintersWithDefaults()
     * y la sincroniza vía POST /restaurant/printers/sync.
     *
     * IMPORTANTE: el endpoint /printers/sync requiere el campo `printers` (array).
     * Antes no se enviaba ese campo y el backend respondía 422, dejando el selector
     * de impresora vacío aunque BuhoPrinter estuviera activo.
     * La respuesta del sync ya trae la lista actualizada — no hay que hacer un GET extra.
     */
    async loadOrSyncPrinters() {
      if (this.printers.length > 0)
        return;
      this.loadingPrinters = true;
      try {
        await this.startConnectionBuho();
        const rawPrinters = await this.getBuhoPrintersWithDefaults();
        if (this.isBuhoActive) {
          const rawPrinters2 = await this.getBuhoPrintersWithDefaults();
          const syncRes = await this.$http.post("/restaurant/printers/sync", { printers: rawPrinters2 });
          if (syncRes.data.success) {
            this.printers = syncRes.data.printers || [];
          }
        }
      } catch (err) {
        console.warn("[AutoPrint] No se pudo sincronizar impresoras:", err);
      } finally {
        this.loadingPrinters = false;
      }
    },
    loadCashReportCatalog() {
      this.$http.get("/cash-reports/catalog", { params: { all: 1 } }).then((response) => {
        const categories = Array.isArray(response.data) ? response.data : [];
        this.cash_report_catalog = categories.flatMap((category) => category.reports || []);
      }).catch(() => {
        this.cash_report_catalog = [];
      });
    },
    isCashReportEnabled(type) {
      return !(this.form.disabled_cash_reports || []).includes(type);
    },
    cashReportTooltip(report) {
      if (report.toggleable === false)
        return "Siempre disponible: respalda el arqueo y se imprime al cerrar la caja.";
      return report.question || report.description || "";
    },
    toggleCashReport(type, enabled) {
      const disabled = (this.form.disabled_cash_reports || []).filter((item) => item !== type);
      if (!enabled)
        disabled.push(type);
      this.$set(this.form, "disabled_cash_reports", disabled);
      this.submit();
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
        if (data !== void 0 && data.configuration !== void 0) {
          this.$store.commit("setConfiguration", data.configuration);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    testEmail() {
      this.loading_test = true;
      this.$http.post(`/${this.resource}/test-email`, {
        smtp_host: this.form.smtp_host,
        smtp_port: this.form.smtp_port,
        smtp_user: this.form.smtp_user,
        smtp_password: this.form.smtp_password,
        smtp_encryption: this.form.smtp_encryption
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message || "Error al enviar correo de prueba");
        }
      }).catch((error) => {
        var _a, _b;
        const message = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al enviar correo de prueba";
        this.$message.error(message);
      }).then(() => {
        this.loading_test = false;
      });
    },
    changeAmountPlasticBagTaxes() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/icbper`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    errorUpload(error) {
      this.$message({ message: "Error al subir el archivo", type: "error" });
    },
    saveMailConfig() {
      this.loading_save_mail = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message || "Configuración de correo guardada");
        } else {
          this.$message.error(data.message);
        }
        if (data.configuration !== void 0) {
          this.$store.commit("setConfiguration", data.configuration);
        }
      }).catch((error) => {
        var _a;
        if (((_a = error.response) == null ? void 0 : _a.status) === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_save_mail = false;
      });
    }
  }
};
var _sfc_render = function render15() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row-mx-0" }, [_vm._m(0), _c("div", { staticClass: "advanced-settings mb-3 config-search-section" }, [_c("section", { staticClass: "card-body", attrs: { "aria-label": "Buscar configuraciones avanzadas" } }, [_vm._m(1), _c("el-input", { ref: "advancedSearchInput", staticClass: "advanced-search-control", attrs: { "type": "search", "inputmode": "search", "enterkeyhint": "search", "autocapitalize": "off", "autocorrect": "off", "spellcheck": "false", "prefix-icon": "el-icon-search", "autocomplete": "off", "clearable": "", "placeholder": "Ej. sucursal, almacén, stock...", "aria-label": "Buscar dentro de configuración avanzada" }, on: { "input": _vm.scheduleAdvancedFilter, "clear": _vm.clearAdvancedSearch }, nativeOn: { "focus": function($event) {
    return _vm.ensureAdvancedSearchKeyboard.apply(null, arguments);
  } }, model: { value: _vm.advancedSearchQuery, callback: function($$v) {
    _vm.advancedSearchQuery = $$v;
  }, expression: "advancedSearchQuery" } }), _vm.advancedSearchQuery ? _c("div", { staticClass: "advanced-search-feedback text-muted", attrs: { "aria-live": "polite" } }, [_vm.advancedSearchMatchCount ? _c("span", [_vm._v(" " + _vm._s(_vm.advancedSearchMatchCount) + " opción(es) encontrada(s) para “" + _vm._s(_vm.advancedSearchQuery) + "”. ")]) : _c("span", [_vm._v("No se encontraron configuraciones relacionadas con “" + _vm._s(_vm.advancedSearchQuery) + "”.")])]) : _vm._e()], 1)]), [_c("form", { attrs: { "autocomplete": "off" } }, [_c("el-tabs", { ref: "advancedSettings", staticClass: "rounded advanced-settings", attrs: { "type": "border-card" }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Visual")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Gestión de Vendedores")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Controla los permisos, accesos y restricciones de los usuarios con rol vendedor. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12 seller-group" }, [_vm._v("Precios")]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores pueden cambiar el precio al vender "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica a todos los vendedores. Para habilitarlo solo a algunos, desactiva esta opción y marca Editar precios de productos en Usuarios.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.allow_edit_unit_price_to_seller } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.allow_edit_unit_price_to_seller, callback: function($$v) {
    _vm.$set(_vm.form, "allow_edit_unit_price_to_seller", $$v);
  }, expression: "form.allow_edit_unit_price_to_seller" } }), _vm.errors.allow_edit_unit_price_to_seller ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.allow_edit_unit_price_to_seller[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Limitar el descuento que dan los vendedores en el POS "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Define el porcentaje máximo de descuento por venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_seller_discount } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.restrict_seller_discount, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_seller_discount", $$v);
  }, expression: "form.restrict_seller_discount" } }), _vm.errors.restrict_seller_discount ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_seller_discount[0]) } }) : _vm._e()], 1)]), _vm.form.restrict_seller_discount ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descuento máximo (%)")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.sellers_discount_limit } }, [_c("el-input-number", { attrs: { "min": 0.01, "max": 95, "precision": 2, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.sellers_discount_limit, callback: function($$v) {
    _vm.$set(_vm.form, "sellers_discount_limit", $$v);
  }, expression: "form.sellers_discount_limit" } }), _vm.errors.sellers_discount_limit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sellers_discount_limit[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores pueden crear productos mientras venden "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra el botón para crear un producto nuevo en la ventana de agregar productos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_can_create_product } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.seller_can_create_product, callback: function($$v) {
    _vm.$set(_vm.form, "seller_can_create_product", $$v);
  }, expression: "form.seller_can_create_product" } }), _vm.errors.seller_can_create_product ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.seller_can_create_product[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 seller-group" }, [_vm._v("Comprobantes")]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores solo usan la serie asignada en Usuarios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "La serie se configura al crear o editar el usuario. En Factura, Boleta, Nota de venta y Guía de remisión", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_series_selection_seller } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.restrict_series_selection_seller, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_series_selection_seller", $$v);
  }, expression: "form.restrict_series_selection_seller" } }), _vm.errors.restrict_series_selection_seller ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_series_selection_seller[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Los vendedores pueden convertir:")]), _c("div", { staticClass: "col-12 seller-convert-option" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cotización → Comprobante")]), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.quotation_allow_seller_generate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "quotation_allow_seller_generate_sale", $$v);
  }, expression: "form.quotation_allow_seller_generate_sale" } })], 1), _c("div", { staticClass: "col-12 seller-convert-option" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cotización → Pedido")]), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.generate_order_note_from_quotation, callback: function($$v) {
    _vm.$set(_vm.form, "generate_order_note_from_quotation", $$v);
  }, expression: "form.generate_order_note_from_quotation" } })], 1), _c("div", { staticClass: "col-12 seller-convert-option" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Pedido → Comprobante y Oportunidad → Cotización "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra Generar comprobante en Pedidos, y Generar Cotización y Generar O. Compra en Oportunidad de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.seller_can_generate_sale_opportunities, callback: function($$v) {
    _vm.$set(_vm.form, "seller_can_generate_sale_opportunities", $$v);
  }, expression: "form.seller_can_generate_sale_opportunities" } })], 1), _vm._l(["quotation_allow_seller_generate_sale", "generate_order_note_from_quotation", "seller_can_generate_sale_opportunities"], function(field) {
    return _vm.errors[field] ? _c("small", { key: field, staticClass: "form-control-feedback text-danger", domProps: { "textContent": _vm._s(_vm.errors[field][0]) } }) : _vm._e();
  })], 2), _c("div", { staticClass: "col-12 seller-group" }, [_vm._v("Acceso a información")]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cada vendedor ve solo sus clientes asignados "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En la lista de Clientes y al buscar el cliente de un comprobante", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.customer_filter_by_seller } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.customer_filter_by_seller, callback: function($$v) {
    _vm.$set(_vm.form, "customer_filter_by_seller", $$v);
  }, expression: "form.customer_filter_by_seller" } }), _vm.errors.customer_filter_by_seller ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_filter_by_seller[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Los vendedores ven el saldo en Finanzas › Balance")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_can_view_balance } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.seller_can_view_balance, callback: function($$v) {
    _vm.$set(_vm.form, "seller_can_view_balance", $$v);
  }, expression: "form.seller_can_view_balance" } }), _vm.errors.seller_can_view_balance ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.seller_can_view_balance[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores pueden ver los reportes de su caja ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.available_cash_report_seller } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.available_cash_report_seller, callback: function($$v) {
    _vm.$set(_vm.form, "available_cash_report_seller", $$v);
  }, expression: "form.available_cash_report_seller" } }), _vm.errors.available_cash_report_seller ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.available_cash_report_seller[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores hacen el arqueo al cerrar su caja "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Desactivado, el vendedor cierra sin contar el efectivo: el arqueo se registra automáticamente con el efectivo teórico, bajo responsabilidad de la empresa", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_does_cash_count } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.seller_does_cash_count, callback: function($$v) {
    _vm.$set(_vm.form, "seller_does_cash_count", $$v);
  }, expression: "form.seller_does_cash_count" } }), _vm.errors.seller_does_cash_count ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.seller_does_cash_count[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores ven los valores contables de su caja "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En Finanzas › Caja general: saldo inicial, efectivo teórico, total teórico y resultado del arqueo (sobrante o faltante)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_can_view_cash_balances } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.seller_can_view_cash_balances, callback: function($$v) {
    _vm.$set(_vm.form, "seller_can_view_cash_balances", $$v);
  }, expression: "form.seller_can_view_cash_balances" } }), _vm.errors.seller_can_view_cash_balances ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.seller_can_view_cash_balances[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores ven el historial de costos en el POS "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Al vender en el POS, pueden consultar los costos de compra del producto", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.pos_cost_price } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.pos_cost_price, callback: function($$v) {
    _vm.$set(_vm.form, "pos_cost_price", $$v);
  }, expression: "form.pos_cost_price" } }), _vm.errors.pos_cost_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.pos_cost_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Los vendedores ven el historial de compras del cliente en el POS "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Al vender en el POS, pueden consultar lo que el cliente compró antes", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.pos_history } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.pos_history, callback: function($$v) {
    _vm.$set(_vm.form, "pos_history", $$v);
  }, expression: "form.pos_history" } }), _vm.errors.pos_history ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.pos_history[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Productos y Stock")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Visualización, precios, almacenes y características de tu catálogo. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar solo el stock del almacén del usuario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En Productos y en el POS se ve el stock de ese almacén, sin el detalle por almacén", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.product_only_location } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.product_only_location, callback: function($$v) {
    _vm.$set(_vm.form, "product_only_location", $$v);
  }, expression: "form.product_only_location" } }), _vm.errors.product_only_location ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.product_only_location[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar solo los productos del almacén del usuario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En la lista de Productos se ocultan los que no están en el almacén de la sucursal del usuario", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.list_items_by_warehouse } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.list_items_by_warehouse, callback: function($$v) {
    _vm.$set(_vm.form, "list_items_by_warehouse", $$v);
  }, expression: "form.list_items_by_warehouse" } }), _vm.errors.list_items_by_warehouse ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.list_items_by_warehouse[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Juntar en una línea el mismo producto agregado varias veces "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Suma las cantidades en una sola línea. En Factura, Boleta y Nota de venta; no aplica a productos con series o lotes", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_unify_amount_items } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_unify_amount_items, callback: function($$v) {
    _vm.$set(_vm.form, "show_unify_amount_items", $$v);
  }, expression: "form.show_unify_amount_items" } }), _vm.errors.show_unify_amount_items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_unify_amount_items[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar precio de última venta "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra el último precio de una venta en formulario producto", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_last_price_sale } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_last_price_sale, callback: function($$v) {
    _vm.$set(_vm.form, "show_last_price_sale", $$v);
  }, expression: "form.show_last_price_sale" } }), _vm.errors.show_last_price_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_last_price_sale[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" No vender por debajo del precio de compra "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En POS, factura, boleta y nota de venta. El precio de venta con IGV no puede ser menor que el de compra", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.condition_sale_purchase_price_to_item } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.condition_sale_purchase_price_to_item, callback: function($$v) {
    _vm.$set(_vm.form, "condition_sale_purchase_price_to_item", $$v);
  }, expression: "form.condition_sale_purchase_price_to_item" } }), _vm.errors.condition_sale_purchase_price_to_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.condition_sale_purchase_price_to_item[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Permitir bloquear productos para factura y boleta "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Activa en la ficha del producto la casilla Restringir venta en CPE; los productos marcados no se pueden agregar a una factura o boleta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_sale_items_cpe } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.restrict_sale_items_cpe, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_sale_items_cpe", $$v);
  }, expression: "form.restrict_sale_items_cpe" } }), _vm.errors.restrict_sale_items_cpe ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_sale_items_cpe[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(' Botón "Ver" con la ficha completa del producto al vender '), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para Factura, Boleta, Cotización y Notas de venta (Productos agregados y Buscar/Agregar productos)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_all_item_details } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_all_item_details, callback: function($$v) {
    _vm.$set(_vm.form, "show_all_item_details", $$v);
  }, expression: "form.show_all_item_details" } }), _vm.errors.show_all_item_details ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_all_item_details[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar detalle de Conjuntos/Packs/Promociones "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Descripción de los productos individuales del pack. Disponible para Factura, Boleta, Cotización y Notas de venta.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_item_description_pack } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_item_description_pack, callback: function($$v) {
    _vm.$set(_vm.form, "show_item_description_pack", $$v);
  }, expression: "form.show_item_description_pack" } }), _vm.errors.show_item_description_pack ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_item_description_pack[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar consignados "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para boleta, factura y nota de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ri-information-line" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_consigned } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_consigned, callback: function($$v) {
    _vm.$set(_vm.form, "enable_consigned", $$v);
  }, expression: "form.enable_consigned" } }), _vm.errors.enable_consigned ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_consigned[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Comprobantes y Transacciones")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas para CPE, caja, registros de ingreso, vouchers y guías. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar totales en el listado de CPE "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Solo para usuarios tipo admin", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_totals_on_cpe_list } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_totals_on_cpe_list, callback: function($$v) {
    _vm.$set(_vm.form, "show_totals_on_cpe_list", $$v);
  }, expression: "form.show_totals_on_cpe_list" } }), _vm.errors.show_totals_on_cpe_list ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_totals_on_cpe_list[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Separar y ordenar transacciones en caja "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra los ingresos/egresos por separado y ordenados por tipo de documento en reporte de caja POS - Disponible en formato A4", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.separate_cash_transactions } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.separate_cash_transactions, callback: function($$v) {
    _vm.$set(_vm.form, "separate_cash_transactions", $$v);
  }, expression: "form.separate_cash_transactions" } }), _vm.errors.separate_cash_transactions ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.separate_cash_transactions[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ordenar transacciones en R. Ingreso "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Ordena por tipo de documento los ingresos - Disponible en R. Ingreso - Caja", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.order_cash_income } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.order_cash_income, callback: function($$v) {
    _vm.$set(_vm.form, "order_cash_income", $$v);
  }, expression: "form.order_cash_income" } }), _vm.errors.order_cash_income ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.order_cash_income[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cargar voucher - Pagos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se visualizará un campo para cargar el voucher de pago al registrar el documento - Disponible en Nuevo CPE y Nota venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_load_voucher } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_load_voucher, callback: function($$v) {
    _vm.$set(_vm.form, "show_load_voucher", $$v);
  }, expression: "form.show_load_voucher" } }), _vm.errors.show_load_voucher ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_load_voucher[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar peso por producto en guias "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para boleta, factura y nota de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ri-information-line" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_weight_in_dispatches } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_weight_in_dispatches, callback: function($$v) {
    _vm.$set(_vm.form, "enable_weight_in_dispatches", $$v);
  }, expression: "form.enable_weight_in_dispatches" } }), _vm.errors.enable_weight_in_dispatches ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_weight_in_dispatches[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Muestra campos opcionales para los Items a modo informativo "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_extra_info_to_item } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_extra_info_to_item, callback: function($$v) {
    _vm.$set(_vm.form, "show_extra_info_to_item", $$v);
  }, expression: "form.show_extra_info_to_item" } }), _vm.errors.show_extra_info_to_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_extra_info_to_item[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Ventas / POS")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Comportamiento del punto de venta y formularios de venta rápida. ")])])]), _c("div", { staticClass: "row mx adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar registro de propinas "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en POS - Nuevo CPE - Convertir pedido a CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_tips_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_tips_pos, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_tips_pos", $$v);
  }, expression: "form.enabled_tips_pos" } }), _vm.errors.enabled_tips_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_tips_pos[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Buscar/Agregar productos en formulario principal (Venta rápida) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para Factura, Boleta, Cotización y Notas de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.search_items_main_form } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.search_items_main_form, callback: function($$v) {
    _vm.$set(_vm.form, "search_items_main_form", $$v);
  }, expression: "form.search_items_main_form" } }), _vm.errors.search_items_main_form ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.search_items_main_form[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Reportes de caja")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reportes disponibles al generar el reporte de una caja. Los desactivados dejan de mostrarse; no se elimina información. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_vm._l(_vm.cash_report_catalog, function(report) {
    return _c("div", { key: report.type, staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" " + _vm._s(report.label) + " "), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.cashReportTooltip(report), "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("el-switch", { attrs: { "value": _vm.isCashReportEnabled(report.type), "disabled": report.toggleable === false }, on: { "change": function($event) {
      return _vm.toggleCashReport(report.type, $event);
    } } }), report.legacy_consumers && !_vm.isCashReportEnabled(report.type) ? _c("small", { staticClass: "d-block text-muted" }, [_vm._v(" " + _vm._s(report.legacy_consumers) + " ")]) : _vm._e()], 1)]);
  }), !_vm.cash_report_catalog.length ? _c("div", { staticClass: "col-12" }, [_c("span", { staticClass: "text-muted" }, [_vm._v("No hay reportes de caja configurados.")])]) : _vm._e()], 2)])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Interfaz y Parámetros Generales")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Valores globales del sistema: paginación, decimales, plazos y búsqueda. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cantidad de elementos en el validador "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica en el nuevo validador ./reports/validate-documents", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.new_validator_pagination } }, [_c("el-input-number", { attrs: { "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.new_validator_pagination, callback: function($$v) {
    _vm.$set(_vm.form, "new_validator_pagination", $$v);
  }, expression: "form.new_validator_pagination" } }), _vm.errors.new_validator_pagination ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.new_validator_pagination[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar búsqueda avanzada "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Disponible en Listado de productos/servicios para el campo Nombre."), _c("br"), _vm._v(" Disponible en Listado de Inventario (Movimientos) para el campo Producto."), _c("br"), _vm._v(" Disponible en Reporte Kardex para el campo Nombre y Código interno del Producto."), _c("br")])])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_advanced_records_search } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_advanced_records_search, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_advanced_records_search", $$v);
  }, expression: "form.enabled_advanced_records_search" } }), _vm.errors.enabled_advanced_records_search ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_advanced_records_search[0]) } }) : _vm._e()], 1)]), _vm.typeUser != "integrator" ? _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad de decimales para los precios "), _c("span", { staticClass: "text-primary" }, [_vm._v("(aplica a todo el sistema)")])]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.decimal_quantity } }, [_c("el-input-number", { attrs: { "max": 10, "min": 2 }, on: { "change": _vm.submit }, model: { value: _vm.form.decimal_quantity, callback: function($$v) {
    _vm.$set(_vm.form, "decimal_quantity", $$v);
  }, expression: "form.decimal_quantity" } }), _vm.errors.decimal_quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.decimal_quantity[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Formato de fecha "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start", "content": "Formato con el que se muestran las fechas en los listados (no afecta el almacenamiento ni los comprobantes electrónicos)." } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.date_format } }, [_c("el-select", { staticClass: "w-100", on: { "change": _vm.submit }, model: { value: _vm.form.date_format, callback: function($$v) {
    _vm.$set(_vm.form, "date_format", $$v);
  }, expression: "form.date_format" } }, [_c("el-option", { attrs: { "label": "20-05-2026  (DD-MM-YYYY)", "value": "DD-MM-YYYY" } }), _c("el-option", { attrs: { "label": "20/05/2026  (DD/MM/YYYY)", "value": "DD/MM/YYYY" } }), _c("el-option", { attrs: { "label": "20·05·2026  (DD·MM·YYYY)", "value": "DD·MM·YYYY" } }), _c("el-option", { attrs: { "label": "2026-05-20  (YYYY-MM-DD, ISO)", "value": "YYYY-MM-DD" } })], 1), _vm.errors.date_format ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_format[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Formato de hora "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start", "content": "Formato con el que se muestran las horas en los listados." } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.time_format } }, [_c("el-select", { staticClass: "w-100", on: { "change": _vm.submit }, model: { value: _vm.form.time_format, callback: function($$v) {
    _vm.$set(_vm.form, "time_format", $$v);
  }, expression: "form.time_format" } }, [_c("el-option", { attrs: { "label": "14:30  (24h)", "value": "HH:mm" } }), _c("el-option", { attrs: { "label": "14:30:45  (24h con segundos)", "value": "HH:mm:ss" } }), _c("el-option", { attrs: { "label": "02:30 PM  (12h)", "value": "hh:mm A" } })], 1), _vm.errors.time_format ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_format[0]) } }) : _vm._e()], 1)]) : _vm._e()])])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("div", { staticClass: "tag-icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tag", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3z" } })])]), _c("div", { staticClass: "d-flex align-items-center justify-content-between gap-2 ms-3 w-100" }, [_c("div", { staticClass: "d-flex flex-column" }, [_c("h3", { staticClass: "text-primary fw-bold m-0" }, [_vm._v("Etiquetas de precios personalizadas")]), _c("p", { staticClass: "text-muted m-0" }, [_vm._v("Personaliza los nombres que se mostrarán para cada nivel de precio en todo el sistema.")])]), _c("el-button", { attrs: { "type": "primary", "size": "small", "icon": "el-icon-setting" }, on: { "click": function($event) {
    _vm.showDialogPriceLabels = true;
  } } }, [_vm._v(" Gestionar Etiquetas de Precios ")])], 1)])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "mail" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Correo")]), _c("div", { staticClass: "row switch-configuration-container" }, [!_vm.form.smtp_host && !_vm.form.smtp_user ? _c("div", { staticClass: "col-12" }, [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "info", "closable": false, "show-icon": "" } }, [_c("template", { slot: "title" }, [_vm._v(" Está utilizando la configuración de correo predeterminada del sistema ")]), _c("p", { staticClass: "mb-0" }, [_vm._v(" Sus comprobantes se están enviando correctamente sin necesidad de configurar nada. Si desea utilizar su propia cuenta de correo personalizada (por ejemplo, para que los correos lleguen con su dirección y dominio), complete los campos a continuación y guarde los cambios. ")])], 2)], 1) : _vm._e(), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Servidor SMTP")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Datos del servidor de correo saliente y tipo de encriptación. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "for": "smtp_host" } }, [_vm._v("Dirección del host de correo")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_host } }, [_c("el-input", { attrs: { "id": "smtp_host" }, model: { value: _vm.form.smtp_host, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_host", $$v);
  }, expression: "form.smtp_host" } }), _vm.errors.smtp_host ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_host[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "for": "smtp_port" } }, [_vm._v("Puerto del host de correo")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_port } }, [_c("el-input", { attrs: { "id": "smtp_port" }, model: { value: _vm.form.smtp_port, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_port", $$v);
  }, expression: "form.smtp_port" } }), _vm.errors.smtp_port ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_port[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "for": "smtp_encryption" } }, [_vm._v("Encriptación de correo")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_encryption } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "id": "smtp_encryption" }, model: { value: _vm.form.smtp_encryption, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_encryption", $$v);
  }, expression: "form.smtp_encryption" } }, [_c("el-option", { attrs: { "label": "SSL", "value": "ssl" } }), _c("el-option", { attrs: { "label": "TLS", "value": "tls" } }), _c("el-option", { attrs: { "label": "Ninguna", "value": "" } })], 1), _vm.errors.smtp_encryption ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_encryption[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Credenciales de Acceso")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Datos de autenticación de la cuenta de correo (usuario y contraseña). ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "for": "smtp_user" } }, [_vm._v("Nombre de usuario de correo")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_user } }, [_c("el-input", { attrs: { "id": "smtp_user" }, model: { value: _vm.form.smtp_user, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_user", $$v);
  }, expression: "form.smtp_user" } }), _vm.errors.smtp_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "for": "smtp_password" } }, [_vm._v("Contraseña del usuario de correo")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_password } }, [_c("el-input", { attrs: { "id": "smtp_password", "type": "password" }, model: { value: _vm.form.smtp_password, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_password", $$v);
  }, expression: "form.smtp_password" } }), _vm.errors.smtp_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_password[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("div", { staticClass: "tag-icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "d-flex align-items-center justify-content-between gap-2 ms-3 w-100 flex-wrap" }, [_c("div", { staticClass: "d-flex flex-column" }, [_c("h3", { staticClass: "text-primary fw-bold m-0" }, [_vm._v("Acciones de configuración")]), _c("p", { staticClass: "text-muted m-0" }, [_vm._v("Pruebe la conexión o guarde los cambios realizados.")])]), _c("div", { staticClass: "d-flex flex-wrap gap-2" }, [_c("button", { staticClass: "btn btn-sm btn-outline-success", attrs: { "type": "button", "disabled": _vm.loading_test }, on: { "click": _vm.testEmail } }, [_vm.loading_test ? _c("span", [_vm._v("Probando...")]) : _c("span", [_vm._v("Hacer prueba")])]), _c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button", "disabled": _vm.loading_save_mail }, on: { "click": _vm.saveMailConfig } }, [_vm.loading_save_mail ? _c("span", [_vm._v("Guardando...")]) : _c("span", [_vm._v("Guardar configuración")])])])])])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Contable")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Impuestos y Tributación")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Parámetros tributarios: IGV, detracciones e impuestos especiales. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Manejo de IGV "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("Activado (global):")]), _vm._v(' todos los productos se registran con IGV incluido. El checkbox "Incluye Igv" se oculta del formulario de productos.'), _c("br"), _c("strong", [_vm._v("Desactivado (individual):")]), _vm._v(' el checkbox "Incluye Igv" se muestra y se configura por producto. ')]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.global_igv_handling } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.global_igv_handling, callback: function($$v) {
    _vm.$set(_vm.form, "global_igv_handling", $$v);
  }, expression: "form.global_igv_handling" } }), _vm.errors.global_igv_handling ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.global_igv_handling[0]) } }) : _vm._e()], 1)]), !_vm.form.global_igv_handling ? _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Impuesto incluido en registro de productos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se asignará automáticamente la opción 'Incluye IGV' al registrar un producto", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.include_igv } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.include_igv, callback: function($$v) {
    _vm.$set(_vm.form, "include_igv", $$v);
  }, expression: "form.include_igv" } }), _vm.errors.include_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.include_igv[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Impuesto bolsa plástica")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.amount_plastic_bag_taxes } }, [_c("el-input-number", { attrs: { "max": 0.5, "min": 0.1, "precision": 2, "step": 0.1 }, on: { "change": _vm.changeAmountPlasticBagTaxes }, model: { value: _vm.form.amount_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "amount_plastic_bag_taxes", $$v);
  }, expression: "form.amount_plastic_bag_taxes" } }), _vm.errors.amount_plastic_bag_taxes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.amount_plastic_bag_taxes[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Porcentaje retención IGV "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible Nuevo CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.igv_retention_percentage } }, [_c("el-input-number", { attrs: { "min": 0.01, "max": 999 }, on: { "change": _vm.submit }, model: { value: _vm.form.igv_retention_percentage, callback: function($$v) {
    _vm.$set(_vm.form, "igv_retention_percentage", $$v);
  }, expression: "form.igv_retention_percentage" } }), _vm.errors.igv_retention_percentage ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.igv_retention_percentage[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Redondear monto de detracción a valor entero "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible Nuevo CPE (Facturas/Boletas)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.detraction_amount_rounded_int } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.detraction_amount_rounded_int, callback: function($$v) {
    _vm.$set(_vm.form, "detraction_amount_rounded_int", $$v);
  }, expression: "form.detraction_amount_rounded_int" } }), _c("small", { staticClass: "form-text text-muted" }, [_vm._v("Siempre se redondea a entero según SUNAT.")]), _vm.errors.detraction_amount_rounded_int ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.detraction_amount_rounded_int[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar venta con detracción para montos inferiores a 700")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.available_detraction_for_amount_minor } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.available_detraction_for_amount_minor, callback: function($$v) {
    _vm.$set(_vm.form, "available_detraction_for_amount_minor", $$v);
  }, expression: "form.available_detraction_for_amount_minor" } }), _vm.errors.available_detraction_for_amount_minor ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.available_detraction_for_amount_minor[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar fondo de garantia para detracción o retención")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_guarantee_fund } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_guarantee_fund, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_guarantee_fund", $$v);
  }, expression: "form.enabled_guarantee_fund" } }), _vm.errors.enabled_guarantee_fund ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_guarantee_fund[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Tipos de Afectación")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Define cómo se afectan tributariamente las operaciones. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Tipo de afectación predeterminada al registrar nuevo producto y rentar habitación en hoteles (Disponible Op. Gravadas y Exoneradas)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.submit }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modificar Tipo de afectación (Gravado - Bonificación) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible Nuevo CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.change_free_affectation_igv } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.change_free_affectation_igv, callback: function($$v) {
    _vm.$set(_vm.form, "change_free_affectation_igv", $$v);
  }, expression: "form.change_free_affectation_igv" } }), _vm.errors.change_free_affectation_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.change_free_affectation_igv[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Moneda y Precios")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Configuración de la moneda predeterminada y reglas de precios. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_vm.activeCurrencyTypes.length > 1 ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda predeterminada "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Moneda con la que se abren los documentos nuevos de ventas, POS, preventa y compras", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.submit }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.activeCurrencyTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.symbol + " - " + option.description, "value": option.id } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.activeCurrencyTypes.length > 1 ? _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modificar moneda al agregar producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Nuevo CPE, Notas de venta y Cotizaciones", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.change_currency_item } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.change_currency_item, callback: function($$v) {
    _vm.$set(_vm.form, "change_currency_item", $$v);
  }, expression: "form.change_currency_item" } }), _vm.errors.change_currency_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.change_currency_item[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Asignar precio unitario a los productos desde registro relacionado "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se asignará el precio unitario desde el registro relacionado (Cotización, Nota de venta) a la guía - Generar CPE desde Guía", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.set_unit_price_dispatch_related_record } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.set_unit_price_dispatch_related_record, callback: function($$v) {
    _vm.$set(_vm.form, "set_unit_price_dispatch_related_record", $$v);
  }, expression: "form.set_unit_price_dispatch_related_record" } }), _vm.errors.set_unit_price_dispatch_related_record ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.set_unit_price_dispatch_related_record[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Descuentos y Cargos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas para descuentos globales, cargos y atributos por ítem. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAllowanceCharge = true;
  } } }, [_vm._v("[+ Aplicar cargos]")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Ventas - Comprobante electrónico / Nota de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "inputs-column" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.global_discount_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de descuento global "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("Tipo de descuento predeterminado en POS - Ventas/Comprobante electrónico")]), _c("br"), _c("br"), _vm._v(" Sugerencias:"), _c("br"), _vm._v(" Si la venta tiene op. gravadas utilice el descuento que afecta a la base imponible del IGV/IVAP."), _c("br"), _vm._v(" Si la venta no tiene op. gravadas utilice el descuento que no afecta a la base imponible del IGV/IVAP."), _c("br")])])], 1), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.submit }, model: { value: _vm.form.global_discount_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "global_discount_type_id", $$v);
  }, expression: "form.global_discount_type_id" } }, _vm._l(_vm.global_discount_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.global_discount_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.global_discount_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar descuento global "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Permite aplicar descuento global en POS, ventas, cotizaciones y servicios técnicos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_global_discount } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_global_discount, callback: function($$v) {
    _vm.$set(_vm.form, "enable_global_discount", $$v);
  }, expression: "form.enable_global_discount" } }), _vm.errors.enable_global_discount ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_global_discount[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuento por defecto "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start", "content": "Selecciona si el descuento se ingresa por monto o porcentaje en Nuevo comprobante, Punto de venta y Venta rápida." } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.default_discount_input_type } }, [_c("el-select", { on: { "change": _vm.submit }, model: { value: _vm.form.default_discount_input_type, callback: function($$v) {
    _vm.$set(_vm.form, "default_discount_input_type", $$v);
  }, expression: "form.default_discount_input_type" } }, [_c("el-option", { attrs: { "label": "Monto", "value": "amount" } }), _c("el-option", { attrs: { "label": "Porcentaje", "value": "percentage" } })], 1), _vm.errors.default_discount_input_type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.default_discount_input_type[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar sección de Descuentos/Cargos/Atributos por ítem "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Controla la visibilidad de la sección para agregar descuentos, cargos y atributos UBL 2.1 por ítem - Disponible en Cotizaciones y Contratos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_item_discounts_charges_attributes } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_item_discounts_charges_attributes, callback: function($$v) {
    _vm.$set(_vm.form, "show_item_discounts_charges_attributes", $$v);
  }, expression: "form.show_item_discounts_charges_attributes" } }), _vm.errors.show_item_discounts_charges_attributes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_item_discounts_charges_attributes[0]) } }) : _vm._e()], 1)]), _vm.config.is_restaurant_active ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Factor recargo al consumo/propinas (Restaurante) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Establece el factor de recargo al consumo y/o propinas para restaurante. Valor entre 0 y 13.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.restaurant_tip_factor } }, [_c("el-input-number", { attrs: { "min": 0, "max": 13, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.restaurant_tip_factor, callback: function($$v) {
    _vm.$set(_vm.form, "restaurant_tip_factor", $$v);
  }, expression: "form.restaurant_tip_factor" } }), _vm.errors.restaurant_tip_factor ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restaurant_tip_factor[0]) } }) : _vm._e()], 1)]) : _vm._e()])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("CPE / Comprobantes Electrónicos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Configuración del XML, edición y previsualización del comprobante. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre producto PDF para XML "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Registra el campo nombre producto pdf en el XML - Disponible Nuevo CPE (Facturas/Boletas)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name_product_pdf_to_xml } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.name_product_pdf_to_xml, callback: function($$v) {
    _vm.$set(_vm.form, "name_product_pdf_to_xml", $$v);
  }, expression: "form.name_product_pdf_to_xml" } }), _vm.errors.name_product_pdf_to_xml ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name_product_pdf_to_xml[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Agregar leyenda al XML (Amazonía) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Registra la leyenda 2001 en el XML - Disponible Nuevo CPE (Facturas/Boletas)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.legend_forest_to_xml } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.legend_forest_to_xml, callback: function($$v) {
    _vm.$set(_vm.form, "legend_forest_to_xml", $$v);
  }, expression: "form.legend_forest_to_xml" } }), _vm.errors.legend_forest_to_xml ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.legend_forest_to_xml[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Agregar series al XML - Datos de vehículos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" - Registra las series vendidas como información adicional a nivel de item."), _c("br"), _vm._v(" - Usa el atributo con código 5019 - Serie/Chasis del catálogo 55 - Código de identificación del concepto tributario de Sunat. "), _c("br"), _vm._v(" - Disponible para Facturas y Boletas. "), _c("br")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.register_series_invoice_xml } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.register_series_invoice_xml, callback: function($$v) {
    _vm.$set(_vm.form, "register_series_invoice_xml", $$v);
  }, expression: "form.register_series_invoice_xml" } }), _vm.errors.register_series_invoice_xml ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.register_series_invoice_xml[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modificar valores en previsualización del documento "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cantidad, precios, totales - Disponible para Factura, Boleta, Cotización, Notas de venta y Compras", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.change_values_preview_document } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.change_values_preview_document, callback: function($$v) {
    _vm.$set(_vm.form, "change_values_preview_document", $$v);
  }, expression: "form.change_values_preview_document" } }), _vm.errors.change_values_preview_document ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.change_values_preview_document[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar permiso para editar CPE "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Habilitar asignación de permiso para editar comprobantes - Disponible en usuarios (permisos)", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.permission_to_edit_cpe } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.permission_to_edit_cpe, callback: function($$v) {
    _vm.$set(_vm.form, "permission_to_edit_cpe", $$v);
  }, expression: "form.permission_to_edit_cpe" } }), _vm.errors.permission_to_edit_cpe ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.permission_to_edit_cpe[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Agrupar productos y cantidades - Generar CPE "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Agrupar/Sumar productos y cantidades al generar cpe desde múltiples notas de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.group_items_generate_document } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.group_items_generate_document, callback: function($$v) {
    _vm.$set(_vm.form, "group_items_generate_document", $$v);
  }, expression: "form.group_items_generate_document" } }), _vm.errors.group_items_generate_document ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.group_items_generate_document[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Plazos de Envío")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Plazos para la fecha del comprobante y para el envío de comunicaciones de baja a SUNAT. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Restringir fecha de comprobante "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Validar fecha de emisión en Ventas/Comprobante electrónico", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_receipt_date } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.restrict_receipt_date, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_receipt_date", $$v);
  }, expression: "form.restrict_receipt_date" } }), _vm.errors.restrict_receipt_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_receipt_date[0]) } }) : _vm._e()], 1)]), _vm.typeUser != "integrator" && _vm.form.restrict_receipt_date ? [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Días de plazo de envío ")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.shipping_time_days } }, [_c("el-input-number", { attrs: { "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.shipping_time_days, callback: function($$v) {
    _vm.$set(_vm.form, "shipping_time_days", $$v);
  }, expression: "form.shipping_time_days" } }), _vm.errors.shipping_time_days ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.shipping_time_days[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-2" })] : _vm._e(), _vm.typeUser != "integrator" ? [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Restringir envío de comunicación de baja (RA) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se validará los días de plazo de envío para la anulación del documento - Disponible para anulaciones de Facturas, Boletas y Notas relacionadas", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_voided_send } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.restrict_voided_send, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_voided_send", $$v);
  }, expression: "form.restrict_voided_send" } }), _vm.errors.restrict_voided_send ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_voided_send[0]) } }) : _vm._e()], 1)]), _vm.form.restrict_voided_send ? [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Días de plazo de envío de la comunicación de baja ")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.shipping_time_days_voided } }, [_c("el-input-number", { attrs: { "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.shipping_time_days_voided, callback: function($$v) {
    _vm.$set(_vm.form, "shipping_time_days_voided", $$v);
  }, expression: "form.shipping_time_days_voided" } }), _vm.errors.shipping_time_days_voided ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.shipping_time_days_voided[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-2" })] : _vm._e()] : _vm._e()], 2)])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Configuración General y Sucursales")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Cajas predeterminadas y asociación de sucursales a cuentas bancarias. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Caja General seleccionada por defecto")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.destination_sale } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.destination_sale, callback: function($$v) {
    _vm.$set(_vm.form, "destination_sale", $$v);
  }, expression: "form.destination_sale" } }), _vm.errors.destination_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.destination_sale[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Asociar sucursal a cuenta bancaria "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Configuración/Listado de cuentas bancarias", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.select_establishment_bank_account } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.select_establishment_bank_account, callback: function($$v) {
    _vm.$set(_vm.form, "select_establishment_bank_account", $$v);
  }, expression: "form.select_establishment_bank_account" } }), _vm.errors.select_establishment_bank_account ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.select_establishment_bank_account[0]) } }) : _vm._e()], 1)])])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "fourth" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("PDF")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Formato de Ticket")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Define el ancho del ticket impreso para venta en POS o caja. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar ticket 58mm "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Disponible para Ventas (Facturas/Boletas/Notas de Crédito-Débito) ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_ticket_58 } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_ticket_58, callback: function($$v) {
    _vm.$set(_vm.form, "show_ticket_58", $$v);
  }, expression: "form.show_ticket_58" } }), _vm.errors.show_ticket_58 ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_ticket_58[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar ticket 80mm "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Disponible para Ventas (Facturas/Boletas/Notas de Crédito-Débito) ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_ticket_80 } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_ticket_80, callback: function($$v) {
    _vm.$set(_vm.form, "show_ticket_80", $$v);
  }, expression: "form.show_ticket_80" } }), _vm.errors.show_ticket_80 ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_ticket_80[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Encabezado y Logos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Imagen de cabecera del PDF y logos por sucursal. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Imagen para encabezado - pdf "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para facturas y boletas en formato a4, usando la plantilla header_image_full_width", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group flex-column" }, [_c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.header_image, callback: function($$v) {
    _vm.$set(_vm.form, "header_image", $$v);
  }, expression: "form.header_image" } }, [_c("el-upload", { attrs: { "slot": "append", "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "action": "/configurations/uploads" }, slot: "append" }, [_c("el-button", { attrs: { "icon": "el-icon-upload", "type": "primary" } })], 1)], 1)], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar Logo por sucursal "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" En los documentos PDF(CPE, Notas de venta, Cotizaciones), muestra en la cabecera el logo de la sucusal. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_logo_by_establishment } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_logo_by_establishment, callback: function($$v) {
    _vm.$set(_vm.form, "show_logo_by_establishment", $$v);
  }, expression: "form.show_logo_by_establishment" } }), _vm.errors.show_logo_by_establishment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_logo_by_establishment[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogPdfFooterImages = true;
  } } }, [_vm._v(" [+ Agregar imágenes al pdf] "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Agrega las imágenes en el footer del pdf - Disponible para Cotización en formato A4, usando la plantilla pdf Default", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ms-2 fa fa-info-circle" })])], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Footer / Pie de página")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Texto que aparece al pie del comprobante en formato PDF. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar leyenda en footer - pdf "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: Bienes transferidos y/o servicios prestados en la Amazonía para ser consumidos en la misma"), _c("br"), _vm._v("Disponible para facturas, boletas, notas y cotizaciones ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.legend_footer } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.legend_footer, callback: function($$v) {
    _vm.$set(_vm.form, "legend_footer", $$v);
  }, expression: "form.legend_footer" } }), _vm.errors.legend_footer ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.legend_footer[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogLegendFooterSales = true;
  } } }, [_vm._v("[+ Leyenda footer - Ventas] ")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para boleta y factura", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ms-2 fa fa-info-circle text-info" })])], 1)])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Términos y Condiciones")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Cláusulas legales y comerciales a incluir en ventas y cotizaciones. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogTermsConditionSales = true;
  } } }, [_vm._v("[+ Términos y condiciones - Ventas] ")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para boleta y factura", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ms-2 fa fa-info-circle text-info" })])], 1), _c("div", { staticClass: "inputs-column" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogTermsCondition = true;
  } } }, [_vm._v("[+ Términos y condiciones - Cotización] ")]), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para boleta y factura", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ms-2 fa fa-info-circle text-info" })])], 1), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectacion de terminos y condiciones - ventas en todos los comprobantes "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: facturas, boletas, notas de ventas, guias de remision ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.affect_all_documents } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.affect_all_documents, callback: function($$v) {
    _vm.$set(_vm.form, "affect_all_documents", $$v);
  }, expression: "form.affect_all_documents" } }), _vm.errors.affect_all_documents ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affect_all_documents[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Información que aparece en el PDF")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Datos visibles dentro del documento PDF generado. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar cuentas bancarias "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Visualizar cuentas bancarias en pdf ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_bank_accounts_in_pdf } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_bank_accounts_in_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "show_bank_accounts_in_pdf", $$v);
  }, expression: "form.show_bank_accounts_in_pdf" } }), _vm.errors.show_bank_accounts_in_pdf ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_bank_accounts_in_pdf[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Visualizar vendedor "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Visualizar vendedor que genero un comprobante en el pdf ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_seller_in_pdf } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_seller_in_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "show_seller_in_pdf", $$v);
  }, expression: "form.show_seller_in_pdf" } }), _vm.errors.show_seller_in_pdf ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_seller_in_pdf[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar cotización en finanzas")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.cotizaction_finance } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.cotizaction_finance, callback: function($$v) {
    _vm.$set(_vm.form, "cotizaction_finance", $$v);
  }, expression: "form.cotizaction_finance" } }), _vm.errors.cotizaction_finance ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.cotizaction_finance[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar precio en etiqueta "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Mostrar precio en etiqueta de código de barras de productos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_price_barcode_ticket } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_price_barcode_ticket, callback: function($$v) {
    _vm.$set(_vm.form, "show_price_barcode_ticket", $$v);
  }, expression: "form.show_price_barcode_ticket" } }), _vm.errors.show_price_barcode_ticket ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_price_barcode_ticket[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mostrar el nombre del PDF "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra el nombre del producto que se ingresa en el pdf, en vez del nombre del producto. Disponible para CPE, Cotización, Guía de Remisión, Compra y Nota de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_pdf_name } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_pdf_name, callback: function($$v) {
    _vm.$set(_vm.form, "show_pdf_name", $$v);
  }, expression: "form.show_pdf_name" } }), _vm.errors.show_pdf_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_pdf_name[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Productos y Contenido")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Cómo se describen y presentan los productos en el PDF. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Editar nombre de productos")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.edit_name_product } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.edit_name_product, callback: function($$v) {
    _vm.$set(_vm.form, "edit_name_product", $$v);
  }, expression: "form.edit_name_product" } }), _vm.errors.edit_name_product ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.edit_name_product[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usar la descripción como nombre del producto en el PDF "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" En factura/boleta, cotización y nota de venta, se usará la descripción como nombre del producto PDF por defecto. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_name_pdf_description } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.item_name_pdf_description, callback: function($$v) {
    _vm.$set(_vm.form, "item_name_pdf_description", $$v);
  }, expression: "form.item_name_pdf_description" } }), _vm.errors.item_name_pdf_description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_name_pdf_description[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usar la descripción y el nombre del producto en el PDF "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Llena Reemplazar nombre con la descripción y el nombre del producto. En Factura, Boleta, Cotización, Nota de venta y Guía de remisión. Si está activa, tiene prioridad sobre la opción anterior", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.add_description_to_document_item } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.add_description_to_document_item, callback: function($$v) {
    _vm.$set(_vm.form, "add_description_to_document_item", $$v);
  }, expression: "form.add_description_to_document_item" } }), _vm.errors.add_description_to_document_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.add_description_to_document_item[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Visualización de la unidad de medida "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Define cómo se muestra la unidad de medida en listados, PDF y tickets:"), _c("br"), _vm._v(" Código (NIU), Símbolo (UND) o Nombre completo (Unidades). ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.unit_type_display } }, [_c("el-select", { staticClass: "w-100", on: { "change": _vm.submit }, model: { value: _vm.form.unit_type_display, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_display", $$v);
  }, expression: "form.unit_type_display" } }, [_c("el-option", { attrs: { "label": "Código (NIU)", "value": "code" } }), _c("el-option", { attrs: { "label": "Símbolo (UND)", "value": "symbol" } }), _c("el-option", { attrs: { "label": "Nombre completo (Unidades)", "value": "description" } })], 1), _vm.errors.unit_type_display ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_display[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modificar cantidad de decimales "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible para el precio unitario de Facturas/Boletas en formato A4/A5, usando la plantilla pdf Default", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.change_decimal_quantity_unit_price_pdf } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.change_decimal_quantity_unit_price_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "change_decimal_quantity_unit_price_pdf", $$v);
  }, expression: "form.change_decimal_quantity_unit_price_pdf" } }), _vm.errors.change_decimal_quantity_unit_price_pdf ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.change_decimal_quantity_unit_price_pdf[0]) } }) : _vm._e()], 1)]), _vm.form.change_decimal_quantity_unit_price_pdf ? [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cantidad de decimales ")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.decimal_quantity_unit_price_pdf } }, [_c("el-input-number", { attrs: { "min": 2, "max": 6, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.decimal_quantity_unit_price_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "decimal_quantity_unit_price_pdf", $$v);
  }, expression: "form.decimal_quantity_unit_price_pdf" } }), _vm.errors.decimal_quantity_unit_price_pdf ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.decimal_quantity_unit_price_pdf[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Comportamiento")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas de actualización y campos extra al imprimir. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Actualizar documento al generar guía. "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Al generar una guia basado en el documento, se actualizará el comprobante de pago ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.update_document_on_dispaches } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.update_document_on_dispaches, callback: function($$v) {
    _vm.$set(_vm.form, "update_document_on_dispaches", $$v);
  }, expression: "form.update_document_on_dispaches" } }), _vm.errors.update_document_on_dispaches ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.update_document_on_dispaches[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Permite imprimir linea en el campo de observación "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" En los documentos que tengan observación, permite ajustar salto de linea."), _c("br"), _vm._v(" No aplica a tickets ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.print_new_line_to_observation } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.print_new_line_to_observation, callback: function($$v) {
    _vm.$set(_vm.form, "print_new_line_to_observation", $$v);
  }, expression: "form.print_new_line_to_observation" } }), _vm.errors.print_new_line_to_observation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.print_new_line_to_observation[0]) } }) : _vm._e()], 1)])])])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "seven" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Compras")]), _c("tenant-configurations-form-purchases", { attrs: { "errors": _vm.errors, "form": _vm.form }, on: { "EmitChange": _vm.UpdateFormPurchase, "submitConfigPurchase": _vm.submitConfigPurchase } })], 1), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "eight" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("POS")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Configuración general POS")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Activación de opciones avanzadas y vista del punto de venta. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label", attrs: { "id": "pos-default-payment-method-label" } }, [_vm._v(" Método por defecto "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start", "content": "Queda marcado al abrir el cobro. Con Ninguno, la venta empieza sin método seleccionado." } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.pos_default_payment_method_type_id } }, [_c("el-select", { staticClass: "w-100", attrs: { "value": _vm.form.pos_default_payment_method_type_id || null, "placeholder": "Ninguno", "loading": _vm.loadingPosPaymentMethods, "disabled": _vm.savingPosPaymentMethod, "no-data-text": "No hay métodos activos para cobrar", "aria-labelledby": "pos-default-payment-method-label" }, on: { "visible-change": _vm.loadPosPaymentMethods, "change": _vm.savePosDefaultPaymentMethod } }, [_c("el-option", { attrs: { "label": "Ninguno", "value": null } }), _vm._l(_vm.posPaymentMethods, function(method) {
    return _c("el-option", { key: method.id, attrs: { "label": method.description, "value": method.id } });
  })], 2), _vm.errors.pos_default_payment_method_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.pos_default_payment_method_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar opciones avanzadas")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.options_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.options_pos, callback: function($$v) {
    _vm.$set(_vm.form, "options_pos", $$v);
  }, expression: "form.options_pos" } }), _vm.errors.options_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.options_pos[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Activar servicios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra los servicios en el punto de venta. Si está desactivado, no se podrán vender.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_service_on_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_service_on_pos, callback: function($$v) {
    _vm.$set(_vm.form, "show_service_on_pos", $$v);
  }, expression: "form.show_service_on_pos" } }), _vm.errors.show_service_on_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_service_on_pos[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar vista categorias y productos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Disponible en POS ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_categories_products_view } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_categories_products_view, callback: function($$v) {
    _vm.$set(_vm.form, "enable_categories_products_view", $$v);
  }, expression: "form.enable_categories_products_view" } }), _vm.errors.enable_categories_products_view ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_categories_products_view[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Comprobantes por Defecto")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Tipo de documento que se selecciona automáticamente al iniciar una venta. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Comprobante por defecto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible POS y Venta rápida", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.default_document_type_03 || _vm.errors.default_document_type_80 } }, [_c("el-select", { staticClass: "w-100", model: { value: _vm.selectedDefaultDocument, callback: function($$v) {
    _vm.selectedDefaultDocument = $$v;
  }, expression: "selectedDefaultDocument" } }, [_c("el-option", { attrs: { "label": "Factura", "value": "01" } }), _c("el-option", { attrs: { "label": "Boleta", "value": "03" } }), _c("el-option", { attrs: { "label": "Nota de venta", "value": "80" } })], 1), _vm.errors.default_document_type_03 ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.default_document_type_03[0]) } }) : _vm._e(), _vm.errors.default_document_type_80 ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.default_document_type_80[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Modificar tipo de afectación "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Permite modificar el tipo de afectación Gravado a Exonerado o viceversa - Disponible en POS/Venta rápida ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.change_affectation_exonerated_igv } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.change_affectation_exonerated_igv, callback: function($$v) {
    _vm.$set(_vm.form, "change_affectation_exonerated_igv", $$v);
  }, expression: "form.change_affectation_exonerated_igv" } }), _vm.errors.change_affectation_exonerated_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.change_affectation_exonerated_igv[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Convertir a CPE "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Al finalizar la venta en POS, se mostrará un atajo para convertir la nota de venta a cpe ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_convert_cpe_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_convert_cpe_pos, callback: function($$v) {
    _vm.$set(_vm.form, "show_convert_cpe_pos", $$v);
  }, expression: "form.show_convert_cpe_pos" } }), _vm.errors.show_convert_cpe_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_convert_cpe_pos[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Búsqueda de Productos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Métodos alternativos para encontrar productos en caja. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Habilitar busqueda con escáner de código de barras "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible POS y Venta rápida", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.search_item_by_barcode } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.search_item_by_barcode, callback: function($$v) {
    _vm.$set(_vm.form, "search_item_by_barcode", $$v);
  }, expression: "form.search_item_by_barcode" } }), _vm.errors.search_item_by_barcode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.search_item_by_barcode[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Buscar productos por código de fábrica "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Nuevo CPE y Nota de venta", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.search_factory_code_items } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.search_factory_code_items, callback: function($$v) {
    _vm.$set(_vm.form, "search_factory_code_items", $$v);
  }, expression: "form.search_factory_code_items" } }), _vm.errors.search_factory_code_items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.search_factory_code_items[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Buscar producto por serie "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible Nuevo CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.search_item_by_series } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.search_item_by_series, callback: function($$v) {
    _vm.$set(_vm.form, "search_item_by_series", $$v);
  }, expression: "form.search_item_by_series" } }), _vm.errors.search_item_by_series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.search_item_by_series[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Precios y Descuentos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas de precios, listas, almacenes y restricciones de descuento. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Activar descuento por cliente ")]), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_discount_by_customer } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_discount_by_customer, callback: function($$v) {
    _vm.$set(_vm.form, "enable_discount_by_customer", $$v);
  }, expression: "form.enable_discount_by_customer" } }), _vm.errors.enable_discount_by_customer ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_discount_by_customer[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Aplicar precios por almacén "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible POS", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.active_warehouse_prices } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.active_warehouse_prices, callback: function($$v) {
    _vm.$set(_vm.form, "active_warehouse_prices", $$v);
  }, expression: "form.active_warehouse_prices" } }), _vm.errors.active_warehouse_prices ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.active_warehouse_prices[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Seleccionar precio disponible - Lista de precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible POS", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.select_available_price_list } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.select_available_price_list, callback: function($$v) {
    _vm.$set(_vm.form, "select_available_price_list", $$v);
  }, expression: "form.select_available_price_list" } }), _vm.errors.select_available_price_list ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.select_available_price_list[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Agregar producto al seleccionar precio "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Agrega de forma automática el producto al seleccionar una opción del listado de precios - Disponible en POS/Venta rápida ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.price_selected_add_product } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.price_selected_add_product, callback: function($$v) {
    _vm.$set(_vm.form, "price_selected_add_product", $$v);
  }, expression: "form.price_selected_add_product" } }), _vm.errors.price_selected_add_product ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.price_selected_add_product[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("PDF e Impresión")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Comportamiento del PDF al cerrar la venta y envío automático al cliente. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ocultar vista previa de PDF "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Disponible en POS y Nuevo CPE ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.hide_pdf_view_documents } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.hide_pdf_view_documents, callback: function($$v) {
    _vm.$set(_vm.form, "hide_pdf_view_documents", $$v);
  }, expression: "form.hide_pdf_view_documents" } }), _vm.errors.hide_pdf_view_documents ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.hide_pdf_view_documents[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresión de PDF automática "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("b", [_vm._v("Disponible en POS y Nuevo CPE")]), _c("br"), _c("br"), _c("b", [_vm._v("POS:")]), _vm._v(" Al realizar un pago se envía el documento a la impresora, seguir documentación para un funcionamiento correcto."), _c("br"), _c("b", [_vm._v("Nuevo CPE:")]), _vm._v(" Al finalizar el registro del comprobante se envía a la impresora ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.auto_print } }, [_c("el-switch", { on: { "change": _vm.onChangeAutoPrint }, model: { value: _vm.form.auto_print, callback: function($$v) {
    _vm.$set(_vm.form, "auto_print", $$v);
  }, expression: "form.auto_print" } }), _vm.errors.auto_print ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.auto_print[0]) } }) : _vm._e()], 1)]), _vm.form.auto_print ? [_c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresora para documentos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Impresora que recibirá los documentos al usar la impresión automática."), _c("br"), _vm._v(" Si no se selecciona, se usará la impresora predeterminada registrada. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Impresora predeterminada", "loading": _vm.loadingPrinters }, on: { "change": _vm.submit }, model: { value: _vm.form.printer_name_documents, callback: function($$v) {
    _vm.$set(_vm.form, "printer_name_documents", $$v);
  }, expression: "form.printer_name_documents" } }, _vm._l(_vm.printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "label": p.name + (p.is_default ? " (predeterminada)" : ""), "value": p.name } });
  }), 1), _vm.printers.length === 0 && !_vm.loadingPrinters ? _c("small", { staticClass: "text-muted" }, [_c("i", { staticClass: "fa fa-info-circle" }), _vm._v(" No hay impresoras registradas. Asegúrese de que BuhoPrinter esté activo. ")]) : _vm._e()], 1), _c("el-button", { staticClass: "mt-2", attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.loadOrSyncPrinters.apply(null, arguments);
  } } }, [_vm._v("Cargar Impresoras")])], 1)] : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Enviar PDF automático al correo del cliente "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Envía el comprobante al correo del cliente al finalizar la venta."), _c("br"), _c("b", [_vm._v("Disponible en POS y Nuevo CPE")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.auto_send_pdf_email } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.auto_send_pdf_email, callback: function($$v) {
    _vm.$set(_vm.form, "auto_send_pdf_email", $$v);
  }, expression: "form.auto_send_pdf_email" } }), _vm.errors.auto_send_pdf_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.auto_send_pdf_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar términos y condiciones "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(' Añadir texto en el campo de términos y condiciones (ventas) de la pestaña "PDF" ')]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_terms_condition_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_terms_condition_pos, callback: function($$v) {
    _vm.$set(_vm.form, "show_terms_condition_pos", $$v);
  }, expression: "form.show_terms_condition_pos" } }), _vm.errors.show_terms_condition_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_terms_condition_pos[0]) } }) : _vm._e()], 1)])], 2)])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Ticket de Despacho")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Generación de tickets para despacho de mercadería. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar ticket de despacho "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Agrega el ticket de despacho al pdf formato ticket - Disponible en POS (CPE - Nota de venta) ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_dispatch_ticket_pdf } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_dispatch_ticket_pdf, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_dispatch_ticket_pdf", $$v);
  }, expression: "form.enabled_dispatch_ticket_pdf" } }), _vm.errors.enabled_dispatch_ticket_pdf ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_dispatch_ticket_pdf[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar ticket de despacho individual "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Agrega el ticket de despacho al pdf formato ticket - Disponible en POS (CPE - Nota de venta) ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_dispatch_ticket_pdf_individual } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_dispatch_ticket_pdf_individual, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_dispatch_ticket_pdf_individual", $$v);
  }, expression: "form.enabled_dispatch_ticket_pdf_individual" } }), _vm.errors.enabled_dispatch_ticket_pdf_individual ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_dispatch_ticket_pdf_individual[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Cliente")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Información del cliente visible durante la venta. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Mostrar nombre completo "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Mostrar nombre completo en listado de productos ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.show_complete_name_pos } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.show_complete_name_pos, callback: function($$v) {
    _vm.$set(_vm.form, "show_complete_name_pos", $$v);
  }, expression: "form.show_complete_name_pos" } }), _vm.errors.show_complete_name_pos ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.show_complete_name_pos[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Agentes de venta")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Personas que registras en el POS como intermediarias de la venta. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar Agente de ventas "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" - Permite el registro de agentes en POS"), _c("br"), _vm._v(" - Se habilita la opción Agentes en el módulo Clientes, para gestionar los datos del mismo"), _c("br"), _vm._v(" - No tiene accesos al sistema ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_sales_agents } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_sales_agents, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_sales_agents", $$v);
  }, expression: "form.enabled_sales_agents" } }), _vm.errors.enabled_sales_agents ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_sales_agents[0]) } }) : _vm._e()], 1)])])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "ten" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Reportes")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card border-0" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Reportes con conversión a Soles")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Lista de reportes del sistema con opción para convertir automáticamente sus montos a la moneda local (Soles). ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("report-configurations-index")], 1)])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "seguridad", "lazy": true } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Seguridad")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("DeletePasswordConfig")], 1)])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "hotel", "lazy": true } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Hotel")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("HotelCheckinConfig")], 1), _c("div", { staticClass: "col-12 pb-3" }, [_c("HotelSettingsConfig")], 1), _c("div", { staticClass: "col-12 pb-3" }, [_c("HotelRateRulesConfig")], 1), _c("div", { staticClass: "col-12 pb-3" }, [_c("HotelBotConfig")], 1)])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "whatsapp", "lazy": true } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("i", { staticClass: "fab fa-whatsapp" }), _vm._v(" WhatsApp")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("WhatsappEvolutionConfig")], 1)])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "impresion", "lazy": true } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("BuhoPrinter")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-12 pb-3" }, [_c("PrintConfig")], 1)])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "extra" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Extra")]), _c("div", { staticClass: "row switch-configuration-container" }, [_c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Envío Automático de Comprobantes")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas para el envío automático de boletas, facturas y notas relacionadas. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Envío de comprobantes automático")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.send_auto } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.send_auto, callback: function($$v) {
    _vm.$set(_vm.form, "send_auto", $$v);
  }, expression: "form.send_auto" } }), _vm.errors.send_auto ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.send_auto[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Envío de guía de remisión automático")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.auto_send_dispatchs_to_sunat } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.auto_send_dispatchs_to_sunat, callback: function($$v) {
    _vm.$set(_vm.form, "auto_send_dispatchs_to_sunat", $$v);
  }, expression: "form.auto_send_dispatchs_to_sunat" } }), _vm.errors.auto_send_dispatchs_to_sunat ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.auto_send_dispatchs_to_sunat[0]) } }) : _vm._e()], 1)]), _vm.typeUser != "integrator" ? _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Enviar boletas y notas asociadas (Crédito y Débito) de forma individual")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.ticket_single_shipment } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.ticket_single_shipment, callback: function($$v) {
    _vm.$set(_vm.form, "ticket_single_shipment", $$v);
  }, expression: "form.ticket_single_shipment" } }), _vm.errors.ticket_single_shipment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ticket_single_shipment[0]) } }) : _vm._e()], 1)]) : _vm._e()])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Guías de Remisión")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Direcciones y precios visibles en las guías electrónicas (GRE). ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Permitir Colocar direccion de llegada en guía "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "En guías, cambia el selector a texto para poder introducir el valor. Maximo 100 caracteres", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dispatches_address_text } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dispatches_address_text, callback: function($$v) {
    _vm.$set(_vm.form, "dispatches_address_text", $$v);
  }, expression: "form.dispatches_address_text" } }), _vm.errors.dispatches_address_text ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispatches_address_text[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Asignar dirección de partida - guía "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se asigna la dirección de partida mediante la informacion registrada en sucursal - Disponible en guías", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.set_address_by_establishment } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.set_address_by_establishment, callback: function($$v) {
    _vm.$set(_vm.form, "set_address_by_establishment", $$v);
  }, expression: "form.set_address_by_establishment" } }), _vm.errors.set_address_by_establishment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.set_address_by_establishment[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Visualizar precio de productos en GRE Remitente "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra el precio y total de un producto al generar una guía de remisión remitente", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "ri-information-line" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_price_items_dispatch } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_price_items_dispatch, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_price_items_dispatch", $$v);
  }, expression: "form.enabled_price_items_dispatch" } }), _vm.errors.enabled_price_items_dispatch ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_price_items_dispatch[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Pagos y Deudas")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Penalidades y restricciones aplicadas sobre cuentas vencidas. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Aplicar penalidad a los pagos vencidos")]), _c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.finances.apply_arrears, callback: function($$v) {
    _vm.$set(_vm.form.finances, "apply_arrears", $$v);
  }, expression: "form.finances.apply_arrears" } })], 1)]), _vm.form.finances.apply_arrears ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad a aplicar por día")]), _c("div", { staticClass: "form-group w-50 d-flex" }, [_c("el-input", { staticClass: "input-with-select", attrs: { "placeholder": "Monto por día" }, model: { value: _vm.form.finances.arrears_amount, callback: function($$v) {
    _vm.$set(_vm.form.finances, "arrears_amount", $$v);
  }, expression: "form.finances.arrears_amount" } }), _c("button", { staticClass: "btn btn-sm btn-primary ms-2", on: { "click": _vm.submit } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-device-floppy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2" } }), _c("path", { attrs: { "d": "M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M14 4l0 4l-6 0l0 -4" } })])])], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Restricción para deuda vencida "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Clientes con deuda vencida mayor a los días establecidos, no podrán realizar compras a crédito." } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.finances.restriction_expired_debt, callback: function($$v) {
    _vm.$set(_vm.form.finances, "restriction_expired_debt", $$v);
  }, expression: "form.finances.restriction_expired_debt" } })], 1)]), _vm.form.finances.restriction_expired_debt ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Días máximos de deuda vencida")]), _c("div", { staticClass: "form-group w-50 d-flex" }, [_c("el-input", { staticClass: "input-with-select", attrs: { "placeholder": "Ingrese días" }, model: { value: _vm.form.finances.max_expired_days, callback: function($$v) {
    _vm.$set(_vm.form.finances, "max_expired_days", $$v);
  }, expression: "form.finances.max_expired_days" } }), _c("button", { staticClass: "btn btn-sm btn-primary ms-2", on: { "click": _vm.submit } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-device-floppy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2" } }), _c("path", { attrs: { "d": "M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M14 4l0 4l-6 0l0 -4" } })])])], 1)]) : _vm._e()])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Tareas Programadas")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Procesos automáticos del sistema ejecutados periódicamente por el servidor. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_vm.typeUser != "integrator" ? _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Crontab - Tareas Programadas")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.cron } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.cron, callback: function($$v) {
    _vm.$set(_vm.form, "cron", $$v);
  }, expression: "form.cron" } }), _vm.errors.cron ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.cron[0]) } }) : _vm._e()], 1)]) : _vm._e()])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Validaciones y Seguridad")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas de validación de correo, políticas de contraseña y duración de sesión. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label mt-0 ms-1" }, [_vm._v(" Omitir validación para correo electrónico "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(' No se validará el campo "correo de contacto" en sucursales, podrá ingresar un texto libre. ')]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.remove_validation_email_establishments } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.remove_validation_email_establishments, callback: function($$v) {
    _vm.$set(_vm.form, "remove_validation_email_establishments", $$v);
  }, expression: "form.remove_validation_email_establishments" } }), _vm.errors.remove_validation_email_establishments ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.remove_validation_email_establishments[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Recordar cambio de contraseña "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se mostrará una notificación cuando se cumpla el plazo asignado en meses, desde la fecha de la última actualización de contraseña", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_remember_change_password } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_remember_change_password, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_remember_change_password", $$v);
  }, expression: "form.enabled_remember_change_password" } }), _vm.errors.enabled_remember_change_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_remember_change_password[0]) } }) : _vm._e()], 1)]), _vm.form.enabled_remember_change_password ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Meses")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.quantity_month_remember_change_password } }, [_c("el-input-number", { attrs: { "min": 1, "precision": 0, "step": 1 }, on: { "change": _vm.submit }, model: { value: _vm.form.quantity_month_remember_change_password, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_month_remember_change_password", $$v);
  }, expression: "form.quantity_month_remember_change_password" } }), _vm.errors.quantity_month_remember_change_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_month_remember_change_password[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar contraseña segura "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se solicitará una contraseña segura (cumplir patrón) al registrar usuario", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.regex_password_user } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.regex_password_user, callback: function($$v) {
    _vm.$set(_vm.form, "regex_password_user", $$v);
  }, expression: "form.regex_password_user" } }), _vm.errors.regex_password_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.regex_password_user[0]) } }) : _vm._e()], 1)]), _c("session-lifetime")], 1)])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Auditoría / Logs del Sistema")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Módulos que registran cambios y actividad para auditoría posterior. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ventas "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: Grafico notas de ventas, comprobantes y totales")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dashboard_sales } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_sales, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_sales", $$v);
  }, expression: "form.dashboard_sales" } }), _vm.errors.dashboard_sales ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_sales[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Productos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: Ventas por producto, productos por agotarse, productos por vencer")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dashboard_products } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_products, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_products", $$v);
  }, expression: "form.dashboard_products" } }), _vm.errors.dashboard_products ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_products[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Meta del mes "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Muestra el gráfico de meta de ventas del mes en el dashboard")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dashboard_goal_enabled } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_goal_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_goal_enabled", $$v);
  }, expression: "form.dashboard_goal_enabled" } }), _vm.errors.dashboard_goal_enabled ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_goal_enabled[0]) } }) : _vm._e()], 1)]), _vm.form.dashboard_goal_enabled ? _c("div", { staticClass: "inputs-column" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto de la meta (S/)")]), _c("div", { staticClass: "form-group w-50", class: { "has-danger": _vm.errors.dashboard_goal_amount } }, [_c("el-input", { attrs: { "type": "number", "min": "0" }, on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_goal_amount, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_goal_amount", $$v);
  }, expression: "form.dashboard_goal_amount" } }), _vm.errors.dashboard_goal_amount ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_goal_amount[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Balance general - compras "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: Grafico de balance, Utilidades/Ganancias y compras")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dashboard_general } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_general, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_general", $$v);
  }, expression: "form.dashboard_general" } }), _vm.errors.dashboard_general ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_general[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Clientes "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v("Leyenda: Top de clientes")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dashboard_clients } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.dashboard_clients, callback: function($$v) {
    _vm.$set(_vm.form, "dashboard_clients", $$v);
  }, expression: "form.dashboard_clients" } }), _vm.errors.dashboard_clients ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dashboard_clients[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Sistema por puntos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Puntos que acumulan los clientes por sus compras y canje de puntos como descuento. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label ms-1 mt-0" }, [_vm._v(" Habilitar sistema por puntos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("Disponible en Nuevo cpe, Nota de venta y POS")]), _c("br"), _c("br"), _vm._v(" El monto de venta equivale a X N° de puntos"), _c("br"), _c("br"), _vm._v(" Ejemplo: Si tiene configurado como monto S/1, y este es equivalente a 1 punto, al realizar una venta por S/100 a cliente X, este acumularía 100 puntos."), _c("br")])])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_point_system } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enabled_point_system, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_point_system", $$v);
  }, expression: "form.enabled_point_system" } }), _vm.errors.enabled_point_system ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_point_system[0]) } }) : _vm._e()], 1)]), _vm.form.enabled_point_system ? [_c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto de venta")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.point_system_sale_amount } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0.01, "precision": 2, "step": 1, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.point_system_sale_amount, callback: function($$v) {
    _vm.$set(_vm.form, "point_system_sale_amount", $$v);
  }, expression: "form.point_system_sale_amount" } }), _vm.errors.point_system_sale_amount ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.point_system_sale_amount[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° de puntos")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity_of_points } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0.01, "precision": 2, "step": 1, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.quantity_of_points, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_of_points", $$v);
  }, expression: "form.quantity_of_points" } }), _vm.errors.quantity_of_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_of_points[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("Los puntos ganados se redondean siempre hacia abajo (ej. 9.99 → 9).")])]), _c("div", { staticClass: "col-12 mt-3" }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Descuento por puntos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("Disponible en POS, Nota de venta y Nuevo cpe")]), _c("br"), _c("br"), _vm._v(" X puntos equivalen a S/ Y de descuento. Con S/ 0 el canje queda deshabilitado."), _c("br"), _vm._v(' Solo se descuenta en productos con el check "Permite descuento por puntos". ')]), _c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Puntos")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.points_discount_points } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 1, "precision": 0, "step": 1, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.points_discount_points, callback: function($$v) {
    _vm.$set(_vm.form, "points_discount_points", $$v);
  }, expression: "form.points_discount_points" } }), _vm.errors.points_discount_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.points_discount_points[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Equivalen a S/")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.points_discount_amount } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "precision": 2, "step": 1, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.points_discount_amount, callback: function($$v) {
    _vm.$set(_vm.form, "points_discount_amount", $$v);
  }, expression: "form.points_discount_amount" } }), _vm.errors.points_discount_amount ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.points_discount_amount[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mínimo de puntos para canjear")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.points_discount_minimum } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "precision": 0, "step": 1, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.points_discount_minimum, callback: function($$v) {
    _vm.$set(_vm.form, "points_discount_minimum", $$v);
  }, expression: "form.points_discount_minimum" } })], 1)]), _c("div", { staticClass: "col-md-6 pts-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tope de descuento por venta (%)")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.points_discount_max_percent } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 1, "max": 100, "precision": 2, "step": 5, "controls-position": "right" }, on: { "change": _vm.submit }, model: { value: _vm.form.points_discount_max_percent, callback: function($$v) {
    _vm.$set(_vm.form, "points_discount_max_percent", $$v);
  }, expression: "form.points_discount_max_percent" } })], 1)])] : _vm._e()], 2)])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Inventario y Productos")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Reglas sobre stock disponible y generación automática de códigos internos. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_vm.typeUser != "integrator" && _vm.soapTypeId != "03" ? [_c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Venta con restricción de stock "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Valida el stock de los productos al finalizar la transacción", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_control } }, [_c("el-switch", { on: { "change": _vm.changeStockControl }, model: { value: _vm.form.stock_control, callback: function($$v) {
    _vm.$set(_vm.form, "stock_control", $$v);
  }, expression: "form.stock_control" } }), _vm.errors.stock_control ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_control[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Generar automáticamente código interno del producto")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.generate_internal_id } }, [_c("el-switch", { on: { "change": _vm.submitInventoryConfig }, model: { value: _vm.form.generate_internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "generate_internal_id", $$v);
  }, expression: "form.generate_internal_id" } }), _vm.errors.generate_internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.generate_internal_id[0]) } }) : _vm._e()], 1)]), _vm.form.stock_control ? _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Validar stock al agregar producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Nuevo CPE", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.validate_stock_add_item } }, [_c("el-switch", { on: { "change": _vm.submitInventoryConfig }, model: { value: _vm.form.validate_stock_add_item, callback: function($$v) {
    _vm.$set(_vm.form, "validate_stock_add_item", $$v);
  }, expression: "form.validate_stock_add_item" } }), _vm.errors.validate_stock_add_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.validate_stock_add_item[0]) } }) : _vm._e()], 1)]) : _vm._e()] : _vm._e(), _c("div", { staticClass: "col-md-6 col-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Revisión de inventario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Revisión del inventario del sistema con el escaneado/registrado de forma manual - Disponible en módulo Inventario", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.inventory_review } }, [_c("el-switch", { on: { "change": _vm.submitInventoryConfig }, model: { value: _vm.form.inventory_review, callback: function($$v) {
    _vm.$set(_vm.form, "inventory_review", $$v);
  }, expression: "form.inventory_review" } }), _vm.errors.inventory_review ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.inventory_review[0]) } }) : _vm._e()], 1)])], 2)])]), _c("div", { staticClass: "col-md-6 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Ayuda y Onboarding")])]), _c("span", { staticClass: "text-muted text-uppercase px-2 options-count" }, [_vm._v(" 4 opciones ")])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Configuración de manuales, tours y resúmenes de ayuda. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label mt-0 ms-1" }, [_vm._v(" Centro de ayuda "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Agrega la opción de Centro de Ayuda al menú de la barra superior", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_help_center } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_help_center, callback: function($$v) {
    _vm.$set(_vm.form, "enable_help_center", $$v);
  }, expression: "form.enable_help_center" } }), _vm.errors.enable_help_center ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_help_center[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label mt-0 ms-1" }, [_vm._v(" Favoritos en el menú lateral "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra u oculta la sección Favoritos arriba del menú lateral", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_sidebar_favorites, callback: function($$v) {
    _vm.$set(_vm.form, "enable_sidebar_favorites", $$v);
  }, expression: "form.enable_sidebar_favorites" } })], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label mt-0 ms-1" }, [_vm._v(" Buscador en el menú lateral "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Muestra u oculta el botón Buscar (Ctrl + K) del menú lateral", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_sidebar_search, callback: function($$v) {
    _vm.$set(_vm.form, "enable_sidebar_search", $$v);
  }, expression: "form.enable_sidebar_search" } })], 1)]), _c("div", { staticClass: "col-12" }, [_c("label", { staticClass: "control-label mt-0 ms-1" }, [_vm._v(" Resúmenes Contextuales (Burbujas) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Habilita pequeñas burbujas que resumen la función de la pantalla actual", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_interactive_tours } }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.enable_interactive_tours, callback: function($$v) {
    _vm.$set(_vm.form, "enable_interactive_tours", $$v);
  }, expression: "form.enable_interactive_tours" } }), _vm.errors.enable_interactive_tours ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_interactive_tours[0]) } }) : _vm._e()], 1)])])])]), _c("div", { staticClass: "col-12 pb-3" }, [_c("div", { staticClass: "card-body h-100" }, [_c("div", { staticClass: "d-flex flex-column header-card border-0" }, [_c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-semibold m-0 d-flex align-items-center gap-2" }, [_c("span", { staticClass: "dot" }), _c("span", { staticClass: "text-primary text-uppercase" }, [_vm._v("Zona de Peligro")])])]), _c("div", [_c("span", { staticClass: "text-muted" }, [_vm._v(" Acciones destructivas e irreversibles. Úsalas únicamente cuando estés totalmente seguro. ")])])]), _c("div", { staticClass: "row mx-0 adv-conf-container" }, [_c("div", { staticClass: "bg-danger-light p-2 coverage-config-message mt-2" }, [_c("span", { staticClass: "text-danger" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-alert-triangle me-1", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]), _vm._v(" Estas acciones eliminan datos de forma permanente y no se pueden deshacer. Asegúrate de tener un respaldo antes de ejecutarlas. ")])]), _c("div", { staticClass: "col-12 d-flex gap-2" }, [_c("tenant-options-form"), _c("tenant-options-form-item")], 1)])])])])])], 1), _c("terms-condition", { attrs: { "form": _vm.form, "showClose": false, "showDialog": _vm.showDialogTermsCondition }, on: { "update:showDialog": function($event) {
    _vm.showDialogTermsCondition = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogTermsCondition = $event;
  } } }), _c("terms-condition-sale", { attrs: { "form": _vm.form, "showClose": false, "showDialog": _vm.showDialogTermsConditionSales }, on: { "update:showDialog": function($event) {
    _vm.showDialogTermsConditionSales = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogTermsConditionSales = $event;
  } } }), _c("legend-footer-sale", { attrs: { "form": _vm.form, "showClose": false, "showDialog": _vm.showDialogLegendFooterSales }, on: { "update:showDialog": function($event) {
    _vm.showDialogLegendFooterSales = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLegendFooterSales = $event;
  } } }), _c("allowance-charge", { attrs: { "form": _vm.form, "showClose": false, "showDialog": _vm.showDialogAllowanceCharge }, on: { "update:showDialog": function($event) {
    _vm.showDialogAllowanceCharge = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAllowanceCharge = $event;
  } } }), _c("pdf-footer-images", { attrs: { "showDialog": _vm.showDialogPdfFooterImages }, on: { "update:showDialog": function($event) {
    _vm.showDialogPdfFooterImages = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPdfFooterImages = $event;
  } } }), _c("price-labels-manager", { attrs: { "showDialog": _vm.showDialogPriceLabels, "configuration": _vm.form }, on: { "update:showDialog": function($event) {
    _vm.showDialogPriceLabels = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPriceLabels = $event;
  }, "labels-updated": _vm.loadConfiguration } })], 1)]], 2);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Avanzado")])])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "advanced-search-copy" }, [_c("span", { staticClass: "advanced-search-icon" }, [_c("i", { staticClass: "fas fa-search", attrs: { "aria-hidden": "true" } })]), _c("div", [_c("strong", [_vm._v("Buscar configuraciones")]), _c("small", { staticClass: "text-muted" }, [_vm._v("Filtra por nombre, descripción o términos relacionados.")])])]);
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
const form = __component__.exports;
export {
  form as default
};
