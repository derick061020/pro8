import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: ["showDialog"],
  data() {
    return {
      loading_submit: false,
      execution_time: null,
      titleDialog: "Nueva tarea",
      resource: "tasks",
      errors: {},
      commnads: [],
      form: {},
      commandDescriptions: {
        "AccountLedgerFillCommand": "Rellenar datos para Información de libro de cuentas",
        "BackupDatabase": "Backup de la base de datos (individual o por completo)",
        "BackupFiles": "Obtener los archivos generados dentro del sistema en un zip (individual por completo)",
        "ChangePass": "Cambiar contraseñas de los tenants",
        "ChangelogGen": "Generar changelog",
        "ConsultVoidedDocumentsCommand": "Consultar todos los documentos anulados",
        "DemoBackupDatabase": "Backup de la demo",
        "DemoRestoreBackupDatabase": "Restaurar los datos de la demo",
        "DemoRestoreTemporaryBackupDatabase": "Restaurar backup temporal de demo",
        "DispatchQueryCommand": "Consultar guías",
        "DispatchSendCommand": "Enviar guías a SUNAT",
        "QueryAllServerCommand": "Consultar documentos a otro URL si tienes activado el modo offline",
        "RecurrencySaleNoteCommand": "Recrear nota de ventas con recurrencia",
        "RegularizeWeightedAverageCostCommand": "Regularizar costo ponderado de los productos",
        "RestoreDatabase": "Restaurar base de datos demo de un archivo SQL",
        "SendAllServerCommand": "Enviar los documentos hacia el servidor offline",
        "SendAllSunatCommand": "Enviar a SUNAT facturas",
        "StatusServerCommand": "Guardar data respecto a datos del servidor",
        "SummaryQueryCommand": "Consulta de resúmenes a SUNAT",
        "SummarySendCommand": "Envío de resúmenes a SUNAT",
        "UpdateTextFilterToItemsCommand": "Actualización de filtros de los productos",
        "ValidateDocumentsCommand": "Consultar el estado de los documentos",
        "TenantCommand": "Ejecutar tareas programadas de los tenants"
      }
    };
  },
  created() {
    this.$http.post(`/${this.resource}/commands`).then((response) => {
      this.commnads = response.data;
    }).catch((error) => {
      console.log(error);
    }).then(() => {
    });
  },
  methods: {
    getCommandDescription(commandName) {
      return this.commandDescriptions[commandName] || commandName;
    },
    setTime(timePicker) {
      this.form.execution_time = `${moment(timePicker).format("HH:mm")}:00`;
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.close();
          this.form.class = null;
          this.execution_time = null;
          this.form.execution_time = null;
          this.errors = {};
          this.$emit("refresh");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.class } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tarea")]), _c("el-select", { attrs: { "dusk": "class" }, model: { value: _vm.form.class, callback: function($$v) {
    _vm.$set(_vm.form, "class", $$v);
  }, expression: "form.class" } }, _vm._l(_vm.commnads, function(option) {
    return _c("el-option", { key: option.name, attrs: { "value": option.class, "label": _vm.getCommandDescription(option.name) } });
  }), 1), _vm.errors.class ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.class[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.execution_time } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de ejecución")]), _c("el-time-picker", { attrs: { "format": "HH:mm", "placeholder": "Seleccionar", "dusk": "execution_time" }, on: { "change": _vm.setTime }, model: { value: _vm.execution_time, callback: function($$v) {
    _vm.execution_time = $$v;
  }, expression: "execution_time" } }), _vm.errors.execution_time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.execution_time[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit, "dusk": "submit" } }, [_vm.loading_submit ? [_vm._v(" Creando tarea... ")] : [_vm._v(" Guardar ")]], 2)], 1)]);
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
const form = __component__.exports;
export {
  form as default
};
