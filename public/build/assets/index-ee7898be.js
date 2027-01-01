import { d as dropParentsWithoutChildren } from "./collapsible-modules-94891f4c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { c as columnVisibility } from "./column-visibility-8b525c63.js";
const _sfc_main$2 = {
  props: ["showDialog", "recordId", "typeUser"],
  data() {
    return {
      headers: headers_token,
      rest_day_options: [
        { id: 1, name: "Lunes" },
        { id: 2, name: "Martes" },
        { id: 3, name: "Miércoles" },
        { id: 4, name: "Jueves" },
        { id: 5, name: "Viernes" },
        { id: 6, name: "Sábado" },
        { id: 7, name: "Domingo" }
      ],
      defaultProps: {
        children: "childrens",
        label: "description"
      },
      form_zone: { add: false, name: null, id: null },
      loading_submit: false,
      titleDialog: null,
      resource: "users",
      errors: {},
      zones: [],
      form: {
        id: null,
        name: null,
        email: null,
        api_token: null,
        establishment_id: null,
        password: null,
        password_confirmation: null,
        locked: false,
        type: null,
        series_id: null,
        document_id: null,
        modules: [],
        levels: [],
        app_modules: [],
        permission_edit_cpe: false,
        recreate_documents: false,
        permission_force_send_by_summary: false,
        permission_edit_item_prices: true,
        restaurant_pin: ""
      },
      modules: [],
      // modulos aun no implementados en la app movil, se ocultan del formulario
      hidden_app_modules: ["order-note", "report-sales", "configuration"],
      app_modules_default: [],
      selectAllModules: false,
      ignoreSelectAllChange: false,
      datai: [],
      establishments: [],
      documents: [],
      series: [],
      types: [],
      // define the default value
      value: null,
      // define options
      alwaysOpen: true,
      options: [],
      activeName: "first",
      config_permission_to_edit_cpe: false,
      config_regex_password_user: false,
      identity_document_types: [],
      document_types: [],
      loading: false
    };
  },
  updated() {
  },
  computed: {
    visible_app_modules() {
      return _.filter(this.form.app_modules, (app_module) => !this.hidden_app_modules.includes(app_module.value));
    },
    isMainUserForm() {
      return this.form.id == 1;
    },
    splitModules() {
      const half = Math.ceil(this.modules.length / 2);
      return {
        left: this.modules.slice(0, half),
        right: this.modules.slice(half)
      };
    }
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.modules = response.data.modules;
      this.establishments = response.data.establishments;
      this.zones = response.data.zones;
      this.types = response.data.types;
      this.documents = response.data.documents;
      this.config_permission_to_edit_cpe = response.data.config_permission_to_edit_cpe;
      this.config_regex_password_user = response.data.config_regex_password_user;
      this.identity_document_types = response.data.identity_document_types;
      this.document_types = this.filterDocumentTypes(response.data.documents);
      this.app_modules_default = response.data.app_modules || [];
      this.getSeries();
    });
    await this.initForm();
  },
  methods: {
    onUploadSuccess(response, file, fileList) {
      if (response.success) {
        this.form.photo_filename = response.data.filename;
        this.form.photo_temp_image = response.data.temp_image;
        this.form.photo_temp_path = response.data.temp_path;
      } else {
        this.$message.error(response.message);
      }
    },
    async getSeries() {
      this.series = [];
      if (this.form.establishment_id !== null) {
        let url = `/series/records/${this.form.establishment_id}`;
        if (this.form.document_id !== null) {
          url = url + `/${this.form.document_id}`;
        }
        await this.$http.get(url).then((response) => {
          this.series = response.data.data;
        });
      }
    },
    updateToken() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/token/${this.form.id}`, {}).then((response) => {
        if (response.data.success) {
          this.form.api_token = response.data.api_token;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
        this.loading_submit = false;
      }).then(() => {
        this.loading_submit = false;
      });
    },
    FixChildrenLeft(currentObj, treeStatus) {
      this.FixChildrenGeneric(currentObj, treeStatus, "treeLeft");
    },
    FixChildrenRight(currentObj, treeStatus) {
      this.FixChildrenGeneric(currentObj, treeStatus, "treeRight");
    },
    FixChildrenGeneric(currentObj, treeStatus, treeRef) {
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParentGeneric(currentObj, treeRef);
          this.FixSameValueToChildGeneric(currentObj, true, treeRef);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChildGeneric(currentObj, false, treeRef);
          }
        }
      }
      this.dropParentsWithoutChildren(this.$refs[treeRef]);
      this.updateSelectAllState();
    },
    dropParentsWithoutChildren,
    FixSameValueToChildGeneric(treeList, isSelected, treeRef) {
      if (treeList !== void 0) {
        if (this.$refs[treeRef])
          this.$refs[treeRef].setChecked(treeList.id, isSelected);
        if (treeList.childrens !== void 0) {
          for (let i = 0; i < treeList.childrens.length; i++) {
            this.FixSameValueToChildGeneric(treeList.childrens[i], isSelected, treeRef);
          }
        }
      }
    },
    SelectParentGeneric(currentObj, treeRef) {
      if (currentObj !== void 0) {
        if (!this.$refs[treeRef])
          return;
        let currentNode = this.$refs[treeRef].getNode(currentObj);
        if (currentNode && currentNode.parent && currentNode.parent.key !== void 0) {
          this.$refs[treeRef].setChecked(currentNode.parent, true);
          this.SelectParentGeneric(currentNode.parent, treeRef);
        }
      }
    },
    getAllModuleKeys() {
      const keys = [];
      this.modules.forEach((m) => {
        if (m.id !== void 0)
          keys.push(m.id);
        if (m.childrens && m.childrens.length) {
          m.childrens.forEach((c) => {
            if (c.id !== void 0)
              keys.push(c.id);
          });
        }
      });
      return keys;
    },
    toggleSelectAllModules(value) {
      if (this.ignoreSelectAllChange)
        return;
      const keys = this.getAllModuleKeys();
      if (value) {
        if (this.$refs.treeLeft)
          this.$refs.treeLeft.setCheckedKeys(keys);
        if (this.$refs.treeRight)
          this.$refs.treeRight.setCheckedKeys(keys);
      } else {
        if (this.$refs.treeLeft)
          this.$refs.treeLeft.setCheckedKeys([]);
        if (this.$refs.treeRight)
          this.$refs.treeRight.setCheckedKeys([]);
      }
    },
    updateSelectAllState() {
      const allKeys = this.getAllModuleKeys();
      if (allKeys.length === 0) {
        this.ignoreSelectAllChange = true;
        this.selectAllModules = false;
        this.ignoreSelectAllChange = false;
        return;
      }
      const leftChecked = this.$refs.treeLeft ? this.$refs.treeLeft.getCheckedKeys() : [];
      const rightChecked = this.$refs.treeRight ? this.$refs.treeRight.getCheckedKeys() : [];
      const checkedSet = new Set(leftChecked.concat(rightChecked));
      const allSelected = allKeys.every((k) => checkedSet.has(k));
      this.ignoreSelectAllChange = true;
      this.selectAllModules = allSelected;
      this.ignoreSelectAllChange = false;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        email: null,
        api_token: null,
        establishment_id: null,
        password: null,
        password_confirmation: null,
        locked: false,
        type: null,
        series_id: null,
        document_id: null,
        modules: [],
        levels: [],
        app_modules: [],
        permission_edit_cpe: false,
        recreate_documents: false,
        create_payment: true,
        delete_payment: true,
        edit_purchase: true,
        annular_purchase: true,
        delete_purchase: true,
        identity_document_type_id: null,
        number: null,
        address: null,
        names: null,
        last_names: null,
        personal_email: null,
        corporate_email: null,
        personal_cell_phone: null,
        bot_enabled: false,
        rest_days: [],
        corporate_cell_phone: null,
        date_of_birth: null,
        contract_date: null,
        position: null,
        photo_filename: null,
        photo_temp_image: null,
        photo_temp_path: null,
        multiple_default_document_types: false,
        default_document_types: [],
        permission_force_send_by_summary: false,
        permission_edit_item_prices: true,
        restaurant_pin: ""
      };
    },
    async changeEstablishment() {
      await this.getSeries();
      await this.initDataDefaultDocumentTypes();
    },
    initDataDefaultDocumentTypes(init_series_id = true) {
      this.form.default_document_types.forEach((row) => {
        if (init_series_id)
          row.series_id = null;
        row.default_series = this.getDefaultDocumentTypeSeries(row.document_type_id);
      });
    },
    clickAddDefaultDocumentType() {
      if (!this.form.establishment_id)
        return this.$message.warning("Seleccione un sucursal para buscar las series disponibles.");
      this.form.default_document_types.push({
        document_type_id: null,
        series_id: null,
        default_series: []
      });
    },
    changeMultipleDefaultDocumentType() {
      if (this.form.multiple_default_document_types) {
        this.form.document_id = null;
        this.getSeries();
      } else {
        this.form.default_document_types = [];
      }
    },
    clickDeleteDefaultDocumentType(index2) {
      this.form.default_document_types.splice(index2, 1);
    },
    changeDefaultDocumentType(index2) {
      this.form.default_document_types[index2].series_id = null;
      const current_document_type_id = this.form.default_document_types[index2].document_type_id;
      const exist_document_type = this.getExistDocumentType(current_document_type_id, index2);
      if (exist_document_type) {
        if (["07", "08"].includes(current_document_type_id)) {
          let arr = this.form.default_document_types.filter((row) => {
            return row.document_type_id === current_document_type_id;
          });
          if (arr.length > 0 && arr.length < 3) {
            console.log({
              current: exist_document_type,
              series: this.series
            });
            this.form.default_document_types[index2].default_series = this.series.filter((el) => el.document_type_id === current_document_type_id && exist_document_type.series_id !== el.id);
            return;
          }
        }
        this.form.default_document_types[index2].document_type_id = null;
        return this.$message.warning("Ya agregó ese tipo de documento");
      }
      this.form.default_document_types[index2].default_series = this.getDefaultDocumentTypeSeries(current_document_type_id);
    },
    getExistDocumentType(current_document_type_id, index2) {
      return this.form.default_document_types.find((row, row_index) => {
        return row.document_type_id === current_document_type_id && index2 !== row_index;
      });
    },
    getDefaultDocumentTypeSeries(document_type_id) {
      return _.filter(this.series, { document_type_id });
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Usuario" : "Nuevo Usuario";
      this.loading = true;
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.form.bot_enabled = !!response.data.data.bot_enabled;
          this.$set(this.form, "rest_days", (response.data.data.rest_days || []).map(Number));
          if (!this.form.app_modules)
            this.form.app_modules = _.cloneDeep(this.app_modules_default);
          if (this.$refs.treeLeft)
            this.$refs.treeLeft.setCheckedKeys([]);
          if (this.$refs.treeRight)
            this.$refs.treeRight.setCheckedKeys([]);
          const preSelecteds = [];
          const preSelectedsModules = this.form.modules;
          const preSelectedsLevels = this.form.levels;
          this.modules.map((m) => {
            if (preSelectedsModules.includes(m.id)) {
              preSelecteds.push(m.id);
            }
            m.childrens.map((c) => {
              const idArray = c.id.split("-");
              if (preSelectedsLevels.includes(parseInt(idArray[1]))) {
                preSelecteds.push(c.id);
              }
            });
          });
          setTimeout(() => {
            if (this.$refs.treeLeft)
              this.$refs.treeLeft.setCheckedKeys(preSelecteds);
            if (this.$refs.treeRight)
              this.$refs.treeRight.setCheckedKeys(preSelecteds);
            this.dropParentsWithoutChildren(this.$refs.treeLeft);
            this.dropParentsWithoutChildren(this.$refs.treeRight);
          }, 1e3);
        });
        await this.getSeries();
        await this.initDataDefaultDocumentTypes(false);
      } else {
        await this.$http.get(`/${this.resource}/tables`).then((response) => {
          if (this.$refs.treeLeft)
            this.$refs.treeLeft.setCheckedKeys([]);
          if (this.$refs.treeRight)
            this.$refs.treeRight.setCheckedKeys([]);
          this.modules = response.data.modules;
          this.establishments = response.data.establishments;
          this.zones = response.data.zones;
          this.types = response.data.types;
          this.documents = response.data.documents;
          this.series = response.data.series;
          this.app_modules_default = response.data.app_modules || [];
          this.form.app_modules = _.cloneDeep(this.app_modules_default);
        });
      }
      this.loading = false;
    },
    filterDocumentTypes(data) {
      return data.filter((element) => {
        return ["01", "03", "80", "09"].includes(element.id);
      });
    },
    submit() {
      if (this.form.restaurant_pin && this.form.restaurant_pin.length != 4) {
        return this.$message.error("Debe ingresar pin de 4 dígitos");
      }
      const leftNodes = this.$refs.treeLeft ? this.$refs.treeLeft.getCheckedNodes() : [];
      const rightNodes = this.$refs.treeRight ? this.$refs.treeRight.getCheckedNodes() : [];
      const modulesAndLevelsSelecteds = leftNodes.concat(rightNodes);
      const modules = [];
      modulesAndLevelsSelecteds.map((m) => {
        if (m.is_parent) {
          modules.push(m.id);
        }
      });
      const levels = [];
      modulesAndLevelsSelecteds.filter((l) => {
        if (!l.is_parent) {
          const idArray = l.id.split("-");
          levels.push(idArray[1]);
        }
      });
      this.form.modules = modules;
      this.form.levels = levels;
      if (modules.length < 1 && this.form.type !== "marcador") {
        return this.$message.error("Debe seleccionar al menos un módulo");
      }
      this.form.config_regex_password_user = this.config_regex_password_user;
      if (this.form.multiple_default_document_types && this.form.default_document_types.length == 0)
        return this.$message.error("Debe agregar al menos un tipo de documento por defecto");
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.form.password = null;
          this.form.password_confirmation = null;
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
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
      this.initForm();
    },
    saveZone() {
      this.form_zone.add = false;
      this.$http.post(`/zones`, this.form_zone).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.zones.push(response.data.data);
          this.form_zone.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos de Usuario")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Nombre que se muestra en el sistema al haber iniciado sesión", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Correo de acceso/login", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "disabled": _vm.form.id != null }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restaurant_pin } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Pin")]), _c("el-input", { model: { value: _vm.form.restaurant_pin, callback: function($$v) {
    _vm.$set(_vm.form, "restaurant_pin", $$v);
  }, expression: "form.restaurant_pin" } }), _vm.errors.restaurant_pin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restaurant_pin[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sucursal")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeEstablishment }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.establishment_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña "), _vm.config_regex_password_user ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("FORMATO DE CONTRASEÑA")]), _c("br"), _c("br"), _vm._v(" La contraseña debe contener al menos una letra minúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos una letra mayúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos un dígito."), _c("br"), _vm._v(" La contraseña debe contener al menos un carácter especial [@.$!%*#?&-]."), _c("br")])]) : _vm._e()], 1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_confirmation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Confirmar Contraseña")]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password_confirmation, callback: function($$v) {
    _vm.$set(_vm.form, "password_confirmation", $$v);
  }, expression: "form.password_confirmation" } }), _vm.errors.password_confirmation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_confirmation[0]) } }) : _vm._e()], 1)]), _vm.typeUser != "integrator" ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.type } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Perfil")]), _c("el-select", { attrs: { "disabled": _vm.form.id === 1 }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, _vm._l(_vm.types, function(option) {
    return _c("el-option", { key: option.type, attrs: { "label": option.description, "value": option.type } });
  }), 1), _vm.errors.type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.type[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.id, expression: "form.id" }], staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.api_token } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Api Token")]), _c("el-input", { attrs: { "readonly": _vm.form.id != null }, model: { value: _vm.form.api_token, callback: function($$v) {
    _vm.$set(_vm.form, "api_token", $$v);
  }, expression: "form.api_token" } }), _vm.errors.api_token ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.api_token[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.id, expression: "form.id" }], staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label full" }, [_vm._v(" ")]), _c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.updateToken();
  } } }, [_vm._v(" Generar Token ")])], 1)])]), _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Permisos")]), _c("div", { staticClass: "row" }, [_vm.typeUser != "integrator" ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-comtrol" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Permisos Módulos")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("div", { staticClass: "row mb-2" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-checkbox", { on: { "change": _vm.toggleSelectAllModules }, model: { value: _vm.selectAllModules, callback: function($$v) {
    _vm.selectAllModules = $$v;
  }, expression: "selectAllModules" } }, [_vm._v(" Seleccionar todo ")])], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("el-tree", { ref: "treeLeft", attrs: { "check-strictly": true, "data": _vm.splitModules.left, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixChildrenLeft } })], 1), _c("div", { staticClass: "col-md-6" }, [_c("el-tree", { ref: "treeRight", attrs: { "check-strictly": true, "data": _vm.splitModules.right, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixChildrenRight } })], 1)])])])]) : _vm._e()]), _vm.typeUser != "integrator" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Permisos App "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Opciones disponibles para el usuario en la app móvil", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]), _vm.isMainUserForm ? _c("div", { staticClass: "col-md-12 mt-1" }, [_c("span", { staticClass: "text-muted" }, [_vm._v("El usuario principal tiene habilitadas todas las opciones de la app.")])]) : _vm._l(_vm.visible_app_modules, function(app_module, index2) {
    return _c("div", { key: index2, staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: app_module.checked, callback: function($$v) {
      _vm.$set(app_module, "checked", $$v);
    }, expression: "app_module.checked" } }, [_vm._v(_vm._s(app_module.description))])], 1)]);
  })], 2) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Otros Permisos")])])]), _vm.config_permission_to_edit_cpe ? _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.permission_edit_cpe, callback: function($$v) {
    _vm.$set(_vm.form, "permission_edit_cpe", $$v);
  }, expression: "form.permission_edit_cpe" } }, [_vm._v(" Editar CPE ")])], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.recreate_documents, callback: function($$v) {
    _vm.$set(_vm.form, "recreate_documents", $$v);
  }, expression: "form.recreate_documents" } }, [_vm._v(" Recrear documentos ")])], 1)]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en Nuevo CPE, N. Venta, Cotización, Pedido, O. Venta, Contrato.", "effect": "dark", "placement": "top" } }, [_c("el-checkbox", { model: { value: _vm.form.permission_edit_item_prices, callback: function($$v) {
    _vm.$set(_vm.form, "permission_edit_item_prices", $$v);
  }, expression: "form.permission_edit_item_prices" } }, [_vm._v(" Editar precios de productos ")])], 1)], 1)]), _vm.form.type === "admin" ? _c("div", { staticClass: "col-md-4 mt-3" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Se habilita el permiso para modificar el tipo de envío de las boletas - envío individual a resumen de boletas (solo aplica si la boleta fue enviada de forma individual y se encuentra en estado registrado)", "effect": "dark", "placement": "top" } }, [_c("el-checkbox", { model: { value: _vm.form.permission_force_send_by_summary, callback: function($$v) {
    _vm.$set(_vm.form, "permission_force_send_by_summary", $$v);
  }, expression: "form.permission_force_send_by_summary" } }, [_vm._v(" Modificar envio individual ")])], 1)], 1)]) : _vm._e()]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Pagos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en: Listado de comprobantes - Pagos", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.create_payment, callback: function($$v) {
    _vm.$set(_vm.form, "create_payment", $$v);
  }, expression: "form.create_payment" } }, [_vm._v(" Agregar ")])], 1)]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.delete_payment, callback: function($$v) {
    _vm.$set(_vm.form, "delete_payment", $$v);
  }, expression: "form.delete_payment" } }, [_vm._v(" Eliminar ")])], 1)])]) : _vm._e(), _vm.typeUser != "integrator" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Compras "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible en: Listado de compras", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.edit_purchase, callback: function($$v) {
    _vm.$set(_vm.form, "edit_purchase", $$v);
  }, expression: "form.edit_purchase" } }, [_vm._v(" Editar ")])], 1)]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.annular_purchase, callback: function($$v) {
    _vm.$set(_vm.form, "annular_purchase", $$v);
  }, expression: "form.annular_purchase" } }, [_vm._v(" Anular ")])], 1)]), _c("div", { staticClass: "col-md-4 mt-1" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.delete_purchase, callback: function($$v) {
    _vm.$set(_vm.form, "delete_purchase", $$v);
  }, expression: "form.delete_purchase" } }, [_vm._v(" Eliminar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Disponible cuando se anule la compra", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)], 1)])]) : _vm._e()]), _c("el-tab-pane", { attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos personales")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número")]), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.names } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombres")]), _c("el-input", { model: { value: _vm.form.names, callback: function($$v) {
    _vm.$set(_vm.form, "names", $$v);
  }, expression: "form.names" } }), _vm.errors.names ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.names[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.last_names } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Apellidos")]), _c("el-input", { model: { value: _vm.form.last_names, callback: function($$v) {
    _vm.$set(_vm.form, "last_names", $$v);
  }, expression: "form.last_names" } }), _vm.errors.last_names ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.last_names[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_birth } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de nacimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_birth, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_birth", $$v);
  }, expression: "form.date_of_birth" } }), _vm.errors.date_of_birth ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_birth[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.personal_email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico personal")]), _c("el-input", { model: { value: _vm.form.personal_email, callback: function($$v) {
    _vm.$set(_vm.form, "personal_email", $$v);
  }, expression: "form.personal_email" } }), _vm.errors.personal_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.personal_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.personal_cell_phone } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" N° Celular personal "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Este número se usa también para autorizar al usuario en el WhatsApp Bot.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.personal_cell_phone, callback: function($$v) {
    _vm.$set(_vm.form, "personal_cell_phone", $$v);
  }, expression: "form.personal_cell_phone" } }), _vm.errors.personal_cell_phone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.personal_cell_phone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v(" Bot de WhatsApp "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cuando está activo, este usuario puede interactuar con el bot desde el N° Celular personal.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-switch", { attrs: { "active-text": "Habilitado", "inactive-text": "Deshabilitado" }, model: { value: _vm.form.bot_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "bot_enabled", $$v);
  }, expression: "form.bot_enabled" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.corporate_email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico corporativo")]), _c("el-input", { model: { value: _vm.form.corporate_email, callback: function($$v) {
    _vm.$set(_vm.form, "corporate_email", $$v);
  }, expression: "form.corporate_email" } }), _vm.errors.corporate_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.corporate_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contract_date } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de contratación")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.contract_date, callback: function($$v) {
    _vm.$set(_vm.form, "contract_date", $$v);
  }, expression: "form.contract_date" } }), _vm.errors.contract_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contract_date[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.corporate_cell_phone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° Celular corporativo")]), _c("el-input", { model: { value: _vm.form.corporate_cell_phone, callback: function($$v) {
    _vm.$set(_vm.form, "corporate_cell_phone", $$v);
  }, expression: "form.corporate_cell_phone" } }), _vm.errors.corporate_cell_phone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.corporate_cell_phone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.rest_days } }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v(" Días de descanso "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Esos días no se le envía el aviso de limpieza por WhatsApp (se compara con su N° Celular personal o corporativo).", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-checkbox-group", { model: { value: _vm.form.rest_days, callback: function($$v) {
    _vm.$set(_vm.form, "rest_days", $$v);
  }, expression: "form.rest_days" } }, _vm._l(_vm.rest_day_options, function(day) {
    return _c("el-checkbox", { key: day.id, attrs: { "label": day.id } }, [_vm._v(_vm._s(day.name))]);
  }), 1), _vm.errors.rest_days ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.rest_days[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.position } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cargo")]), _c("el-input", { model: { value: _vm.form.position, callback: function($$v) {
    _vm.$set(_vm.form, "position", $$v);
  }, expression: "form.position" } }), _vm.errors.position ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.position[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Foto")]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "headers": _vm.headers, "action": `/general-upload-temp-image`, "show-file-list": false, "on-success": _vm.onUploadSuccess } }, [_vm.form.photo_temp_image ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.photo_temp_image } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)])])]), _c("el-tab-pane", { attrs: { "name": "fourth" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Config. Documentos")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("¿Múltiples tipos de documento por defecto?")]), _c("div", { staticClass: "form-group" }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.changeMultipleDefaultDocumentType }, model: { value: _vm.form.multiple_default_document_types, callback: function($$v) {
    _vm.$set(_vm.form, "multiple_default_document_types", $$v);
  }, expression: "form.multiple_default_document_types" } })], 1)]), _vm.form.multiple_default_document_types ? [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("table", { staticClass: "table table-responsive table-bordered" }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_vm.form.default_document_types.length > 0 ? [_c("th", { staticClass: "pb-2", attrs: { "width": "42%" } }, [_vm._v("Tipo de documento")]), _c("th", { staticClass: "pb-2", attrs: { "width": "42%" } }, [_vm._v("Serie "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si modifica el sucursal, se filtrarán nuevamente las series", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)] : _vm._e(), _c("th", { attrs: { "width": "16%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddDefaultDocumentType.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])])], 2)]), _c("tbody", _vm._l(_vm.form.default_document_types, function(row, index2) {
    return _c("tr", { key: index2, attrs: { "width": "100%" } }, [_c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-select", { on: { "change": function($event) {
      return _vm.changeDefaultDocumentType(index2);
    } }, model: { value: row.document_type_id, callback: function($$v) {
      _vm.$set(row, "document_type_id", $$v);
    }, expression: "row.document_type_id" } }, _vm._l(_vm.documents, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description.toUpperCase() } });
    }), 1), _vm.errors[`default_document_types.${index2}.document_type_id`] ? [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors[`default_document_types.${index2}.document_type_id`] } }, [_c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors[`default_document_types.${index2}.document_type_id`][0]) } })])] : _vm._e()], 2)]), _c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-select", { attrs: { "filterable": "" }, model: { value: row.series_id, callback: function($$v) {
      _vm.$set(row, "series_id", $$v);
    }, expression: "row.series_id" } }, _vm._l(row.default_series, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.number } });
    }), 1), _vm.errors[`default_document_types.${index2}.series_id`] ? [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors[`default_document_types.${index2}.series_id`] } }, [_c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors[`default_document_types.${index2}.series_id`][0]) } })])] : _vm._e()], 2)]), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDeleteDefaultDocumentType(index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])]), _c("br")]);
  }), 0)])])] : [_c("div", { staticClass: "col-md-4 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Documento")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, on: { "change": _vm.getSeries }, model: { value: _vm.form.document_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_id", $$v);
  }, expression: "form.document_id" } }, _vm._l(_vm.documents, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description.toUpperCase(), "value": option.id } });
  }), 1), _vm.errors.document_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.series_id, callback: function($$v) {
    _vm.$set(_vm.form, "series_id", $$v);
  }, expression: "form.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)])]], 2)])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const UsersForm = __component__$2.exports;
const _sfc_main$1 = {
  props: ["showDialog"],
  data() {
    return {
      loading_submit: false,
      headers: null,
      resource: "authorized-discount-users",
      errors: {},
      form: {},
      titleDialog: "Generar token de autorización"
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    create() {
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    initForm() {
      this.errors = {};
      this.form = {
        token: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.form = response.data.data;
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
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.form.token ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { model: { value: _vm.form.token, callback: function($$v) {
    _vm.$set(_vm.form, "token", $$v);
  }, expression: "form.token" } })], 1)]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.token == null ? _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Generar")]) : _vm._e()], 1)]);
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
const AuthorizedTokenDiscountForm = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_94aac796_lang = "";
const _sfc_main = {
  props: ["typeUser", "configuration"],
  mixins: [deletable, columnVisibility("users_index")],
  components: { UsersForm, AuthorizedTokenDiscountForm },
  data() {
    return {
      showDialog: false,
      showDialogAuthorizedTokenForDiscount: false,
      resource: "users",
      recordId: null,
      records: [],
      showLeftShadow: false,
      showRightShadow: false,
      showTokenDialog: false,
      selectedTokenRow: null,
      // modulos aun no implementados en la app movil, se ocultan del listado
      hidden_app_modules: ["order-note", "report-sales", "configuration"],
      // cantidad de permisos visibles antes de agrupar el resto en "+n más"
      visible_chips: 3,
      expanded: {},
      columns: {
        email: { title: "Email", visible: true, order: 0 },
        name: { title: "Nombre", visible: true, order: 1 },
        type: { title: "Perfil", visible: true, order: 2 },
        app_modules: { title: "Permisos app", visible: true, order: 3 },
        api_token: { title: "Api Token", visible: true, order: 4 },
        establishment: { title: "Sucursal", visible: true, order: 5 },
        phone: { title: "Teléfono", visible: true, order: 6 },
        bot: { title: "Bot", visible: true, order: 7 },
        actions: { title: "Acciones", visible: true, order: 8 }
      }
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.loadColumnVisibility();
    this.getData();
  },
  computed: {
    visibleColumns() {
      return this.orderedColumns.filter((col) => col.visible);
    },
    showAccessTokenForDiscount() {
      return this.typeUser === "admin" && this.configuration.restrict_seller_discount;
    },
    isAdminUser() {
      return this.typeUser === "admin";
    }
  },
  mounted() {
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    isMainUser(user_id) {
      return user_id === 1;
    },
    canEdit(row) {
      return this.isAdminUser && row.active;
    },
    canDelete(row) {
      return this.isAdminUser && row.id != 1 && !row.is_multi_user;
    },
    canChangeActive(row) {
      return this.isAdminUser && !this.isMainUser(row.id) && !row.is_multi_user;
    },
    hasRowActions(row) {
      return this.canEdit(row) || this.canChangeActive(row) || this.canDelete(row);
    },
    handleRowCommand(command) {
      if (!command || !command.action)
        return;
      const { action, row } = command;
      switch (action) {
        case "edit":
          this.clickCreate(row.id);
          break;
        case "changeActive":
          this.clickActive(row.active, row.id);
          break;
        case "delete":
          this.clickDelete(row.id);
          break;
      }
    },
    clickAccessTokenForDiscount() {
      this.showDialogAuthorizedTokenForDiscount = true;
    },
    getData() {
      Promise.all([
        this.$http.get(`/${this.resource}/records`),
        // los permisos de la app son opcionales, si falla la consulta el listado se muestra igual
        this.$http.get("/app/permissions/records").catch(() => null)
      ]).then(([users_response, permissions_response]) => {
        const permissions_by_user = permissions_response ? _.keyBy(permissions_response.data.records, "id") : {};
        this.records = users_response.data.data.map((r) => ({
          ...r,
          copied: false,
          app_modules: permissions_by_user[r.id] ? permissions_by_user[r.id].app_modules : []
        }));
        this.expanded = {};
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickActive(active, id) {
      this.changeActive(`/${this.resource}/change-active`, { active, id }).then(() => this.$eventHub.$emit("reloadData"));
    },
    async toggleBot(row) {
      const newValue = !row.bot_enabled;
      try {
        const { data } = await this.$http.post(`/${this.resource}/${row.id}/toggle-bot`, { bot_enabled: newValue });
        if (data.success) {
          row.bot_enabled = data.bot_enabled;
          this.$message({ message: data.message, type: "success" });
        } else {
          this.$message({ message: data.message || "No se pudo actualizar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al actualizar el bot", type: "error" });
      }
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
    maskToken(token) {
      if (!token)
        return "";
      if (token.length <= 6)
        return token;
      const start = token.substring(0, 4);
      const end = token.substring(token.length - 3);
      return `${start}••••••••${end}`;
    },
    clickCopy(row) {
      if (!row || !row.api_token)
        return;
      const token = row.api_token;
      const markCopied = () => {
        row.copied = true;
        setTimeout(() => {
          row.copied = false;
        }, 3e3);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(token).then(() => {
          this.$message.success("Token copiado correctamente");
          markCopied();
        }).catch(() => {
          this.$message.error("No se pudo copiar el token");
        });
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = token;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          const successful = document.execCommand("copy");
          if (successful) {
            this.$message.success("Token copiado correctamente");
            markCopied();
          } else {
            this.$message.error("No se pudo copiar el token");
          }
        } catch (err) {
          this.$message.error("No se pudo copiar el token");
        }
        document.body.removeChild(textArea);
      }
    },
    openTokenModal(row) {
      this.selectedTokenRow = row;
      this.showTokenDialog = true;
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "users" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/users" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-users", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" } }), _c("path", { attrs: { "d": "M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } }), _c("path", { attrs: { "d": "M16 3.13a4 4 0 0 1 0 7.75" } }), _c("path", { attrs: { "d": "M21 21v-2a4 4 0 0 0 -3 -3.85" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.showAccessTokenForDiscount ? [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Genera un token aleatorio para permitir realizar ventas con un porcentaje de descuento superior al límite configurado - Para vendedores", "effect": "dark", "placement": "top-start" } }, [_c("button", { staticClass: "btn btn-info btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAccessTokenForDiscount();
  } } }, [_c("i", { staticClass: "fa fa-check" }), _vm._v(" Generar token")])])] : _vm._e(), _vm.typeUser == "admin" ? _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]) : _vm._e()], 2)]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "d-flex justify-content-end mb-2" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.orderedColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  }), 1)], 1)], 1), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_vm._l(_vm.visibleColumns, function(col) {
    return [col.key === "email" ? _c("th", { key: col.key }, [_vm._v("Email")]) : _vm._e(), col.key === "name" ? _c("th", { key: col.key }, [_vm._v("Nombre")]) : _vm._e(), col.key === "type" ? _c("th", { key: col.key }, [_vm._v("Perfil")]) : _vm._e(), col.key === "app_modules" ? _c("th", { key: col.key }, [_vm._v("Permisos app")]) : _vm._e(), col.key === "api_token" ? _c("th", { key: col.key }, [_vm._v("Api Token")]) : _vm._e(), col.key === "establishment" ? _c("th", { key: col.key }, [_vm._v("Sucursal")]) : _vm._e(), col.key === "phone" ? _c("th", { key: col.key }, [_vm._v("Teléfono")]) : _vm._e(), col.key === "bot" ? _c("th", { key: col.key }, [_vm._v("Bot")]) : _vm._e(), col.key === "actions" ? _c("th", { key: col.key }) : _vm._e()];
  })], 2)]), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2, class: !row.active ? "text-danger" : "" }, [_vm._l(_vm.visibleColumns, function(col) {
      return [col.key === "email" ? _c("td", { key: col.key }, [_vm._v(" " + _vm._s(row.email) + " "), row.is_multi_user ? _c("sup", { staticClass: "bg-info text-white", staticStyle: { "padding": "0px 3px", "border-radius": "4px" } }, [_vm._v("Multi Usuario")]) : _vm._e()]) : _vm._e(), col.key === "name" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.name))]) : _vm._e(), col.key === "type" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.type))]) : _vm._e(), col.key === "app_modules" ? _c("td", { key: col.key }, [row.id == 1 ? _c("span", { staticClass: "text-muted" }, [_vm._v("Todos")]) : _vm.getVisiblePermissions(row).length ? _c("div", { staticClass: "permission-chips" }, [_vm._l(_vm.getPermissionsToShow(row), function(permission, key) {
        return _c("span", { key, staticClass: "permission-chip" }, [_vm._v(_vm._s(permission.description))]);
      }), _vm.getHiddenPermissionsCount(row) > 0 ? _c("button", { staticClass: "permission-chip permission-chip-more", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.toggleExpanded(row);
      } } }, [_vm._v("+" + _vm._s(_vm.getHiddenPermissionsCount(row)) + " más")]) : _vm.expanded[row.id] ? _c("button", { staticClass: "permission-chip permission-chip-more", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.toggleExpanded(row);
      } } }, [_vm._v("Ver menos")]) : _vm._e()], 2) : _c("span", { staticClass: "text-muted" }, [_vm._v("Sin permisos")])]) : _vm._e(), col.key === "api_token" ? _c("td", { key: col.key }, [_c("span", [_vm._v(" " + _vm._s(_vm.maskToken(row.api_token)) + " ")]), _c("button", { staticClass: "btn-view-token", on: { "click": function($event) {
        $event.preventDefault();
        return _vm.openTokenModal(row);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })])]), _c("button", { staticClass: "btn-copy-token", class: { copied: row.copied }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickCopy(row);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])])]) : _vm._e(), col.key === "establishment" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.establishment_description))]) : _vm._e(), col.key === "phone" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.personal_cell_phone || "—"))]) : _vm._e(), col.key === "bot" ? _c("td", { key: col.key }, [row.locked ? _c("span", { staticClass: "badge badge-danger", staticStyle: { "background": "#dc3545", "color": "#fff", "padding": "3px 7px", "border-radius": "4px", "font-size": "11px" } }, [_vm._v("Suspendido")]) : row.bot_enabled ? _c("span", { staticClass: "badge", staticStyle: { "background": "#28a745", "color": "#fff", "padding": "3px 7px", "border-radius": "4px", "font-size": "11px" } }, [_vm._v("Activo")]) : _c("span", { staticClass: "badge", staticStyle: { "background": "#6c757d", "color": "#fff", "padding": "3px 7px", "border-radius": "4px", "font-size": "11px" } }, [_vm._v("Inactivo")]), !row.locked && _vm.typeUser === "admin" ? _c("button", { staticClass: "btn btn-link btn-xs p-0 ms-1", attrs: { "type": "button", "title": row.bot_enabled ? "Deshabilitar bot" : "Habilitar bot" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.toggleBot(row);
      } } }, [_c("i", { class: row.bot_enabled ? "fa fa-toggle-on" : "fa fa-toggle-off" })]) : _vm._e()]) : _vm._e(), col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm.hasRowActions(row) ? _c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": _vm.handleRowCommand } }, [_c("button", { staticClass: "btn btn-default btn-sm btn-dropdown-toggle", attrs: { "type": "button" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { staticClass: "actions-dropdown", attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_vm.canEdit(row) ? _c("el-dropdown-item", { attrs: { "command": { action: "edit", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _vm.canChangeActive(row) || _vm.canDelete(row) ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _vm.canChangeActive(row) ? _c("el-dropdown-item", { class: row.active ? "text-danger option-delete" : "", attrs: { "command": { action: "changeActive", row } } }, [row.active ? [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-ban me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M5.7 5.7l12.6 12.6" } })]), _vm._v("Inhabilitar")] : [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v("Habilitar")]], 2) : _vm._e(), _vm.canDelete(row) ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": { action: "delete", row }, "divided": !_vm.canChangeActive(row) && _vm.canEdit(row) } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()], 1)], 1) : _c("span", [_vm._v("—")])], 1) : _vm._e()];
    })], 2);
  }), 0)])])])]), _c("users-form", { attrs: { "showDialog": _vm.showDialog, "typeUser": _vm.typeUser, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("authorized-token-discount-form", { attrs: { "showDialog": _vm.showDialogAuthorizedTokenForDiscount }, on: { "update:showDialog": function($event) {
    _vm.showDialogAuthorizedTokenForDiscount = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAuthorizedTokenForDiscount = $event;
  } } }), _c("el-dialog", { attrs: { "title": "Api Token", "visible": _vm.showTokenDialog, "width": "600px", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showTokenDialog = $event;
  } } }, [_vm.selectedTokenRow ? _c("div", [_c("p", { staticClass: "mb-1" }, [_c("strong", [_vm._v("Usuario:")]), _vm._v(" " + _vm._s(_vm.selectedTokenRow.name))]), _c("p", [_c("strong", [_vm._v("Email:")]), _vm._v(" " + _vm._s(_vm.selectedTokenRow.email))]), _c("div", { staticClass: "api-token-value" }, [_vm._v(_vm._s(_vm.selectedTokenRow.api_token))])]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    _vm.showTokenDialog = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    return _vm.clickCopy(_vm.selectedTokenRow);
  } } }, [_vm._v(" Copiar token ")])], 1)])], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Usuarios")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "94aac796",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
