import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
const form1_vue_vue_type_style_index_0_scoped_206e60f7_lang = "";
const _sfc_main$2 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_establishment_record: true,
      loading_submit: false,
      titleDialog: null,
      resource: "establishments",
      errors: {},
      form: {},
      countries: [],
      all_departments: [],
      all_provinces: [],
      all_districts: [],
      provinces: [],
      districts: [],
      customers: [],
      all_customers: [],
      loading_search: false,
      file: null,
      preview: null,
      activeName: "first",
      locations: [],
      codeExists: false,
      existingCodes: [],
      isDraggingLogo: false,
      delete_logo: false
    };
  },
  async created() {
    await this.initForm();
    await this.loadTables();
    await this.filterCustomers();
  },
  methods: {
    async loadTables() {
      const response = await this.$http.get(`/${this.resource}/tables`);
      this.countries = response.data.countries;
      this.all_departments = response.data.departments;
      this.all_provinces = response.data.provinces;
      this.all_districts = response.data.districts;
      this.all_customers = response.data.customers;
      this.locations = response.data.locations;
    },
    onSelectImage(event) {
      const files = event.target.files;
      if (files && files.length) {
        const file = files[0];
        this.preview = URL.createObjectURL(file);
        this.file = file;
        this.delete_logo = false;
      } else {
        this.preview = null;
        this.file = null;
      }
    },
    onOpenFileLogo() {
      this.$refs.inputFile.click();
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/customers?${parameters}`).then((response) => {
          this.customers = response.data.persons;
          this.loading_search = false;
          if (this.customers.length == 0) {
            this.filterCustomers();
          }
        });
      } else {
        this.filterCustomers();
      }
    },
    filterCustomers() {
      this.customers = this.all_customers;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        description: null,
        country_id: "PE",
        department_id: null,
        province_id: null,
        district_id: null,
        address: null,
        addresses: [],
        telephone: null,
        email: null,
        code: null,
        trade_address: null,
        web_address: null,
        aditional_information: null,
        customer_id: null,
        has_igv_31556: false
      };
      this.file = null;
      this.preview = null;
      this.delete_logo = false;
      this.loading_establishment_record = true;
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Sucursal" : "Nuevo Sucursal";
      this.loading_establishment_record = true;
      try {
        if (this.countries.length === 0) {
          await this.loadTables();
        }
        if (this.recordId) {
          await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
            if (response.data !== "") {
              this.form = response.data.data;
              this.preview = this.form.logo;
              delete this.form.logo;
              this.filterProvinces();
              this.filterDistricts();
              this.searchRemoteCustomers(this.form.customer_number);
            }
          });
        }
      } finally {
        this.loading_establishment_record = false;
      }
    },
    // async loadExistingCodes() {
    //     await this.$http.get(`/${this.resource}/codes`)
    //         .then(response => {
    //             this.existingCodes = response.data;
    //         })
    //         .catch(error => {
    //             console.error('Error al cargar códigos existentes:', error);
    //         });
    // },
    // validateCodeUniqueness() {
    //     if (!this.form.code) return;
    //     this.codeExists = false;
    //     const exists = this.existingCodes.find(item => 
    //         item.code === this.form.code && item.id !== this.form.id
    //     );
    //     this.codeExists = !!exists;
    // },
    submit() {
      if (this.form.telephone && !/^[\d\-]+$/.test(this.form.telephone)) {
        this.$message.error("El teléfono solo debe contener números y guiones");
        return;
      }
      const data = new FormData();
      for (var key in this.form) {
        const value = this.form[key];
        if (Array.isArray(value)) {
          value.forEach((item, index2) => {
            for (var subKey in item) {
              if (subKey === "location_id" && Array.isArray(item[subKey])) {
                item[subKey].forEach((locId, locIndex) => {
                  data.append(`addresses[${index2}][location_id][${locIndex}]`, locId);
                });
              } else {
                data.append(`addresses[${index2}][${subKey}]`, item[subKey]);
              }
            }
          });
        } else {
          data.append(key, value === null ? "" : value);
        }
      }
      if (this.file) {
        data.append("file", this.file);
      }
      if (this.delete_logo) {
        data.append("delete_logo", "true");
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, data).then((response) => {
        if (response.data.success) {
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
          console.log(error);
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    filterProvince() {
      this.form.province_id = null;
      this.form.district_id = null;
      this.filterProvinces();
    },
    filterProvinces() {
      this.provinces = this.all_provinces.filter((f) => {
        return f.department_id === this.form.department_id;
      });
    },
    filterDistrict() {
      this.form.district_id = null;
      this.filterDistricts();
    },
    filterDistricts() {
      this.districts = this.all_districts.filter((f) => {
        return f.province_id === this.form.province_id;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickAddAddress() {
      this.form.addresses.push({
        "id": null,
        "country_id": "PE",
        "location_id": [],
        "address": null,
        "is_default": 0,
        "establishment_code": "0000",
        "is_active": 1
      });
    },
    clickRemoveAddress(index2) {
      this.form.addresses.splice(index2, 1);
    },
    validateNumericInput(field) {
      if (this.form[field]) {
        this.form[field] = this.form[field].replace(/[^\d-]/g, "");
      }
    },
    deleteLogoEstablishment() {
      if (!this.form.id) {
        this.preview = null;
        this.file = null;
        this.delete_logo = true;
        return;
      }
      this.$confirm("¿Está seguro de eliminar el logo?", "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.loading_delete_logo = true;
        this.$http.delete(`/establishments/${this.form.id}/logo`).then((r) => {
          if (r.data.success) {
            this.$message.success(r.data.message);
            this.preview = null;
            this.file = null;
          } else {
            this.$message.error(r.data.message);
          }
        }).catch(() => this.$message.error("Error al eliminar el logo")).finally(() => {
          this.loading_delete_logo = false;
        });
      }).catch(() => {
      });
    },
    onDragOverEstablishment(event) {
      event.preventDefault();
      event.stopPropagation();
      this.isDraggingLogo = true;
    },
    onDragLeaveEstablishment(event) {
      event.preventDefault();
      event.stopPropagation();
      this.isDraggingLogo = false;
    },
    onDropEstablishment(event) {
      var _a;
      event.preventDefault();
      event.stopPropagation();
      this.isDraggingLogo = false;
      const files = (_a = event.dataTransfer) == null ? void 0 : _a.files;
      if (!files || !files.length)
        return;
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        this.$message.error("Solo se permiten archivos de imagen");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        this.$message.error("El archivo no debe superar los 2 MB");
        return;
      }
      const fileReader = new FileReader();
      fileReader.addEventListener("load", () => {
        this.preview = fileReader.result;
      });
      fileReader.readAsDataURL(file);
      this.file = file;
      this.delete_logo = false;
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos de sucursal")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Domicilio Fiscal")]), _c("el-input", { attrs: { "maxlength": 4, "disabled": !!_vm.recordId }, model: { value: _vm.form.code, callback: function($$v) {
    _vm.$set(_vm.form, "code", $$v);
  }, expression: "form.code" } }), _vm.errors.code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.code[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.country_id, callback: function($$v) {
    _vm.$set(_vm.form, "country_id", $$v);
  }, expression: "form.country_id" } }, _vm._l(_vm.countries, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.department_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Departamento")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.filterProvince }, model: { value: _vm.form.department_id, callback: function($$v) {
    _vm.$set(_vm.form, "department_id", $$v);
  }, expression: "form.department_id" } }, _vm._l(_vm.all_departments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.department_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.department_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.province_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Provincia")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.filterDistrict }, model: { value: _vm.form.province_id, callback: function($$v) {
    _vm.$set(_vm.form, "province_id", $$v);
  }, expression: "form.province_id" } }, _vm._l(_vm.provinces, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.province_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.province_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.province_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Distrito")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.district_id, callback: function($$v) {
    _vm.$set(_vm.form, "district_id", $$v);
  }, expression: "form.district_id" } }, _vm._l(_vm.districts, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.district_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.district_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección Fiscal")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.telephone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { on: { "input": function($event) {
    return _vm.validateNumericInput("telephone");
  } }, model: { value: _vm.form.telephone, callback: function($$v) {
    _vm.$set(_vm.form, "telephone", $$v);
  }, expression: "form.telephone" } }), _vm.errors.telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.telephone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.trade_address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección Comercial")]), _c("el-input", { model: { value: _vm.form.trade_address, callback: function($$v) {
    _vm.$set(_vm.form, "trade_address", $$v);
  }, expression: "form.trade_address" } }), _vm.errors.trade_address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.trade_address[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo de contacto")]), _c("el-input", { model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.web_address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección web")]), _c("el-input", { model: { value: _vm.form.web_address, callback: function($$v) {
    _vm.$set(_vm.form, "web_address", $$v);
  }, expression: "form.web_address" } }), _vm.errors.web_address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.web_address[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.aditional_information } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Información adicional")]), _c("el-input", { model: { value: _vm.form.aditional_information, callback: function($$v) {
    _vm.$set(_vm.form, "aditional_information", $$v);
  }, expression: "form.aditional_information" } }), _vm.errors.aditional_information ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.aditional_information[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cliente por defecto "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Aplica para Nuevo CPE", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "", "remote": "", "popper-class": "el-select-customers", "clearable": "", "placeholder": "Nombre o número de documento", "remote-method": _vm.searchRemoteCustomers, "loading": _vm.loading_search }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-6 col-md-6 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Logo de la sucursal")]), _vm.loading_establishment_record ? _c("div", { staticClass: "img-thumbnail w-100 d-flex align-items-center justify-content-center bg-light image-skeleton" }, [_c("i", { staticClass: "el-icon-loading me-2" }), _c("span", [_vm._v("Cargando…")])]) : _c("div", { staticClass: "image-container image-container-fluid position-relative" }, [_vm.preview ? _c("div", [_c("img", { staticClass: "img-fluid img-fluid-light img-thumbnail w-100", attrs: { "src": _vm.preview, "alt": "Vista previa" } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "me-2 btn btn-sm", on: { "click": _vm.onOpenFileLogo } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Cambiar ")]), _vm.preview ? _c("el-button", { staticClass: "delete-logo-btn btn btn-sm", attrs: { "size": "mini", "type": "danger", "plain": "" }, on: { "click": _vm.deleteLogoEstablishment } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()], 1)]) : _c("div", { staticClass: "d-flex flex-column justify-content-center align-items-center gap-2 p-2 drop-zone", class: { "drop-zone-active": _vm.isDraggingLogo }, on: { "dragover": _vm.onDragOverEstablishment, "dragleave": _vm.onDragLeaveEstablishment, "drop": _vm.onDropEstablishment } }, [_c("div", { staticClass: "p-2 bg-light rounded" }, [_c("svg", { staticClass: "tabler-icon tabler-icon-photo h-8 w-8 text-muted", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _c("div", {}, [_c("p", { staticClass: "text-center" }, [_vm._v("Arrastra una imagen aquí o haz clic para seleccionar")]), _c("p", { staticClass: "text-muted text-center" }, [_vm._v("PNG, JPG, GIF o SVG · Máx. 2 MB")])]), _c("el-button", { staticClass: "btn btn-sm", on: { "click": _vm.onOpenFileLogo } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Seleccionar imagen ")])], 1)]), _c("input", { ref: "inputFile", staticClass: "hidden", attrs: { "type": "file", "accept": "image/png, image/jpeg, image/jpg, image/webp" }, on: { "change": _vm.onSelectImage } }), _c("div", { staticClass: "d-flex justify-content-between align-items-center mt-2" }, [_c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Se recomienda resoluciones 700x300")])])])])]), _c("div", { staticClass: "col-12 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { model: { value: _vm.form.has_igv_31556, callback: function($$v) {
    _vm.$set(_vm.form, "has_igv_31556", $$v);
  }, expression: "form.has_igv_31556" } }, [_vm._v(" Sujeto al IGV - Ley 31556 ")])], 1)])])]), _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Dirección secundaria")]), _c("div", { staticClass: "row m-t-10" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("el-button", { staticClass: "btn-add-address", attrs: { "icon": "el-icon-plus", "size": "mini" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAddress();
  } } }, [_vm._v(" Agregar dirección ")])], 1)]), _vm._l(_vm.form.addresses, function(row, index2) {
    return _c("div", { staticClass: "row m-t-10" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Dirección secundaria #" + _vm._s(index2 + 1) + " "), _c("el-button", { staticClass: "second-buton btn-default-danger", attrs: { "icon": "el-icon-minus", "size": "mini" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAddress(index2);
    } } }, [_vm._v("Eliminar dirección ")])], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.country_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("País")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: row.country_id, callback: function($$v) {
      _vm.$set(row, "country_id", $$v);
    }, expression: "row.country_id" } }, _vm._l(_vm.countries, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1), _vm.errors.country_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.country_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { attrs: { "clearable": true, "options": _vm.locations, "filterable": "" }, model: { value: row.location_id, callback: function($$v) {
      _vm.$set(row, "location_id", $$v);
    }, expression: "row.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: row.address, callback: function($$v) {
      _vm.$set(row, "address", $$v);
    }, expression: "row.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de sucursal")]), _c("el-input", { model: { value: row.establishment_code, callback: function($$v) {
      _vm.$set(row, "establishment_code", $$v);
    }, expression: "row.establishment_code" } }), _vm.errors.establishment_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment_code[0]) } }) : _vm._e()], 1)])]);
  })], 2)], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "206e60f7",
  null,
  null
);
const EstablishmentsForm = __component__$2.exports;
const series_vue_vue_type_style_index_0_scoped_9efa0d92_lang = "";
const _sfc_main$1 = {
  props: ["showDialog", "establishmentId", "establishment"],
  data() {
    return {
      resource: "series",
      records: [],
      seriesTypes: [],
      enableDedicatedSeries: false,
      filter: "all",
      creating: false,
      saving: false,
      form: this.emptyForm(),
      groups: [],
      availableSeries: [],
      modules: [],
      creatingGroup: false,
      savingGroup: false,
      groupForm: { id: null, name: "", module_value: null, series_ids: [] },
      editingGroupSeries: []
    };
  },
  computed: {
    hasContingency() {
      return this.records.some((row) => row.contingency);
    },
    visibleRecords() {
      let items = this.records.slice();
      if (this.filter === "dedicated")
        items = items.filter((row) => row.dedicated);
      else if (this.filter === "contingency")
        items = items.filter((row) => row.contingency);
      else if (this.filter !== "all")
        items = items.filter((row) => row.category === this.filter && !row.dedicated);
      return items.sort((a, b) => a.number.localeCompare(b.number));
    },
    groupedTypes() {
      const groups = [
        { value: "basic", label: "Básico (SUNAT)" },
        { value: "advanced", label: "Avanzado (SUNAT)" },
        { value: "internal", label: "Interno" }
      ];
      return groups.map((group) => ({ ...group, items: this.optionsByCategory(group.value) })).filter((group) => group.items.length);
    },
    selectedType() {
      return this.seriesTypes.find((type) => type.key === this.form.seriesTypeKey) || null;
    },
    numberPlaceholder() {
      if (this.form.emission === "contingency")
        return "____";
      return this.selectedType ? this.selectedType.prefix + "__" : "____";
    },
    emptyMessage() {
      if (this.filter === "contingency")
        return "No hay series de contingencia.";
      if (this.filter === "dedicated")
        return "No hay series dedicadas.";
      if (this.filter === "advanced")
        return "Aún no agregaste series avanzadas.";
      return "Sin series.";
    },
    selectableSeries() {
      const map = /* @__PURE__ */ new Map();
      this.availableSeries.forEach((serie) => map.set(serie.id, serie));
      this.editingGroupSeries.forEach((serie) => map.set(serie.id, serie));
      return Array.from(map.values()).sort((a, b) => a.number.localeCompare(b.number));
    }
  },
  async created() {
    await this.getTables();
  },
  methods: {
    emptyForm() {
      return { seriesTypeKey: null, number: "", mode: "auto", correlative: 0, emission: "normal", error: "" };
    },
    async getTables() {
      const { data } = await this.$http.get(`/${this.resource}/tables`);
      this.seriesTypes = data.series_types || [];
      this.enableDedicatedSeries = !!data.enable_dedicated_series;
    },
    async getData() {
      if (!this.establishmentId)
        return;
      const { data } = await this.$http.get(`/${this.resource}/records/${this.establishmentId}`);
      this.records = data && data.data ? data.data : [];
    },
    onOpen() {
      this.creating = false;
      this.filter = "all";
      this.getData();
    },
    setFilter(key) {
      this.filter = key;
      this.creating = false;
      this.creatingGroup = false;
      if (key === "dedicated") {
        this.getGroups();
        this.getGroupTables();
      }
    },
    async getGroups() {
      if (!this.establishmentId)
        return;
      const { data } = await this.$http.get(`/${this.resource}/groups/records/${this.establishmentId}`);
      this.groups = data && data.data ? data.data : [];
    },
    async getGroupTables() {
      if (!this.establishmentId)
        return;
      const { data } = await this.$http.get(`/${this.resource}/groups/tables/${this.establishmentId}`);
      this.availableSeries = data.available_series || [];
      this.modules = data.modules || [];
    },
    openGroupForm() {
      this.groupForm = { id: null, name: "", module_value: null, series_ids: [] };
      this.editingGroupSeries = [];
      this.creatingGroup = true;
      this.getGroupTables();
    },
    editGroup(group) {
      this.groupForm = {
        id: group.id,
        name: group.name,
        module_value: group.module_value,
        series_ids: group.series.map((serie) => serie.id)
      };
      this.editingGroupSeries = group.series.slice();
      this.creatingGroup = true;
      this.getGroupTables();
    },
    cancelGroupForm() {
      this.creatingGroup = false;
    },
    async saveGroup() {
      if (!this.groupForm.name.trim()) {
        this.$message.warning("Ingresa un nombre para el grupo.");
        return;
      }
      this.savingGroup = true;
      const payload = {
        id: this.groupForm.id,
        establishment_id: this.establishmentId,
        name: this.groupForm.name.trim(),
        module_value: this.groupForm.module_value,
        series_ids: this.groupForm.series_ids
      };
      try {
        const { data } = await this.$http.post(`/${this.resource}/groups`, payload);
        if (data.success) {
          this.$message.success(data.message);
          this.creatingGroup = false;
          await this.refreshGroups();
        } else {
          this.$message.error(data.message);
        }
      } finally {
        this.savingGroup = false;
      }
    },
    unbindGroup(group) {
      this.$confirm('¿Desvincular el equipo "' + group.bound_device_name + '" del grupo ' + group.name + "?", "Confirmar", {
        confirmButtonText: "Desvincular",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(async () => {
        const { data } = await this.$http.post(`/${this.resource}/groups/${group.id}/unbind`);
        if (data.success) {
          this.$message.success(data.message);
          this.refreshGroups();
        } else {
          this.$message.error(data.message);
        }
      }).catch(() => {
      });
    },
    deleteGroup(group) {
      this.$confirm("¿Eliminar el grupo " + group.name + "? Sus series quedarán sin grupo.", "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(async () => {
        const { data } = await this.$http.delete(`/${this.resource}/groups/${group.id}`);
        if (data.success) {
          this.$message.success(data.message);
          this.refreshGroups();
        } else {
          this.$message.error(data.message);
        }
      }).catch(() => {
      });
    },
    async refreshGroups() {
      await Promise.all([this.getGroups(), this.getGroupTables(), this.getData()]);
    },
    categoryLabel(category) {
      return { basic: "Básico", advanced: "Avanzado", internal: "Interno" }[category] || category;
    },
    optionsByCategory(category) {
      let list = this.seriesTypes.filter((type) => type.category === category);
      if (this.form.emission === "contingency") {
        list = list.filter((type) => ["01", "03", "07", "08", "09"].includes(type.document_type_id));
      }
      return list;
    },
    async toggleDedicated(enable) {
      const { data } = await this.$http.post(`/${this.resource}/toggle-dedicated`, { enable });
      if (data.success) {
        this.enableDedicatedSeries = data.enable_dedicated_series;
        if (!this.enableDedicatedSeries && this.filter === "dedicated")
          this.filter = "all";
        this.$message.success(data.message);
      }
    },
    clickNew() {
      this.form = this.emptyForm();
      if (this.filter === "dedicated")
        this.form.emission = "dedicated";
      else if (this.filter === "contingency")
        this.form.emission = "contingency";
      this.creating = true;
      this.$nextTick(() => this.pickFirstType());
    },
    firstAvailableType() {
      for (const category of ["basic", "advanced", "internal"]) {
        const list = this.optionsByCategory(category);
        if (list.length)
          return list[0];
      }
      return null;
    },
    pickFirstType() {
      const first = this.firstAvailableType();
      this.form.seriesTypeKey = first ? first.key : null;
      this.refreshNumber();
    },
    onTypeChange() {
      this.refreshNumber();
    },
    onEmissionChange() {
      if (this.form.emission === "contingency") {
        this.form.mode = "manual";
        this.form.number = "";
      }
      const stillValid = this.selectedType && this.optionsByCategory(this.selectedType.category).some((type) => type.key === this.form.seriesTypeKey);
      if (!stillValid)
        this.pickFirstType();
      else
        this.refreshNumber();
    },
    async refreshNumber() {
      if (this.form.emission === "contingency") {
        this.form.number = "";
        return;
      }
      if (this.form.mode === "auto" && this.selectedType) {
        const { data } = await this.$http.get(`/${this.resource}/next-code`, { params: { prefix: this.selectedType.prefix } });
        this.form.number = data.number;
      } else {
        this.form.number = "";
      }
    },
    cancelCreate() {
      this.creating = false;
      this.form = this.emptyForm();
    },
    async confirmCreate() {
      if (!this.selectedType) {
        this.form.error = "Selecciona un tipo de documento.";
        return;
      }
      this.form.error = "";
      this.saving = true;
      const payload = {
        establishment_id: this.establishmentId,
        document_type_id: this.selectedType.document_type_id,
        number: (this.form.number || "").toUpperCase(),
        contingency: this.form.emission === "contingency",
        dedicated: this.form.emission === "dedicated",
        correlative: Math.max(0, parseInt(this.form.correlative) || 0)
      };
      try {
        const { data } = await this.$http.post(`/${this.resource}`, payload);
        if (data.success) {
          this.$message.success(data.message);
          this.creating = false;
          this.form = this.emptyForm();
          await this.getData();
        } else {
          this.form.error = data.message;
        }
      } catch (error) {
        const response = error.response;
        if (response && response.status === 422) {
          const errors = response.data.errors || response.data;
          this.form.error = (errors.number ? errors.number[0] : null) || "Datos inválidos.";
        } else {
          this.form.error = "No se pudo registrar la serie.";
        }
      } finally {
        this.saving = false;
      }
    },
    async updateCorrelative(row) {
      const correlative = Math.max(0, parseInt(row.correlative) || 0);
      row.correlative = correlative;
      const { data } = await this.$http.post(`/${this.resource}/${row.id}/correlative`, { correlative });
      if (data.success) {
        this.$message.success(data.message);
      } else {
        this.$message.error(data.message);
        this.getData();
      }
    },
    clickDelete(row) {
      if (row.in_use) {
        this.$message.warning("La serie ya tiene comprobantes: no se puede eliminar.");
        return;
      }
      this.$confirm("¿Eliminar la serie " + row.number + "?", "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(async () => {
        const { data } = await this.$http.delete(`/${this.resource}/${row.id}`);
        if (data.success) {
          this.$message.success(data.message);
          this.getData();
        } else {
          this.$message.error(data.message);
        }
      }).catch(() => {
      });
    },
    close() {
      this.creating = false;
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": false, "width": "880px" }, on: { "close": _vm.close, "open": _vm.onOpen } }, [_c("div", { staticClass: "series-title", attrs: { "slot": "title" }, slot: "title" }, [_c("span", { staticClass: "font-weight-bold" }, [_vm._v("Series")]), _vm.establishment ? _c("span", { staticClass: "text-muted", staticStyle: { "font-size": "13px" } }, [_vm._v(" Sucursal "), _c("b", [_vm._v(_vm._s(_vm.establishment.description))]), _vm._v(" · " + _vm._s(_vm.establishment.code) + " ")]) : _vm._e()]), _c("div", { staticClass: "row text-end" }, [_c("span", { staticClass: "series-toggle" }, [_c("el-tooltip", { attrs: { "content": "Habilita la creación y gestión de series dedicadas por equipo", "placement": "top" } }, [_c("span", { staticClass: "text-muted me-2", staticStyle: { "font-size": "13px" } }, [_vm._v("Dedicado")])]), _c("el-switch", { attrs: { "active-color": "#0E8C8C" }, on: { "change": _vm.toggleDedicated }, model: { value: _vm.enableDedicatedSeries, callback: function($$v) {
    _vm.enableDedicatedSeries = $$v;
  }, expression: "enableDedicatedSeries" } })], 1)]), _c("div", { staticClass: "series-filters d-flex align-items-center flex-wrap mb-3" }, [_c("button", { staticClass: "chip", class: { active: _vm.filter === "all" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("all");
  } } }, [_vm._v("Todos")]), _c("button", { staticClass: "chip", class: { active: _vm.filter === "basic" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("basic");
  } } }, [_vm._v("Básico")]), _c("button", { staticClass: "chip", class: { active: _vm.filter === "advanced" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("advanced");
  } } }, [_vm._v("Avanzado")]), _c("button", { staticClass: "chip", class: { active: _vm.filter === "internal" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("internal");
  } } }, [_vm._v("Interno")]), _vm.enableDedicatedSeries || _vm.hasContingency ? _c("span", { staticClass: "fdiv" }) : _vm._e(), _vm.enableDedicatedSeries ? _c("button", { staticClass: "chip ded", class: { active: _vm.filter === "dedicated" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("dedicated");
  } } }, [_c("span", { staticClass: "dot" }), _vm._v("Dedicado")]) : _vm._e(), _vm.hasContingency ? _c("button", { staticClass: "chip cont", class: { active: _vm.filter === "contingency" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.setFilter("contingency");
  } } }, [_c("span", { staticClass: "dot" }), _vm._v("Contingencia")]) : _vm._e()]), _vm.filter === "dedicated" ? _c("div", { staticClass: "series-groups mb-3" }, [_c("div", { staticClass: "d-flex align-items-center flex-wrap", staticStyle: { "gap": "8px" } }, [_c("span", { staticClass: "text-muted font-weight-bold", staticStyle: { "font-size": "12.5px" } }, [_vm._v("Grupos de dispositivo")]), _vm._l(_vm.groups, function(group) {
    return _c("span", { key: group.id, staticClass: "series-group-chip" }, [_c("b", [_vm._v(_vm._s(group.name))]), _c("span", { staticClass: "count" }, [_vm._v(_vm._s(group.series.length))]), group.is_bound ? _c("el-tooltip", { attrs: { "content": "En uso por " + group.bound_device_name, "placement": "top" } }, [_c("i", { staticClass: "el-icon-lock text-warning" })]) : _vm._e(), _c("i", { staticClass: "el-icon-edit-outline action", attrs: { "title": "Editar" }, on: { "click": function($event) {
      return _vm.editGroup(group);
    } } }), group.is_bound ? _c("i", { staticClass: "el-icon-unlock action", attrs: { "title": "Desvincular equipo" }, on: { "click": function($event) {
      return _vm.unbindGroup(group);
    } } }) : _vm._e(), _c("i", { staticClass: "el-icon-close action", attrs: { "title": "Eliminar" }, on: { "click": function($event) {
      return _vm.deleteGroup(group);
    } } })], 1);
  }), !_vm.groups.length ? _c("span", { staticClass: "text-muted", staticStyle: { "font-size": "12.5px" } }, [_vm._v("aún no hay grupos de dispositivo")]) : _vm._e(), _c("el-button", { attrs: { "size": "mini", "icon": "el-icon-plus" }, on: { "click": _vm.openGroupForm } }, [_vm._v("Crear grupo")])], 2), _vm.creatingGroup ? _c("div", { staticClass: "series-create p-3 mt-2" }, [_c("div", { staticClass: "d-flex flex-wrap align-items-center mb-2", staticStyle: { "gap": "10px" } }, [_c("el-input", { staticStyle: { "width": "280px" }, attrs: { "size": "small", "placeholder": "Nombre del grupo · ej. Caja 1" }, model: { value: _vm.groupForm.name, callback: function($$v) {
    _vm.$set(_vm.groupForm, "name", $$v);
  }, expression: "groupForm.name" } })], 1), _c("small", { staticClass: "text-muted d-block mb-1" }, [_vm._v("Series dedicadas disponibles")]), _vm.selectableSeries.length ? _c("el-checkbox-group", { model: { value: _vm.groupForm.series_ids, callback: function($$v) {
    _vm.$set(_vm.groupForm, "series_ids", $$v);
  }, expression: "groupForm.series_ids" } }, _vm._l(_vm.selectableSeries, function(serie) {
    return _c("el-checkbox", { key: serie.id, staticClass: "mb-1 me-1", attrs: { "label": serie.id, "border": "", "size": "small" } }, [_c("span", { staticClass: "series-number" }, [_vm._v(_vm._s(serie.number))])]);
  }), 1) : _c("small", { staticClass: "text-muted" }, [_vm._v('No hay series dedicadas sin agrupar. Crea series con emisión "Dedicado" y luego agrúpalas.')]), _c("div", { staticClass: "form-actions text-end mt-2" }, [_c("el-button", { staticClass: "second-buton me-2", attrs: { "size": "small" }, on: { "click": _vm.cancelGroupForm } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.savingGroup }, on: { "click": _vm.saveGroup } }, [_vm._v("Guardar grupo")])], 1)], 1) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "90px" } }, [_vm._v("Categoría")]), _c("th", [_vm._v("Tipo de documento")]), _c("th", [_vm._v("Número")]), _c("th", { staticStyle: { "width": "130px" } }, [_vm._v(" Correlativo "), _c("el-tooltip", { attrs: { "content": "Número correlativo donde terminó", "placement": "top" } }, [_c("i", { staticClass: "el-icon-info text-muted" })])], 1), _c("th", { staticClass: "text-right" })])]), _c("tbody", [_vm._l(_vm.visibleRecords, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_c("span", { staticClass: "badge badge-light text-dark border" }, [_vm._v(_vm._s(_vm.categoryLabel(row.category)))])]), _c("td", [_vm._v(_vm._s(row.document_type_description))]), _c("td", [_c("span", { staticClass: "series-number" }, [_vm._v(_vm._s(row.number))]), row.dedicated ? _c("span", { staticClass: "badge badge-success mx-1" }, [_vm._v("DEDICADO")]) : row.contingency ? _c("span", { staticClass: "badge badge-warning mx-1" }, [_vm._v("CONTINGENCIA")]) : _vm._e(), row.dedicated && row.group_name ? _c("span", { staticClass: "badge badge-info mx-1" }, [_vm._v(_vm._s(row.group_name))]) : row.dedicated ? _c("small", { staticClass: "text-muted ml-1" }, [_vm._v("sin grupo")]) : _vm._e()]), _c("td", [_c("el-input", { staticStyle: { "width": "90px" }, attrs: { "type": "number", "size": "mini", "min": 0, "disabled": row.in_use, "title": row.in_use ? "La serie ya tiene comprobantes: correlativo bloqueado" : "" }, on: { "change": function($event) {
      return _vm.updateCorrelative(row);
    } }, model: { value: row.correlative, callback: function($$v) {
      _vm.$set(row, "correlative", _vm._n($$v));
    }, expression: "row.correlative" } })], 1), _c("td", { staticClass: "text-end" }, [row.in_use ? _c("small", { staticClass: "text-muted", attrs: { "title": "La serie ya tiene comprobantes" } }, [_vm._v("en uso")]) : _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.clickDelete(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), !_vm.visibleRecords.length && !_vm.creating ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-3", attrs: { "colspan": "5" } }, [_vm._v(_vm._s(_vm.emptyMessage))])]) : _vm._e()], 2)])]), _vm.creating ? _c("div", { staticClass: "series-create p-2 mt-2" }, [_c("div", { staticClass: "row no-gutters mb-2" }, [_c("div", { staticClass: "col-5" }, [_c("el-select", { staticStyle: { "min-width": "280px" }, attrs: { "size": "small", "placeholder": "Tipo de documento", "filterable": "" }, on: { "change": _vm.onTypeChange }, model: { value: _vm.form.seriesTypeKey, callback: function($$v) {
    _vm.$set(_vm.form, "seriesTypeKey", $$v);
  }, expression: "form.seriesTypeKey" } }, _vm._l(_vm.groupedTypes, function(group) {
    return _c("el-option-group", { key: group.value, attrs: { "label": group.label } }, _vm._l(group.items, function(type) {
      return _c("el-option", { key: type.key, attrs: { "label": type.label, "value": type.key } });
    }), 1);
  }), 1)], 1), _c("div", { staticClass: "col-4" }, [_vm.form.emission !== "contingency" ? _c("el-radio-group", { staticClass: "me-2", attrs: { "size": "small" }, on: { "change": _vm.refreshNumber }, model: { value: _vm.form.mode, callback: function($$v) {
    _vm.$set(_vm.form, "mode", $$v);
  }, expression: "form.mode" } }, [_c("el-radio-button", { attrs: { "label": "auto" } }, [_vm._v("Auto")]), _c("el-radio-button", { attrs: { "label": "manual" } }, [_vm._v("Manual")])], 1) : _vm._e(), _c("el-input", { staticStyle: { "width": "130px" }, attrs: { "size": "small", "maxlength": 4, "placeholder": _vm.numberPlaceholder, "disabled": _vm.form.emission !== "contingency" && _vm.form.mode === "auto" }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } })], 1), _c("div", { staticClass: "col-3 text-end" }, [_c("el-input", { staticStyle: { "width": "180px" }, attrs: { "size": "small", "type": "number", "min": 0 }, model: { value: _vm.form.correlative, callback: function($$v) {
    _vm.$set(_vm.form, "correlative", _vm._n($$v));
  }, expression: "form.correlative" } }, [_c("template", { slot: "prepend" }, [_vm._v(" Correlativo "), _c("el-tooltip", { attrs: { "content": "Número correlativo donde terminó", "placement": "top" } }, [_c("i", { staticClass: "el-icon-info text-muted" })])], 1)], 2)], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-4" }, [_c("el-radio-group", { attrs: { "size": "small" }, on: { "change": _vm.onEmissionChange }, model: { value: _vm.form.emission, callback: function($$v) {
    _vm.$set(_vm.form, "emission", $$v);
  }, expression: "form.emission" } }, [_c("el-radio-button", { attrs: { "label": "normal" } }, [_vm._v("Normal")]), _vm.enableDedicatedSeries ? _c("el-radio-button", { attrs: { "label": "dedicated" } }, [_vm._v("Dedicado")]) : _vm._e(), _c("el-radio-button", { attrs: { "label": "contingency" } }, [_vm._v("Contingencia")])], 1)], 1), _c("div", { staticClass: "col-8 text-end" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "disabled": _vm.saving, "type": "button" }, on: { "click": _vm.confirmCreate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-2", attrs: { "type": "button" }, on: { "click": _vm.cancelCreate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])])]), _vm.form.error ? _c("small", { staticClass: "text-danger d-block mt-2" }, [_vm._v(_vm._s(_vm.form.error))]) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "d-flex flex-wrap align-items-center mt-3", staticStyle: { "gap": "14px" } }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-plus" }, on: { "click": _vm.clickNew } }, [_vm._v("Nuevo")]), _c("small", { staticClass: "text-muted" }, [_vm._v("El "), _c("b", [_vm._v("correlativo")]), _vm._v(" es el número desde el que continuará la serie. Útil al migrar de otro sistema; por defecto 1.")])], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "9efa0d92",
  null,
  null
);
const EstablishmentSeries = __component__$1.exports;
const _sfc_main = {
  props: ["typeUser"],
  mixins: [deletable],
  components: { EstablishmentsForm, EstablishmentSeries },
  data() {
    return {
      showDialog: false,
      resource: "establishments",
      recordId: null,
      records: [],
      showDialogSeries: false,
      establishment: null,
      seriesEstablishment: null,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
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
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickSeries(row = null) {
      this.recordId = row ? row.id : null;
      this.seriesEstablishment = row;
      this.showDialogSeries = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/establishments" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-list-numbers", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M11 6h9" } }), _c("path", { attrs: { "d": "M11 12h9" } }), _c("path", { attrs: { "d": "M12 18h8" } }), _c("path", { attrs: { "d": "M4 16a2 2 0 1 1 4 0c0 .591 -.5 1 -1 1.5l-3 2.5h4" } }), _c("path", { attrs: { "d": "M6 10v-6l-2 2" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.typeUser != "integrator" ? _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]) : _vm._e()])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [_c("td", [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.code))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickSeries(row);
    } } }, [_vm._v("Series")])]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _vm.typeUser != "integrator" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]) : _vm._e()])]);
  }), 0)])])])]), _c("establishments-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("establishment-series", { attrs: { "showDialog": _vm.showDialogSeries, "establishmentId": _vm.recordId, "establishment": _vm.seriesEstablishment }, on: { "update:showDialog": function($event) {
    _vm.showDialogSeries = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSeries = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Sucursales")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-start" }, [_vm._v("Código")]), _c("th", { staticClass: "text-center" }, [_vm._v("Series")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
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
const index = __component__.exports;
export {
  index as default
};
