import { I as ItemsForm, a as ItemPricesTable } from "./form-defc7ac1.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { L as LotsForm } from "./incomeLots-ec652abb.js";
import { K as Keypress } from "./index-bb6ed83d.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { h as hooks } from "./index-9013fab9.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { W as WeightedAverageCost } from "./WeightedAverageCost-6b1c8f56.js";
import { V as VariationChips } from "./variation_chips-24466956.js";
import { e as ensureActiveAffectationIgvType } from "./ensure-active-affectation-igv-type-02210025.js";
import { i as itemVariations } from "./item-variations-4a4d39d0.js";
import { n as nameProductPdfEditor } from "./name-product-pdf-editor-fa03afc7.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const item_vue_vue_type_style_index_0_lang = "";
const item_vue_vue_type_style_index_1_scoped_ab7b526f_lang = "";
const _sfc_main = {
  mixins: [ensureActiveAffectationIgvType, itemVariations, nameProductPdfEditor],
  props: {
    showDialog: { default: false },
    recordItem: { default: null },
    currencyTypeIdActive: { default: null },
    currencyTypes: { type: Array, default: () => [] },
    exchangeRateSale: { default: null },
    localHasGlobalIgv: { default: null },
    percentageIgv: { default: 0 }
  },
  components: {
    itemForm: ItemsForm,
    LotsForm,
    Keypress,
    "vue-ckeditor": VueCkeditor.component,
    WeightedAverageCost,
    VariationChips,
    ItemPricesTable
  },
  computed: {
    ...mapState([
      "config",
      "hasGlobalIgv",
      "colors",
      "CatItemUnitsPerPackage",
      "CatItemMoldProperty",
      "CatItemUnitBusiness",
      "CatItemStatus",
      "CatItemPackageMeasurement",
      "CatItemMoldCavity",
      "CatItemProductFamily",
      "CatItemSize",
      "extra_colors",
      "extra_CatItemUnitsPerPackage",
      "extra_CatItemMoldProperty",
      "extra_CatItemSize",
      "extra_CatItemUnitBusiness",
      "extra_CatItemStatus",
      "extra_CatItemPackageMeasurement",
      "extra_CatItemMoldCavity",
      "extra_CatItemProductFamily"
    ]),
    isUpdateItem() {
      return !_.isEmpty(this.recordItem) && !!this.recordItem.edit_snapshot;
    },
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    hasSelectedPresentation() {
      return !!(this.item_unit_type && this.item_unit_type.id);
    },
    presentationStockQuantity() {
      const quantity = parseFloat(this.form.quantity) || 0;
      const factor = parseFloat(this.item_unit_type.quantity_unit) || 1;
      return _.round(quantity * factor, 4);
    },
    canEditPrice() {
      if (this.form && this.form.update_price !== void 0) {
        return this.form.update_price;
      }
      return false;
    },
    canEditPresentations() {
      return !!this.form.item_id && this.canEditPrice;
    },
    canEditWarehousePrices() {
      const prices = this.form.item && this.form.item.item_warehouse_prices;
      return Array.isArray(prices) && prices.length > 0 && this.canEditPrice;
    },
    canSetDateOfDue() {
      if (this.form && this.form.update_date_of_due !== void 0) {
        return this.form.update_date_of_due;
      }
      return false;
    },
    isLotEnabled() {
      if (this.form) {
        let form = this.form;
        if (form && form.item && form.item.lots_enabled) {
          this.form.update_date_of_due = false;
          return form.item.lots_enabled;
        }
      }
      return false;
    },
    availableCurrencyTypes() {
      const isActive = (c) => c.active === void 0 || c.active === true || c.active === 1;
      if (this.currencyTypes && this.currencyTypes.length > 0) {
        return this.currencyTypes.filter(isActive);
      }
      return [];
    },
    showCurrencySelector() {
      return this.availableCurrencyTypes.length > 1;
    }
  },
  data() {
    return {
      datEmision: {
        disabledDate(time) {
          return time.getTime() < hooks();
        }
      },
      search_item_by_barcode: false,
      sale_unit_price: 0,
      date_of_due: null,
      loading_search: false,
      titleDialog: "Agregar Producto o Servicio",
      showDialogLots: false,
      resource: "purchases",
      showDialogNewItem: false,
      errors: {},
      form: {},
      activeName: "first",
      items: [],
      all_items: [],
      warehouses: [],
      lots: [],
      affectation_igv_types: [],
      system_isc_types: [],
      discount_types: [],
      charge_types: [],
      attribute_types: [],
      use_price: 1,
      lot_code: null,
      change_affectation_igv_type_id: false,
      prices: {},
      // Presentación elegida para la compra (debe ser reactiva para resaltar la selección)
      item_unit_type: {},
      // Unidad del producto antes de elegir una presentación, para poder volver a ella
      base_unit_type: null,
      editors: {
        classic: ClassicEditor
      },
      input_search_barcode: null,
      activeNameCollapse: [],
      itemSearchTerm: ""
    };
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.itemSearchTerm = "";
        if (this.isUpdateItem)
          this.loadRecordItem();
      }
    },
    canEditPresentations(value) {
      if (!value && this.activeName === "second")
        this.activeName = "first";
    },
    canEditWarehousePrices(value) {
      if (!value && this.activeName === "third")
        this.activeName = "first";
    }
  },
  created() {
    this.loadConfiguration();
    this.loadHasGlobalIgv();
    this.activeName = "first";
    this.initForm();
    this.$http.get(`/${this.resource}/item/tables`).then((response) => {
      this.all_items = response.data.items;
      this.affectation_igv_types = response.data.affectation_igv_types;
      this.system_isc_types = response.data.system_isc_types;
      this.discount_types = response.data.discount_types;
      this.charge_types = response.data.charge_types;
      this.attribute_types = response.data.attribute_types;
      this.warehouses = response.data.warehouses;
      this.$store.commit("setConfiguration", response.data.configuration);
      this.initFilterItems();
    });
    this.getExtraInfoOfItems();
    this.$eventHub.$on("reloadDataItems", (item_id) => {
      this.reloadDataItems(item_id);
      this.itemSearchTerm = "";
    });
  },
  methods: {
    ...mapActions([
      "loadConfiguration",
      "loadHasGlobalIgv",
      "clearExtraInfoItem"
    ]),
    handleCloseDialog() {
      if (this.hasUnsavedChanges()) {
        this.$confirm("¿Estás seguro de cerrar el formulario? Se perderán los datos no guardados.", "Confirmar", {
          confirmButtonText: "Cerrar sin guardar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.forceCloseDialog();
        }).catch(() => {
        });
      } else {
        this.forceCloseDialog();
      }
    },
    loadRecordItem() {
      const snapshot = _.cloneDeep(this.recordItem.edit_snapshot);
      this.form = snapshot.form;
      this.lots = snapshot.lots;
      this.lot_code = snapshot.lot_code;
      this.sale_unit_price = snapshot.sale_unit_price;
      this.date_of_due = snapshot.date_of_due;
      this.item_unit_type = snapshot.item_unit_type;
      this.base_unit_type = snapshot.base_unit_type || null;
      this.prices = this.form.item_unit_types;
      this.activeName = "first";
      if (!_.find(this.items, { "id": this.form.item_id })) {
        this.items = [...this.items, this.form.item];
      }
      this.setExtraElements(this.form.item);
    },
    forceCloseDialog() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    hasUnsavedChanges() {
      return this.form.item_id !== null || this.form.quantity !== 1 || this.form.unit_price > 0;
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
    },
    handleFn112(response) {
      this.search_item_by_barcode = !this.search_item_by_barcode;
    },
    async searchBarCode(input) {
      this.loading_search = true;
      const search_by_barcode = this.search_item_by_barcode ? 1 : 0;
      let parameters = `input=${input}&search_by_barcode=${search_by_barcode}`;
      await this.$http.get(`/${this.resource}/search-items?${parameters}`).then((response) => {
        let items = response.data.items;
        this.items = items;
        this.loading_search = false;
        if (items.length == 1) {
          this.form.item_id = items[0].id;
          this.changeItem();
          if (this.form.item_id) {
            this.form.quantity = parseInt(this.form.quantity) + 1;
          }
          this.setInputFocus();
        } else {
          this.$message.info("No se encontró el producto.");
        }
        this.cleanInputSearch();
      });
    },
    cleanInputSearch() {
      this.input_search_barcode = null;
    },
    setInputFocus() {
      this.$refs.input_search_barcode.$el.getElementsByTagName("input")[0].focus();
    },
    async searchRemoteItems(input) {
      this.itemSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        await this.$http.get(`/${this.resource}/search-items/?${parameters}`).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          if (this.items.length == 0) {
            this.initFilterItems();
            this.items = [];
          }
        }).then(() => {
          this.activeName = "first";
        });
      } else {
        await this.initFilterItems();
      }
    },
    initFilterItems() {
      this.activeName = "first";
      this.items = this.all_items;
    },
    addRowLot(lots) {
      this.lots = lots;
    },
    clickLotcode() {
      this.showDialogLots = true;
    },
    filterItems() {
      this.items = this.items.filter((item) => item.warehouses.length > 0);
    },
    initForm() {
      this.errors = {};
      let warehouse = 1;
      if (this.config !== void 0 && this.config.warehouse_id !== void 0) {
        warehouse = this.config.warehouse_id;
      }
      this.form = {
        item_id: null,
        barcode: null,
        warehouse_id: warehouse,
        warehouse_description: null,
        item: {},
        affectation_igv_type_id: null,
        affectation_igv_type: {},
        has_isc: false,
        system_isc_type_id: null,
        percentage_isc: 0,
        suggested_price: 0,
        quantity: 1,
        unit_price: 0,
        charges: [],
        discounts: [],
        attributes: [],
        item_unit_types: [],
        lot_code: null,
        date_of_due: null,
        purchase_has_igv: null,
        update_price: false,
        update_date_of_due: false,
        update_purchase_price: this.config.checked_update_purchase_price,
        // update_purchase_price: true,
        name_product_pdf: ""
      };
      this.item_unit_type = {};
      this.base_unit_type = null;
      this.lots = [];
      this.lot_code = null;
      this.initQuantityForBarcode();
    },
    clickAddDiscount() {
      this.form.discounts.push({
        discount_type_id: null,
        discount_type: null,
        description: null,
        percentage: 0,
        factor: 0,
        amount: 0,
        amount_exact: 0,
        base: 0
      });
    },
    clickRemoveDiscount(index) {
      this.form.discounts.splice(index, 1);
    },
    changeDiscountType(index) {
      let discount_type_id = this.form.discounts[index].discount_type_id;
      this.form.discounts[index].discount_type = _.find(this.discount_types, { id: discount_type_id });
    },
    clickAddCharge() {
      this.form.charges.push({
        charge_type_id: null,
        charge_type: null,
        description: null,
        percentage: 0,
        factor: 0,
        amount: 0,
        base: 0
      });
    },
    clickRemoveCharge(index) {
      this.form.charges.splice(index, 1);
    },
    changeChargeType(index) {
      let charge_type_id = this.form.charges[index].charge_type_id;
      this.form.charges[index].charge_type = _.find(this.charge_types, { id: charge_type_id });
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
    clickRemoveAttribute(index) {
      this.form.attributes.splice(index, 1);
    },
    changeAttributeType(index) {
      let attribute_type_id = this.form.attributes[index].attribute_type_id;
      let attribute_type = _.find(this.attribute_types, { id: attribute_type_id });
      this.form.attributes[index].description = attribute_type.description;
    },
    isSelectedPresentation(row) {
      return this.hasSelectedPresentation && String(this.item_unit_type.id) === String(row.id);
    },
    selectPresentation(row) {
      if (this.isSelectedPresentation(row)) {
        return this.clearPresentation();
      }
      if (!this.hasSelectedPresentation) {
        this.base_unit_type = {
          unit_type_id: this.form.item.unit_type_id,
          unit_type_label: this.form.item.unit_type_label
        };
      }
      this.selectedPrice(row);
    },
    clearPresentation() {
      this.item_unit_type = {};
      this.form.item_unit_type_id = null;
      if (this.base_unit_type) {
        this.form.item.unit_type_id = this.base_unit_type.unit_type_id;
        this.$set(this.form.item, "unit_type_label", this.base_unit_type.unit_type_label);
        this.base_unit_type = null;
      }
    },
    togglePrices(row) {
      this.$set(row, "showPrices", !row.showPrices);
    },
    selectedPrice(row) {
      this.form.item_unit_type_id = row.id;
      this.item_unit_type = row;
      this.form.item.unit_type_id = row.unit_type_id;
      this.$set(this.form.item, "unit_type_label", row.unit_type_label || row.unit_type_id);
    },
    changeItem() {
      this.item_unit_type = {};
      this.base_unit_type = null;
      this.form.item_unit_type_id = null;
      if (this.expandParentItem(_.find(this.items, { "id": this.form.item_id }))) {
        return;
      }
      const item = { ..._.find(this.items, { "id": this.form.item_id }) };
      item.item_unit_types = _.cloneDeep(item.item_unit_types || []);
      this.form.item = item;
      this.form.item = this.setExtraFieldOfitem(this.form.item);
      const saleUnitPrice = item.sale_unit_price;
      this.sale_unit_price = parseFloat(saleUnitPrice).toFixed(2);
      this.form.unit_price = this.form.item.purchase_unit_price;
      this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
      this.form.item_unit_types = _.find(this.items, { "id": this.form.item_id }).item_unit_types;
      this.prices = this.form.item_unit_types;
      this.date_of_due = this.form.date_of_due;
      this.form.purchase_has_igv = this.form.item.purchase_has_igv;
      this.setExtraElements(this.form.item);
      this.setGlobalIgvToItem();
      this.setGlobalPurchaseCurrencyToItem();
      this.form.has_isc = this.form.item.purchase_has_isc;
      this.form.percentage_isc = this.form.item.purchase_percentage_isc;
      this.form.system_isc_type_id = this.form.item.purchase_system_isc_type_id;
      this.syncNameProductPdf();
    },
    setGlobalPurchaseCurrencyToItem() {
      if (this.availableCurrencyTypes.length === 1) {
        this.form.item.currency_type_id = this.availableCurrencyTypes[0].id;
        return;
      }
      if (this.config.set_global_purchase_currency_items) {
        this.form.item.currency_type_id = this.currencyTypeIdActive;
      }
    },
    setGlobalIgvToItem() {
      if (this.config.enabled_global_igv_to_purchase === true) {
        this.form.purchase_has_igv = this.localHasGlobalIgv;
      }
    },
    changeItemAlt() {
      let item = _.find(this.items, { "id": this.form.item_id });
      this.form.item = item;
      this.form.item = this.setExtraFieldOfitem(this.form.item);
      let saleUnitPrice = item.sale_unit_price;
      this.sale_unit_price = parseFloat(saleUnitPrice).toFixed(2);
      this.form.unit_price = this.form.item.purchase_unit_price;
      this.form.affectation_igv_type_id = this.form.item.purchase_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
      this.form.item_unit_types = item.item_unit_types;
      this.prices = this.form.item_unit_types;
      this.date_of_due = this.form.date_of_due;
      this.form.purchase_has_igv = this.form.item.purchase_has_igv;
      this.search_item_by_barcode = 0;
      this.setExtraElements(this.form.item);
      this.setGlobalIgvToItem();
      this.syncNameProductPdf();
    },
    async clickAddItem() {
      this.commitNameProductPdf();
      if (!await this.ensureActiveAffectationIgvType())
        return false;
      if (this.form.item.lots_enabled) {
        if (!this.lot_code)
          return this.$message.error("Código de lote es requerido");
        if (!this.form.date_of_due)
          return this.$message.error("Fecha de vencimiento es requerido si lotes esta habilitado.");
      }
      if (this.form.item.series_enabled) {
        if (this.lots.length > this.form.quantity)
          return this.$message.error("La cantidad de series registradas es superior al stock");
        if (this.lots.length != this.form.quantity)
          return this.$message.error("La cantidad de series registradas son diferentes al stock");
      }
      const input_unit_price = parseFloat(String(this.form.unit_price).replace(",", "."));
      if (isNaN(input_unit_price) || input_unit_price < 0)
        return this.$message.error("Ingrese un precio unitario válido");
      this.form.unit_price = input_unit_price;
      const needs_exchange_rate = this.form.item.currency_type_id && this.form.item.currency_type_id !== this.currencyTypeIdActive;
      if (needs_exchange_rate && !(parseFloat(this.exchangeRateSale) > 0))
        return this.$message.error("No hay tipo de cambio para convertir el precio del producto. Revise el tipo de cambio del documento.");
      let affectation_igv_types_exonerated_unaffected = ["20", "21", "30", "31", "32", "33", "34", "35", "36", "37"];
      let unit_price = this.form.unit_price;
      if (!affectation_igv_types_exonerated_unaffected.includes(this.form.affectation_igv_type_id)) {
        unit_price = this.form.purchase_has_igv ? this.form.unit_price : this.form.unit_price * (1 + this.percentageIgv);
      }
      let date_of_due = this.form.date_of_due;
      if (this.date_of_due != null && this.form.update_date_of_due && !this.form.item.lots_enabled) {
        date_of_due = this.date_of_due;
      }
      this.form.item.unit_price = unit_price;
      const own_unit_types = this.form.item.item_unit_types;
      const is_own_presentation = _.isEmpty(this.item_unit_type) || !Array.isArray(own_unit_types) || own_unit_types.some((row) => String(row.id) === String(this.item_unit_type.id));
      this.form.item = { ...this.form.item, presentation: is_own_presentation ? this.item_unit_type : {} };
      this.form.affectation_igv_type = _.find(this.affectation_igv_types, { "id": this.form.affectation_igv_type_id });
      this.row = await calculateRowItem(this.form, this.currencyTypeIdActive, this.exchangeRateSale, this.percentageIgv);
      this.row.lot_code = await this.lot_code;
      this.row.lots = await this.lots;
      this.row.update_price = this.form.update_price;
      this.row.update_date_of_due = this.form.update_date_of_due;
      this.row.update_purchase_price = this.form.update_purchase_price;
      this.row.sale_unit_price = this.sale_unit_price;
      this.row = this.changeWarehouse(this.row);
      this.row.date_of_due = date_of_due;
      this.row.item.name_product_pdf = this.row.name_product_pdf || "";
      Object.defineProperty(this.row, "edit_snapshot", {
        value: _.cloneDeep({
          form: this.form,
          lots: this.lots,
          lot_code: this.lot_code,
          sale_unit_price: this.sale_unit_price,
          date_of_due: this.date_of_due,
          item_unit_type: this.item_unit_type,
          base_unit_type: this.base_unit_type
        }),
        enumerable: false,
        writable: true,
        configurable: true
      });
      const was_update = this.isUpdateItem;
      this.initForm();
      this.$emit("add", this.row);
      if (was_update)
        this.$emit("update:showDialog", false);
    },
    changeWarehouse(row) {
      let warehouse = _.find(this.warehouses, { "id": this.form.warehouse_id });
      row.warehouse_id = warehouse.id;
      row.warehouse_description = warehouse.description;
      return row;
    },
    reloadDataItems(item_id) {
      if (!item_id) {
        this.$http.get(`/${this.resource}/table/items`).then((response) => {
          this.items = response.data;
          this.form.item_id = item_id;
        });
      } else {
        this.$http.get(`/${this.resource}/search/item/${item_id}`).then((response) => {
          this.items = response.data.items;
          this.form.item_id = item_id;
          this.changeItem();
        });
      }
    },
    enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        if (this.items.length == 1) {
          this.clickAddItem(this.items[0], 0);
          this.filterItems();
        }
        this.cleanInput();
      }
    },
    changeSearchItemBarcode() {
      this.cleanInput();
      if (!this.search_item_by_barcode) {
        this.initFilterItems();
      }
      this.initQuantityForBarcode();
    },
    initQuantityForBarcode() {
      this.form.quantity = this.search_item_by_barcode ? 0 : 1;
    },
    cleanInput() {
      this.input_item = null;
    },
    getExtraInfoOfItems() {
      let url = "/extra_info/items";
      this.$http.post(url, {}).then((response) => {
        let data = response.data;
        if (this.canShowExtraData) {
          this.$store.commit("setColors", data.colors);
          this.$store.commit("setCatItemUnitsPerPackage", data.CatItemUnitsPerPackage);
          this.$store.commit("setCatItemStatus", data.CatItemStatus);
          this.$store.commit("setCatItemMoldCavity", data.CatItemMoldCavity);
          this.$store.commit("setCatItemMoldProperty", data.CatItemMoldProperty);
          this.$store.commit("setCatItemUnitBusiness", data.CatItemUnitBusiness);
          this.$store.commit("setCatItemPackageMeasurement", data.CatItemPackageMeasurement);
          this.$store.commit("setCatItemProductFamily", data.CatItemPackageMeasurement);
          this.$store.commit("setCatItemSize", data.CatItemSize);
        }
        this.$store.commit("setConfiguration", data.configuration);
      }).finally(() => {
      });
    },
    setExtraElements(item) {
      this.clearExtraInfoItem();
      if (this.canShowExtraData) {
        let temp = [];
        this.colors.find((obj) => {
          for (var i = 0, iLen = item.colors.length; i < iLen; i++) {
            if (item.colors[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraColors", temp);
        temp = [];
        this.CatItemUnitsPerPackage.find((obj) => {
          for (var i = 0, iLen = item.CatItemUnitsPerPackage.length; i < iLen; i++) {
            if (item.CatItemUnitsPerPackage[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemUnitsPerPackage", temp);
        temp = [];
        this.CatItemMoldProperty.find((obj) => {
          for (var i = 0, iLen = item.CatItemMoldProperty.length; i < iLen; i++) {
            if (item.CatItemMoldProperty[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemMoldProperty", temp);
        temp = [];
        this.CatItemUnitBusiness.find((obj) => {
          for (var i = 0, iLen = item.CatItemUnitBusiness.length; i < iLen; i++) {
            if (item.CatItemUnitBusiness[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemUnitBusiness", temp);
        temp = [];
        this.CatItemStatus.find((obj) => {
          for (var i = 0, iLen = item.CatItemStatus.length; i < iLen; i++) {
            if (item.CatItemStatus[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemStatus", temp);
        temp = [];
        this.CatItemPackageMeasurement.find((obj) => {
          for (var i = 0, iLen = item.CatItemPackageMeasurement.length; i < iLen; i++) {
            if (item.CatItemPackageMeasurement[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemPackageMeasurement", temp);
        temp = [];
        this.CatItemMoldCavity.find((obj) => {
          for (var i = 0, iLen = item.CatItemMoldCavity.length; i < iLen; i++) {
            if (item.CatItemMoldCavity[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemMoldCavity", temp);
        temp = [];
        this.CatItemProductFamily.find((obj) => {
          for (var i = 0, iLen = item.CatItemProductFamily.length; i < iLen; i++) {
            if (item.CatItemProductFamily[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemProductFamily", temp);
        temp = [];
        this.CatItemSize.find((obj) => {
          for (var i = 0, iLen = item.CatItemSize.length; i < iLen; i++) {
            if (item.CatItemSize[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemSize", temp);
        temp = [];
        this.CatItemMoldProperty.find((obj) => {
          for (var i = 0, iLen = item.CatItemMoldProperty.length; i < iLen; i++) {
            if (item.CatItemMoldProperty[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemMoldProperty", temp);
        if (this.extra_temp !== void 0) {
          this.form.item.extra = this.extra_temp;
        }
      }
    },
    setExtraFieldOfitem(item) {
      if (this.canShowExtraData) {
        if (item.extra === void 0)
          item.extra = {};
        if (item.extra.colors === void 0)
          item.extra.colors = null;
        if (item.extra.CatItemUnitsPerPackage === void 0)
          item.extra.CatItemUnitsPerPackage = null;
        if (item.extra.CatItemMoldProperty === void 0)
          item.extra.CatItemMoldProperty = null;
        if (item.extra.CatItemUnitBusiness === void 0)
          item.extra.CatItemUnitBusiness = null;
        if (item.extra.CatItemStatus === void 0)
          item.extra.CatItemStatus = null;
        if (item.extra.CatItemPackageMeasurement === void 0)
          item.extra.CatItemPackageMeasurement = null;
        if (item.extra.CatItemMoldCavity === void 0)
          item.extra.CatItemMoldCavity = null;
        if (item.extra.CatItemProductFamily === void 0)
          item.extra.CatItemProductFamily = null;
        if (item.extra.CatItemSize === void 0)
          item.extra.CatItemSize = null;
        if (this.extra_temp !== void 0) {
          item.extra = this.extra_temp;
        }
      }
      return item;
    },
    openNewItemDialog() {
      this.showDialogNewItem = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.isUpdateItem ? "Editar Producto o Servicio" : _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false }, on: { "close": _vm.handleCloseDialog } }, [_c("Keypress", { attrs: { "key-code": 112, "key-event": "keyup" }, on: { "success": _vm.handleFn112 } }), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("h2", { staticClass: "my-0" }, [_c("el-switch", { attrs: { "active-text": "Buscar con escaner de código de barras" }, on: { "change": _vm.changeSearchItemBarcode }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } })], 1)]), _vm.search_item_by_barcode ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Código de barras")]), _c("el-input", { ref: "input_search_barcode", attrs: { "loading": _vm.loading_search, "placeholder": "Buscar" }, on: { "change": _vm.searchBarCode }, model: { value: _vm.input_search_barcode, callback: function($$v) {
    _vm.input_search_barcode = $$v;
  }, expression: "input_search_barcode" } })], 1)]) : _vm._e()]), _c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.item_id } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _c("span", { staticClass: "btn-add-new-product", on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])])]), _c("el-select", { ref: "selectSearchNormal", attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "", "disabled": _vm.search_item_by_barcode || _vm.isUpdateItem }, on: { "change": _vm.changeItem }, model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return [_c("el-tooltip", { key: option.id, attrs: { "disabled": option.variations_count > 0, "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(_vm.ItemSlotTooltipView(option)) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(option), "value": option.id } }, [option.variations_count > 0 ? _c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.toggleExpandVariations(option);
    } } }, [_c("span", [_vm._v(" " + _vm._s(_vm.ItemOptionDescriptionView(option)) + " "), _c("el-tag", { attrs: { "type": "info" } }, [_vm._v(_vm._s(option.variations_count) + " variaciones")])], 1), _c("span", { staticClass: "d-flex align-items-center" }, [_c("small", { staticClass: "me-2" }, [_vm._v("Stock en variaciones: " + _vm._s(_vm.formatVariationStock(_vm.variationsTotalStock(option))))]), _c("i", { class: _vm.expanded_parent_ids.includes(option.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]) : _vm._e()])], 1), option.variations_count > 0 && _vm.expanded_parent_ids.includes(option.id) ? [_vm._l(_vm.variationGroups(option), function(group) {
      return [group.name ? _c("div", { key: "variation-group-" + option.id + "-" + group.key, staticClass: "variation-group-header" }, [group.color ? _c("span", { staticClass: "variation-group-header__dot", style: { background: group.color } }) : _vm._e(), _c("span", { staticClass: "variation-group-header__name" }, [_vm._v(_vm._s(group.name))]), _c("small", [_vm._v(_vm._s(_vm.formatVariationStock(group.stock)) + " en stock")])]) : _vm._e(), _vm._l(group.variations, function(variation) {
        return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
          $event.stopPropagation();
          return _vm.selectVariation(variation);
        } } }, [_c("span", { staticClass: "d-flex align-items-center" }, [variation.rest_attributes.length ? _c("variation-chips", { attrs: { "attributes": variation.rest_attributes } }) : [_vm._v(_vm._s(variation.variation_label || variation.description))], _c("small", { staticClass: "text-soft ms-2" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)], 2), _c("span", { staticClass: "text-end variation-child-option__price" }, [_vm._v(" " + _vm._s(option.currency_type_symbol) + " " + _vm._s(variation.purchase_unit_price) + " "), _c("small", { staticClass: "d-block" }, [_vm._v("Stock: " + _vm._s(_vm.formatVariationStock(variation.stock)))])])])]);
      })];
    })] : _vm._e()];
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 1)])]), _c("el-tabs", { staticClass: "mt-2", model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos generales")]), _c("div", { staticClass: "row" }, [_vm.affectation_igv_types.length > 1 ? _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.affectation_igv_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación Igv")]), _c("el-select", { attrs: { "disabled": !_vm.change_affectation_igv_type_id, "filterable": "" }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _c("el-checkbox", { model: { value: _vm.change_affectation_igv_type_id, callback: function($$v) {
    _vm.change_affectation_igv_type_id = $$v;
  }, expression: "change_affectation_igv_type_id" } }, [_vm._v("Editar")]), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "min": 0.01 }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _vm.form.item.currency_type_id !== void 0 ? _c("div", { staticClass: "col-12" }, [_c("div", { class: { "has-danger": _vm.errors.unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio Unitario")]), _c("div", { staticClass: "position-relative el-select-currency-container row mx-0" }, [_vm.showCurrencySelector ? _c("div", { staticClass: "col-3" }, [_c("div", { staticClass: "form-group" }, [_c("el-select", { staticClass: "el-select-currency", attrs: { "slot": "prepend" }, slot: "prepend", model: { value: _vm.form.item.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form.item, "currency_type_id", $$v);
  }, expression: "form.item.currency_type_id" } }, _vm._l(_vm.availableCurrencyTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.symbol, "value": option.id } });
  }), 1)], 1)]) : _vm._e(), _c("div", { class: _vm.showCurrencySelector ? "col-9" : "col-12" }, [_c("div", { staticClass: "form-group" }, [_vm.form.item.currency_type_id !== void 0 ? _c("el-input", { staticClass: "input-with-select", attrs: { "decimal": "", "filterable": false }, model: { value: _vm.form.unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price", $$v);
  }, expression: "form.unit_price" } }) : _vm._e()], 1)])]), _vm.errors.unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_price[0]) } }) : _vm._e()]), _c("el-checkbox", { model: { value: _vm.form.update_purchase_price, callback: function($$v) {
    _vm.$set(_vm.form, "update_purchase_price", $$v);
  }, expression: "form.update_purchase_price" } }, [_vm._v("Actualizar precio de compra")]), _c("el-checkbox", { model: { value: _vm.form.update_price, callback: function($$v) {
    _vm.$set(_vm.form, "update_price", $$v);
  }, expression: "form.update_price" } }, [_vm._v("Editar precio de venta")]), _c("el-checkbox", { directives: [{ name: "show", rawName: "v-show", value: !_vm.isLotEnabled, expression: "!isLotEnabled" }], model: { value: _vm.form.update_date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "update_date_of_due", $$v);
  }, expression: "form.update_date_of_due" } }, [_vm._v("Asignar Fecha de vencimiento ")])], 1) : _vm._e(), _vm.form.update_price ? _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio de venta "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Precio base, no confundir con precios de almacen ", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "decimal": "" }, model: { value: _vm.sale_unit_price, callback: function($$v) {
    _vm.sale_unit_price = $$v;
  }, expression: "sale_unit_price" } }), _vm.errors.sale_unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sale_unit_price[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.canSetDateOfDue && !_vm.isLotEnabled ? _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Fecha de vencimiento general del item. No aplica a lotes.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-date-picker", { attrs: { "clearable": false, "picker-options": _vm.datEmision, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.date_of_due, callback: function($$v) {
    _vm.date_of_due = $$v;
  }, expression: "date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.warehouse_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén de destino "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aumenta el stock de ese almacen", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.warehouse_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.warehouse_id[0]) } }) : _vm._e()], 1)]), _vm.form.item_id && _vm.config.show_weighted_cost_purchase ? _c("div", { staticClass: "col-md-3" }, [_c("weighted-average-cost", { attrs: { "item-id": _vm.form.item_id } })], 1) : _vm._e(), _vm.form.item_id ? _c("div", { staticClass: "col-md-6 mt-2" }, [_vm.form.item.lots_enabled ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Código lote ")]), _c("el-input", { model: { value: _vm.lot_code, callback: function($$v) {
    _vm.lot_code = $$v;
  }, expression: "lot_code" } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1) : _vm._e()]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.item_id, expression: "form.item_id" }], staticClass: "col-md-3", staticStyle: { "padding-top": "1%" } }, [_vm.form.item.lots_enabled ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "clearable": true, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1) : _vm._e()]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.item_id, expression: "form.item_id" }], staticClass: "col-md-3" }, [_c("br"), _vm.form.item.series_enabled ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Ingrese series ")]), _c("el-button", { staticStyle: { "margin-top": "2%" }, attrs: { "icon": "el-icon-edit-outline", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotcode.apply(null, arguments);
  } } }), _vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()], 1) : _vm._e()]), _vm.form.item_id && _vm.form.item.item_unit_types && _vm.form.item.item_unit_types.length > 0 ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("div", { staticClass: "table-responsive purchase-price-list" }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Comprar por presentación "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Elige una presentación para que cada unidad comprada ingrese al almacén multiplicada por su factor.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("table", { staticClass: "table" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Factor")]), _c("th", { staticClass: "text-center" })])]), _c("tbody", _vm._l(_vm.form.item.item_unit_types, function(row, index) {
    return _c("tr", { key: "presentation-" + index, class: { "presentation-selected": _vm.isSelectedPresentation(row) } }, [_c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.quantity_unit))]), _c("td", { staticClass: "text-center align-middle" }, [_c("el-button", { attrs: { "size": "small", "type": _vm.isSelectedPresentation(row) ? "primary" : "default" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.selectPresentation(row);
    } } }, [_vm._v(" " + _vm._s(_vm.isSelectedPresentation(row) ? "Seleccionada" : "Seleccionar") + " ")])], 1)]);
  }), 0)]), _vm.hasSelectedPresentation ? _c("div", { staticClass: "alert alert-info py-2 mb-0" }, [_vm._v(" Comprando en presentación "), _c("b", [_vm._v(_vm._s(_vm.item_unit_type.description))]), _vm._v(" (factor " + _vm._s(_vm.item_unit_type.quantity_unit) + "): " + _vm._s(_vm.form.quantity) + " × " + _vm._s(_vm.item_unit_type.quantity_unit) + " = "), _c("b", [_vm._v(_vm._s(_vm.presentationStockQuantity))]), _vm._v(" unidades ingresan al almacén. El precio unitario es por cada "), _c("b", [_vm._v(_vm._s(_vm.item_unit_type.description))]), _vm._v(". "), _c("a", { staticClass: "ms-2", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clearPresentation.apply(null, arguments);
  } } }, [_vm._v("Quitar presentación")])]) : _vm._e()])]) : _vm._e(), _vm.config.edit_name_product ? _c("div", { staticClass: "col-md-12 col-sm-12 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre producto en PDF")]), _vm.showDialog ? _c("vue-ckeditor", { ref: "namePdfEditor", attrs: { "value": _vm.form.name_product_pdf, "editors": _vm.editors, "type": "classic" }, on: { "input": _vm.onNameProductPdfInput, "ready": _vm.onNamePdfEditorReady }, nativeOn: { "keydown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "mousedown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusin": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusout": function($event) {
    return _vm.onNamePdfUserBlur.apply(null, arguments);
  } } }) : _vm._e()], 1)]) : _vm._e()])]), _vm.canEditPresentations ? _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Presentaciones")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", { staticClass: "separator-title mt-0" }, [_vm._v(" Listado de precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _vm.form.item.item_unit_types && _vm.form.item.item_unit_types.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive table-list-prices" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticStyle: { "width": "50px" } }), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Factor "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Cantidad de unidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)])]), _c("tbody", [_vm._l(_vm.form.item.item_unit_types, function(row, index) {
    return [_c("tr", { key: "unit-" + index, staticClass: "border-0 border-bottom-prices-list" }, [_c("td", { staticClass: "text-center align-middle" }, [_c("button", { staticClass: "btn p-0 btn-dropdown-toggle btn-chevron", class: { "rotated": row.showPrices === true }, attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.togglePrices(row);
    } } }, [_c("i", { staticClass: "fa fa-chevron-right" })])]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(_vm._s(row.quantity_unit))])]), _c("tr", { directives: [{ name: "show", rawName: "v-show", value: row.showPrices === true, expression: "row.showPrices === true" }], key: "prices-" + index, staticClass: "prices-row" }, [_c("td"), _c("td", { staticClass: "pt-0 pb-2 td-prices-list", attrs: { "colspan": "3" } }, [_c("ItemPricesTable", { model: { value: row.prices, callback: function($$v) {
      _vm.$set(row, "prices", $$v);
    }, expression: "row.prices" } })], 1)])];
  })], 2)])])]) : _c("div", { staticClass: "col-md-12 text-soft" }, [_vm._v(" El producto no tiene presentaciones. ")])])]) : _vm._e(), _vm.canEditWarehousePrices ? _c("el-tab-pane", { attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Precios por almacén")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered" }, [_c("tbody", _vm._l(_vm.form.item.item_warehouse_prices, function(item) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { attrs: { "width": "150" } }, [_c("el-input", { attrs: { "min": "0", "placeholder": "Precio", "step": "0.01", "type": "number" }, model: { value: item.price, callback: function($$v) {
      _vm.$set(item, "price", $$v);
    }, expression: "item.price" } })], 1)]);
  }), 0)])])])])]) : _vm._e()], 1), _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_vm.canShowExtraData ? [_c("tenant-item-aditional-info-selector", { attrs: { "form": _vm.form, "errors": _vm.errors } })] : _vm._e()], 2)])]), _vm.config.show_item_discounts_charges_attributes !== false ? _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("el-collapse", { attrs: { "accordion": "" }, model: { value: _vm.activeNameCollapse, callback: function($$v) {
    _vm.activeNameCollapse = $$v;
  }, expression: "activeNameCollapse" } }, [_c("el-collapse-item", { attrs: { "title": "Información adicional atributos UBL 2.1", "name": "1" } }, [_c("div", [_vm.discount_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuentos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddDiscount.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.discounts, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeDiscountType(index);
    } }, model: { value: row.discount_type_id, callback: function($$v) {
      _vm.$set(row, "discount_type_id", $$v);
    }, expression: "row.discount_type_id" } }, _vm._l(_vm.discount_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })], 1), _c("td", [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "row.percentage" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveDiscount(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.charge_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Cargos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddCharge.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.charges, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeChargeType(index);
    } }, model: { value: row.charge_type_id, callback: function($$v) {
      _vm.$set(row, "charge_type_id", $$v);
    }, expression: "row.charge_type_id" } }, _vm._l(_vm.charge_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "row.description" } })], 1), _c("td", [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "row.percentage" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveCharge(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.attribute_types.length > 0 ? _c("div", { staticClass: "col-md-12 px-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Atributos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAttribute.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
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
  }), 0)])])]) : _vm._e()])])], 1)], 1)])]) : _vm._e()], 1), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("lots-form", { attrs: { "lots": _vm.lots, "showDialog": _vm.showDialogLots, "stock": _vm.form.quantity }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLot": _vm.addRowLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.handleCloseDialog();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v(_vm._s(_vm.isUpdateItem ? "Actualizar" : "Agregar") + " ")]) : _vm._e()], 1)], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "ab7b526f",
  null,
  null
);
const PurchaseFormItem = __component__.exports;
export {
  PurchaseFormItem as P
};
