import { E as ExtraInfo } from "./extra_info-c2326203.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const _sfc_main = {
  props: [
    "recordId"
  ],
  components: {
    ExtraInfo
  },
  computed: {
    forOnlyShowAllDetails() {
      if (this.onlyShowAllDetails != void 0 && this.onlyShowAllDetails != null)
        return this.onlyShowAllDetails;
      return false;
    },
    globalIgvHandling() {
      if (this.config && this.config.global_igv_handling !== void 0) {
        return !!this.config.global_igv_handling;
      }
      return true;
    },
    ...mapState([
      "colors",
      "CatItemSize",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "config"
    ]),
    isService: function() {
      if (this.form !== void 0) {
        if (this.form.unit_type_id !== void 0 && this.form.unit_type_id === "ZZ") {
          if (this.activeName == "second" || this.activeName == "third" || this.activeName == "five") {
            this.activeName = "first";
          }
          return true;
        }
      }
      return false;
    },
    canSeeProduction: function() {
      if (this.config && this.config.production_app)
        return this.config.production_app;
      return false;
    },
    requireSupply: function() {
      if (this.form.is_for_production) {
        if (this.form.is_for_production == true)
          return true;
      }
      return false;
    },
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    showPharmaElement() {
      if (this.fromPharmacy === true)
        return true;
      if (this.config.is_pharmacy === true)
        return true;
      return false;
    },
    showPointSystem() {
      if (this.config)
        return this.config.enabled_point_system;
      return false;
    },
    showRestrictSaleItemsCpe() {
      if (this.config)
        return this.config.restrict_sale_items_cpe;
      return false;
    }
  },
  data() {
    return {
      loading_search: false,
      showDialogLots: false,
      form_category: { add: false, name: null, id: null },
      form_brand: { add: false, name: null, id: null },
      warehouses: [],
      items: [],
      loading_submit: false,
      showPercentagePerception: false,
      has_percentage_perception: false,
      percentage_perception: null,
      enabled_percentage_of_profit: false,
      titleDialog: null,
      resource: "items",
      errors: {},
      item_suplly: {},
      headers: headers_token,
      form: {
        item_supplies: [],
        is_for_production: false
      },
      // configuration: {},
      unit_types: [],
      currency_types: [],
      system_isc_types: [],
      affectation_igv_types: [],
      categories: [],
      brands: [],
      accounts: [],
      show_has_igv: true,
      purchase_show_has_igv: true,
      have_account: false,
      item_unit_type: {
        id: null,
        unit_type_id: null,
        quantity_unit: 0,
        price1: 0,
        price2: 0,
        price3: 0,
        price_default: 2
      },
      attribute_types: [],
      activeName: "first",
      fromPharmacy: false,
      inventory_configuration: null
    };
  },
  async created() {
    this.loadConfiguration();
    if (this.pharmacy !== void 0 && this.pharmacy == true) {
      this.fromPharmacy = true;
    }
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      let data = response.data;
      this.unit_types = data.unit_types;
      this.accounts = data.accounts;
      this.currency_types = data.currency_types;
      this.system_isc_types = data.system_isc_types;
      this.affectation_igv_types = data.affectation_igv_types;
      this.warehouses = data.warehouses;
      this.categories = data.categories;
      this.brands = data.brands;
      this.attribute_types = data.attribute_types;
      if (this.canShowExtraData) {
        this.$store.commit("setColors", data.colors);
        this.$store.commit("setCatItemSize", data.CatItemSize);
        this.$store.commit("setCatItemUnitsPerPackage", data.CatItemUnitsPerPackage);
        this.$store.commit("setCatItemStatus", data.CatItemStatus);
        this.$store.commit("setCatItemMoldCavity", data.CatItemMoldCavity);
        this.$store.commit("setCatItemMoldProperty", data.CatItemMoldProperty);
        this.$store.commit("setCatItemUnitBusiness", data.CatItemUnitBusiness);
        this.$store.commit("setCatItemPackageMeasurement", data.CatItemPackageMeasurement);
        this.$store.commit("setCatItemProductFamily", data.CatItemPackageMeasurement);
      }
      this.$store.commit("setConfiguration", data.configuration);
      this.loadConfiguration();
      this.form.sale_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.inventory_configuration = data.inventory_configuration;
    });
    this.$eventHub.$on("submitPercentagePerception", (data) => {
      this.form.percentage_perception = data;
      if (!this.form.percentage_perception)
        this.has_percentage_perception = false;
    });
    this.$eventHub.$on("reloadTables", () => {
      this.reloadTables();
    });
    await this.setDefaultConfiguration();
    this.create();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    setDefaultConfiguration() {
      this.form.sale_affectation_igv_type_id = this.config ? this.config.affectation_igv_type_id : "10";
      this.$http.get(`/configurations/record`).then((response) => {
        const isGlobal = response.data.data.global_igv_handling !== false;
        this.form.has_igv = isGlobal ? true : response.data.data.include_igv;
        this.form.purchase_has_igv = isGlobal ? true : response.data.data.include_igv;
        this.$store.commit("setConfiguration", response.data.data);
        this.loadConfiguration();
      });
    },
    purchaseChangeIsc() {
      if (!this.form.purchase_has_isc) {
        this.form.purchase_system_isc_type_id = null;
        this.form.purchase_percentage_isc = 0;
      }
    },
    changeIsc() {
      if (!this.form.has_isc) {
        this.form.system_isc_type_id = null;
        this.form.percentage_isc = 0;
      }
    },
    clickAddAttribute() {
      this.form.attributes.push({
        attribute_type_id: null,
        description: null,
        value: null,
        start_date: null,
        end_date: null,
        duration: null
      });
    },
    async reloadTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.unit_types = response.data.unit_types;
        this.accounts = response.data.accounts;
        this.currency_types = response.data.currency_types;
        this.system_isc_types = response.data.system_isc_types;
        this.affectation_igv_types = response.data.affectation_igv_types;
        this.warehouses = response.data.warehouses;
        this.categories = response.data.categories;
        this.brands = response.data.brands;
        this.form.sale_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
        this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      });
    },
    changeLotsEnabled() {
    },
    changeProductioTab() {
    },
    addRowLot(lots) {
      this.form.lots = lots;
    },
    clickLotcode() {
      this.showDialogLots = true;
    },
    changeHaveAccount() {
      if (!this.have_account)
        this.form.account_id = null;
    },
    changeEnabledPercentageOfProfit() {
    },
    clickDelete(id) {
      this.$http.delete(`/${this.resource}/item-unit-type/${id}`).then((res) => {
        if (res.data.success) {
          this.loadRecord();
          this.$message.success("Se eliminó correctamente el registro");
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error("Error al intentar eliminar");
        } else {
          console.log(error.response.data.message);
        }
      });
    },
    changeHasPerception() {
      if (!this.form.has_perception) {
        this.form.percentage_perception = null;
      }
    },
    clickAddRow() {
      this.form.item_unit_types.push({
        id: null,
        description: null,
        unit_type_id: "NIU",
        quantity_unit: 0,
        price1: 0,
        price2: 0,
        price3: 0,
        price_default: 2,
        barcode: null
      });
    },
    clickCancel(index) {
      this.form.item_unit_types.splice(index, 1);
    },
    initForm() {
      this.loading_submit = false, this.errors = {};
      this.form = {
        id: null,
        colors: [],
        item_type_id: "01",
        internal_id: null,
        item_code: null,
        item_code_gs1: null,
        description: null,
        name: null,
        second_name: null,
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
        has_perception: false,
        item_unit_types: [],
        percentage_of_profit: 0,
        percentage_perception: null,
        image: null,
        image_url: null,
        temp_path: null,
        is_set: false,
        account_id: null,
        category_id: null,
        brand_id: null,
        date_of_due: null,
        lot_code: null,
        line: null,
        lots_enabled: false,
        lots: [],
        attributes: [],
        series_enabled: false,
        purchase_has_igv: true,
        web_platform_id: null,
        has_plastic_bag_taxes: false,
        item_warehouse_prices: [],
        item_supplies: [],
        purchase_has_isc: false,
        purchase_system_isc_type_id: null,
        purchase_percentage_isc: 0,
        subject_to_detraction: false,
        exchange_points: false,
        quantity_of_points: 0,
        allow_points_discount: false,
        factory_code: null,
        restrict_sale_cpe: false
      };
      this.show_has_igv = true;
      this.purchase_show_has_igv = true;
      this.enabled_percentage_of_profit = false;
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
    changePurchaseAffectationIgvType() {
      let affectation_igv_type_exonerated = [20, 21, 30, 31, 32, 33, 34, 35, 36, 37];
      let is_exonerated = affectation_igv_type_exonerated.includes(parseInt(this.form.purchase_affectation_igv_type_id));
      if (is_exonerated) {
        this.purchase_show_has_igv = false;
        this.form.purchase_has_igv = true;
      } else {
        this.purchase_show_has_igv = true;
      }
    },
    resetForm() {
      this.initForm();
      this.form.sale_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.form.purchase_affectation_igv_type_id = this.affectation_igv_types.length > 0 ? this.affectation_igv_types[0].id : null;
      this.setDefaultConfiguration();
    },
    setDialogTitle() {
      if (this.forOnlyShowAllDetails) {
        this.titleDialog = "Ver Producto";
      } else {
        this.titleDialog = this.recordId ? "Editar Producto" : "Nuevo Producto";
      }
    },
    async create() {
      this.activeName = "first";
      if (this.type) {
        if (this.type !== "PRODUCTS") {
          this.form.unit_type_id = "ZZ";
        }
      }
      this.setDialogTitle();
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          this.has_percentage_perception = this.form.percentage_perception ? true : false;
          this.changeAffectationIgvType();
          this.changePurchaseAffectationIgvType();
        });
      }
      this.setDataToItemWarehousePrices();
    },
    setDataToItemWarehousePrices() {
      this.warehouses.forEach((warehouse) => {
        let item_warehouse_price = _.find(this.form.item_warehouse_prices, { warehouse_id: warehouse.id });
        if (!item_warehouse_price) {
          this.form.item_warehouse_prices.push({
            id: null,
            item_id: null,
            warehouse_id: warehouse.id,
            price: null,
            description: warehouse.description
          });
        }
      });
      this.form.item_warehouse_prices = _.orderBy(this.form.item_warehouse_prices, ["warehouse_id"]);
    },
    loadRecord() {
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
          if (this.globalIgvHandling) {
            this.form.has_igv = true;
            this.form.purchase_has_igv = true;
          }
          console.error(this.form.is_for_production);
          this.changeAffectationIgvType();
          this.changePurchaseAffectationIgvType();
        });
      }
    },
    calculatePercentageOfProfitBySale() {
      let difference = parseFloat(this.form.sale_unit_price) - parseFloat(this.form.purchase_unit_price);
      if (parseFloat(this.form.purchase_unit_price) === 0) {
        this.form.percentage_of_profit = 0;
      } else {
        if (this.enabled_percentage_of_profit)
          this.form.percentage_of_profit = difference / parseFloat(this.form.purchase_unit_price) * 100;
      }
    },
    calculatePercentageOfProfitByPurchase() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      if (this.enabled_percentage_of_profit)
        this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    calculatePercentageOfProfitByPercentage() {
      if (this.form.percentage_of_profit === "") {
        this.form.percentage_of_profit = 0;
      }
      if (this.enabled_percentage_of_profit)
        this.form.sale_unit_price = this.form.purchase_unit_price * (100 + parseFloat(this.form.percentage_of_profit)) / 100;
    },
    validateItemUnitTypes() {
      let error_by_item = 0;
      if (this.form.item_unit_types.length > 0) {
        this.form.item_unit_types.forEach((item) => {
          if (parseFloat(item.quantity_unit) < 1e-4) {
            error_by_item++;
          }
        });
      }
      return error_by_item;
    },
    async submit() {
      const stock = parseInt(this.form.stock);
      if (isNaN(stock)) {
        return this.$message.error("Stock Inicial debe ser un número entero.");
      }
      if (this.validateItemUnitTypes() > 0)
        return this.$message.error("El campo factor no puede ser menor a 0.0001");
      if (this.fromPharmacy === true) {
        if (this.form.cod_digemid === null) {
          return this.$message.error("Debe haber un codigo DIGEMID");
        }
        if (this.form.sanitary === null) {
          return this.$message.error("Debe haber un Registro Sanitario");
        }
      }
      if (this.form.has_perception && !this.form.percentage_perception)
        return this.$message.error("Ingrese un porcentaje");
      if (this.form.lots_enabled && stock > 0) {
        if (!this.form.lot_code)
          return this.$message.error("Código de lote es requerido");
        if (!this.form.date_of_due)
          return this.$message.error("Fecha de vencimiento es requerido si lotes esta habilitado.");
      }
      if (!this.recordId && this.form.series_enabled) {
        if (this.form.lots.length > this.form.stock)
          return this.$message.error("La cantidad de series registradas es superior al stock");
        if (this.form.lots.length != this.form.stock)
          return this.$message.error("La cantidad de series registradas son diferentes al stock");
      }
      if (this.form.has_isc) {
        if (this.form.percentage_isc <= 0)
          return this.$message.error("El porcentaje isc debe ser mayor a 0");
      }
      if (this.form.purchase_has_isc) {
        if (this.form.purchase_percentage_isc <= 0)
          return this.$message.error("El porcentaje isc debe ser mayor a 0 (Compras)");
      }
      if (this.globalIgvHandling) {
        this.form.has_igv = true;
        this.form.purchase_has_igv = true;
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        console.log(response.data);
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
          this.$message.error(error.response.data.message);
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
    saveCategory() {
      this.form_category.add = false;
      this.$http.post(`/categories`, this.form_category).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.categories.push(response.data.data);
          this.form_category.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    },
    saveBrand() {
      this.form_brand.add = false;
      this.$http.post(`/brands`, this.form_brand).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.brands.push(response.data.data);
          this.form.brand_id = response.data.data.id;
          this.form_brand.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    },
    cancelBrand() {
      this.form_brand.add = false;
      this.form_brand.name = null;
    },
    changeAttributeType(index) {
      let attribute_type_id = this.form.attributes[index].attribute_type_id;
      let attribute_type = _.find(this.attribute_types, { id: attribute_type_id });
      this.form.attributes[index].description = attribute_type.description;
    },
    clickRemoveAttribute(index) {
      this.form.attributes.splice(index, 1);
    },
    async searchRemoteItems(input) {
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0,
          "production": 1
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          if (this.items.length == 0)
            ;
        });
      }
    },
    getItems() {
      this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        this.items = response.data.items;
      });
    },
    changeItem() {
      this.getItems();
      this.item_suplly = _.find(this.items, { "id": this.item_suplly });
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    clickAddSupply() {
      if (this.form.supplies === void 0)
        this.form.supplies = [];
      let item = this.item_suplly;
      if (item === null)
        return false;
      if (item === void 0)
        return false;
      if (item.id === void 0)
        return false;
      this.items = [];
      this.item_suplly = {};
      item.item_id = this.form.id;
      item.individual_item_id = item.id;
      item.individual_item = {
        "description": item.description
      };
      this.form.supplies.push(item);
      this.changeItem();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "tab-content" }, [_c("div", { staticClass: "invoice" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("General")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.globalIgvHandling, expression: "!globalIgvHandling" }], staticClass: "col-md-3" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.show_has_igv, expression: "show_has_igv" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_igv } }, [_c("el-checkbox", { model: { value: _vm.form.has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "has_igv", $$v);
  }, expression: "form.has_igv" } }, [_vm._v("Incluye Igv ")]), _c("br"), _vm.errors.has_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_igv[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-md-4" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.calculate_quantity } }, [_c("el-checkbox", { model: { value: _vm.form.calculate_quantity, callback: function($$v) {
    _vm.$set(_vm.form, "calculate_quantity", $$v);
  }, expression: "form.calculate_quantity" } }, [_vm._v("Calcular cantidad por precio ")]), _c("br"), _vm.errors.calculate_quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.calculate_quantity[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-md-4" }, [_c("div", {}, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_plastic_bag_taxes } }, [_c("el-checkbox", { model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
  }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Impuesto a la Bolsa Plástica ")]), _c("br"), _vm.errors.has_plastic_bag_taxes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_plastic_bag_taxes[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre"), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "description" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.second_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre secundario ")]), _c("el-input", { attrs: { "dusk": "second_name" }, model: { value: _vm.form.second_name, callback: function($$v) {
    _vm.$set(_vm.form, "second_name", $$v);
  }, expression: "form.second_name" } }), _vm.errors.second_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.second_name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción")]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.model } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Modelo")]), _c("el-input", { attrs: { "dusk": "model" }, model: { value: _vm.form.model, callback: function($$v) {
    _vm.$set(_vm.form, "model", $$v);
  }, expression: "form.model" } }), _vm.errors.model ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.model[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Unidad")]), _c("el-select", { attrs: { "dusk": "unit_type_id" }, model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { attrs: { "dusk": "currency_type_id" }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "sale_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitBySale }, model: { value: _vm.form.sale_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "sale_unit_price", $$v);
  }, expression: "form.sale_unit_price" } }), _vm.errors.sale_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sale_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeAffectationIgvType }, model: { value: _vm.form.sale_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "sale_affectation_igv_type_id", $$v);
  }, expression: "form.sale_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.sale_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12" }), _vm.form.unit_type_id != "ZZ" ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.recordId == null, expression: "recordId==null" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Almacén "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si no selecciona almacén, se asignará por defecto el relacionado al sucursal", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.recordId == null && _vm.form.unit_type_id != "ZZ", expression: "recordId==null && form.unit_type_id !='ZZ'" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Inicial")]), _c("el-input", { model: { value: _vm.form.stock, callback: function($$v) {
    _vm.$set(_vm.form, "stock", $$v);
  }, expression: "form.stock" } }), _vm.errors.stock ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.stock_min } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Stock Mínimo")]), _c("el-input", { model: { value: _vm.form.stock_min, callback: function($$v) {
    _vm.$set(_vm.form, "stock_min", $$v);
  }, expression: "form.stock_min" } }), _vm.errors.stock_min ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.stock_min[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "clearable": true, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.barcode } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barra")]), _c("el-input", { model: { value: _vm.form.barcode, callback: function($$v) {
    _vm.$set(_vm.form, "barcode", $$v);
  }, expression: "form.barcode" } }), _vm.errors.barcode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.barcode[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.internal_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Interno "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código interno de la empresa para el control de sus productos", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "internal_id" }, model: { value: _vm.form.internal_id, callback: function($$v) {
    _vm.$set(_vm.form, "internal_id", $$v);
  }, expression: "form.internal_id" } }), _vm.errors.internal_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.internal_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código Sunat "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código proporcionado por SUNAT, campo obligatorio para exportaciones", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "dusk": "item_code" }, model: { value: _vm.form.item_code, callback: function($$v) {
    _vm.$set(_vm.form, "item_code", $$v);
  }, expression: "form.item_code" } }), _vm.errors.item_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.line } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Línea de producto "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Grupo de productos que tienen una relación directa entre sí", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.line, callback: function($$v) {
    _vm.$set(_vm.form, "line", $$v);
  }, expression: "form.line" } }), _vm.errors.line ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.line[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showPharmaElement, expression: "showPharmaElement" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sanitary } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Registro Sanitario "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Número de registro sanitario", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.sanitary, callback: function($$v) {
    _vm.$set(_vm.form, "sanitary", $$v);
  }, expression: "form.sanitary" } }), _vm.errors.sanitary ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sanitary[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showPharmaElement, expression: "showPharmaElement" }], staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.cod_digemid } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código DIGEMID "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Código de observación DIGEMID", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.cod_digemid, callback: function($$v) {
    _vm.$set(_vm.form, "cod_digemid", $$v);
  }, expression: "form.cod_digemid" } }), _vm.errors.cod_digemid ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.cod_digemid[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.factory_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código de fábrica "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Para habilitar la búsqueda debe realizarlo en configuración/avanzado", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.factory_code, callback: function($$v) {
    _vm.$set(_vm.form, "factory_code", $$v);
  }, expression: "form.factory_code" } }), _vm.errors.factory_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.factory_code[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 col-md-12 col-lg-12 mt-3" }, [_c("div", {}, [_c("table", {}, [_c("thead", [_c("tr", [_c("th", { attrs: { "width": "25%" } }, [_c("el-checkbox", { on: { "change": _vm.changeHasPerception }, model: { value: _vm.form.has_perception, callback: function($$v) {
    _vm.$set(_vm.form, "has_perception", $$v);
  }, expression: "form.has_perception" } }, [_vm._v("Incluye percepción ")])], 1), _c("th", { attrs: { "width": "25%" } }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }] }, [_c("el-checkbox", { on: { "change": _vm.changeLotsEnabled }, model: { value: _vm.form.lots_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "lots_enabled", $$v);
  }, expression: "form.lots_enabled" } }, [_vm._v("¿Maneja lotes? ")])], 1)]), _c("th", { attrs: { "width": "25%" } }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }] }, [_c("el-checkbox", { on: { "change": _vm.changeLotsEnabled }, model: { value: _vm.form.series_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "series_enabled", $$v);
  }, expression: "form.series_enabled" } }, [_vm._v("¿Maneja series? ")])], 1)])])]), _c("tbody", [_c("tr", [_c("td", [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.has_perception, expression: "form.has_perception" }] }, [_c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "% de percepción" }, model: { value: _vm.form.percentage_perception, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_perception", $$v);
  }, expression: "form.percentage_perception" } })], 1)])]), _c("td", [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ" && _vm.form.lots_enabled, expression: "form.unit_type_id !='ZZ' && form.lots_enabled" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Si va a usar el mismo LOTE en otros almacenes coloque un prefijo para diferenciarlos.", "effect": "dark", "placement": "top" } }, [_c("el-input", { attrs: { "placeholder": "Código de lote" }, model: { value: _vm.form.lot_code, callback: function($$v) {
    _vm.$set(_vm.form, "lot_code", $$v);
  }, expression: "form.lot_code" } })], 1), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)])]), _c("td", [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ" && _vm.form.series_enabled && !_vm.recordId, expression: "form.unit_type_id !='ZZ' && form.series_enabled && !recordId" }] }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("el-button", { attrs: { "icon": "el-icon-edit-outline", "size": "small", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcode.apply(null, arguments);
  } } }, [_vm._v("Ingrese series ")]), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1)])])])])])])]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.has_isc } }, [_c("el-checkbox", { on: { "change": _vm.changeIsc }, model: { value: _vm.form.has_isc, callback: function($$v) {
    _vm.$set(_vm.form, "has_isc", $$v);
  }, expression: "form.has_isc" } }, [_vm._v("Incluye ISC ")]), _c("br"), _vm.errors.has_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.has_isc[0]) } }) : _vm._e()], 1)]), _vm.form.has_isc ? [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.system_isc_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de sistema ISC")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.system_isc_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "system_isc_type_id", $$v);
  }, expression: "form.system_isc_type_id" } }, _vm._l(_vm.system_isc_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.system_isc_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.system_isc_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.percentage_isc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje ISC")]), _c("el-input", { model: { value: _vm.form.percentage_isc, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_isc", $$v);
  }, expression: "form.percentage_isc" } }), _vm.errors.percentage_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.percentage_isc[0]) } }) : _vm._e()], 1)])] : _vm._e(), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.subject_to_detraction } }, [_c("el-checkbox", { model: { value: _vm.form.subject_to_detraction, callback: function($$v) {
    _vm.$set(_vm.form, "subject_to_detraction", $$v);
  }, expression: "form.subject_to_detraction" } }, [_vm._v("Sujeto a detracción")]), _c("br"), _vm.errors.subject_to_detraction ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.subject_to_detraction[0]) } }) : _vm._e()], 1)]), _vm.showRestrictSaleItemsCpe ? _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restrict_sale_cpe } }, [_c("el-checkbox", { model: { value: _vm.form.restrict_sale_cpe, callback: function($$v) {
    _vm.$set(_vm.form, "restrict_sale_cpe", $$v);
  }, expression: "form.restrict_sale_cpe" } }, [_vm._v("Restringir venta en CPE")]), _c("br"), _vm.errors.restrict_sale_cpe ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restrict_sale_cpe[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.showPointSystem ? [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_points } }, [_c("el-checkbox", { model: { value: _vm.form.exchange_points, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_points", $$v);
  }, expression: "form.exchange_points" } }, [_vm._v("¿Se puede canjear por puntos?")]), _c("br"), _vm.errors.exchange_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_points[0]) } }) : _vm._e()], 1)]), _vm.form.exchange_points ? _c("div", { staticClass: "col-md-3 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" N° de puntos "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Total de puntos que necesitará el cliente para canjear el producto.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity_of_points } }, [_c("el-input-number", { attrs: { "min": 0.01, "precision": 2, "step": 1, "controls-position": "right" }, model: { value: _vm.form.quantity_of_points, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_of_points", $$v);
  }, expression: "form.quantity_of_points" } }), _vm.errors.quantity_of_points ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_of_points[0]) } }) : _vm._e()], 1)]) : _vm._e()] : _vm._e()], 2)]), !_vm.isService ? _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Almacenes")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-12" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v("Precios por almacén")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered" }, [_c("tbody", _vm._l(_vm.form.item_warehouse_prices, function(item) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { attrs: { "width": "150" } }, [_c("el-input", { attrs: { "min": "0", "placeholder": "Precio", "step": "0.01", "type": "number" }, model: { value: item.price, callback: function($$v) {
      _vm.$set(item, "price", $$v);
    }, expression: "item.price" } })], 1)]);
  }), 0)])])])])]) : _vm._e(), !_vm.isService ? _c("el-tab-pane", { attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Presentaciones")]), _c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-12" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v(" Listado de precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _vm.form.item_unit_types.length > 0 ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.unit_type_id != "ZZ", expression: "form.unit_type_id !='ZZ'" }], staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Código de barra")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Factor "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cantidad de unidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("th", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.config.price1_label))]), _c("th", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.config.price2_label))]), _c("th", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.config.price3_label))]), _c("th", { staticClass: "text-center" }, [_vm._v("P. Defecto")]), _c("th")])]), _c("tbody", _vm._l(_vm.form.item_unit_types, function(row, index) {
    return _c("tr", { key: index }, [row.id ? [_c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.barcode) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.unit_type_id))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity_unit))]), _c("td", { staticClass: "text-center" }, [_c("el-input", { model: { value: row.price1, callback: function($$v) {
      _vm.$set(row, "price1", $$v);
    }, expression: "row.price1" } })], 1), _c("td", { staticClass: "text-center" }, [_c("el-input", { model: { value: row.price2, callback: function($$v) {
      _vm.$set(row, "price2", $$v);
    }, expression: "row.price2" } })], 1), _c("td", { staticClass: "text-center" }, [_c("el-input", { model: { value: row.price3, callback: function($$v) {
      _vm.$set(row, "price3", $$v);
    }, expression: "row.price3" } })], 1), _c("td", { staticClass: "text-center" }, [_vm._v("Precio " + _vm._s(row.price_default))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])] : [_c("td", { staticClass: "text-center" }, [_c("el-input", { model: { value: row.barcode, callback: function($$v) {
      _vm.$set(row, "barcode", $$v);
    }, expression: "row.barcode" } })], 1), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-select", { attrs: { "dusk": "item_unit_type.unit_type_id" }, model: { value: row.unit_type_id, callback: function($$v) {
      _vm.$set(row, "unit_type_id", $$v);
    }, expression: "row.unit_type_id" } }, _vm._l(_vm.unit_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-input", { model: { value: row.quantity_unit, callback: function($$v) {
      _vm.$set(row, "quantity_unit", $$v);
    }, expression: "row.quantity_unit" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-input", { model: { value: row.price1, callback: function($$v) {
      _vm.$set(row, "price1", $$v);
    }, expression: "row.price1" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-input", { model: { value: row.price2, callback: function($$v) {
      _vm.$set(row, "price2", $$v);
    }, expression: "row.price2" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group" }, [_c("el-input", { model: { value: row.price3, callback: function($$v) {
      _vm.$set(row, "price3", $$v);
    }, expression: "row.price3" } })], 1)]), _c("td", [_c("div", [_c("el-select", { model: { value: row.price_default, callback: function($$v) {
      _vm.$set(row, "price_default", $$v);
    }, expression: "row.price_default" } }, [_c("el-option", { key: 1, attrs: { "value": 1, "label": _vm.config.price1_label } }), _c("el-option", { key: 2, attrs: { "value": 2, "label": _vm.config.price2_label } }), _c("el-option", { key: 3, attrs: { "value": 3, "label": _vm.config.price3_label } })], 1)], 1)]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]], 2);
  }), 0)])])]) : _vm._e(), _c("div", { staticClass: "col" })])]) : _vm._e(), _c("el-tab-pane", { attrs: { "name": "fourth" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Atributos")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Imagen "), _c("span", { staticClass: "text-danger" })]), _c("el-upload", { staticClass: "avatar-uploader", attrs: { "action": `/${_vm.resource}/upload`, "data": { "type": "items" }, "headers": _vm.headers, "on-success": _vm.onSuccess, "show-file-list": false } }, [_vm.form.image_url ? _c("img", { staticClass: "avatar", attrs: { "src": _vm.form.image_url } }) : _c("i", { staticClass: "el-icon-plus avatar-uploader-icon" })])], 1)]), _c("div", { staticClass: "col-md-9" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.category_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Categoría ")]), _vm.form_category.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, model: { value: _vm.form_category.name, callback: function($$v) {
    _vm.$set(_vm.form_category, "name", $$v);
  }, expression: "form_category.name" } }) : _vm._e(), _vm.form_category.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.category_id, callback: function($$v) {
    _vm.$set(_vm.form, "category_id", $$v);
  }, expression: "form.category_id" } }, _vm._l(_vm.categories, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1) : _vm._e(), _vm.errors.category_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.category_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.brand_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Marca ")]), _vm.form_brand.add == false ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.form_brand.add = true;
  } } }, [_vm._v("[ + Nueva]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.saveBrand.apply(null, arguments);
  } } }, [_vm._v("[ Guardar]")]) : _vm._e(), _vm.form_brand.add == true ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.cancelBrand.apply(null, arguments);
  } } }, [_vm._v("[ Cancelar]")]) : _vm._e(), _vm.form_brand.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, model: { value: _vm.form_brand.name, callback: function($$v) {
    _vm.$set(_vm.form_brand, "name", $$v);
  }, expression: "form_brand.name" } }) : _vm._e(), _vm.form_brand.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "" }, model: { value: _vm.form.brand_id, callback: function($$v) {
    _vm.$set(_vm.form, "brand_id", $$v);
  }, expression: "form.brand_id" } }, _vm._l(_vm.brands, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1) : _vm._e(), _vm.errors.brand_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.brand_id[0]) } }) : _vm._e()], 1)])]), _vm.attribute_types.length > 0 ? _c("div", [_c("h5", { staticClass: "separator-title mb-0" }, [_vm._v(" Listado "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Diferentes presentaciones para la venta del producto", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]) : _vm._e(), _vm.form.attributes.length > 0 ? _c("div", [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0 table-borderless" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "pb-0" }, [_vm._v("Tipo")]), _c("th", { staticClass: "pb-0" }, [_vm._v("Descripción")]), _c("th", { staticClass: "pb-0" })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
      return _vm.changeAttributeType(index);
    } }, model: { value: row.attribute_type_id, callback: function($$v) {
      _vm.$set(row, "attribute_type_id", $$v);
    }, expression: "row.attribute_type_id" } }, _vm._l(_vm.attribute_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAttribute(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()])])]), !_vm.isService ? _c("el-tab-pane", { attrs: { "name": "five" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Compra")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de afectación")]), _c("el-select", { on: { "change": _vm.changePurchaseAffectationIgvType }, model: { value: _vm.form.purchase_affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_affectation_igv_type_id", $$v);
  }, expression: "form.purchase_affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.purchase_affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_affectation_igv_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario")]), _c("el-input", { attrs: { "dusk": "purchase_unit_price" }, on: { "input": _vm.calculatePercentageOfProfitByPurchase }, model: { value: _vm.form.purchase_unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_unit_price", $$v);
  }, expression: "form.purchase_unit_price" } }), _vm.errors.purchase_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_unit_price[0]) } }) : _vm._e()], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.purchase_show_has_igv && !_vm.globalIgvHandling, expression: "purchase_show_has_igv && !globalIgvHandling" }], staticClass: "col-md-4 center-el-checkbox pt-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_has_igv } }, [_c("el-checkbox", { model: { value: _vm.form.purchase_has_igv, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_has_igv", $$v);
  }, expression: "form.purchase_has_igv" } }, [_vm._v("Incluye Igv")]), _c("br"), _vm.errors.purchase_has_igv ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_has_igv[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 center-el-checkbox pt-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeEnabledPercentageOfProfit }, model: { value: _vm.enabled_percentage_of_profit, callback: function($$v) {
    _vm.enabled_percentage_of_profit = $$v;
  }, expression: "enabled_percentage_of_profit" } }, [_vm._v("Aplica ganancia ")]), _c("br")], 1)]), _c("div", { staticClass: "col-md-4 pt-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.percentage_of_profit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje de ganancia (%)")]), _c("el-input", { attrs: { "disabled": !_vm.enabled_percentage_of_profit }, on: { "input": _vm.calculatePercentageOfProfitByPercentage }, model: { value: _vm.form.percentage_of_profit, callback: function($$v) {
    _vm.$set(_vm.form, "percentage_of_profit", $$v);
  }, expression: "form.percentage_of_profit" } }), _vm.errors.percentage_of_profit ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.percentage_of_profit[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_has_isc } }, [_c("el-checkbox", { on: { "change": _vm.purchaseChangeIsc }, model: { value: _vm.form.purchase_has_isc, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_has_isc", $$v);
  }, expression: "form.purchase_has_isc" } }, [_vm._v("Incluye ISC ")]), _c("br"), _vm.errors.purchase_has_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_has_isc[0]) } }) : _vm._e()], 1)]), _vm.form.purchase_has_isc ? [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_system_isc_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de sistema ISC")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.purchase_system_isc_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_system_isc_type_id", $$v);
  }, expression: "form.purchase_system_isc_type_id" } }, _vm._l(_vm.system_isc_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.purchase_system_isc_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_system_isc_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.purchase_percentage_isc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Porcentaje ISC")]), _c("el-input", { model: { value: _vm.form.purchase_percentage_isc, callback: function($$v) {
    _vm.$set(_vm.form, "purchase_percentage_isc", $$v);
  }, expression: "form.purchase_percentage_isc" } }), _vm.errors.purchase_percentage_isc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.purchase_percentage_isc[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)]) : _vm._e(), _vm.canShowExtraData ? _c("el-tab-pane", { attrs: { "name": "last" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Informacion Adicional")]), _c("extra-info", { attrs: { "form": _vm.form }, on: { "update:form": function($event) {
    _vm.form = $event;
  } } })], 1) : _vm._e(), _vm.form.is_for_production && _vm.canSeeProduction ? _c("el-tab-pane", { attrs: { "name": "six" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Producción")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7 col-lg-7 col-xl-7 col-sm-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Insumo ")]), [_c("el-input", { attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem }, slot: "prepend", model: { value: _vm.item_suplly, callback: function($$v) {
    _vm.item_suplly = $$v;
  }, expression: "item_suplly" } }, _vm._l(_vm.items, function(option) {
    return _c("el-tooltip", { key: option.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } })], 1);
  }), 1)], 1)], _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-7 col-lg-7 col-xl-7 col-sm-7", staticStyle: { "margin-top": "1rem !important" } }), _vm.form.supplies && _vm.form.supplies.length > 0 ? _c("div", { staticClass: "col-12 table-responsive" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Insumo")]), _c("th", [_vm._v("Cantidad")])])]), _c("tbody", _vm._l(_vm.form.supplies, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.individual_item ? row.individual_item.description : row.individual_item))]), _c("td", [_c("el-input-number", { model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1)]);
  }), 0)])])]) : _vm._e()])]) : _vm._e()], 1)], 1)])])]);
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
const itemDetail = __component__.exports;
export {
  itemDetail as default
};
