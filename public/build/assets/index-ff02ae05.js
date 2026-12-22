import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const index_vue_vue_type_style_index_0_scoped_6da873ea_lang = "";
const _sfc_main = {
  data() {
    return {
      reminders: [],
      form: {
        before_day_creation_suscription_order: 1
      },
      errors: {},
      loading: false,
      loading_submit: false,
      resource: "/full-suscription"
    };
  },
  created() {
    this.loadConfiguration();
    this.getRecords();
  },
  methods: {
    getRecords() {
      this.$http.get(`${this.resource}/payment-reminders/records`).then((response) => {
        this.reminders = response.data.map((r) => ({
          id: r.id,
          channel: r.shipping_medium,
          timingType: r.reminder_type,
          days: r.reminder_days,
          time: r.reminder_time
        }));
      });
    },
    channelIcon(channel) {
      const icons = {
        email: "far fa-envelope text-secondary",
        whatsapp: "fab fa-whatsapp text-success",
        sms: "fas fa-comment text-primary"
      };
      return icons[channel] || "far fa-bell text-muted";
    },
    addReminder() {
      this.reminders.push({ id: null, channel: "email", timingType: "before", days: 1, time: "09:00" });
    },
    async removeReminder(index2) {
      const id = this.reminders[index2].id;
      if (!id) {
        this.reminders.splice(index2, 1);
        return;
      }
      await this.$http.delete(`${this.resource}/payment-reminders/${id}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getRecords();
        }
      });
    },
    updateTimingType(id, value) {
      const reminder = this.reminders.find((r) => r.id === id);
      if (!reminder)
        return;
      this.$set(reminder, "timingType", value);
      if (value === "same_day")
        this.$set(reminder, "days", 0);
      else if (reminder.days === 0)
        this.$set(reminder, "days", 1);
    },
    discardChanges() {
      this.reminders = [];
    },
    loadConfiguration() {
      this.$http.get(`${this.resource}/payment-reminders/configuration`).then((response) => {
        this.form.before_day_creation_suscription_order = response.data.before_day_creation_suscription_order;
      });
    },
    saveConfiguration() {
      this.loading = true;
      const reminders = this.reminders.map((r) => ({
        id: r.id,
        shipping_medium: r.channel,
        reminder_type: r.timingType,
        reminder_days: r.days,
        reminder_time: r.time
      }));
      if (reminders.length === 0) {
        this.loading = false;
        this.$message.info("No hay cambios para guardar");
        return;
      }
      this.$http.post(`${this.resource}/payment-reminders`, { reminders }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getRecords();
        }
      }).catch((error) => {
        var _a;
        if (((_a = error.response) == null ? void 0 : _a.status) === 422) {
          const first = Object.values(this.validationErrors(error.response.data))[0];
          this.$message.error(first && first[0] || "Revisa los datos de los recordatorios");
        } else {
          this.$message.error("Ocurrió un error al guardar los recordatorios");
        }
      }).finally(() => {
        this.loading = false;
      });
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`${this.resource}/payment-reminders/save-configuration`, {
        before_day_creation_suscription_order: this.form.before_day_creation_suscription_order
      }).then((response) => {
        if (response.data.success)
          this.$message.success(response.data.message);
      }).catch((error) => {
        var _a;
        if (((_a = error.response) == null ? void 0 : _a.status) === 422) {
          this.errors = this.validationErrors(error.response.data);
        } else {
          this.$message.error("Ocurrió un error al guardar la configuración");
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    // Errores de validación según cómo los devuelva el servidor: en "errors", en "message"
    // ({campo: [...]}) o, en las peticiones del panel, el propio objeto {campo: [...]}
    validationErrors(data) {
      if (!data || typeof data !== "object")
        return {};
      if (data.errors)
        return data.errors;
      if (data.message && typeof data.message === "object")
        return data.message;
      const errors = {};
      Object.keys(data).forEach((key) => {
        if (Array.isArray(data[key]))
          errors[key] = data[key];
      });
      return errors;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/full-suscription/payment-reminders" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-bell", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" } }), _c("path", { attrs: { "d": "M9 17v1a3 3 0 0 0 6 0v-1" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" })]), _c("div", { staticClass: "tab-content tab-content-default" }, [_c("div", { staticClass: "row invoice" }, [_c("div", { staticClass: "col-12 mb-3" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": _vm.errors.before_day_creation_suscription_order } }, [_c("label", { staticClass: "control-label font-weight-semibold mb-1 h6" }, [_vm._v(" Días de anticipación para crear la orden ")]), _c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Cuántos días antes del vencimiento se genera automáticamente la orden de pago. ")]), _c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [_c("el-input", { staticStyle: { "width": "240px" }, attrs: { "placeholder": "Ej: 3", "type": "number", "min": "1" }, model: { value: _vm.form.before_day_creation_suscription_order, callback: function($$v) {
    _vm.$set(_vm.form, "before_day_creation_suscription_order", $$v);
  }, expression: "form.before_day_creation_suscription_order" } }), _c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v(" Guardar ")])], 1), _vm.errors.before_day_creation_suscription_order ? _c("small", { staticClass: "invalid-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.before_day_creation_suscription_order[0]) } }) : _vm._e()])]), _c("div", { staticClass: "col-12 mb-3" }, [_vm._m(1), _c("div", {}, [_vm.reminders.length > 0 ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table mb-1" }, [_vm._m(2), _c("tbody", _vm._l(_vm.reminders, function(row, index2) {
    return _c("tr", { key: index2, staticClass: "table-titles-default" }, [_c("td", { staticClass: "text-center" }, [_c("span", { staticClass: "row-number" }, [_vm._v(_vm._s(index2 + 1))])]), _c("td", [_c("div", { staticClass: "input-group input-group-sm" }, [_c("el-select", { staticStyle: { "flex": "1", "min-width": "0" }, attrs: { "size": "small" }, model: { value: row.channel, callback: function($$v) {
      _vm.$set(row, "channel", $$v);
    }, expression: "row.channel" } }, [_c("el-option", { attrs: { "value": "email", "label": "Correo" } }), _c("el-option", { attrs: { "value": "whatsapp", "label": "WhatsApp" } })], 1)], 1)]), _c("td", { staticClass: "text-center" }, [row.timingType !== "same_day" ? _c("el-input", { attrs: { "type": "number", "min": "1", "max": "365", "size": "small" }, model: { value: row.days, callback: function($$v) {
      _vm.$set(row, "days", $$v);
    }, expression: "row.days" } }) : _c("el-input", { attrs: { "value": "—", "size": "small", "disabled": "" } })], 1), _c("td", [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small" }, model: { value: row.timingType, callback: function($$v) {
      _vm.$set(row, "timingType", $$v);
    }, expression: "row.timingType" } }, [_c("el-option", { attrs: { "value": "before", "label": "Días antes de vencer" } }), _c("el-option", { attrs: { "value": "same_day", "label": "El mismo día del vencimiento" } }), _c("el-option", { attrs: { "value": "after", "label": "Días después de vencer" } })], 1)], 1), _c("td", { staticClass: "text-center" }, [_c("el-input", { attrs: { "type": "time", "size": "small" }, model: { value: row.time, callback: function($$v) {
      _vm.$set(row, "time", $$v);
    }, expression: "row.time" } })], 1), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-sm btn-link text-danger p-0", attrs: { "title": "Eliminar" }, on: { "click": function($event) {
      return _vm.removeReminder(index2);
    } } }, [_c("i", { staticClass: "fas fa-trash-alt" })])])]);
  }), 0)])]) : _vm._e(), _c("div", { staticClass: "pt-2" }, [_c("button", { staticClass: "btn btn-outline-secondary w-100 py-2", staticStyle: { "border-style": "dashed" }, on: { "click": _vm.addReminder } }, [_c("i", { staticClass: "fas fa-plus mr-2" }), _vm._v(" Añadir regla ")])])])]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "d-flex justify-content-end align-items-center" }, [_c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.loading }, on: { "click": _vm.saveConfiguration } }, [_vm._v(" " + _vm._s(_vm.loading ? "Guardando..." : "Guardar configuración") + " ")])], 1)])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Recordatorios de Pago")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex justify-content-start align-items-center" }, [_c("div", [_c("span", { staticClass: "control-label font-weight-semibold mb-1 h6" }, [_vm._v("Programación de notificaciones automáticas")]), _c("p", { staticClass: "text-muted mb-0", staticStyle: { "font-weight": "normal" } }, [_vm._v(" Configura reglas para enviar recordatorios automáticos a tus clientes antes o después del vencimiento de su pago. ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", { staticClass: "table-titles-default" }, [_c("th", { staticClass: "text-center", staticStyle: { "width": "10px" } }, [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold", staticStyle: { "width": "200px" } }, [_vm._v("Canal")]), _c("th", { staticClass: "text-center font-weight-bold", staticStyle: { "width": "90px" } }, [_vm._v("Días")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Momento de envío")]), _c("th", { staticClass: "text-center font-weight-bold", staticStyle: { "width": "130px" } }, [_vm._v("Hora")]), _c("th", { staticStyle: { "width": "55px" } })])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "6da873ea",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
