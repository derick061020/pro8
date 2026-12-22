import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { D as DataTable } from "./sales-9ec21d94.js";
import { K as Keypress } from "./index-bb6ed83d.js";
function resolvePresentationPrice(presentation) {
  if (!presentation)
    return null;
  const valid = (value) => {
    const amount2 = parseFloat(value);
    return !isNaN(amount2) && amount2 > 0 ? amount2 : null;
  };
  let amount = valid(presentation.price);
  if (amount !== null)
    return amount;
  const prices = Array.isArray(presentation.prices) ? presentation.prices : [];
  const default_position = parseInt(presentation.price_default);
  const position = (p) => parseInt(p.position ?? (p.price_label || {}).position);
  const by_default = prices.find((p) => position(p) === default_position && valid(p.price) !== null);
  if (by_default)
    return valid(by_default.price);
  const first = prices.find((p) => p.is_active !== false && valid(p.price) !== null) || prices.find((p) => valid(p.price) !== null);
  if (first)
    return valid(first.price);
  amount = valid(presentation[`price${presentation.price_default}`]);
  if (amount !== null)
    return amount;
  return valid(presentation.price1) ?? valid(presentation.price2) ?? valid(presentation.price3);
}
const _sfc_main$6 = {
  props: ["showDialog", "sellersDiscountLimit", "totalDiscountPercentage"],
  data() {
    return {
      titleDialog: "Permiso para registrar descuento",
      loading: false,
      errors: {},
      form: {},
      resource: "authorized-discount-users",
      loading_submit: false
    };
  },
  computed: {
    getAlertTitle() {
      return `El porcentaje de descuento de la venta (${this.totalDiscountPercentage}%), es superior al límite configurado (${this.sellersDiscountLimit}%). Si desea continuar, comuníquese con el administrador.`;
    }
  },
  async created() {
  },
  methods: {
    initForm() {
      this.form = {
        token: null
      };
    },
    create() {
    },
    async submit() {
      if (!this.form.token)
        return this.$message.error("Ingrese el token de autorización");
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/validate-token`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$emit("tokenValidated");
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
    }
  }
};
var _sfc_render$6 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "40%", "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-alert", { attrs: { "title": _vm.getAlertTitle, "type": "error", "closable": false, "show-icon": "" } })], 1), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de autorización")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.token, callback: function($$v) {
    _vm.$set(_vm.form, "token", $$v);
  }, expression: "form.token" } }), _vm.errors.token ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Validar token")])], 1)]);
};
var _sfc_staticRenderFns$6 = [];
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
const DiscountPermissionForm = __component__$6.exports;
const _sfc_main$5 = {
  // lazyTables: /items/tables se pide al abrir el diálogo y no al cargar la página
  props: ["showDialog", "recordId", "external", "lazyTables"],
  computed: {
    ...mapState([
      "config"
    ]),
    globalIgvHandling() {
      if (this.config && this.config.global_igv_handling !== void 0) {
        return !!this.config.global_igv_handling;
      }
      return true;
    },
    saleUnitPriceBreakdown() {
      const price = parseFloat(this.form.sale_unit_price);
      if (!price || price <= 0)
        return null;
      const IGV_RATE = 0.18;
      let base, igv, total;
      if (this.form.has_igv) {
        total = price;
        base = price / (1 + IGV_RATE);
        igv = total - base;
      } else {
        base = price;
        igv = price * IGV_RATE;
        total = price + igv;
      }
      return `${base.toFixed(2)} + ${igv.toFixed(2)} IGV = S/ ${total.toFixed(2)}`;
    },
    purchaseUnitPriceBreakdown() {
      const price = parseFloat(this.form.purchase_unit_price);
      if (!price || price <= 0)
        return null;
      const IGV_RATE = 0.18;
      const hasIgv = this.form.purchase_has_igv !== void 0 && this.form.purchase_has_igv !== null ? this.form.purchase_has_igv : this.form.has_igv;
      let base, igv, total;
      if (hasIgv) {
        total = price;
        base = price / (1 + IGV_RATE);
        igv = total - base;
      } else {
        base = price;
        igv = price * IGV_RATE;
        total = price + igv;
      }
      return `${base.toFixed(2)} + ${igv.toFixed(2)} IGV = S/ ${total.toFixed(2)}`;
    }
  },
  data() {
    return {
      loading_submit: false,
      loading_search: false,
      headers: headers_token,
      warehouse: {},
      titleDialog: null,
      resource: "items",
      errors: {},
      form: {},
      unit_types: [],
      currency_types: [],
      system_isc_types: [],
      categories: [],
      filteredCategories: [],
      categorySearchQuery: "",
      form_category: { add: false, name: null, id: null },
      activeName: "first",
      affectation_igv_types: [],
      show_has_igv: true,
      tablesPromise: null,
      item_unit_type: {
        id: null,
        unit_type_id: null,
        quantity_unit: 0,
        price1: 0,
        price2: 0,
        price3: 0,
        price_default: 2
      }
    };
  },
  async created() {
    this.loadConfiguration();
    await this.initForm();
    if (!this.lazyTables) {
      await this.loadTables();
    }
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    // Una sola carga; si falla se puede reintentar al volver a abrir
    loadTables() {
      if (this.tablesPromise)
        return this.tablesPromise;
      this.tablesPromise = this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.unit_types = response.data.unit_types;
        this.currency_types = response.data.currency_types;
        this.system_isc_types = response.data.system_isc_types;
        this.affectation_igv_types = response.data.affectation_igv_types;
        this.categories = response.data.categories || [];
        this.filteredCategories = this.categories;
        this.warehouse = response.data.warehouse ? response.data.warehouse : { id: 1, establishment_id: 1, description: "Almacén Oficina Principal" };
        this.form.sale_affectation_igv_type_id = this.config.affectation_igv_type_id ? this.config.affectation_igv_type_id : this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
        this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
        this.$store.commit("setConfiguration", response.data.configuration);
      }).catch((error) => {
        this.tablesPromise = null;
        throw error;
      });
      return this.tablesPromise;
    },
    onSuccess(response, file, fileList) {
      if (response.success) {
        this.form.image = response.data.filename;
        this.form.image_url = response.data.temp_image;
        this.form.temp_path = response.data.temp_path;
      } else {
        this.$message.error(response.message);
      }
    },
    initForm() {
      this.loading_submit = false, this.errors = {};
      this.form = {
        id: null,
        item_type_id: "01",
        internal_id: null,
        item_code: null,
        item_code_gs1: null,
        description: null,
        second_name: null,
        name: null,
        category_id: null,
        unit_type_id: "NIU",
        currency_type_id: "PEN",
        sale_unit_price: 0,
        purchase_unit_price: 0,
        has_isc: false,
        system_isc_type_id: null,
        percentage_isc: 0,
        suggested_price: 0,
        sale_affectation_igv_type_id: null,
        purchase_affectation_igv_type_id: null,
        calculate_quantity: false,
        stock: 0,
        stock_min: 1,
        has_igv: true,
        item_unit_types: [],
        percentage_of_profit: 0,
        image: null,
        image_url: null,
        temp_path: null,
        has_plastic_bag_taxes: false
      };
      this.show_has_igv = true;
    },
    changeAffectationIgvType() {
      let affectation_igv_type_exonerated = [20, 21, 30, 31, 32, 33, 34, 35, 36, 37];
      let is_exonerated = affectation_igv_type_exonerated.includes(parseInt(this.form.sale_affectation_igv_type_id));
      if (is_exonerated) {
        this.show_has_igv = false;
        this.form.has_igv = true;
      } else {
        this.show_has_igv = true;
      }
    },
    resetForm() {
      this.initForm();
      this.activeName = "first";
      this.form.sale_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Producto" : "Nuevo Producto";
      await this.loadTables().catch((error) => console.error(error));
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          if (this.globalIgvHandling) {
            this.form.has_igv = true;
          }
          this.changeAffectationIgvType();
        });
      }
    },
    loadRecord() {
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.changeAffectationIgvType();
        });
      }
    },
    calculatePercentageOfProfitBySale() {
      let difference = parseFloat(this.form.sale_unit_price) - parseFloat(this.form.purchase_unit_price);
      if (parseFloat(this.form.purchase_unit_price) === 0) {
        this.form.percentage_of_profit = 0;
      } else {
        this.form.percentage_of_profit = difference / parseFloat(this.form.purchase_unit_price) * 100;
      }
    },
    calculatePercentageOfProfitByPurchase() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    calculatePercentageOfProfitByPercentage() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    submit() {
      this.loading_submit = true;
      if (this.globalIgvHandling) {
        this.form.has_igv = true;
      }
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (this.external) {
            this.$eventHub.$emit("reloadDataItems", response.data.id);
          } else {
            this.$eventHub.$emit("reloadData");
          }
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.resetForm();
    },
    changeHasIsc() {
      this.form.system_isc_type_id = null;
      this.form.percentage_isc = 0;
      this.form.suggested_price = 0;
    },
    changeSystemIscType() {
      if (this.form.system_isc_type_id !== "03") {
        this.form.suggested_price = 0;
      }
    },
    filterCategories(query) {
      this.categorySearchQuery = query;
      if (query) {
        this.filteredCategories = this.categories.filter((category) => {
          return category.name.toLowerCase().includes(query.toLowerCase());
        });
      } else {
        this.filteredCategories = this.categories;
      }
    },
    onCategoryDropdownChange(visible) {
      if (!visible) {
        this.categorySearchQuery = "";
      } else {
        this.filteredCategories = this.categories;
      }
    },
    createCategoryFromSearch() {
      const categoryName = this.categorySearchQuery;
      if (!categoryName || categoryName.trim() === "") {
        return;
      }
      this.form_category.name = categoryName;
      this.$http.post(`/categories`, this.form_category).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.categories.push(response.data.data);
          this.filteredCategories = this.categories;
          this.$nextTick(() => {
            this.form.category_id = response.data.data.id;
          });
          this.form_category.name = null;
          this.categorySearchQuery = "";
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
        this.$message.error("Error al crear la categoría");
      });
    }
  }
};
var _sfc_render$5 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-tabs", { attrs: { "type": "card" }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "label": "General", "name": "first" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Imagen "), _c("span", { staticClass: "text-danger" })]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "data": { "type": "items" }, "headers": _vm.headers, "action": `/${_vm.resource}/upload`, "show-file-list": false, "on-success": _vm.onSuccess } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)]), _c("div", { staticClass: "col-md-9" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "short-div col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre"), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "description" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.second_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre secundario")]), _c("el-input", { attrs: { "dusk": "second_name" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.second_name, callback: function($$v) {
    _vm.$set(_vm.form, "second_name", $$v);
  }, expression: "form.second_name" } }), _vm.errors.second_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.second_name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "dusk": "name" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidad")]), _c("el-select", { attrs: { "dusk": "unit_type_id" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-8" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén ")]), _c("el-input", { attrs: { "readonly": "" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.warehouse.description, callback: function($$v) {
    _vm.$set(_vm.warehouse, "description", $$v);
  }, expression: "warehouse.description" } })], 1)]), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Interno "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Código interno de la empresa para el control de sus productos", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "internal_id" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "internal_id", $$v);
  }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Inicial")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.stock, callback: function($$v) {
    _vm.$set(_vm.form, "stock", $$v);
  }, expression: "form.stock" } }), _vm.errors.stock ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_min } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Mínimo")]), _c("el-input", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.stock_min, callback: function($$v) {
    _vm.$set(_vm.form, "stock_min", $$v);
  }, expression: "form.stock_min" } }), _vm.errors.stock_min ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_min[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "short-div col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Categoría")]), _vm.form_category.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form_category.name, callback: function($$v) {
    _vm.$set(_vm.form_category, "name", $$v);
  }, expression: "form_category.name" } }) : _vm._e(), _vm.form_category.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "", "filter-method": _vm.filterCategories }, on: { "visible-change": _vm.onCategoryDropdownChange }, nativeOn: { "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    return _vm.createCategoryFromSearch.apply(null, arguments);
  } }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, [_vm._l(_vm.filteredCategories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _vm.categorySearchQuery ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No hay categorías. "), _c("br"), _vm._v(" Escriba el nombre y presione Enter para crear ")]), !_vm.loading_search && _vm.categorySearchQuery ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.createCategoryFromSearch.apply(null, arguments);
  } } }, [_c("span", [_vm._v('Crear categoría "' + _vm._s(_vm.categorySearchQuery) + '"')])]) : _vm._e()])], 2) : _vm._e(), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)])])])])]), _c("el-tab-pane", { attrs: { "label": "Precio", "name": "second" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario (Venta) "), _vm.form.has_igv ? _c("small", [_vm._v("(con IGV)")]) : _c("small", [_vm._v("(sin IGV)")]), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "sale_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitBySale, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.sale_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "sale_unit_price", $$v);
  }, expression: "form.sale_unit_price" } }), _vm.saleUnitPriceBreakdown ? _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.saleUnitPriceBreakdown))]) : _vm._e(), _vm.errors.sale_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación (Venta)")]), _c("el-select", { on: { "change": _vm.changeAffectationIgvType }, model: { value: _vm.form.sale_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "sale_affectation_igv_type_id", $$v);
  }, expression: "form.sale_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.sale_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { attrs: { "dusk": "currency_type_id" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 center-el-checkbox" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.calculate_quantity } }, [_c("el-checkbox", { model: { value: _vm.form.calculate_quantity, callback: function($$v) {
    _vm.$set(_vm.form, "calculate_quantity", $$v);
  }, expression: "form.calculate_quantity" } }, [_vm._v("Calcular cantidad por precio")]), _c("br"), _vm.errors.calculate_quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.calculate_quantity[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.show_has_igv && !_vm.globalIgvHandling, expression: "show_has_igv && !globalIgvHandling" }], staticClass: "col-md-4 center-el-checkbox" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_igv } }, [_c("el-checkbox", { model: { value: _vm.form.has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "has_igv", $$v);
  }, expression: "form.has_igv" } }, [_vm._v("Incluye Igv")]), _c("br"), _vm.errors.has_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_igv[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 center-el-checkbox mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_plastic_bag_taxes } }, [_c("el-checkbox", { model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
  }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Impuesto a la Bolsa Plástica")]), _c("br"), _vm.errors.has_plastic_bag_taxes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_plastic_bag_taxes[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("h5", { staticClass: "separator-title" }, [_vm._v("Campos adicionales")])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario (Compra) "), _vm.form.has_igv ? _c("small", [_vm._v("(con IGV)")]) : _c("small", [_vm._v("(sin IGV)")])]), _c("el-input", { attrs: { "dusk": "purchase_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitByPurchase }, model: { value: _vm.form.purchase_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_unit_price", $$v);
  }, expression: "form.purchase_unit_price" } }), _vm.purchaseUnitPriceBreakdown ? _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.purchaseUnitPriceBreakdown))]) : _vm._e(), _vm.errors.purchase_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación (Compra)")]), _c("el-select", { on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.purchase_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_affectation_igv_type_id", $$v);
  }, expression: "form.purchase_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.purchase_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.percentage_of_profit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje de ganancia (%)")]), _c("el-input", { on: { "input": _vm.calculatePercentageOfProfitByPercentage, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.percentage_of_profit, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_of_profit", $$v);
  }, expression: "form.percentage_of_profit" } }), _vm.errors.percentage_of_profit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.percentage_of_profit[0]) } }) : _vm._e()], 1)])])]), _c("el-tab-pane", { attrs: { "label": "UNSPSC", "name": "third" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Sunat "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Código proporcionado por SUNAT, campo obligatorio para exportaciones", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "item_code" }, on: { "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.form.item_code, callback: function($$v) {
    _vm.$set(_vm.form, "item_code", $$v);
  }, expression: "form.item_code" } }), _vm.errors.item_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_code[0]) } }) : _vm._e()], 1)])])])], 1)], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$5 = [];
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
const ItemForm = __component__$5.exports;
const _sfc_main$4 = {
  components: { DataTable },
  props: ["showDialog", "item_id"],
  data() {
    return {
      titleDialog: "Historial de compras",
      loading: false,
      resource: "pos/history-purchases",
      form: {}
    };
  },
  async created() {
  },
  methods: {
    initForm() {
      this.form = {
        item_id: this.item_id,
        customer_id: null
      };
    },
    async create() {
      await this.initForm();
      await this.$eventHub.$emit("reloadSimpleDataTableParams");
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$4 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("data-table", { attrs: { "resource": _vm.resource, "form": _vm.form }, scopedSlots: _vm._u([{ key: "default", fn: function({ index, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index))]), _c("td", {}, [_vm._v(_vm._s(row.supplier_name)), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.supplier_number) } })]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.number_full))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.price) + " ")])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", {}, [_vm._v("Proveedor")]), _c("th", { staticClass: "text-center" }, [_vm._v("Documento")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha")]), _c("th", { staticClass: "text-center" }, [_vm._v("Precio")])]), _c("tr")])], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const HistoryPurchasesForm = __component__$4.exports;
const _sfc_main$3 = {
  components: { Keypress },
  props: ["showDialog", "itemUnitTypes"],
  data() {
    return {
      currentIndex: 0,
      selected_price: null,
      titleDialog: "Seleccionar precio",
      currentRow: null
    };
  },
  async created() {
  },
  methods: {
    handleSetPrice115() {
      if (!this.currentRow) {
        return this.$message.warning("No ha seleccionado un precio");
      }
      this.selectedPrice();
    },
    handleDown120() {
      this.currentIndex += 1;
      if (this.itemUnitTypes[this.currentIndex]) {
        this.setCurrent(this.itemUnitTypes[this.currentIndex]);
      } else {
        this.currentIndex = 0;
        this.setCurrent(this.itemUnitTypes[0]);
      }
    },
    handleUp119() {
      if (this.currentIndex == 0) {
        return;
      }
      this.currentIndex -= 1;
      this.setCurrent(this.itemUnitTypes[this.currentIndex]);
    },
    handleCurrentChange(val) {
      this.currentRow = val;
    },
    setCurrent(row) {
      this.$refs.tableItemUnitTypes.setCurrentRow(row);
    },
    async selectedPrice() {
      let unit_type = await _.find(this.itemUnitTypes, { id: this.currentRow.id });
      if (unit_type) {
        this.$eventHub.$emit("selectedItemUnitTypeTable", unit_type);
        this.close();
      } else {
        this.$message.warning("No ha seleccionado un precio");
      }
    },
    getDescription(option) {
      let price = 0;
      switch (option.price_default) {
        case 1:
          price = option.price1;
          break;
        case 2:
          price = option.price2;
          break;
        case 3:
          price = option.price3;
          break;
      }
      return `Precio: ${price} - Unidad: ${option.unit_type_label || option.unit_type_id}`;
    },
    create() {
      this.$nextTick(() => {
        this.initTableRow();
      });
    },
    initTableRow() {
      if (this.itemUnitTypes.length > 0) {
        this.currentIndex = 0;
        this.setCurrent(this.itemUnitTypes[0]);
      }
    },
    close() {
      this.currentRow = null;
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$3 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": true, "append-to-body": "", "top": "7vh", "width": "30%" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("Keypress", { attrs: { "key-event": "keyup", "key-code": 119 }, on: { "success": _vm.handleUp119 } }), _c("Keypress", { attrs: { "key-event": "keyup", "key-code": 120 }, on: { "success": _vm.handleDown120 } }), _c("Keypress", { attrs: { "key-event": "keyup", "key-code": 115 }, on: { "success": _vm.handleSetPrice115 } }), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Información de atajos "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("DESPLAZARSE ARRIBA DE LA LISTA - TECLA F8 ")]), _c("br"), _c("br"), _c("strong", [_vm._v("DESPLAZARSE ABAJO DE LA LISTA - TECLA F9 ")]), _c("br"), _c("br"), _c("strong", [_vm._v("SELECCIONAR UN ELEMENTO DE LA LISTA (PRECIO) - TECLA F4 ")]), _c("br"), _c("br")])])], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("el-table", { ref: "tableItemUnitTypes", staticStyle: { "width": "100%" }, attrs: { "data": _vm.itemUnitTypes, "highlight-current-row": "" }, on: { "current-change": _vm.handleCurrentChange } }, [_c("el-table-column", { attrs: { "label": "Precio" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(" " + _vm._s(_vm.getDescription(row)) + " ")];
  } }]) })], 1)], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)], 1);
};
var _sfc_staticRenderFns$3 = [];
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
const ItemUnitTypesTable = __component__$3.exports;
const table_vue_vue_type_style_index_0_lang = "";
const COLS_STORAGE_KEY = "pos_table_columns_v1";
const _sfc_main$2 = {
  components: { ItemUnitTypesTable },
  props: {
    typeUser: String,
    records: {
      type: Array,
      default: [],
      required: false
    },
    visibleTagsCustomer: {
      type: Boolean,
      default: false
    },
    searchFromBarcode: {
      type: Boolean,
      default: false
    },
    originIsGarage: {
      type: Boolean,
      required: false,
      default: false
    }
  },
  data() {
    return {
      currentIndex: 0,
      showDialogItemUnitTypes: false,
      showShortcuts: false,
      currentRow: null,
      itemUnitTypes: [],
      // Selector rápido de precios (F2 / chip "+N")
      pricePick: {
        visible: false,
        row: null,
        index: null,
        options: []
      },
      config: {},
      // Visibilidad de columnas: configurable por negocio (localStorage)
      cols: {
        codigo: true,
        marca: true,
        precio: true,
        unidad: false,
        pack: true,
        stock: true,
        lista_precios: true,
        historial: true
      }
    };
  },
  watch: {
    // Al cambiar los resultados de búsqueda, el primer producto queda
    // resaltado: escribir + Enter agrega el primer resultado sin tocar
    // las flechas.
    records() {
      this.currentIndex = 0;
      this.$nextTick(() => {
        if (this.records.length > 0) {
          this.setCurrent(this.records[0]);
        }
      });
    }
  },
  mounted() {
    this._onKeyup = (e) => this.handleKeyup(e);
    this._onKeydown = (e) => this.handleKeydown(e);
    window.addEventListener("keyup", this._onKeyup);
    window.addEventListener("keydown", this._onKeydown);
  },
  beforeDestroy() {
    window.removeEventListener("keyup", this._onKeyup);
    window.removeEventListener("keydown", this._onKeydown);
  },
  created() {
    this.loadCols();
    const storeConfig = this.$store && this.$store.state.config;
    if (!this.originIsGarage && storeConfig && storeConfig.decimal_quantity !== void 0) {
      this.config = storeConfig;
    } else {
      this.$http.get(`/configurations/record`).then((response) => {
        this.config = response.data.data;
      });
    }
    this.events();
  },
  methods: {
    /**
     * Precio con la cantidad de decimales configurada por el negocio
     * (Configuración avanzada -> "Cantidad de decimales para los precios",
     * campo decimal_quantity, aplica a todo el sistema). Sin esto se veían
     * "S/ 30" y "S/ 20.0000" mezclados: la BD guarda texto con 4 decimales
     * y las listas de precios reasignan números sin formato.
     */
    formatPrice(value) {
      const n = parseFloat(value);
      if (isNaN(n))
        return value;
      const decimals = parseInt(this.config.decimal_quantity, 10);
      return n.toFixed(isNaN(decimals) ? 2 : decimals);
    },
    handleKeydown(e) {
      const key = e.key || "";
      if ((key === "b" || key === "B") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        return this.handleFocusSearch();
      }
    },
    handleKeyup(e) {
      const key = e.key || "";
      const code = e.keyCode || 0;
      if (this.pricePick.visible) {
        if (/^[1-9]$/.test(key)) {
          return this.pickFromDialog(parseInt(key, 10) - 1);
        }
        if (key === "Escape" || code === 27) {
          this.pricePick.visible = false;
        }
        return;
      }
      if (key === "ArrowDown" || code === 40)
        return this.handle40();
      if (key === "ArrowUp" || code === 38)
        return this.handle38();
      if (key === "Enter" || code === 13)
        return this.handle13();
      if (key === "Escape" || code === 27)
        return this.handle27();
      if (key === "F8" || code === 119)
        return this.handle119();
      if (key === "F2" || code === 113)
        return this.handleF2();
      if (key === "F4" || code === 115)
        return this.handleF4();
      if (key === "F9" || code === 120)
        return this.handleF9();
    },
    /**
     * F4: stock por almacén del producto resaltado (si su fila muestra
     * el botón: no aplica a vendedores ni a unidades ZZ).
     */
    handleF4() {
      if (this.keyboardBlocked())
        return;
      const row = this.currentRow || this.records[0];
      if (!row || !this.canOpenStock(row))
        return;
      this.$emit("clickWarehouseDetail", row);
    },
    canOpenStock(row) {
      if (this.config.product_only_location == true)
        return false;
      return this.typeUser != "seller" && row.unit_type_id != "ZZ";
    },
    /**
     * F9: historial de ventas del producto resaltado.
     */
    handleF9() {
      if (this.keyboardBlocked())
        return;
      const row = this.currentRow || this.records[0];
      if (!row)
        return;
      this.$emit("clickHistorySales", row.item_id);
    },
    /**
     * F2: precios del producto resaltado. Si el negocio usa el diálogo
     * de listas por configuración (select_available_price_list) se
     * conserva ese flujo; si no, se abre el selector rápido numerado.
     */
    handleF2() {
      if (this.config.select_available_price_list) {
        return this.openTableListPrices113();
      }
      if (this.keyboardBlocked())
        return;
      const row = this.currentRow || this.records[0];
      if (!row)
        return;
      const index = typeof row.index === "number" ? row.index : this.currentIndex;
      this.openPricePick(row, index);
    },
    events() {
      this.$eventHub.$on("selectedItemUnitTypeTable", (unit_type) => {
        this.setPriceItem(unit_type);
      });
    },
    /**
     * Cargar/guardar la configuración de columnas del negocio.
     */
    loadCols() {
      try {
        const saved = JSON.parse(localStorage.getItem(COLS_STORAGE_KEY));
        if (saved && typeof saved === "object") {
          this.cols = { ...this.cols, ...saved };
        }
      } catch (e) {
      }
    },
    saveCols() {
      localStorage.setItem(COLS_STORAGE_KEY, JSON.stringify(this.cols));
      this.$nextTick(() => {
        if (this.$refs.singleTable)
          this.$refs.singleTable.doLayout();
      });
    },
    /**
     * true cuando el foco está en un campo distinto del buscador de
     * productos (cantidades del carrito, cliente, importes...): ahí las
     * teclas de la tabla no deben actuar.
     */
    keyboardBlocked() {
      const el = document.activeElement;
      if (!el)
        return false;
      const tag = el.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        return false;
      }
      return (el.getAttribute("placeholder") || "") !== "Buscar productos";
    },
    setPriceItem(price, index) {
      const item = this.records[index];
      if (item && item.item_unit_types && Array.isArray(item.item_unit_types)) {
        item.item_unit_types.forEach((iut) => {
          if (iut && iut.prices && Array.isArray(iut.prices)) {
            iut.prices.forEach((p) => {
              if (p && p.selected) {
                this.$set(p, "selected", false);
              }
            });
          }
        });
      }
      if (price) {
        this.$set(price, "selected", true);
        this.addItemFromPriceSelected(item);
      }
      this.records[index].sale_unit_price = price.price;
      this.records[index].unit_type_id = price.unit_type_id;
      this.$set(this.records[index], "unit_type_label", price.unit_type_label || price.unit_type_id);
      this.$message.success("Precio seleccionado");
    },
    async addItemFromPriceSelected(item) {
      if (this.originIsGarage && this.config.price_selected_add_product) {
        await this.handle13();
        item.apply_price_selected_add_product = true;
      }
    },
    openTableListPrices113() {
      if (this.config.select_available_price_list) {
        if (this.records.length == 1) {
          if (this.records[0].unit_type.length > 0) {
            this.itemUnitTypes = this.records[0].unit_type;
            this.showDialogItemUnitTypes = true;
          }
        } else {
          if (this.currentRow) {
            if (this.currentRow.unit_type.length > 0) {
              this.itemUnitTypes = this.currentRow.unit_type;
              this.showDialogItemUnitTypes = true;
            }
          }
        }
      }
    },
    /**
     * Precios disponibles de la fila, aplanados (una entrada por precio > 0).
     */
    priceOptions(row) {
      const out = [];
      const iuts = row && row.item_unit_types;
      if (!Array.isArray(iuts))
        return out;
      iuts.forEach((iut) => {
        if (!iut || !Array.isArray(iut.prices))
          return;
        iut.prices.forEach((p) => {
          if (p && !isNaN(Number(p.price)) && Number(p.price) > 0) {
            out.push({
              price: p.price,
              // Nombre de la lista de precios a la que pertenece
              label: p.label || "Precio",
              position: p.position || 0,
              unit_type_id: p.unit_type_id || iut.unit_type_id,
              unit_type_label: p.unit_type_label || iut.unit_type_label || p.unit_type_id || iut.unit_type_id,
              description: iut.description,
              quantity_unit: p.quantity_unit || iut.quantity_unit,
              ref: p
            });
          }
        });
      });
      return out.sort(
        (a, b) => a.position - b.position || String(a.unit_type_id).localeCompare(String(b.unit_type_id))
      );
    },
    /**
     * Nombre corto de la etiqueta para los chips ("Precio mayorista" -> "Mayorista").
     */
    shortLabel(option) {
      return String(option.label || "").replace(/^precio\s+/i, "") || "Precio";
    },
    /**
     * Un solo paso: aplica el precio elegido y agrega el producto al
     * carrito (antes había que marcar el precio y luego dar Enter/click).
     */
    pickPrice(opt, index) {
      const item = this.records[index];
      if (!item)
        return;
      (item.item_unit_types || []).forEach((iut) => {
        (iut.prices || []).forEach((p) => {
          if (p && p.selected)
            this.$set(p, "selected", false);
        });
      });
      this.$set(opt.ref, "selected", true);
      item.sale_unit_price = opt.price;
      item.unit_type_id = opt.unit_type_id;
      this.$set(item, "unit_type_label", opt.unit_type_label || opt.unit_type_id);
      this.$emit("clickAddItem", item);
    },
    openPricePick(row, index) {
      const options = this.priceOptions(row);
      if (!options.length)
        return;
      this.pricePick.row = row;
      this.pricePick.index = index;
      this.pricePick.options = options;
      this.pricePick.visible = true;
    },
    pickFromDialog(i) {
      const opt = this.pricePick.options[i];
      if (!opt)
        return;
      this.pickPrice(opt, this.pricePick.index);
      this.pricePick.visible = false;
    },
    /**
     * Nombres de los productos del pack (sets puede venir anidado).
     */
    packList(row) {
      const sets = row && row.sets;
      if (!Array.isArray(sets))
        return [];
      return typeof sets.flat === "function" ? sets.flat() : sets;
    },
    priceOptionsCount(item) {
      let count = 0;
      if (!item)
        return count;
      const iuts = item.item_unit_types;
      if (!iuts || !Array.isArray(iuts))
        return count;
      iuts.forEach((iut) => {
        if (!iut || !Array.isArray(iut.prices))
          return;
        iut.prices.forEach((p) => {
          if (p && !isNaN(Number(p.price)) && Number(p.price) > 0) {
            count++;
          }
        });
      });
      return count;
    },
    handle13() {
      if (this.searchFromBarcode)
        return;
      if (this.visibleTagsCustomer || this.keyboardBlocked()) {
        return false;
      }
      if (this.records.length == 1) {
        this.$emit("clickAddItem", this.records[0]);
      } else if (this.currentRow) {
        this.$emit("clickAddItem", this.currentRow);
      } else if (this.records.length > 0) {
        this.$emit("clickAddItem", this.records[0]);
      }
    },
    handle27() {
      if (this.showShortcuts) {
        this.showShortcuts = false;
        return;
      }
      const modalAbierto = [...document.querySelectorAll(".el-dialog__wrapper")].some((w) => getComputedStyle(w).display !== "none");
      if (modalAbierto)
        return;
      if (this.keyboardBlocked())
        return;
      this.$emit("escape");
    },
    /**
     * Ctrl+B / Cmd+B: enfocar el buscador de productos (desde cualquier
     * campo; Esc también vuelve al buscador pero además limpia).
     */
    handleFocusSearch() {
      const input = [...document.querySelectorAll(
        'input[placeholder="Buscar productos"]'
      )].find((i) => i.offsetParent !== null);
      if (input) {
        input.focus();
        input.select();
      }
    },
    handle119() {
      this.showShortcuts = !this.showShortcuts;
    },
    handle40() {
      if (this.searchFromBarcode)
        return;
      if (this.visibleTagsCustomer || this.keyboardBlocked()) {
        return;
      }
      this.currentIndex += 1;
      if (this.records[this.currentIndex]) {
        this.setCurrent(this.records[this.currentIndex]);
      } else {
        this.currentIndex = 0;
        this.setCurrent(this.records[0]);
      }
      this.scrollSelectedIntoView();
    },
    handle38() {
      if (this.visibleTagsCustomer || this.keyboardBlocked()) {
        return;
      }
      if (this.currentIndex == 0) {
        return;
      }
      this.currentIndex -= 1;
      this.setCurrent(this.records[this.currentIndex]);
      this.scrollSelectedIntoView();
    },
    setCurrent(row) {
      this.$refs.singleTable.setCurrentRow(row);
    },
    scrollSelectedIntoView() {
      this.$nextTick(() => {
        if (!this.$refs.singleTable)
          return;
        const rows = this.$refs.singleTable.$el.querySelectorAll(
          ".el-table__body > tbody > tr"
        );
        const row = rows[this.currentIndex];
        if (row && row.scrollIntoView) {
          row.scrollIntoView({ block: "nearest" });
        }
      });
    },
    /**
     * Única fuente de la selección: cualquier cambio (flechas, hover,
     * click) pasa por aquí y sincroniza el índice del teclado, de modo
     * que lo resaltado es siempre lo que agrega Enter.
     */
    handleCurrentChange(val) {
      this.currentRow = val;
      if (val && typeof val.index === "number") {
        this.currentIndex = val.index;
      }
    },
    /**
     * El hover mueve la selección real (no un segundo resaltado): así el
     * mouse y el teclado nunca apuntan a filas distintas.
     */
    onRowHover(row) {
      if (row && row !== this.currentRow)
        this.setCurrent(row);
    },
    /**
     * Click sobre la fila agrega el producto (igual que en la vista de
     * tarjetas). Los botones internos (stock, precios, historial)
     * conservan su acción propia.
     */
    onRowClick(row, column, event) {
      if (event && event.target && event.target.closest("button, a, .el-popover")) {
        return;
      }
      this.$emit("clickAddItem", row);
    },
    clickWarehouseDetail(id) {
      this.$emit("clickWarehouseDetail", id);
    },
    clickHistorySales(id) {
      this.$emit("clickHistorySales", id);
    },
    clickHistoryPurchases(id) {
      this.$emit("clickHistoryPurchases", id);
    },
    reset() {
      this.currentIndex = 0;
      this.setCurrent(this.records[this.currentIndex]);
    },
    stampIndex({ row, rowIndex }) {
      row.index = rowIndex;
      return "font-weight-semibold";
    },
    headerFont() {
      return "font-weight-semibold";
    }
  }
};
var _sfc_render$2 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "pos-table" }, [_c("div", { staticClass: "pos-table__toolbar" }, [_vm._m(0), _c("div", { staticClass: "pos-table__toolbar-actions" }, [_c("button", { staticClass: "pos-table__toolbar-btn", attrs: { "type": "button", "title": "Ver todos los atajos de teclado (F8)" }, on: { "click": function($event) {
    _vm.showShortcuts = true;
  } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M2 6m0 2a2 2 0 0 1 2 -2h16a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M6 10l0 .01" } }), _c("path", { attrs: { "d": "M10 10l0 .01" } }), _c("path", { attrs: { "d": "M14 10l0 .01" } }), _c("path", { attrs: { "d": "M18 10l0 .01" } }), _c("path", { attrs: { "d": "M6 14l0 .01" } }), _c("path", { attrs: { "d": "M18 14l0 .01" } }), _c("path", { attrs: { "d": "M10 14l4 .01" } })]), _vm._v(" Atajos ")]), _c("el-popover", { attrs: { "placement": "bottom-end", "width": "210", "trigger": "click" } }, [_c("div", { staticClass: "pos-table__cols" }, [_c("p", { staticClass: "pos-table__cols-title" }, [_vm._v("Columnas visibles")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.codigo, callback: function($$v) {
    _vm.$set(_vm.cols, "codigo", $$v);
  }, expression: "cols.codigo" } }, [_vm._v("Código")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.marca, callback: function($$v) {
    _vm.$set(_vm.cols, "marca", $$v);
  }, expression: "cols.marca" } }, [_vm._v("Marca")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.precio, callback: function($$v) {
    _vm.$set(_vm.cols, "precio", $$v);
  }, expression: "cols.precio" } }, [_vm._v("Precio")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.unidad, callback: function($$v) {
    _vm.$set(_vm.cols, "unidad", $$v);
  }, expression: "cols.unidad" } }, [_vm._v("Unidad")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.pack, callback: function($$v) {
    _vm.$set(_vm.cols, "pack", $$v);
  }, expression: "cols.pack" } }, [_vm._v("Pack")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.stock, callback: function($$v) {
    _vm.$set(_vm.cols, "stock", $$v);
  }, expression: "cols.stock" } }, [_vm._v("Stock")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.lista_precios, callback: function($$v) {
    _vm.$set(_vm.cols, "lista_precios", $$v);
  }, expression: "cols.lista_precios" } }, [_vm._v("Lista precios")]), _c("el-checkbox", { on: { "change": _vm.saveCols }, model: { value: _vm.cols.historial, callback: function($$v) {
    _vm.$set(_vm.cols, "historial", $$v);
  }, expression: "cols.historial" } }, [_vm._v("Historial ventas")])], 1), _c("button", { staticClass: "pos-table__toolbar-btn", attrs: { "slot": "reference", "type": "button", "title": "Elegir qué columnas mostrar" }, slot: "reference" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } })]), _vm._v(" Columnas ")])])], 1)]), _c("el-table", { ref: "singleTable", staticStyle: { "width": "100%" }, attrs: { "data": _vm.records, "highlight-current-row": "", "header-cell-class-name": _vm.headerFont, "row-class-name": _vm.stampIndex }, on: { "current-change": _vm.handleCurrentChange, "cell-mouse-enter": _vm.onRowHover, "row-click": _vm.onRowClick } }, [_c("el-table-column", { attrs: { "type": "index", "width": "50" } }), _c("el-table-column", { attrs: { "property": "description", "label": "Nombre", "min-width": "180" } }), _vm.cols.codigo ? _c("el-table-column", { attrs: { "property": "internal_id", "label": "Código", "width": "120" } }) : _vm._e(), _vm.cols.marca ? _c("el-table-column", { attrs: { "property": "brand", "label": "Marca", "width": "120" } }) : _vm._e(), _vm.cols.precio ? _c("el-table-column", { attrs: { "label": "Precio", "width": "110", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(" " + _vm._s(row.currency_type_symbol) + " " + _vm._s(_vm.formatPrice(row.sale_unit_price)) + " ")];
  } }], null, false, 3488351696) }) : _vm._e(), _vm.cols.unidad ? _c("el-table-column", { attrs: { "property": "unit_type_id", "label": "Unidad", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))];
  } }], null, false, 2244117552) }) : _vm._e(), _vm.cols.pack ? _c("el-table-column", { attrs: { "label": "Pack", "width": "140" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm.packList(row).length ? _c("div", { staticClass: "pos-table__pack" }, _vm._l(_vm.packList(row), function(set_name, i) {
      return _c("span", { key: i }, [_vm._v(_vm._s(set_name))]);
    }), 0) : _vm._e()];
  } }], null, false, 273558880) }) : _vm._e(), _vm.cols.stock ? _c("el-table-column", { attrs: { "label": "Stock" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row, $index }) {
    return [_vm.config.product_only_location == true ? _c("div", [_vm._v(" " + _vm._s(row.stock) + " ")]) : _c("div", [_vm.typeUser == "seller" && row.unit_type_id != "ZZ" ? [_vm._v(_vm._s(row.stock))] : _vm.typeUser != "seller" && row.unit_type_id != "ZZ" ? [_c("button", { staticClass: "pos-table__icon-btn", attrs: { "type": "button", "title": "Ver stock por almacén (F4)" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickWarehouseDetail(row);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5" } }), _c("path", { attrs: { "d": "M12 12l8 -4.5" } }), _c("path", { attrs: { "d": "M12 12l0 9" } }), _c("path", { attrs: { "d": "M12 12l-8 -4.5" } }), _c("path", { attrs: { "d": "M16 5.25l-8 4.5" } })])]), $index === _vm.currentIndex ? _c("span", { staticClass: "pos-key pos-key--hint" }, [_vm._v("F4")]) : _vm._e()] : _vm._e()], 2)];
  } }], null, false, 3166976834) }) : _vm._e(), _vm.cols.lista_precios ? _c("el-table-column", { attrs: { "label": "Lista precios", "min-width": "150" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row, $index }) {
    return [_vm.priceOptions(row).length > 0 ? _c("div", { staticClass: "pos-price-chips" }, [_vm._l(_vm.priceOptions(row).slice(0, 2), function(opt, i) {
      return _c("button", { key: i, staticClass: "pos-price-chip", attrs: { "type": "button", "title": opt.label + ": agregar al carrito con precio " + _vm.formatPrice(opt.price) + " (" + (opt.unit_type_label || opt.unit_type_id) + ")" }, on: { "click": function($event) {
        $event.stopPropagation();
        return _vm.pickPrice(opt, $index);
      } } }, [_c("span", { staticClass: "pos-price-chip__label" }, [_vm._v(_vm._s(_vm.shortLabel(opt)))]), _vm._v(" " + _vm._s(_vm.formatPrice(opt.price)) + " ")]);
    }), _vm.priceOptions(row).length > 2 ? _c("button", { staticClass: "pos-price-chip pos-price-chip--more", attrs: { "type": "button", "title": "Ver los " + _vm.priceOptions(row).length + " precios (F2)" }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.openPricePick(row, $index);
    } } }, [_vm._v(" +" + _vm._s(_vm.priceOptions(row).length - 2) + " ")]) : _vm._e()], 2) : _c("span", { staticClass: "pos-table__muted" }, [_vm._v("Sin lista")])];
  } }], null, false, 659227012) }) : _vm._e(), _vm.cols.historial ? _c("el-table-column", { attrs: { "label": "Historial", "width": "110" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row, $index }) {
    return [_c("button", { staticClass: "pos-table__icon-btn", attrs: { "type": "button", "title": "Historial de ventas del producto (F9)" }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.clickHistorySales(row.item_id);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 8l0 4l2 2" } }), _c("path", { attrs: { "d": "M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" } })])]), $index === _vm.currentIndex ? _c("span", { staticClass: "pos-key pos-key--hint" }, [_vm._v("F9")]) : _vm._e()];
  } }], null, false, 2601604899) }) : _vm._e()], 1), _c("el-dialog", { attrs: { "title": "Atajos de teclado", "visible": _vm.showShortcuts, "width": "500px", "append-to-body": "", "close-on-press-escape": false, "custom-class": "pos-shortcuts" }, on: { "update:visible": function($event) {
    _vm.showShortcuts = $event;
  } } }, [_c("ul", { staticClass: "pos-shortcuts__list" }, [_c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("↑")]), _vm._v(" "), _c("span", { staticClass: "pos-key" }, [_vm._v("↓")])]), _c("span", [_vm._v("Moverse por la lista de productos")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("Enter")])]), _c("span", [_vm._v("Agregar el producto resaltado al carrito")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("Esc")])]), _c("span", [_vm._v("Cerrar la ventana abierta (historial, stock, precios); si no hay ninguna, limpia la búsqueda")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("Ctrl")]), _vm._v(" "), _c("span", { staticClass: "pos-key" }, [_vm._v("B")])]), _c("span", [_vm._v("Ir al buscador de productos desde cualquier campo")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("Click")])]), _c("span", [_vm._v("Un click sobre la fila también agrega el producto")])]), _vm.originIsGarage ? _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("F1")])]), _c("span", [_vm._v("Activar/desactivar búsqueda por código de barras")])]) : _vm._e(), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("F2")])]), _c("span", [_vm._v("Abrir los precios del producto resaltado")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("1")]), _c("span", { staticClass: "pos-key" }, [_vm._v("…")]), _c("span", { staticClass: "pos-key" }, [_vm._v("9")])]), _c("span", [_vm._v("Con los precios abiertos, agrega con ese precio")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("F4")])]), _c("span", [_vm._v("Ver stock por almacén del producto resaltado")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("F9")])]), _c("span", [_vm._v("Ver historial de ventas del producto resaltado")])]), _c("li", [_c("span", [_c("span", { staticClass: "pos-key" }, [_vm._v("F8")])]), _c("span", [_vm._v("Mostrar esta ayuda")])])]), _c("p", { staticClass: "pos-shortcuts__note" }, [_vm._v(" Escribe en el buscador y usa las flechas sin soltar el teclado: el primer resultado queda resaltado y con "), _c("span", { staticClass: "pos-key" }, [_vm._v("Enter")]), _vm._v(" lo agregas directamente. ")])]), _c("el-dialog", { attrs: { "title": _vm.pricePick.row ? "Precios · " + _vm.pricePick.row.description : "Precios", "visible": _vm.pricePick.visible, "width": "400px", "append-to-body": "", "close-on-press-escape": false, "custom-class": "pos-shortcuts pos-price-pick" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.pricePick, "visible", $event);
  } } }, [_c("ul", { staticClass: "pos-price-pick__list" }, _vm._l(_vm.pricePick.options, function(opt, i) {
    return _c("li", { key: i }, [_c("button", { staticClass: "pos-price-pick__opt", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.pickFromDialog(i);
    } } }, [_c("span", { staticClass: "pos-key" }, [_vm._v(_vm._s(i < 9 ? i + 1 : "·"))]), _c("span", { staticClass: "pos-price-pick__info" }, [_c("span", { staticClass: "pos-price-pick__label" }, [_vm._v(_vm._s(opt.label))]), _c("span", { staticClass: "pos-price-pick__meta" }, [_vm._v(" " + _vm._s(opt.unit_type_label || opt.unit_type_id)), opt.description ? [_vm._v(" · " + _vm._s(opt.description))] : _vm._e(), Number(opt.quantity_unit) > 1 ? [_vm._v(" · x" + _vm._s(opt.quantity_unit))] : _vm._e()], 2)]), _c("span", { staticClass: "pos-price-pick__price" }, [_vm._v(" " + _vm._s(_vm.pricePick.row ? _vm.pricePick.row.currency_type_symbol : "") + " " + _vm._s(_vm.formatPrice(opt.price)) + " ")])])]);
  }), 0), _c("p", { staticClass: "pos-shortcuts__note" }, [_vm._v(" Presiona el número del precio (o haz click) para agregar el producto al carrito con ese precio. ")])]), _c("item-unit-types-table", { attrs: { "showDialog": _vm.showDialogItemUnitTypes, "itemUnitTypes": _vm.itemUnitTypes }, on: { "update:showDialog": function($event) {
    _vm.showDialogItemUnitTypes = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogItemUnitTypes = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$2 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "pos-table__hints" }, [_c("span", { staticClass: "pos-key" }, [_vm._v("B")]), _c("span", { staticClass: "pos-table__hint-text" }, [_vm._v("buscar")]), _c("span", { staticClass: "pos-key" }, [_vm._v("↑")]), _c("span", { staticClass: "pos-key" }, [_vm._v("↓")]), _c("span", { staticClass: "pos-table__hint-text" }, [_vm._v("navegar")]), _c("span", { staticClass: "pos-key" }, [_vm._v("Enter")]), _c("span", { staticClass: "pos-table__hint-text" }, [_vm._v("agregar")]), _c("span", { staticClass: "pos-key" }, [_vm._v("Esc")]), _c("span", { staticClass: "pos-table__hint-text" }, [_vm._v("limpiar búsqueda")])]);
}];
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
const TableItems = __component__$2.exports;
const item_unit_types_vue_vue_type_style_index_0_lang = "";
const _sfc_main$1 = {
  // baseItem: producto del POS; si llega, se ofrece también su precio por unidad.
  // preferredUnitTypeId: presentación escaneada, se preselecciona su precio.
  // priceLabelId: lista de precios elegida en el POS; si llega, solo los precios de esa lista.
  props: ["showDialog", "itemUnitTypes", "itemDescription", "currencySymbol", "baseItem", "preferredUnitTypeId", "priceLabelId"],
  data() {
    return {
      active_index: 0
    };
  },
  computed: {
    /**
     * Una opción por cada precio de cada presentación (como el popover
     * "Precios"). Si la presentación no trae lista de precios, una sola
     * opción con su precio por defecto.
     */
    options() {
      const options = [];
      const label_id = this.priceLabelId ? parseInt(this.priceLabelId) : null;
      if (this.baseItem && !label_id) {
        const amount = resolvePresentationPrice({
          price: this.baseItem.base_sale_unit_price ?? this.baseItem.original_sale_unit_price ?? this.baseItem.sale_unit_price
        });
        if (amount !== null) {
          options.push({
            key: "base",
            unit: this.baseItem.base_unit_type_label || this.baseItem.base_unit_type_id || this.baseItem.unit_type_label || this.baseItem.unit_type_id,
            description: "Unidad",
            quantity_unit: 1,
            value: { is_base: true },
            amount,
            price_label: "Precio unidad",
            is_default: false,
            unit_type_ref: null
          });
        }
      }
      (this.itemUnitTypes || []).forEach((unit_type) => {
        const base = {
          unit: unit_type.unit_type_label || unit_type.unit_type_id,
          description: unit_type.description,
          quantity_unit: parseFloat(unit_type.quantity_unit) || 0
        };
        const prices = (Array.isArray(unit_type.prices) ? unit_type.prices : []).filter((p) => resolvePresentationPrice({ price: p.price }) !== null).filter((p) => !label_id || parseInt(p.price_label_id) === label_id);
        if (prices.length === 0) {
          if (label_id)
            return;
          options.push({
            ...base,
            key: `${unit_type.id}`,
            value: unit_type,
            amount: resolvePresentationPrice(unit_type),
            price_label: null,
            is_default: false,
            unit_type_ref: unit_type.id
          });
          return;
        }
        const default_position = parseInt(unit_type.price_default);
        prices.forEach((price, index) => {
          const position = parseInt(price.position ?? (price.price_label || {}).position);
          options.push({
            ...base,
            key: `${unit_type.id}-${price.id || index}`,
            // Misma forma que el precio del popover: setPriceItem usa
            // price, unit_type_id, quantity_unit y description
            value: {
              ...price,
              unit_type_id: unit_type.unit_type_id,
              unit_type_label: unit_type.unit_type_label,
              description: unit_type.description,
              quantity_unit: unit_type.quantity_unit
            },
            amount: resolvePresentationPrice({ price: price.price }),
            price_label: price.label || (price.price_label || {}).label || null,
            is_default: !isNaN(default_position) && position === default_position,
            unit_type_ref: unit_type.id
          });
        });
      });
      return options;
    }
  },
  methods: {
    create() {
      const preferred = this.preferredUnitTypeId;
      const preferred_index = preferred ? this.options.findIndex((o) => o.unit_type_ref === preferred && o.is_default) : -1;
      const preferred_any = preferred && preferred_index < 0 ? this.options.findIndex((o) => o.unit_type_ref === preferred) : -1;
      const default_index = this.options.findIndex((o) => o.is_default);
      this.active_index = [preferred_index, preferred_any, default_index].find((i) => i >= 0) ?? 0;
    },
    initFocus() {
      if (this.$refs.list)
        this.$refs.list.focus();
      this.scrollToActive();
    },
    onKeydown(e) {
      const total = this.options.length;
      if (!total)
        return;
      if (["ArrowDown", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        this.active_index = (this.active_index + 1) % total;
        this.scrollToActive();
      } else if (["ArrowUp", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        this.active_index = (this.active_index - 1 + total) % total;
        this.scrollToActive();
      } else if (e.key === "Enter") {
        e.preventDefault();
      } else if (/^[1-9]$/.test(e.key) && parseInt(e.key) <= total) {
        e.preventDefault();
        this.choose(parseInt(e.key) - 1);
      }
    },
    scrollToActive() {
      this.$nextTick(() => {
        const el = (this.$refs[`option_${this.active_index}`] || [])[0];
        if (el && el.scrollIntoView)
          el.scrollIntoView({ block: "nearest" });
      });
    },
    choose(index) {
      const option = this.options[index];
      if (!option) {
        this.$message.warning("No ha seleccionado un precio");
        return;
      }
      if (this.$listeners.select) {
        this.$emit("select", option.value);
      } else {
        this.$eventHub.$emit("enterSelectItemUnitType", option.value);
      }
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": true, "append-to-body": "", "top": "10vh", "width": "520px", "custom-class": "pos-price-dialog" }, on: { "close": _vm.close, "open": _vm.create, "opened": _vm.initFocus } }, [_c("div", { staticClass: "pos-price-dialog__header", attrs: { "slot": "title" }, slot: "title" }, [_c("span", { staticClass: "pos-price-dialog__title" }, [_vm._v("Seleccionar precio")]), _vm.itemDescription ? _c("span", { staticClass: "pos-price-dialog__subtitle" }, [_vm._v(_vm._s(_vm.itemDescription))]) : _vm._e()]), _c("div", { ref: "list", staticClass: "pos-price-dialog__list", attrs: { "tabindex": "0", "role": "listbox", "aria-label": "Precios disponibles" }, on: { "keydown": _vm.onKeydown, "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    return _vm.choose(_vm.active_index);
  } } }, [_vm._l(_vm.options, function(option, index) {
    return _c("button", { key: option.key, ref: `option_${index}`, refInFor: true, staticClass: "pos-price-dialog__option", class: { "is-active": index === _vm.active_index }, attrs: { "type": "button", "role": "option", "tabindex": "-1", "aria-selected": index === _vm.active_index }, on: { "mouseenter": function($event) {
      _vm.active_index = index;
    }, "click": function($event) {
      return _vm.choose(index);
    } } }, [_c("span", { staticClass: "pos-price-dialog__key" }, [_vm._v(_vm._s(index < 9 ? index + 1 : ""))]), _c("span", { staticClass: "pos-price-dialog__info" }, [_c("span", { staticClass: "pos-price-dialog__label" }, [_vm._v(" " + _vm._s(option.price_label || "Precio") + " "), option.is_default ? _c("span", { staticClass: "pos-price-dialog__badge" }, [_vm._v("Por defecto")]) : _vm._e()]), _c("span", { staticClass: "pos-price-dialog__meta" }, [_vm._v(" " + _vm._s(option.unit) + " "), option.quantity_unit > 1 ? [_vm._v(" · " + _vm._s(option.quantity_unit) + " und.")] : _vm._e(), option.description ? [_vm._v(" · " + _vm._s(option.description))] : _vm._e()], 2)]), _c("span", { staticClass: "pos-price-dialog__amount", class: { "is-empty": option.amount === null } }, [option.amount !== null ? [_c("small", [_vm._v(_vm._s(_vm.currencySymbol || "S/"))]), _vm._v(_vm._s(option.amount.toFixed(2)) + " ")] : [_vm._v("Sin precio")]], 2)]);
  }), _vm.options.length === 0 ? _c("div", { staticClass: "pos-price-dialog__empty" }, [_vm._v(" El producto no tiene precios registrados ")]) : _vm._e()], 2), _c("div", { staticClass: "pos-price-dialog__footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("span", { staticClass: "pos-price-dialog__hint" }, [_c("kbd", [_vm._v("↑")]), _c("kbd", [_vm._v("↓")]), _vm._v(" moverse "), _c("kbd", [_vm._v("Enter")]), _vm._v(" elegir "), _c("kbd", [_vm._v("1-9")]), _vm._v(" directo ")]), _c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const ItemUnitTypes = __component__$1.exports;
const variations_modal_vue_vue_type_style_index_0_scoped_54ee786c_lang = "";
const variations_modal_vue_vue_type_style_index_1_lang = "";
const VIEW_STORAGE_KEY = "pos_variations_view";
const _sfc_main = {
  name: "PosVariationsModal",
  props: ["showDialog", "parent"],
  data() {
    return {
      view: localStorage.getItem(VIEW_STORAGE_KEY) || "gallery",
      selection: {},
      search: "",
      stockControl: true
    };
  },
  computed: {
    titleDialog() {
      return this.parent ? `Variaciones · ${this.parent.description}` : "Variaciones";
    },
    variations() {
      return this.parent && this.parent.variations ? this.parent.variations : [];
    },
    currencySymbol() {
      return this.parent ? this.parent.currency_type_symbol : "S/";
    },
    filteredVariations() {
      const terms = this.search.toLowerCase().split(" ").filter((term) => term !== "");
      if (terms.length === 0)
        return this.variations;
      return this.variations.filter((variation) => {
        const haystack = [
          variation.variation_label,
          variation.description,
          variation.internal_id,
          variation.barcode,
          this.attributesOf(variation).map((attribute) => `${attribute.variable} ${attribute.value}`).join(" ")
        ].join(" ").toLowerCase();
        return terms.every((term) => haystack.indexOf(term) !== -1);
      });
    },
    variables() {
      const list = [];
      const index = {};
      this.variations.forEach((variation) => {
        this.attributesOf(variation).forEach((attribute) => {
          if (!attribute.variable)
            return;
          const variable_key = `variable-${attribute.variable}`;
          if (!index[variable_key]) {
            index[variable_key] = { name: attribute.variable, values: [], seen: {} };
            list.push(index[variable_key]);
          }
          const value_key = `value-${attribute.value}`;
          if (!index[variable_key].seen[value_key]) {
            index[variable_key].seen[value_key] = true;
            index[variable_key].values.push({ value: attribute.value, color: attribute.color });
          }
        });
      });
      return list;
    },
    isGallery() {
      return this.view === "gallery" && this.variables.length > 0;
    },
    current() {
      if (this.variables.length === 0)
        return null;
      return this.variations.find((variation) => {
        return this.variables.every((variable) => {
          return this.attributeValue(variation, variable.name) === this.selection[variable.name];
        });
      }) || null;
    },
    currentLabel() {
      return this.current ? this.current.variation_label || "" : "";
    },
    currentPrice() {
      return this.current ? this.current.sale_unit_price : this.parent ? this.parent.sale_unit_price : 0;
    },
    currentImage() {
      if (this.current && this.current.image_url)
        return this.current.image_url;
      return this.parent ? this.parent.image_url : "";
    }
  },
  watch: {
    parent() {
      this.resetSelection();
    }
  },
  methods: {
    open() {
      this.resetSelection();
      this.loadStockControl();
    },
    loadStockControl() {
      this.$http.get("/inventories/configuration/record").then((response) => {
        const config = response.data.data || response.data;
        this.stockControl = !!config.stock_control;
      }).catch(() => {
      });
    },
    canSell(variation) {
      return !this.stockControl || parseFloat(variation.stock || 0) > 0;
    },
    changeView(value) {
      localStorage.setItem(VIEW_STORAGE_KEY, value);
    },
    attributesOf(variation) {
      return variation.variation_attributes || [];
    },
    attributeValue(variation, variable_name) {
      const attribute = this.attributesOf(variation).find((row) => row.variable === variable_name);
      return attribute ? attribute.value : null;
    },
    selectionOf(variation) {
      const selection = {};
      this.attributesOf(variation).forEach((attribute) => {
        if (attribute.variable)
          selection[attribute.variable] = attribute.value;
      });
      return selection;
    },
    resetSelection() {
      const variation = this.variations.find((row) => parseFloat(row.stock || 0) > 0) || this.variations[0];
      this.selection = variation ? this.selectionOf(variation) : {};
      this.search = "";
    },
    isValueAvailable(variable_name, value) {
      return this.variations.some((variation) => {
        return this.attributeValue(variation, variable_name) === value && this.canSell(variation);
      });
    },
    selectValue(variable_name, value) {
      const next = Object.assign({}, this.selection, { [variable_name]: value });
      const exists = this.variations.some((variation) => {
        return this.variables.every((variable) => {
          return this.attributeValue(variation, variable.name) === next[variable.name];
        });
      });
      if (exists) {
        this.selection = next;
        return;
      }
      const fallback = this.variations.find((variation) => {
        return this.attributeValue(variation, variable_name) === value;
      });
      if (fallback)
        this.selection = this.selectionOf(fallback);
    },
    formatPrice(price) {
      return parseFloat(price || 0).toFixed(2);
    },
    formatStock(stock) {
      return parseFloat(stock || 0);
    },
    selectVariation(variation) {
      if (!variation)
        return;
      if (!this.canSell(variation)) {
        return this.$message.warning("La variación no tiene stock disponible");
      }
      this.$emit("select", variation);
      this.close();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": true, "append-to-body": "", "custom-class": "pos-variations-dialog", "top": "7vh", "width": _vm.isGallery ? "780px" : "480px" }, on: { "open": _vm.open, "close": _vm.close } }, [_c("div", { staticClass: "variations-title", attrs: { "slot": "title" }, slot: "title" }, [_c("span", { staticClass: "el-dialog__title" }, [_vm._v(_vm._s(_vm.titleDialog))]), _vm.variables.length > 0 ? _c("el-radio-group", { staticClass: "d-flex", attrs: { "size": "mini" }, on: { "change": _vm.changeView }, model: { value: _vm.view, callback: function($$v) {
    _vm.view = $$v;
  }, expression: "view" } }, [_c("el-radio-button", { attrs: { "label": "gallery" } }, [_vm._v("Atributos")]), _c("el-radio-button", { attrs: { "label": "list" } }, [_vm._v("Lista")])], 1) : _vm._e()], 1), _vm.isGallery ? _c("div", { staticClass: "variation-gallery" }, [_c("div", { staticClass: "variation-gallery__image" }, [_c("img", { attrs: { "src": _vm.currentImage, "alt": "" } })]), _c("div", { staticClass: "variation-gallery__info" }, [_c("h4", { staticClass: "variation-gallery__name" }, [_vm._v(" " + _vm._s(_vm.parent.description)), _vm.currentLabel ? [_vm._v(" · " + _vm._s(_vm.currentLabel))] : _vm._e()], 2), _c("div", { staticClass: "variation-gallery__price" }, [_vm._v(" " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatPrice(_vm.currentPrice)) + " ")]), _vm._l(_vm.variables, function(variable) {
    return _c("div", { key: "variable-" + variable.name, staticClass: "variation-gallery__group" }, [_c("label", [_vm._v(_vm._s(variable.name))]), _c("div", { staticClass: "variation-gallery__values" }, _vm._l(variable.values, function(value) {
      return _c("span", { key: variable.name + "-" + value.value, staticClass: "attr-chip", class: {
        active: _vm.selection[variable.name] === value.value,
        "is-empty": !_vm.isValueAvailable(variable.name, value.value)
      }, on: { "click": function($event) {
        return _vm.selectValue(variable.name, value.value);
      } } }, [value.color ? _c("span", { staticClass: "attr-chip__dot", style: { background: value.color } }) : _vm._e(), _vm._v(_vm._s(value.value) + " ")]);
    }), 0)]);
  }), _c("div", { staticClass: "variation-gallery__stock" }, [_vm.current ? [_c("span", { staticClass: "fw-semibold" }, [_vm._v("Disponible: " + _vm._s(_vm.formatStock(_vm.current.stock)))]), _c("el-tag", { attrs: { "size": "mini", "type": _vm.current.stock > 0 ? "success" : "danger", "effect": "plain" } }, [_vm._v(_vm._s(_vm.current.stock > 0 ? "En stock" : "Sin stock"))]), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(_vm._s(_vm.current.internal_id)), _vm.current.barcode ? [_vm._v(" · " + _vm._s(_vm.current.barcode))] : _vm._e()], 2)] : _c("span", { staticClass: "text-muted" }, [_vm._v("Esta combinación no existe")])], 2)], 2)]) : [_c("el-input", { staticClass: "mb-3 mt-2", attrs: { "size": "small", "clearable": "", "prefix-icon": "el-icon-search", "placeholder": "Buscar por atributo, código o código de barras" }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } }), _c("div", { staticClass: "variations-list" }, [_vm._l(_vm.filteredVariations, function(variation) {
    return _c("div", { key: variation.id, staticClass: "variation-row", class: { disabled: !_vm.canSell(variation) }, on: { "click": function($event) {
      return _vm.selectVariation(variation);
    } } }, [_c("div", [_c("span", { staticClass: "fw-semibold" }, [_vm._v(_vm._s(variation.variation_label || variation.description))]), _c("small", { staticClass: "text-muted d-block" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)]), _c("div", { staticClass: "text-end" }, [_c("span", { staticClass: "fw-semibold text-primary d-block" }, [_vm._v(_vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatPrice(variation.sale_unit_price)))]), _c("small", { class: variation.stock > 0 ? "text-success" : "text-danger" }, [_vm._v(" Stock: " + _vm._s(_vm.formatStock(variation.stock)) + " ")])])]);
  }), _vm.variations.length === 0 ? _c("p", { staticClass: "text-muted text-center py-3 mb-0" }, [_vm._v(" Este producto no tiene variaciones activas ")]) : _vm.filteredVariations.length === 0 ? _c("p", { staticClass: "text-muted text-center py-3 mb-0" }, [_vm._v(" Ninguna variación coincide con «" + _vm._s(_vm.search) + "» ")]) : _vm._e()], 2)], _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.isGallery ? _c("el-button", { attrs: { "type": "primary", "disabled": !_vm.current || !_vm.canSell(_vm.current) }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.selectVariation(_vm.current);
  } } }, [_vm._v("Agregar")]) : _vm._e()], 1)], 2);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "54ee786c",
  null,
  null
);
const VariationsModal = __component__.exports;
export {
  DiscountPermissionForm as D,
  HistoryPurchasesForm as H,
  ItemForm as I,
  TableItems as T,
  VariationsModal as V,
  ItemUnitTypes as a,
  resolvePresentationPrice as r
};
