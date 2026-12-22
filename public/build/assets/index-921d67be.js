import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "app/permissions",
      errors: {},
      form: {},
      app_configuration: {},
      app_modules: [],
      loading: false,
      pos_document_types: [],
      // modulos aun no implementados en la app movil, se ocultan del dialog
      hidden_app_modules: ["order-note", "report-sales", "configuration"]
    };
  },
  computed: {
    // solo para mostrar, form.app_modules se envia completo al guardar
    visible_app_modules() {
      return _.filter(this.form.app_modules, (app_module) => !this.hidden_app_modules.includes(app_module.value));
    }
  },
  async created() {
    await this.initForm();
  },
  methods: {
    async getTables() {
      this.loading = true;
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.app_configuration = response.data.app_configuration;
        this.pos_document_types = response.data.pos_document_types;
      }).then(() => {
        this.loading = false;
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        email: null,
        app_modules: []
      };
    },
    async create() {
      await this.getTables();
      await this.getRecord();
    },
    async getRecord() {
      this.loading = true;
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = `Asignar permisos: ${this.form.name}`;
      }).then(() => {
        this.loading = false;
      });
    },
    validatePermissions() {
      const selected_modules = _.filter(this.form.app_modules, { checked: true });
      if (selected_modules.length == 0) {
        return {
          success: false,
          message: "Debe seleccionar al menos una opción"
        };
      }
      if (this.app_configuration.app_mode === "pos") {
        let selected_module = 0;
        this.pos_document_types.forEach((value) => {
          const find_selected_module = _.some(this.form.app_modules, { value, checked: true });
          if (find_selected_module)
            selected_module++;
        });
        if (selected_module === 0) {
          return {
            success: false,
            message: "Si tiene configurado el modo POS, debe habilitar al menos una opción: Factura, Boleta o Nota de venta."
          };
        }
      }
      return {
        success: true
      };
    },
    submit() {
      const validate_permissions = this.validatePermissions();
      if (!validate_permissions.success)
        return this.$message.error(validate_permissions.message);
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.close();
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("div", { staticClass: "row" }, _vm._l(_vm.visible_app_modules, function(app_module, index2) {
    return _c("div", { key: index2, staticClass: "col-md-4 mt-1 mb-1" }, [_c("el-checkbox", { attrs: { "disabled": _vm.form.locked }, model: { value: app_module.checked, callback: function($$v) {
      _vm.$set(app_module, "checked", $$v);
    }, expression: "app_module.checked" } }, [_vm._v(_vm._s(app_module.description))])], 1);
  }), 0)])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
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
const PermissionForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_682144ce_lang = "";
const _sfc_main = {
  props: ["typeUser"],
  components: { PermissionForm },
  data() {
    return {
      showDialog: false,
      resource: "users",
      recordId: null,
      records: [],
      loadingUsers: false,
      hidden_app_modules: ["order-note", "report-sales", "configuration"],
      // cantidad de permisos visibles antes de agrupar el resto en "+n más"
      visible_chips: 3,
      expanded: {}
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    getData() {
      this.loadingUsers = true;
      Promise.all([
        this.$http.get(`/${this.resource}/records`),
        this.$http.get("/app/permissions/records")
      ]).then(([users_response, permissions_response]) => {
        const permissions_by_user = _.keyBy(permissions_response.data.records, "id");
        this.records = _.map(users_response.data.data, (row) => {
          const permissions = permissions_by_user[row.id];
          return Object.assign({}, row, {
            app_modules: permissions ? permissions.app_modules : []
          });
        });
        this.expanded = {};
      }).finally(() => {
        this.loadingUsers = false;
      });
    },
    getVisiblePermissions(row) {
      return _.filter(row.app_modules, (permission) => {
        return !this.hidden_app_modules.includes(permission.value);
      });
    },
    getPermissionsToShow(row) {
      const permissions = this.getVisiblePermissions(row);
      return this.expanded[row.id] ? permissions : permissions.slice(0, this.visible_chips);
    },
    getHiddenPermissionsCount(row) {
      return this.getVisiblePermissions(row).length - this.getPermissionsToShow(row).length;
    },
    toggleExpanded(row) {
      this.$set(this.expanded, row.id, !this.expanded[row.id]);
    },
    clickShowPermissions(recordId) {
      if (recordId != 1) {
        this.recordId = recordId;
        this.showDialog = true;
      } else {
        this.$message.warning("El usuario principal tiene todos los permisos asignados, no puede modificarlos.");
      }
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "card" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingUsers, expression: "loadingUsers" }], staticClass: "card-body" }, [_c("h4", [_vm._v("Gestionar permisos")]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table permissions-table align-middle" }, [_vm._m(0), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(row.email))]), _c("td", { staticClass: "fw-bold" }, [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.type))]), _c("td", [row.id == 1 ? _c("span", { staticClass: "text-muted" }, [_vm._v("Todos")]) : _vm.getVisiblePermissions(row).length ? _c("div", { staticClass: "permission-chips" }, [_vm._l(_vm.getPermissionsToShow(row), function(permission, key) {
      return _c("span", { key, staticClass: "permission-chip" }, [_vm._v(_vm._s(permission.description))]);
    }), _vm.getHiddenPermissionsCount(row) > 0 ? _c("button", { staticClass: "permission-chip permission-chip-more", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.toggleExpanded(row);
    } } }, [_vm._v("+" + _vm._s(_vm.getHiddenPermissionsCount(row)) + " más")]) : _vm.expanded[row.id] ? _c("button", { staticClass: "permission-chip permission-chip-more", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.toggleExpanded(row);
    } } }, [_vm._v("Ver menos")]) : _vm._e()], 2) : _c("span", { staticClass: "text-muted" }, [_vm._v("Sin permisos asignados")])]), _c("td", { staticClass: "text-center" }, [row.id == 1 ? [_vm._v("—")] : row.locked || !row.active ? _c("span", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(row.locked ? "Suspendido" : "Inhabilitado") + " ")]) : [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickShowPermissions(row.id);
    } } }, [_c("i", { staticClass: "fas fa-user-lock" })])]], 2)]);
  }), 0)])])])]), _c("permission-form", { attrs: { "showDialog": _vm.showDialog, "typeUser": _vm.typeUser, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Email")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Perfil")]), _c("th", [_vm._v("Permisos asignados")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "682144ce",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
