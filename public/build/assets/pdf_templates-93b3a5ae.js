import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const pdf_templates_vue_vue_type_style_index_0_scoped_73b8ff2c_lang = "";
const pdf_templates_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  props: [
    "path_image",
    "typeUser",
    "establishmentId",
    "establishments"
  ],
  data() {
    return {
      zoomed: false,
      zoomPosition: { x: 50, y: 50 },
      loading_submit: false,
      resource: "configurations",
      errors: {},
      form: {},
      formatos: [],
      path: location,
      modalImage: false,
      modalColumns: false,
      template: {
        name: "",
        urls: {}
      },
      columns: {
        codigo: true,
        descripcion: true,
        cantidad: true,
        unidad: true,
        serie: false,
        modelo: false,
        marca: false,
        lote: false,
        fecha_vencimiento: false,
        precio_unitario: true,
        descuento: true,
        total: true,
        tipo_persona: false,
        peso_total: false,
        nro_producto: true
      }
    };
  },
  async created() {
    try {
      await this.$http.all([
        this.$http.get(`/${this.resource}/templates/ticket/refresh`),
        this.$http.get(`/${this.resource}/addSeeder`)
      ]);
    } catch (e) {
      console.error(e);
    }
    await this.getFormats();
    this.selectCurrentEstablishment();
  },
  methods: {
    getFormats() {
      return this.$http.get(`/${this.resource}/getFormats`).then((response) => {
        if (response.data !== "") {
          this.formatos = (response.data.formats || []).filter((f) => f.name !== "nrus");
        }
      });
    },
    selectCurrentEstablishment() {
      let current = null;
      if (this.establishmentId) {
        current = _.find(this.establishments, { "id": this.establishmentId });
      }
      if (!current && this.establishments.length) {
        current = this.establishments[0];
      }
      if (current) {
        this.form = {
          ...this.form,
          establishment_id: current.id,
          current_format: current.template_pdf
        };
        if (current.template_pdf === "Plantilla_personalizable") {
          this.loadColumnsConfigFromServer(current.id);
        }
      }
    },
    changeFormat(value) {
      this.modalImage = false;
      this.form = {
        formats: value,
        establishment: this.form.establishment_id
      };
      this.$http.post(`/${this.resource}/changeFormat`, this.form).then((response) => {
        this.$message.success(response.data.message);
        location.reload();
      });
    },
    changeEstablishment() {
      var establishment = this.form.establishment_id;
      var selected = _.filter(this.establishments, { "id": establishment })[0];
      this.form.current_format = selected.template_pdf;
      if (selected.template_pdf === "Plantilla_personalizable") {
        this.loadColumnsConfigFromServer(establishment);
      }
    },
    addSeeder() {
      this.$http.all([
        this.$http.get(`/${this.resource}/templates/ticket/refresh`),
        this.$http.get(`/${this.resource}/addSeeder`)
      ]).then(
        this.$http.spread((...responses) => {
          this.$message.success(responses[0].data.message);
          this.$message.success(responses[1].data.message);
          location.reload();
        })
      );
    },
    viewImage(template) {
      this.template = template;
      this.modalImage = true;
    },
    viewModalImage(name) {
      this.template = this.formatos.filter((template) => template.name == name)[0];
      this.modalImage = true;
    },
    openColumnsDialog(template) {
      this.template = template;
      this.loadColumnsConfigFromServer(this.form.establishment_id);
      this.modalColumns = true;
    },
    loadColumnsConfigFromServer(establishmentId) {
      if (!establishmentId)
        return;
      this.$http.get(`/${this.resource}/getColumnsConfig`, {
        params: { establishment_id: establishmentId }
      }).then((response) => {
        if (response.data.success && response.data.data) {
          this.columns = response.data.data;
        }
      }).catch((error) => {
        console.error("Error al cargar configuración:", error);
      });
    },
    saveColumnsConfig() {
      if (!this.form.establishment_id) {
        this.$message.warning("Debe seleccionar un establecimiento primero");
        return;
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/saveColumnsConfig`, {
        establishment: this.form.establishment_id,
        columns: this.columns
      }).then((response) => {
        this.$message.success("Configuración de columnas guardada exitosamente");
        this.modalColumns = false;
      }).catch((error) => {
        this.$message.error("Error al guardar la configuración");
        console.error(error);
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.addSeeder } }, [_c("i", { staticClass: "el-icon-refresh" }), _vm._v(" Actualizar listado ")])])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body pb-5" }, [_vm._m(2), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { on: { "change": function($event) {
    return _vm.changeEstablishment();
  } }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Plantilla actual")]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.form.current_format, callback: function($$v) {
    _vm.$set(_vm.form, "current_format", $$v);
  }, expression: "form.current_format" } }), _vm.form.current_format ? _c("small", { staticStyle: { "cursor": "pointer" } }) : _vm._e()], 1)]), _vm.form.establishment_id ? _c("div", { staticClass: "row justify-content-center" }, _vm._l(_vm.formatos, function(template) {
    return _c("div", { staticClass: "pdf-template-content my-2 m-2 mt-4 col-sm-12 col-md-6 col-lg-4 col-xl-3" }, [_c("el-card", { staticClass: "el-card-template", class: ["pdf-template-border", { "active-border": _vm.form.current_format === template.name }], staticStyle: { "height": "99% !important" }, attrs: { "id": template.id, "body-style": { padding: "0px" } } }, [_c("a", { staticClass: "image-direccion", on: { "click": function($event) {
      return _vm.viewImage(template);
    } } }, [_c("img", { staticClass: "image img-template", staticStyle: { "width": "100%" }, attrs: { "src": _vm.path.origin + "/" + template.urls.invoice } })]), _c("div", { staticStyle: { "padding": "14px", "border-top": "2px solid #f7f8fa" } }, [_c("span", { staticClass: "text-bold" }, [_vm._v("Plantilla: ")]), _c("span", { staticClass: "text-center" }, [_vm._v(_vm._s(template.name))]), _vm.form.establishment_id ? _c("div", { staticClass: "bottom clearfix text-end d-flex gap-1" }, [template.name === "Plantilla_personalizable" ? _c("el-button", { staticClass: "col-2 position-relative d-flex align-items-center justify-content-center p-0", attrs: { "type": "info", "size": "small" }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.openColumnsDialog(template);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })])]) : _vm._e(), _c("el-radio", { staticClass: "m-0", class: [
      "radio-button",
      _vm.form.current_format === template.name ? "active-button" : "",
      template.name === "Plantilla_personalizable" ? "col-10" : "col-12"
    ], attrs: { "label": template.name }, on: { "change": function($event) {
      return _vm.changeFormat(template.name);
    } }, model: { value: _vm.form.current_format, callback: function($$v) {
      _vm.$set(_vm.form, "current_format", $$v);
    }, expression: "form.current_format" } }, [_vm.form.current_format == template.name ? _c("span", [_vm._v("Plantilla activa")]) : _c("span", [_vm._v("Activar plantilla")])])], 1) : _vm._e()]), _c("i", { staticClass: "fas fa-search-plus icon-overlay", on: { "click": function($event) {
      return _vm.viewImage(template);
    } } })])], 1);
  }), 0) : _vm._e()])]), _c("el-dialog", { attrs: { "visible": _vm.modalImage, "width": "100" }, on: { "update:visible": function($event) {
    _vm.modalImage = $event;
  } } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-start", staticStyle: { "margin-top": "-30px !important" } }, [_c("h4", { staticClass: "text-bold" }, [_vm._v("Plantilla:")]), _c("span", { staticClass: "text-center ms-2", staticStyle: { "font-size": "16px" } }, [_vm._v(_vm._s(_vm.template.name))])]), _c("span", [_c("div", { staticClass: "block" }, [_c("el-carousel", { attrs: { "arrow": "always", "interval": 1e4, "height": "550px" } }, [_c("div", { staticClass: "bg-light img-scroll text-center", staticStyle: { "overflow": "auto" } }, [_c("img", { staticClass: "image zoomable-image w-90 h-auto", attrs: { "src": _vm.path.origin + "/" + _vm.template.urls.invoice } })])])], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    _vm.modalImage = false;
  } } }, [_vm._v("Cerrar")]), _vm.form.establishment_id ? _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    return _vm.changeFormat(_vm.template.name);
  } } }, [_vm._v("Activar")]) : _vm._e()], 1)]), _c("el-dialog", { staticClass: "dialog-config", attrs: { "title": "Configurar columnas del documento", "visible": _vm.modalColumns }, on: { "update:visible": function($event) {
    _vm.modalColumns = $event;
  } } }, [_c("div", { staticClass: "columns-config" }, [_c("p", { staticClass: "mb-3" }, [_vm._v("Selecciona las columnas que deseas mostrar en el documento:")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-6 mb-2" }, [_c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.codigo, callback: function($$v) {
    _vm.$set(_vm.columns, "codigo", $$v);
  }, expression: "columns.codigo" } }, [_vm._v("Código")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.cantidad, callback: function($$v) {
    _vm.$set(_vm.columns, "cantidad", $$v);
  }, expression: "columns.cantidad" } }, [_vm._v("Cantidad")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.unidad, callback: function($$v) {
    _vm.$set(_vm.columns, "unidad", $$v);
  }, expression: "columns.unidad" } }, [_vm._v("Unidad")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.descripcion, callback: function($$v) {
    _vm.$set(_vm.columns, "descripcion", $$v);
  }, expression: "columns.descripcion" } }, [_vm._v("Descripción")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.serie, callback: function($$v) {
    _vm.$set(_vm.columns, "serie", $$v);
  }, expression: "columns.serie" } }, [_vm._v("Serie")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.modelo, callback: function($$v) {
    _vm.$set(_vm.columns, "modelo", $$v);
  }, expression: "columns.modelo" } }, [_vm._v("Modelo")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.marca, callback: function($$v) {
    _vm.$set(_vm.columns, "marca", $$v);
  }, expression: "columns.marca" } }, [_vm._v("Marca")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.lote, callback: function($$v) {
    _vm.$set(_vm.columns, "lote", $$v);
  }, expression: "columns.lote" } }, [_vm._v("Lote")])], 1)]), _c("div", { staticClass: "col-12 col-md-6 mb-2" }, [_c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.fecha_vencimiento, callback: function($$v) {
    _vm.$set(_vm.columns, "fecha_vencimiento", $$v);
  }, expression: "columns.fecha_vencimiento" } }, [_vm._v("Fecha de venc.")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.precio_unitario, callback: function($$v) {
    _vm.$set(_vm.columns, "precio_unitario", $$v);
  }, expression: "columns.precio_unitario" } }, [_vm._v("Precio Unitario")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.descuento, callback: function($$v) {
    _vm.$set(_vm.columns, "descuento", $$v);
  }, expression: "columns.descuento" } }, [_vm._v("Descuento")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.total, callback: function($$v) {
    _vm.$set(_vm.columns, "total", $$v);
  }, expression: "columns.total" } }, [_vm._v("Total")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.tipo_persona, callback: function($$v) {
    _vm.$set(_vm.columns, "tipo_persona", $$v);
  }, expression: "columns.tipo_persona" } }, [_vm._v("Tipo de persona")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.peso_total, callback: function($$v) {
    _vm.$set(_vm.columns, "peso_total", $$v);
  }, expression: "columns.peso_total" } }, [_vm._v("Peso total")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.peso_total, callback: function($$v) {
    _vm.$set(_vm.columns, "peso_total", $$v);
  }, expression: "columns.peso_total" } }, [_vm._v("Peso total")])], 1), _c("div", { staticClass: "column-item" }, [_c("el-checkbox", { model: { value: _vm.columns.nro_producto, callback: function($$v) {
    _vm.$set(_vm.columns, "nro_producto", $$v);
  }, expression: "columns.nro_producto" } }, [_vm._v("N° de productos")])], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    _vm.modalColumns = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": _vm.saveColumnsConfig } }, [_vm._v("Guardar configuración")])], 1)])], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Plantilla PDF")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h5", [_c("i", { staticClass: "fa fa-info-circle" }), _vm._v(" Seleccione un sucursal para ver su plantilla")]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "73b8ff2c",
  null,
  null
);
const pdf_templates = __component__.exports;
export {
  pdf_templates as default
};
