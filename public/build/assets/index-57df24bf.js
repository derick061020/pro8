import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const form_vue_vue_type_style_index_0_scoped_72d3c6f4_lang = "";
const _sfc_main$2 = {
  props: {
    showDialog: Boolean
  },
  data() {
    return {
      loading_submit: false,
      titleDialog: "Nuevo webhook",
      errors: {},
      availableEvents: [],
      form_data: {
        id: null,
        name: "",
        url: "",
        events: []
      }
    };
  },
  created() {
    this.$root.$refs.WebhookForm = this;
    this.getAvailableEvents();
  },
  methods: {
    getAvailableEvents() {
      this.$http.get("/configurations/webhooks/events").then((response) => {
        this.availableEvents = response.data.data;
      });
    },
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
        url: "",
        events: []
      };
      this.titleDialog = "Nuevo webhook";
      this.errors = {};
    },
    edit(row) {
      this.form_data = {
        id: row.id,
        name: row.name,
        url: row.url,
        events: [...row.events]
      };
      this.titleDialog = "Editar webhook";
      this.$emit("update:showDialog", true);
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      const isNew = !this.form_data.id;
      this.$http.post("/configurations/webhooks/store", this.form_data).then((response) => {
        this.$message.success(response.data.message);
        this.loading_submit = false;
        this.close();
        this.$emit("reload-data");
        if (isNew && response.data.secret) {
          this.$emit("created-secret", response.data.secret);
        }
      }).catch((error) => {
        this.loading_submit = false;
        if (error.response && error.response.data && error.response.data.errors) {
          this.errors = error.response.data.errors;
          this.$message.error("Por favor verifica los errores en el formulario");
        } else {
          this.$message.error("Error al guardar el webhook");
        }
      });
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "600px" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "Ej: Mi ERP, n8n producción..." }, model: { value: _vm.form_data.name, callback: function($$v) {
    _vm.$set(_vm.form_data, "name", $$v);
  }, expression: "form_data.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL de destino "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "https://midominio.com/webhooks/facturacion" }, model: { value: _vm.form_data.url, callback: function($$v) {
    _vm.$set(_vm.form_data, "url", $$v);
  }, expression: "form_data.url" } }), _c("small", { staticClass: "form-text text-muted" }, [_vm._v(" Recibirá un POST con JSON por cada evento seleccionado. Se recomienda HTTPS. ")]), _vm.errors.url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.url[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.events } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Eventos a escuchar "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-checkbox-group", { staticClass: "events-group", model: { value: _vm.form_data.events, callback: function($$v) {
    _vm.$set(_vm.form_data, "events", $$v);
  }, expression: "form_data.events" } }, _vm._l(_vm.availableEvents, function(event) {
    return _c("el-checkbox", { key: event.value, attrs: { "label": event.value } }, [_vm._v(" " + _vm._s(event.label) + " "), _c("code", [_vm._v(_vm._s(event.value))])]);
  }), 1), _vm.errors.events ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.events[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("button", { staticClass: "btn btn-sm btn-secondary", attrs: { "disabled": _vm.loading_submit, "type": "button" }, on: { "click": _vm.close } }, [_vm._v(" Cancelar ")]), _c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "disabled": _vm.loading_submit, "type": "submit", "form": "dialog-form-" + _vm._uid } }, [_vm._v(" " + _vm._s(_vm.loading_submit ? "Guardando..." : "Guardar") + " ")])])]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "72d3c6f4",
  null,
  null
);
const WebhookForm = __component__$2.exports;
const deliveries_vue_vue_type_style_index_0_scoped_68b493af_lang = "";
const _sfc_main$1 = {
  name: "WebhookDeliveries",
  props: {
    subscriptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      loading: false,
      records: [],
      current_page: 1,
      per_page: 20,
      total: 0,
      filters: {
        subscription_id: null,
        status: null
      },
      showDetailDialog: false,
      detail: null
    };
  },
  mounted() {
    this.getRecords();
  },
  methods: {
    getRecords(page) {
      if (page) {
        this.current_page = page;
      }
      this.loading = true;
      this.$http.post("/configurations/webhooks/deliveries/records", {
        page: this.current_page,
        subscription_id: this.filters.subscription_id,
        status: this.filters.status
      }).then((response) => {
        this.records = response.data.data;
        this.current_page = response.data.current_page;
        this.per_page = response.data.per_page;
        this.total = response.data.total;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
      });
    },
    handleCurrentChange(page) {
      this.current_page = page;
      this.getRecords();
    },
    clickDetail(row) {
      this.detail = row;
      this.showDetailDialog = true;
    },
    clickResend(id) {
      this.$http.post(`/configurations/webhooks/deliveries/${id}/resend`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
        this.getRecords();
      }).catch(() => {
        this.$message.error("Error al reenviar la entrega");
      });
    },
    formatJson(payload) {
      try {
        return JSON.stringify(payload, null, 2);
      } catch (e) {
        return payload;
      }
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "row mb-3 filters-row" }, [_c("div", { staticClass: "col-md-4" }, [_c("el-select", { attrs: { "placeholder": "Todas las suscripciones", "clearable": "" }, on: { "change": function($event) {
    return _vm.getRecords(1);
  } }, model: { value: _vm.filters.subscription_id, callback: function($$v) {
    _vm.$set(_vm.filters, "subscription_id", $$v);
  }, expression: "filters.subscription_id" } }, _vm._l(_vm.subscriptions, function(sub) {
    return _c("el-option", { key: sub.id, attrs: { "label": sub.name, "value": sub.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-3" }, [_c("el-select", { attrs: { "placeholder": "Todos los estados", "clearable": "" }, on: { "change": function($event) {
    return _vm.getRecords(1);
  } }, model: { value: _vm.filters.status, callback: function($$v) {
    _vm.$set(_vm.filters, "status", $$v);
  }, expression: "filters.status" } }, [_c("el-option", { attrs: { "label": "Exitoso", "value": "success" } }), _c("el-option", { attrs: { "label": "Pendiente", "value": "pending" } }), _c("el-option", { attrs: { "label": "Fallido", "value": "failed" } })], 1)], 1), _c("div", { staticClass: "col-md-3" }, [_c("button", { staticClass: "btn btn-sm btn-secondary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getRecords();
  } } }, [_c("i", { staticClass: "fa fa-refresh" }), _vm._v(" Actualizar ")])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover" }, [_vm._m(0), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.created_at))]), _c("td", [_c("code", [_vm._v(_vm._s(row.event))])]), _c("td", [_vm._v(_vm._s(row.subscription_name))]), _c("td", [row.status === "success" ? _c("el-tag", { attrs: { "size": "mini", "type": "success" } }, [_vm._v("Exitoso")]) : row.status === "failed" ? _c("el-tag", { attrs: { "size": "mini", "type": "danger" } }, [_vm._v("Fallido")]) : _c("el-tag", { attrs: { "size": "mini", "type": "warning" } }, [_vm._v("Pendiente")])], 1), _c("td", [_vm._v(_vm._s(row.attempts))]), _c("td", [_vm._v(_vm._s(row.response_code || "-"))]), _c("td", [_c("div", { staticClass: "btn-group", attrs: { "role": "group" } }, [_c("button", { staticClass: "btn btn-sm btn-info", attrs: { "type": "button", "title": "Ver detalle" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDetail(row);
    } } }, [_c("i", { staticClass: "fa fa-eye" })]), _c("button", { staticClass: "btn btn-sm btn-warning", attrs: { "type": "button", "title": "Reenviar", "disabled": row.status === "pending" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickResend(row.id);
    } } }, [_c("i", { staticClass: "fa fa-paper-plane" })])])])]);
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "7" } }, [_vm._v(" No hay entregas registradas ")])]) : _vm._e()], 2)])]), _vm.total > 0 ? _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.current_page, "page-size": _vm.per_page, "total": _vm.total, "layout": "total, prev, pager, next" }, on: { "current-change": _vm.handleCurrentChange } })], 1) : _vm._e(), _c("el-dialog", { attrs: { "title": "Detalle de la entrega", "visible": _vm.showDetailDialog, "width": "700px" }, on: { "update:visible": function($event) {
    _vm.showDetailDialog = $event;
  } } }, [_vm.detail ? [_c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("Evento:")]), _vm._v(" "), _c("code", [_vm._v(_vm._s(_vm.detail.event))])]), _c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("ID del evento:")]), _vm._v(" "), _c("code", [_vm._v(_vm._s(_vm.detail.event_id))])]), _c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("URL:")]), _vm._v(" " + _vm._s(_vm.detail.subscription_url))]), _vm.detail.sent_at ? _c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("Último envío:")]), _vm._v(" " + _vm._s(_vm.detail.sent_at))]) : _vm._e(), _vm.detail.error_message ? _c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("Error:")]), _vm._v(" " + _vm._s(_vm.detail.error_message))]) : _vm._e(), _c("label", { staticClass: "control-label mt-2" }, [_c("strong", [_vm._v("Payload enviado")])]), _c("pre", { staticClass: "payload-box" }, [_vm._v(_vm._s(_vm.formatJson(_vm.detail.payload)))]), _vm.detail.response_body ? [_c("label", { staticClass: "control-label" }, [_c("strong", [_vm._v("Respuesta del receptor (" + _vm._s(_vm.detail.response_code) + ")")])]), _c("pre", { staticClass: "payload-box" }, [_vm._v(_vm._s(_vm.detail.response_body))])] : _vm._e()] : _vm._e()], 2)], 1);
};
var _sfc_staticRenderFns$1 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Evento")]), _c("th", [_vm._v("Suscripción")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Intentos")]), _c("th", [_vm._v("Código HTTP")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "68b493af",
  null,
  null
);
const WebhookDeliveries = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_13a92136_lang = "";
const _sfc_main = {
  name: "WebhooksIndex",
  components: {
    WebhookForm,
    WebhookDeliveries
  },
  data() {
    return {
      loading_submit: false,
      showDialog: false,
      showSecretDialog: false,
      createdSecret: "",
      activeTab: "subscriptions",
      records: [],
      current_page: 1,
      per_page: 20,
      total: 0,
      last_page: 1
    };
  },
  mounted() {
    this.getRecords();
  },
  methods: {
    getRecords() {
      this.loading_submit = true;
      this.$http.post("/configurations/webhooks/records", {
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
    handleCurrentChange(page) {
      this.current_page = page;
      this.getRecords();
    },
    clickCreate() {
      this.showDialog = true;
    },
    clickEdit(row) {
      this.$root.$refs.WebhookForm.edit(row);
    },
    clickToggle(id) {
      this.$http.post(`/configurations/webhooks/toggle/${id}`).then((response) => {
        this.$message.success(response.data.message);
        this.getRecords();
      }).catch(() => {
        this.$message.error("Error al cambiar el estado del webhook");
      });
    },
    clickDelete(id) {
      this.$confirm("¿Deseas eliminar este webhook? También se eliminará su historial de entregas.", "Confirmación", {
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.$http.delete(`/configurations/webhooks/destroy/${id}`).then(() => {
          this.$message.success("Webhook eliminado con éxito");
          this.getRecords();
        });
      }).catch(() => {
      });
    },
    showSecret(secret) {
      this.createdSecret = secret;
      this.showSecretDialog = true;
    },
    copySecret() {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(this.createdSecret);
        this.$message.success("Secreto copiado al portapapeles");
      }
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-settings" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 15h-4.5a4.5 4.5 0 1 1 .81 -8.92a4 4 0 0 1 7.66 -.83a4.5 4.5 0 0 1 4.85 6.27" } }), _c("path", { attrs: { "d": "M12 19a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M15 16v-6a2 2 0 0 1 2 -2h1" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.activeTab === "subscriptions" ? _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")]) : _vm._e()])]), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Suscripciones", "name": "subscriptions" } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("URL de destino")]), _c("th", [_vm._v("Eventos")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Fallos consecutivos")]), _c("th", [_vm._v("Acciones")])])]), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "url-cell" }, [_vm._v(_vm._s(row.url))]), _c("td", _vm._l(row.event_labels, function(label) {
      return _c("el-tag", { key: label, staticClass: "me-1 mb-1", attrs: { "size": "mini" } }, [_vm._v(" " + _vm._s(label) + " ")]);
    }), 1), _c("td", [!row.is_active && row.disabled_at ? _c("el-tooltip", { attrs: { "content": "Desactivado el " + row.disabled_at, "placement": "top" } }, [_c("el-tag", { attrs: { "size": "mini", "type": "danger" } }, [_vm._v("Inactivo")])], 1) : !row.is_active ? _c("el-tag", { attrs: { "size": "mini", "type": "danger" } }, [_vm._v("Inactivo")]) : _c("el-tag", { attrs: { "size": "mini", "type": "success" } }, [_vm._v("Activo")])], 1), _c("td", [_vm._v(_vm._s(row.consecutive_failures))]), _c("td", [_c("div", { staticClass: "btn-group", attrs: { "role": "group" } }, [_c("button", { staticClass: "btn btn-sm btn-secondary", attrs: { "type": "button", "title": row.is_active ? "Desactivar" : "Activar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickToggle(row.id);
    } } }, [_c("i", { class: row.is_active ? "fa fa-pause" : "fa fa-play" })]), _c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickEdit(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])])]);
  }), _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "6" } }, [_vm._v(" No hay webhooks registrados ")])]) : _vm._e()], 2)])]), _vm.total > 0 ? _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.current_page, "page-size": _vm.per_page, "total": _vm.total, "layout": "total, prev, pager, next" }, on: { "current-change": _vm.handleCurrentChange } })], 1) : _vm._e()]), _c("el-tab-pane", { attrs: { "label": "Entregas", "name": "deliveries", "lazy": "" } }, [_c("webhook-deliveries", { attrs: { "subscriptions": _vm.records } })], 1)], 1)], 1)]), _c("webhook-form", { attrs: { "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "reload-data": _vm.getRecords, "created-secret": _vm.showSecret } }), _c("el-dialog", { attrs: { "title": "Secreto del webhook", "visible": _vm.showSecretDialog, "width": "560px" }, on: { "update:visible": function($event) {
    _vm.showSecretDialog = $event;
  } } }, [_c("p", { staticClass: "mb-2" }, [_vm._v(" Guarda este secreto: se usa para verificar la firma "), _c("code", [_vm._v("X-Webhook-Signature")]), _vm._v(" de cada envío y "), _c("strong", [_vm._v("no se volverá a mostrar completo")]), _vm._v(". ")]), _c("el-input", { attrs: { "value": _vm.createdSecret, "readonly": "" } }, [_c("template", { slot: "append" }, [_c("el-button", { on: { "click": _vm.copySecret } }, [_vm._v("Copiar")])], 1)], 2), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    _vm.showSecretDialog = false;
  } } }, [_vm._v("Entendido")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Webhooks")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "13a92136",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
