import { I as ItemsForm } from "./form-defc7ac1.js";
import { i as itemDocumentCurrency } from "./item-document-currency-38dcbf8d.js";
import { V as VariationChips } from "./variation_chips-24466956.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import HelpTooltip from "./HelpTooltip-47132c88.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { W as WarehousesDetail } from "./select_warehouses-5522afb0.js";
import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { K as Keypress } from "./index-bb6ed83d.js";
import { H as HistorySalesForm } from "./sales-9ec21d94.js";
import { c as checkPermissionEditPrices } from "./check-permission-edit-prices-53f94279.js";
import { e as ensureActiveAffectationIgvType } from "./ensure-active-affectation-igv-type-02210025.js";
import { i as itemVariations } from "./item-variations-4a4d39d0.js";
import { n as nameProductPdfEditor } from "./name-product-pdf-editor-fa03afc7.js";
import { W as WeightedAverageCost } from "./WeightedAverageCost-6b1c8f56.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const ATTRIBUTE_START_DATE_CODES = ["3005", "3059", "4002", "4003", "4006", "4048", "4062", "4064", "7005"];
const ATTRIBUTE_END_DATE_CODES = ["4004", "4063"];
const ATTRIBUTE_DURATION_CODES = ["4005"];
const REQUIRED_ATTRIBUTES_BY_OPERATION = {
  "0202": ["4000", "4001", "4002", "4003", "4004", "4005", "4007", "4008", "4009"]
};
function requiredAttributeCodes(operation_type_id) {
  return REQUIRED_ATTRIBUTES_BY_OPERATION[String(operation_type_id)] || [];
}
function attributeInputType(code) {
  code = String(code);
  if (ATTRIBUTE_START_DATE_CODES.includes(code) || ATTRIBUTE_END_DATE_CODES.includes(code))
    return "date";
  if (ATTRIBUTE_DURATION_CODES.includes(code))
    return "number";
  return "text";
}
function syncAttributeDates(row) {
  const code = String(row.attribute_type_id);
  const value = row.value === "" ? null : row.value;
  row.start_date = ATTRIBUTE_START_DATE_CODES.includes(code) ? value : null;
  row.end_date = ATTRIBUTE_END_DATE_CODES.includes(code) ? value : null;
  row.duration = ATTRIBUTE_DURATION_CODES.includes(code) ? value : null;
  return row;
}
function hasValue(row) {
  const type = attributeInputType(row.attribute_type_id);
  const value = row.value !== null && row.value !== void 0 && String(row.value).trim() !== "" ? row.value : type === "date" ? row.start_date || row.end_date : type === "number" ? row.duration : null;
  if (value === null || value === void 0 || String(value).trim() === "")
    return false;
  if (type === "number")
    return Number(value) > 0;
  if (type === "date")
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value));
  return true;
}
function missingRequiredAttributes(operation_type_id, attributes) {
  const required = requiredAttributeCodes(operation_type_id);
  if (!required.length)
    return [];
  const rows = Array.isArray(attributes) ? attributes : [];
  return required.filter((code) => {
    const row = rows.find((attribute) => String(attribute.attribute_type_id) === code);
    return !row || !hasValue(row);
  });
}
function validateItemsRequiredAttributes(operation_type_id, items) {
  if (!requiredAttributeCodes(operation_type_id).length)
    return { valid: true, message: null };
  const errors = [];
  (items || []).forEach((row, index) => {
    const missing = missingRequiredAttributes(operation_type_id, row.attributes);
    if (missing.length) {
      const description = row.item && row.item.description || `Línea ${index + 1}`;
      errors.push(`${description}: ${missing.join(", ")}`);
    }
  });
  if (!errors.length)
    return { valid: true, message: null };
  return {
    valid: false,
    message: `El tipo de operación ${operation_type_id} exige atributos en cada producto (edite el producto y complete "Atributos"). Faltan → ${errors.join(" | ")}`
  };
}
const item_vue_vue_type_style_index_0_lang = "";
const SEARCH_BY_BARCODE_KEY = "document_item_search_item_by_barcode";
const _sfc_main = {
  name: "DocumentPartialItem",
  props: [
    "recordItem",
    "showDialog",
    "operationTypeId",
    "currencyTypeIdActive",
    "exchangeRateSale",
    "typeUser",
    "isEditItemNote",
    "configuration",
    "documentTypeId",
    "noteCreditOrDebitTypeId",
    "displayDiscount",
    "customerId",
    "currencyTypes",
    "isFromInvoice",
    "percentageIgv",
    "isCreditNoteAndType03",
    "isUpdateDocument",
    "permissionEditItemPrices",
    "selectedOptionPrice",
    "documentId",
    "isCreditNote",
    "presetItemId",
    // solo "Producto manual" (notas de comprobantes de otro sistema)
    "onlyVariousItem"
  ],
  components: {
    ItemForm: ItemsForm,
    VariationChips,
    WarehousesDetail,
    Keypress,
    LotsGroup: SelectLotsGroup,
    SelectLotsForm,
    "vue-ckeditor": VueCkeditor.component,
    HistorySalesForm,
    WeightedAverageCost,
    HelpTooltip
  },
  mixins: [itemDocumentCurrency, checkPermissionEditPrices, ensureActiveAffectationIgvType, itemVariations, nameProductPdfEditor],
  data() {
    return {
      selected_price_id: null,
      showDiscounts: true,
      extra_temp: void 0,
      can_add_new_product: false,
      loading_search: false,
      titleAction: "",
      is_client: false,
      titleDialog: "",
      resource: "documents",
      showDialogNewItem: false,
      has_list_prices: false,
      errors: {},
      form: {},
      all_items: [],
      items: [],
      operation_types: [],
      all_affectation_igv_types: [],
      aux_items: [],
      affectation_igv_types: [],
      system_isc_types: [],
      discount_types: [],
      charge_types: [],
      attribute_types: [],
      operation_required_attributes: {},
      activating_required_attributes: false,
      use_price: 1,
      change_affectation_igv_type_id: false,
      activePanel: 0,
      total_item: 0,
      item_unit_types: [],
      item_unit_type: {},
      showWarehousesDetail: false,
      warehousesDetail: [],
      showListStock: false,
      search_item_by_barcode: false,
      isUpdateWarehouseId: null,
      showDialogLots: false,
      showDialogSelectLots: false,
      lots: [],
      editors: {
        classic: ClassicEditor
      },
      value1: "hello",
      readonly_total: 0,
      itemLastPrice: null,
      value_item_last_price: 0,
      search_item_by_barcode_presentation: false,
      showDialogHistorySales: false,
      history_item_id: null,
      loading_dialog: false,
      loading_tables: false,
      tables_promise: null,
      validate_stock_add_item: false,
      //item_unit_type: {}
      input_search_by_serie: "",
      various_item: false,
      various_item_barcode: "VARIOUS_ITEM",
      itemSearchTerm: "",
      createProductOptionValue: "__create_product__",
      namePdfEditorKey: 0
    };
  },
  watch: {
    showDialog(newVal) {
      if (newVal) {
        this.itemSearchTerm = "";
      }
    }
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.initForm();
    this.$eventHub.$on("reloadDataItems", (item_id) => {
      if (!this.tables_promise)
        return;
      this.reloadDataItems(item_id);
      this.itemSearchTerm = "";
    });
    this.$eventHub.$on("establishmentChanged", () => {
      if (!this.tables_promise)
        return;
      this.tables_promise = null;
      this.ensureTables();
    });
    if (this.displayDiscount !== void 0) {
      if (this.displayDiscount == true) {
        this.showDiscounts = true;
      } else {
        this.showDiscounts = false;
      }
    }
  },
  mounted() {
    try {
      const stored = localStorage.getItem(SEARCH_BY_BARCODE_KEY);
      if (stored !== null) {
        this.search_item_by_barcode = JSON.parse(stored) === true;
      }
    } catch (e) {
    }
    this.$eventHub.$on("selectWarehouseId", (warehouse_id) => {
      this.form.warehouse_id = warehouse_id;
    });
    this.canCreateProduct();
  },
  computed: {
    requiredAttributes() {
      return (this.operation_required_attributes || {})[this.operationTypeId] || [];
    },
    inactiveRequiredAttributes() {
      return this.requiredAttributes.filter((row) => !row.active);
    },
    ...mapState([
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
      "extra_CatItemProductFamily",
      "deb",
      "config"
    ]),
    createProductOptionLabel() {
      if (!this.itemSearchTerm) {
        return "Crear producto";
      }
      return `Crear producto "${this.itemSearchTerm}"`;
    },
    canShowExtraData: function() {
      if (this.config && this.config.show_extra_info_to_item !== void 0) {
        return this.config.show_extra_info_to_item;
      }
      return false;
    },
    showLots() {
      if (this.form.item_id && this.form.item.lots_enabled) {
        return true;
      }
      return false;
    },
    showSeries() {
      if (this.form.item_id && this.form.item.series_enabled) {
        return true;
      }
      return false;
    },
    documentItem() {
      if (this.recordItem !== void 0 && this.recordItem !== null && this.recordItem.id !== void 0 && this.recordItem.id !== 0) {
        this.form.document_item_id = this.recordItem.id;
        return this.recordItem.id;
      }
      return this.form.document_item_id;
    },
    edit_unit_price() {
      if (this.typeUser === "admin") {
        return true;
      }
      if (this.typeUser === "seller") {
        return this.config.allow_edit_unit_price_to_seller;
      }
      return false;
    },
    applyChangeCurrencyItem() {
      if (this.configuration)
        return this.configuration.change_currency_item;
      return false;
    },
    enabledSearchFactoryCodeItems() {
      if (this.configuration)
        return this.configuration.search_factory_code_items ? 1 : 0;
      return 0;
    },
    isNoteErrorDescription() {
      if (this.isCreditNoteAndType03 !== void 0)
        return this.isCreditNoteAndType03;
      return false;
    },
    /**
     * El ítem viene impuesto por el documento (ej. penalidad en la ND motivo 13),
     * por lo que no se permite cambiarlo ni alterar su afectación.
     */
    hasPresetItem() {
      return !!this.presetItemId;
    },
    isOpenFromInvoice() {
      if (this.isFromInvoice !== void 0 && this.isFromInvoice)
        return this.isFromInvoice;
      return false;
    },
    showSpecialData() {
      return this.recordItem == null || this.recordItem == void 0 || !_.isEmpty(this.recordItem) && this.isOpenFromInvoice;
    },
    applyRestrictSaleItemsCpe() {
      if (this.configuration)
        return this.configuration.restrict_sale_items_cpe;
      return false;
    },
    isRestrictedForSale() {
      return this.applyRestrictSaleItemsCpe && this.isOpenFromInvoice && (this.form.item != void 0 && this.form.item.restrict_sale_cpe);
    },
    hasSelectedItem() {
      return this.form.item_id && !_.isEmpty(this.form.item);
    },
    canAddDescriptionToDocumentItem() {
      if (this.configuration)
        return this.configuration.add_description_to_document_item;
      return false;
    },
    isWeightUnitKgm() {
      return this.form && this.form.item && String(this.form.item.unit_type_id || "").toUpperCase() === "KGM";
    },
    quantityStep() {
      return this.isWeightUnitKgm ? 0.01 : 1;
    },
    configShowLastPriceSale() {
      return _.has(this.configuration, "show_last_price_sale") ? this.configuration.show_last_price_sale : false;
    }
  },
  methods: {
    async addItemQuickSale(item2, operation_type_id) {
      await this.ensureTables();
      const operation_type = _.find(this.operation_types, {
        id: operation_type_id
      });
      if (!operation_type)
        throw new Error(
          "No se pudo cargar el tipo de operación del documento, intente dentro de unos segundos."
        );
      this.form.item_id = item2.id;
      this.items = [{ ...item2 }];
      this.affectation_igv_types = _.filter(
        this.all_affectation_igv_types,
        { exportation: operation_type.exportation }
      );
      await this.changeItem();
      await this.generalSleep(500);
      const add_item = await this.clickAddItem();
      if (add_item == null || add_item == void 0)
        return add_item;
      throw new Error("No se pudo agregar el producto.");
    },
    ...mapActions(["loadConfiguration", "clearExtraInfoItem"]),
    hasAttributes() {
      if (this.form.item !== void 0 && this.form.item.attributes !== void 0 && this.form.item.attributes !== null && this.form.item.attributes.length > 0) {
        return true;
      }
      return false;
    },
    ItemSlotTooltipView(item2) {
      return ItemSlotTooltip(item2);
    },
    ItemOptionDescriptionView(item2) {
      return ItemOptionDescription(item2);
    },
    // Catalogos al primer open (o primer uso por $refs); se reintenta si falla
    ensureTables() {
      if (!this.tables_promise) {
        this.loading_tables = true;
        this.tables_promise = this.getTables().catch((error) => {
          this.tables_promise = null;
          console.log(error);
        }).finally(() => {
          this.loading_tables = false;
        });
      }
      return this.tables_promise;
    },
    getTables() {
      return this.$http.get(`/${this.resource}/item/tables`).then((response) => {
        let data = response.data;
        this.all_items = data.items;
        this.operation_types = data.operation_types;
        this.all_affectation_igv_types = data.affectation_igv_types;
        this.system_isc_types = data.system_isc_types;
        this.discount_types = data.discount_types;
        this.charge_types = data.charge_types;
        this.attribute_types = data.attribute_types;
        this.operation_required_attributes = data.operation_required_attributes || {};
        this.is_client = data.is_client;
        this.validate_stock_add_item = data.validate_stock_add_item;
        if (this.canShowExtraData) {
          this.$store.commit("setColors", data.colors);
          this.$store.commit(
            "setCatItemUnitsPerPackage",
            data.CatItemUnitsPerPackage
          );
          this.$store.commit("setCatItemStatus", data.CatItemStatus);
          this.$store.commit(
            "setCatItemMoldCavity",
            data.CatItemMoldCavity
          );
          this.$store.commit(
            "setCatItemMoldProperty",
            data.CatItemMoldProperty
          );
          this.$store.commit(
            "setCatItemUnitBusiness",
            data.CatItemUnitBusiness
          );
          this.$store.commit(
            "setCatItemPackageMeasurement",
            data.CatItemPackageMeasurement
          );
          this.$store.commit(
            "setCatItemProductFamily",
            data.CatItemPackageMeasurement
          );
          this.$store.commit("setCatItemSize", data.CatItemSize);
        }
        this.$store.commit("setConfiguration", data.configuration);
        this.filterItems();
      });
    },
    canCreateProduct() {
      if (this.typeUser === "admin") {
        this.can_add_new_product = true;
      } else if (this.typeUser === "seller") {
        if (this.config !== void 0 && this.config.seller_can_create_product !== void 0) {
          this.can_add_new_product = this.config.seller_can_create_product;
        }
      }
      return this.can_add_new_product;
    },
    normalizeDecimal(value) {
      if (value === null || value === void 0 || value === "") {
        return value;
      }
      const normalized = String(value).replace(",", ".");
      const parsed = Number.parseFloat(normalized);
      return Number.isNaN(parsed) ? value : parsed;
    },
    onQuantityChange(value) {
      this.form.quantity = this.normalizeDecimal(value);
      this.calculateTotal();
    },
    validateQuantity() {
      if (!this.form.quantity) {
        this.setMinQuantity();
      }
      if (isNaN(Number(this.form.quantity))) {
        this.setMinQuantity();
      }
      if (typeof parseFloat(this.form.quantity) !== "number") {
        this.setMinQuantity();
      }
      if (this.form.quantity <= this.getMinQuantity()) {
        this.setMinQuantity();
      }
      this.calculateTotal();
    },
    changeValidateQuantity(event) {
      this.calculateTotal();
    },
    getMinQuantity() {
      return 0.01;
    },
    setMinQuantity() {
      this.form.quantity = this.getMinQuantity();
    },
    clickDecrease() {
      this.form.quantity = parseInt(this.form.quantity - 1);
      if (this.form.quantity <= this.getMinQuantity()) {
        this.setMinQuantity();
        return;
      }
      this.calculateTotal();
    },
    clickIncrease() {
      this.form.quantity = parseInt(this.form.quantity) + 1;
      this.calculateTotal();
    },
    async searchRemoteItems(input) {
      this.itemSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          input,
          search_by_barcode: this.search_item_by_barcode ? 1 : 0,
          search_item_by_barcode_presentation: this.search_item_by_barcode_presentation ? 1 : 0,
          search_factory_code_items: this.enabledSearchFactoryCodeItems
        };
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.enabledSearchItemsBarcode(input);
          this.enabledSearchItemBySeries(input);
          if (this.items.length == 0) {
            this.filterItems();
            this.items = [];
          }
        }).catch(() => {
          this.$message.error("No se pudo completar la búsqueda de productos");
        }).then(() => {
          this.loading_search = false;
        });
      } else {
        await this.filterItems();
      }
    },
    filterItems() {
      this.items = this.all_items;
    },
    enabledSearchItemsBarcode(input) {
      if (this.search_item_by_barcode) {
        if (this.$refs.selectBarcode) {
          this.$refs.selectBarcode.$data.selectedLabel = "";
        }
        if (this.search_item_by_barcode_presentation) {
          if (this.items.length == 1) {
            const item_unit_type = _.find(
              this.items[0].item_unit_types,
              { barcode: input }
            );
            if (!_.isEmpty(item_unit_type)) {
              this.form.item_id = this.items[0].id;
              this.$refs.selectBarcode.blur();
              this.changeItem();
              this.selectedPrice(item_unit_type);
            }
          }
        } else {
          if (this.items.length == 1) {
            this.form.item_id = this.items[0].id;
            if (this.$refs.selectBarcode) {
              this.$refs.selectBarcode.blur();
            }
            this.changeItem();
          }
        }
      }
    },
    async enabledSearchItemBySeries(input) {
      if (this.config.search_item_by_series && this.items.length == 1) {
        if (this.items[0].lots.length > 0 && this.items[0].name !== input && this.items[0].description !== input && this.items[0].internal_id !== input) {
          this.form.item_id = this.items[0].id;
          this.changeItem();
          this.lots = await this.form.item.lots.map((lot) => {
            lot.has_sale = true;
          });
          this.showDialogSelectLots = true;
          this.$refs.selectSearchNormal.$data.selectedLabel = "";
        }
      }
      if (this.config.search_item_by_series && this.items.length == 0) {
        this.$notify({
          title: "Serie no ubicada",
          message: "",
          type: "warning",
          duration: 1200
        });
      }
    },
    filterMethod(query) {
      let item2 = _.find(this.items, { internal_id: query });
      if (item2) {
        this.form.item_id = item2.id;
        this.changeItem();
      }
    },
    clickWarehouseDetail() {
      if (!this.form.item_id) {
        return this.$message.error("Seleccione un item");
      }
      let item2 = _.find(this.items, { id: this.form.item_id });
      this.warehousesDetail = item2.warehouses;
      this.showWarehousesDetail = true;
    },
    // filterItems(){
    //     this.items = this.items.filter(item => item.warehouses.length >0)
    // },
    initForm() {
      this.errors = {};
      this.readonly_total = 0;
      this.form = {
        // category_id: [1],
        // edit: false,
        item_id: null,
        item: {},
        affectation_igv_type_id: null,
        affectation_igv_type: {},
        has_isc: false,
        system_isc_type_id: null,
        percentage_isc: 0,
        suggested_price: 0,
        quantity: 1,
        unit_price: 0,
        unit_price_value: 0,
        input_unit_price: 0,
        input_unit_price_value: 0,
        charges: [],
        discounts: [],
        attributes: [],
        has_igv: null,
        is_set: false,
        item_unit_types: [],
        has_plastic_bag_taxes: false,
        series_enabled: false,
        warehouse_id: null,
        lots_group: [],
        IdLoteSelected: null,
        document_item_id: null,
        name_product_pdf: ""
      };
      this.activePanel = 0;
      this.total_item = 0;
      this.item_unit_type = {};
      this.lots = [];
      this.has_list_prices = false;
    },
    // initializeFields() {
    //     this.form.affectation_igv_type_id = this.affectation_igv_types[0].id
    // },
    async create() {
      this.extra_temp = void 0;
      this.titleDialog = this.recordItem ? " Editar Producto o Servicio" : " Agregar Producto o Servicio";
      this.titleAction = this.recordItem ? " Editar" : " Agregar";
      await this.ensureTables();
      let operation_type = await _.find(this.operation_types, {
        id: this.operationTypeId
      });
      this.affectation_igv_types = await _.filter(
        this.all_affectation_igv_types,
        { exportation: operation_type.exportation }
      );
      if (this.recordItem) {
        if (this.recordItem.item !== void 0 && this.recordItem.item.extra !== void 0) {
          this.extra_temp = this.recordItem.item.extra;
        }
        await this.reloadDataItems(this.recordItem.item_id);
        this.form.item_id = await this.recordItem.item_id;
        await this.changeItem();
        if (this.recordItem.item.barcode === this.various_item_barcode) {
          this.various_item = true;
          this.form.item.description = this.recordItem.item.description;
        } else {
          this.various_item = false;
        }
        this.form.quantity = this.normalizeDecimal(this.recordItem.quantity);
        this.form.unit_price_value = this.recordItem.input_unit_price_value;
        this.form.has_plastic_bag_taxes = this.recordItem.total_plastic_bag_taxes > 0 ? true : false;
        this.form.warehouse_id = this.recordItem.warehouse_id;
        this.isUpdateWarehouseId = this.recordItem.warehouse_id;
        if (this.isOpenFromInvoice) {
          this.form.attributes = [...this.recordItem.attributes || []];
          this.ensureRequiredAttributeRows();
          this.form.discounts = this.prepareDiscountsForEdit(
            this.recordItem.discounts
          );
          this.form.charges = this.recordItem.charges;
        }
        if (this.isEditItemNote) {
          this.form.item.currency_type_id = this.currencyTypeIdActive;
          this.form.item.currency_type_symbol = this.currencyTypeIdActive == "PEN" ? "S/" : "$";
          this.form.item.lots = this.recordItem.item.lots || [];
          if (this.documentTypeId == "07" && this.noteCreditOrDebitTypeId == "07") {
            this.form.document_item_id = this.recordItem.id ? this.recordItem.id : this.recordItem.document_item_id;
            await this.regularizeLots();
          }
          this.lots = this.form.item.lots;
        } else {
          this.form.item.lots = this.recordItem.item.lots;
          this.lots = this.recordItem.item.lots;
        }
        this.setPresentationEditItem();
        if (this.recordItem.item.name_product_pdf) {
          this.form.name_product_pdf = this.recordItem.item.name_product_pdf;
          this.applyNamePdfEditor();
        }
        if (this.recordItem.item.change_free_affectation_igv) {
          this.form.affectation_igv_type_id = "15";
          this.form.item.change_free_affectation_igv = true;
        } else {
          if (this.recordItem.item.original_affectation_igv_type_id) {
            this.form.affectation_igv_type_id = this.recordItem.item.original_affectation_igv_type_id;
          }
        }
        this.calculateQuantity();
        if (this.recordItem.item.exchanged_for_points)
          this.form.item.exchanged_for_points = this.recordItem.item.exchanged_for_points;
      } else {
        this.isUpdateWarehouseId = null;
        if (this.hasPresetItem) {
          this.various_item = false;
          await this.reloadDataItems(this.presetItemId);
        } else if (this.various_item) {
          await this.setFocusSelectItem();
        } else if (this.onlyVariousItem) {
          this.various_item = true;
          await this.setVariousItem();
          if (this.various_item)
            return;
          await this.$nextTick();
        }
      }
      if (this.hasPresetItem) {
        this.$nextTick(() => {
          if (this.$refs.inputUnitPrice)
            this.$refs.inputUnitPrice.focus();
        });
        return;
      }
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    setPresentationEditItem() {
      if (!_.isEmpty(this.recordItem.item.presentation)) {
        this.selectedPrice(this.recordItem.item.presentation);
        this.getSelectedClass(this.recordItem.item.presentation);
      }
    },
    async regularizeLots() {
      if (this.form.document_item_id && this.form.item.lots.length > 0) {
        await this.$http.get(
          `/${this.resource}/regularize-lots/${this.form.document_item_id}`
        ).then((response) => {
          const available_ids = response.data.map((it) => it.id);
          this.form.item.lots = this.form.item.lots.filter((lot) => {
            return available_ids.some((id) => id == lot.id);
          });
        }).catch((error) => {
        }).then(() => {
        });
      }
    },
    /**
     * El calculo guarda en `amount` el monto NETO de los descuentos que
     * afectan la base imponible (monto tecleado / 1.18). El input del modal
     * es ese mismo campo y al guardar se vuelve a leer como monto CON IGV,
     * asi que hay que devolverlo a bruto al abrir. Sin esto el descuento se
     * divide entre el IGV en cada edicion y se va achicando solo.
     *
     * Se trabaja sobre copias: mientras el modal esta abierto la fila
     * original no se toca, y si se cancela no queda a medio editar.
     */
    prepareDiscountsForEdit(discounts) {
      const list = discounts ? Object.values(discounts) : [];
      const igv_factor = 1 + this.percentageIgv;
      return list.map((discount) => {
        const row = Object.assign({}, discount);
        const affects_base = row.discount_type ? !!row.discount_type.base : row.discount_type_id === "00";
        if (affects_base && row.is_amount) {
          const net = row.amount_without_rounded ? parseFloat(row.amount_without_rounded) : parseFloat(row.amount);
          row.amount = _.round(net * igv_factor, 2);
        }
        return row;
      });
    },
    clickAddDiscount() {
      this.form.discounts.push({
        discount_type_id: "00",
        discount_type: _.find(this.discount_types, { id: "00" }) || null,
        description: null,
        percentage: 0,
        factor: 0,
        amount: 0,
        base: 0,
        amount_exact: 0,
        is_amount: false,
        use_input_amount: true
      });
    },
    clickRemoveDiscount(index) {
      this.form.discounts.splice(index, 1);
    },
    changeDiscountType(index) {
      let discount_type_id = this.form.discounts[index].discount_type_id;
      this.form.discounts[index].discount_type = _.find(
        this.discount_types,
        { id: discount_type_id }
      );
    },
    changeIsDiscountAmount(index) {
      this.form.discounts[index].amount = 0;
      this.form.discounts[index].percentage = 0;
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
      this.form.charges[index].charge_type = _.find(this.charge_types, {
        id: charge_type_id
      });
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
      let attribute_type = _.find(this.attribute_types, {
        id: attribute_type_id
      });
      this.form.attributes[index].description = attribute_type.description;
      this.inputAttribute(index);
    },
    // Mismos códigos que ItemAttributeInput (backend): la fecha va en StartDate/EndDate
    // y los días en DurationMeasure; si no, SUNAT rechaza con 3065.
    attributeInput(code) {
      return attributeInputType(code);
    },
    inputAttribute(index) {
      syncAttributeDates(this.form.attributes[index]);
    },
    // Con un tipo de operación que exige atributos (0202 hospedaje) se agregan
    // las filas vacías para que el usuario solo complete los datos.
    ensureRequiredAttributeRows() {
      if (!this.requiredAttributes.length)
        return;
      if (!Array.isArray(this.form.attributes))
        this.form.attributes = [];
      this.requiredAttributes.forEach((required) => {
        const exists = this.form.attributes.some((row) => String(row.attribute_type_id) === required.id);
        if (exists)
          return;
        this.form.attributes.push({
          attribute_type_id: required.id,
          description: required.description,
          value: null,
          start_date: null,
          end_date: null,
          duration: null
        });
      });
      this.activePanel = "1";
    },
    validateRequiredAttributes() {
      if (!this.requiredAttributes.length)
        return null;
      if (this.inactiveRequiredAttributes.length) {
        return `Active los atributos ${this.inactiveRequiredAttributes.map((row) => row.id).join(", ")} para el tipo de operación ${this.operationTypeId}.`;
      }
      const missing_codes = missingRequiredAttributes(this.operationTypeId, this.form.attributes);
      const missing = this.requiredAttributes.filter((required) => missing_codes.includes(required.id));
      if (!missing.length)
        return null;
      return `Complete los atributos obligatorios: ${missing.map((row) => `${row.id} ${row.description}`).join("; ")}`;
    },
    async activateRequiredAttributes() {
      this.activating_required_attributes = true;
      try {
        const response = await this.$http.post(`/${this.resource}/item/required-attributes/activate`, {
          operation_type_id: this.operationTypeId
        });
        if (!response.data.success) {
          return this.$message.error(response.data.message);
        }
        this.attribute_types = response.data.attribute_types;
        this.operation_required_attributes = response.data.operation_required_attributes || {};
        this.ensureRequiredAttributeRows();
        this.$message.success(response.data.message);
      } catch (error) {
        this.$message.error("No se pudieron activar los atributos.");
      } finally {
        this.activating_required_attributes = false;
      }
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    async changeItem() {
      if (this.form.item_id === this.createProductOptionValue) {
        this.form.item_id = null;
        this.openNewItemDialog();
        return;
      }
      this.item_unit_type = {};
      this.form.item_unit_type_id = null;
      const selected_item = _.find(this.items, { "id": this.form.item_id });
      if (!selected_item) {
        return;
      }
      if (this.expandParentItem(selected_item)) {
        return;
      }
      this.clearExtraInfoItem();
      this.clearExtraInfoItem();
      this.form.item = _.find(this.items, { "id": this.form.item_id });
      this.form.item = this.setExtraFieldOfitem(this.form.item);
      if (!this.recordItem)
        this.form.item = this.itemInDocumentCurrency(this.form.item);
      this.form.item_unit_types = this.form.item.item_unit_types;
      this.form.unit_price_value = this.form.item.sale_unit_price;
      if (this.selectedOptionPrice !== 1 && this.form.item_unit_types.length) {
        let price_label_id = null;
        if (typeof this.selectedOptionPrice === "string") {
          if (this.selectedOptionPrice.startsWith("price_label_")) {
            price_label_id = parseInt(this.selectedOptionPrice.replace("price_label_", ""));
          } else if (this.selectedOptionPrice.startsWith("price")) {
            price_label_id = parseInt(this.selectedOptionPrice.replace("price", ""));
          }
        }
        if (price_label_id) {
          let first_list = this.form.item_unit_types[0];
          if (first_list.prices && Array.isArray(first_list.prices)) {
            const foundPrice = first_list.prices.find((p) => p.price_label_id === price_label_id);
            if (foundPrice && Number(foundPrice.price) > 0) {
              this.selectedPrice(first_list, foundPrice);
            }
          }
        }
      }
      this.lots = this.form.item.lots;
      this.form.has_igv = this.form.item.has_igv;
      this.form.has_plastic_bag_taxes = this.form.item.has_plastic_bag_taxes;
      this.form.affectation_igv_type_id = this.form.item.sale_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
      this.form.quantity = 1;
      this.cleanTotalItem();
      this.showListStock = true;
      this.readonly_total = this.form.unit_price_value;
      this.form.has_isc = this.form.item.has_isc;
      this.form.percentage_isc = this.form.item.percentage_isc;
      this.form.system_isc_type_id = this.form.item.system_isc_type_id;
      this.form.attributes = [];
      if (this.hasAttributes()) {
        const contex = this;
        this.form.item.attributes.forEach((row) => {
          contex.form.attributes.push({
            attribute_type_id: row.attribute_type_id,
            description: row.description,
            value: row.value,
            start_date: row.start_date,
            end_date: row.end_date,
            duration: row.duration
          });
        });
      }
      this.ensureRequiredAttributeRows();
      this.form.lots_group = this.form.item.lots_group;
      this.setExtraElements(this.form.item);
      this.syncNameProductPdf();
      this.getLastPriceItem();
    },
    addDescriptionToDocumentItem() {
      if (this.canAddDescriptionToDocumentItem) {
        const name = this.form.item.description ? `<p>${this.escapePdfText(this.form.item.description)}</p>` : "";
        const description = this.form.item.name ? `<p>${this.escapePdfText(this.form.item.name)}</p>` : "";
        this.form.name_product_pdf = `${name}${description}`;
      }
    },
    escapePdfText(value) {
      return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    },
    focusTotalItem(change) {
      if (!change && this.form.item.calculate_quantity) {
        this.$refs.total_item.$el.getElementsByTagName("input")[0].focus();
        this.total_item = this.form.unit_price_value;
      }
    },
    calculateQuantity() {
      if (this.form.item.calculate_quantity) {
        this.form.quantity = _.round(
          this.total_item / this.form.unit_price_value,
          4
        );
      }
      this.calculateTotal();
    },
    calculateTotal() {
      this.readonly_total = _.round(
        this.form.quantity * this.form.unit_price_value,
        4
      );
    },
    cleanTotalItem() {
      this.total_item = null;
    },
    async validateCurrentStock() {
      this.loading_dialog = true;
      const data = {
        item_id: this.form.item_id,
        quantity: this.form.quantity,
        warehouse_id: this.form.warehouse_id,
        presentation: this.item_unit_type
      };
      const response = await this.$http.post(
        `/validate-current-item-stock`,
        data
      );
      this.loading_dialog = false;
      return response.data;
    },
    applyValidateStock() {
      return this.validate_stock_add_item && (this.isFromInvoice !== void 0 && this.isFromInvoice) && (this.isUpdateDocument !== void 0 && !this.isUpdateDocument);
    },
    async clickAddItem() {
      this.commitNameProductPdf();
      if (this.isRestrictedForSale)
        return this.$message.error(
          "No puede agregar el producto, está restringido para venta."
        );
      if (this.applyValidateStock()) {
        const validate_current_stock = await this.validateCurrentStock();
        if (!validate_current_stock.success)
          return this.$message.error(validate_current_stock.message);
      }
      if (!this.form.item.description || !this.form.item.description.trim().length) {
        return this.$message.error("La descripción es requerida");
      }
      const required_attributes_error = this.validateRequiredAttributes();
      if (required_attributes_error) {
        this.activePanel = "1";
        return this.$message.error(required_attributes_error);
      }
      if (this.isNoteErrorDescription) {
        if (parseFloat(this.form.unit_price_value) < 0)
          return this.$message.error(
            "El Precio Unitario debe ser mayor o igual 0"
          );
      } else {
        if (parseFloat(this.form.unit_price_value) <= 0)
          return this.$message.error(
            "El Precio Unitario debe ser mayor a 0"
          );
      }
      this.validateQuantity();
      if (this.form.item.lots_enabled) {
        if (!this.form.IdLoteSelected)
          return this.$message.error("Debe seleccionar lote.");
      }
      let extra = this.form.item.extra;
      if (this.validateTotalItem().total_item)
        return;
      if (!await this.ensureActiveAffectationIgvType())
        return false;
      let affectation_igv_type_id = this.form.affectation_igv_type_id;
      let unit_price = this.form.unit_price_value;
      if (this.form.has_igv === false) {
        if (affectation_igv_type_id === "20" || affectation_igv_type_id === "21" || affectation_igv_type_id === "40")
          ;
        else {
          unit_price = this.form.unit_price_value * (1 + this.percentageIgv);
        }
      }
      if (this.configuration && this.configuration.condition_sale_purchase_price_to_item) {
        let val_purchase_unit_price = parseFloat(
          this.form.item.purchase_unit_price
        );
        if (val_purchase_unit_price > parseFloat(unit_price)) {
          return this.$message.error(
            `El precio de venta (${parseFloat(unit_price).toFixed(2)}) es menor que el precio de compra (${val_purchase_unit_price.toFixed(2)})`
          );
        }
      }
      this.form.input_unit_price_value = this.form.unit_price_value;
      this.form.unit_price = unit_price;
      this.form.item.unit_price = unit_price;
      const own_unit_types = this.form.item.item_unit_types;
      const is_own_presentation = _.isEmpty(this.item_unit_type) || !Array.isArray(own_unit_types) || own_unit_types.some((row) => String(row.id) === String(this.item_unit_type.id));
      this.form.item = { ...this.form.item, presentation: is_own_presentation ? this.item_unit_type : {} };
      let operation_type = await _.find(this.operation_types, {
        id: this.operationTypeId
      });
      if (operation_type.exportation) {
        this.form.affectation_igv_type = _.find(
          this.affectation_igv_types,
          { id: "40" }
        );
        this.form.affectation_igv_type_id = this.form.affectation_igv_type.id;
      } else {
        this.form.affectation_igv_type = _.find(
          this.affectation_igv_types,
          { id: affectation_igv_type_id }
        );
      }
      let IdLoteSelected = this.form.IdLoteSelected;
      let document_item_id = this.form.document_item_id;
      const igv_factor = 1 + this.percentageIgv;
      const quantity = parseFloat(this.form.quantity);
      const is_taxed = affectation_igv_type_id === "10";
      const unit_value = is_taxed ? unit_price / igv_factor : unit_price;
      const total_value_partial = unit_value * quantity;
      const aux_total_line = unit_price * quantity;
      const item_currency = this.form.item.currency_type_id || this.currencyTypeIdActive;
      let doc_factor = 1;
      if (item_currency !== this.currencyTypeIdActive && this.exchangeRateSale) {
        doc_factor = item_currency === "PEN" ? 1 / this.exchangeRateSale : this.exchangeRateSale;
      }
      this.form.discounts.forEach((discount) => {
        const affects_base = discount.discount_type.base;
        const base = (affects_base ? total_value_partial : aux_total_line) * doc_factor;
        if (discount.is_amount) {
          const amount = (parseFloat(discount.amount) || 0) * doc_factor;
          const factor = base > 0 ? amount / base : 0;
          discount.base = _.round(base, 2);
          let amount_base = affects_base ? amount / igv_factor : amount;
          discount.amount = Number(amount_base.toFixed(2));
          discount.amount_without_rounded = affects_base ? amount / igv_factor : amount;
          discount.factor = _.round(factor, 5);
          discount.percentage = _.round(factor * 100, 5);
        } else {
          const percentage = parseFloat(discount.percentage) || 0;
          const factor = percentage / 100;
          let amount_base = Number((affects_base ? base * factor : discount.amount * doc_factor / igv_factor).toFixed(2));
          discount.base = _.round(base, 2);
          discount.factor = _.round(factor, 5);
          discount.percentage = percentage;
          discount.amount = amount_base;
          discount.amount_without_rounded = affects_base ? base * factor : discount.amount / igv_factor;
        }
      });
      this.row = calculateRowItem(
        this.form,
        this.currencyTypeIdActive,
        this.exchangeRateSale,
        this.percentageIgv
      );
      this.row.item.name_product_pdf = this.row.name_product_pdf || "";
      if (this.recordItem) {
        this.row.indexi = this.recordItem.indexi;
      }
      let select_lots = await _.filter(this.row.item.lots, {
        has_sale: true
      });
      await _.filter(this.row.item.lots, {
        has_sale: false
      });
      if (this.form.item.series_enabled) {
        if (select_lots.length != this.form.quantity)
          return this.$message.error(
            "La cantidad de series seleccionadas son diferentes a la cantidad a vender"
          );
      }
      this.initForm();
      this.row.item.extra = extra;
      if (this.recordItem) {
        this.row.indexi = this.recordItem.indexi;
      }
      this.row.IdLoteSelected = IdLoteSelected;
      this.row.document_item_id = document_item_id;
      this.row.various_item = this.various_item;
      this.showMessageDetraction();
      this.$emit("add", this.row);
      if (this.search_item_by_barcode) {
        this.cleanItems();
      }
      if (this.recordItem || this.hasPresetItem) {
        this.close();
      } else {
        this.setFocusSelectItem();
      }
    },
    showMessageDetraction() {
      let total = this.currencyTypeIdActive === "PEN" ? this.row.total : this.row.total * this.exchangeRateSale;
      let total_restriction = 700;
      if (total >= total_restriction && this.row.item.subject_to_detraction)
        this.$message.warning(
          "El producto/servicio vendido está sujeto a detracción"
        );
    },
    cleanItems() {
      this.items = [];
      this.$refs.selectBarcode.$el.getElementsByTagName("input")[0].focus();
    },
    validateTotalItem() {
      this.errors = {};
      if (this.form.item.calculate_quantity) {
        if (this.total_item < 0.01)
          this.$set(this.errors, "total_item", [
            "total venta item debe ser mayor a 0.01"
          ]);
      }
      return this.errors;
    },
    async reloadDataItems(item_id) {
      if (!item_id) {
        await this.$http.get(`/${this.resource}/table/items`).then((response) => {
          this.items = response.data;
          this.form.item_id = item_id;
        });
      } else {
        await this.$http.get(`/${this.resource}/search/item/${item_id}`).then((response) => {
          this.items = response.data.items;
          this.form.item_id = item_id;
          this.changeItem();
        });
      }
    },
    changePresentation() {
      let price = 0;
      this.item_unit_type = _.find(this.form.item.item_unit_types, {
        id: this.form.item_unit_type_id
      });
      switch (this.item_unit_type.price_default) {
        case 1:
          price = this.item_unit_type.price1;
          break;
        case 2:
          price = this.item_unit_type.price2;
          break;
        case 3:
          price = this.item_unit_type.price3;
          break;
      }
      this.form.unit_price_value = price;
      this.form.item.unit_type_id = this.item_unit_type.unit_type_id;
      this.$set(this.form.item, "unit_type_label", this.item_unit_type.unit_type_label || this.item_unit_type.unit_type_id);
    },
    getSelectedClass(row) {
      if (this.isSelectedPrice(row))
        return "btn-success";
      return "btn-secondary";
    },
    isSelectedPrice(item_unit_type) {
      if (!_.isEmpty(this.item_unit_type)) {
        return this.item_unit_type.id === item_unit_type.id;
      }
      return false;
    },
    selectedPrice(row, price = null) {
      if (this.isSelectedPrice(row) && !price) {
        this.form.item_unit_type_id = null;
        this.item_unit_type = {};
        this.form.unit_price = this.form.item.sale_unit_price;
        this.form.unit_price_value = this.form.item.sale_unit_price;
        this.form.item.unit_type_id = this.form.item.original_unit_type_id;
        this.$set(this.form.item, "unit_type_label", this.form.item.original_unit_type_label || this.form.item.original_unit_type_id);
        this.selected_price_id = null;
      } else {
        let value = 0;
        if (price) {
          value = price.price;
          this.selected_price_id = price.id;
        } else {
          switch (row.price_default) {
            case 1:
              value = row.price1;
              break;
            case 2:
              value = row.price2;
              break;
            case 3:
              value = row.price3;
              break;
          }
          this.selected_price_id = null;
        }
        this.form.item_unit_type_id = row.id;
        this.item_unit_type = row;
        this.form.unit_price = value;
        this.form.unit_price_value = value;
        this.form.item.unit_type_id = row.unit_type_id;
        this.$set(this.form.item, "unit_type_label", row.unit_type_label || row.unit_type_id);
      }
      this.calculateQuantity();
    },
    isSelectedUnitPrice(row, price) {
      return String(this.form.item_unit_type_id) === String(row.id) && String(this.selected_price_id) === String(price.id);
    },
    addRowLotGroup(id) {
      this.form.IdLoteSelected = id;
    },
    clickLotGroup() {
      this.showDialogLots = true;
    },
    async clickSelectLots() {
      this.showDialogSelectLots = true;
    },
    addRowSelectLot(lots) {
      this.lots = lots;
    },
    focusSelectItem() {
      this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
    },
    async setFocusSelectItem() {
      if (this.various_item) {
        await this.setVariousItem();
        this.$refs.inputItemDescription.$el.getElementsByTagName("input")[0].focus();
      } else {
        if (this.$refs.selectSearchNormal)
          this.$refs.selectSearchNormal.$el.getElementsByTagName("input")[0].focus();
      }
    },
    setExtraFieldOfitem(item2) {
      if (this.canShowExtraData) {
        if (item2.extra === void 0)
          item2.extra = {};
        if (item2.extra.colors === void 0)
          item2.extra.colors = null;
        if (item2.extra.CatItemUnitsPerPackage === void 0)
          item2.extra.CatItemUnitsPerPackage = null;
        if (item2.extra.CatItemMoldProperty === void 0)
          item2.extra.CatItemMoldProperty = null;
        if (item2.extra.CatItemUnitBusiness === void 0)
          item2.extra.CatItemUnitBusiness = null;
        if (item2.extra.CatItemStatus === void 0)
          item2.extra.CatItemStatus = null;
        if (item2.extra.CatItemPackageMeasurement === void 0)
          item2.extra.CatItemPackageMeasurement = null;
        if (item2.extra.CatItemMoldCavity === void 0)
          item2.extra.CatItemMoldCavity = null;
        if (item2.extra.CatItemProductFamily === void 0)
          item2.extra.CatItemProductFamily = null;
        if (item2.extra.CatItemSize === void 0)
          item2.extra.CatItemSize = null;
        if (this.extra_temp !== void 0) {
          item2.extra = this.extra_temp;
        }
      }
      return item2;
    },
    setExtraElements(item2) {
      this.clearExtraInfoItem();
      if (this.canShowExtraData) {
        let temp = [];
        this.colors.find((obj) => {
          for (var i = 0, iLen = item2.colors.length; i < iLen; i++) {
            if (item2.colors[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraColors", temp);
        temp = [];
        this.CatItemUnitsPerPackage.find((obj) => {
          for (var i = 0, iLen = item2.CatItemUnitsPerPackage.length; i < iLen; i++) {
            if (item2.CatItemUnitsPerPackage[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemUnitsPerPackage", temp);
        temp = [];
        this.CatItemMoldProperty.find((obj) => {
          for (var i = 0, iLen = item2.CatItemMoldProperty.length; i < iLen; i++) {
            if (item2.CatItemMoldProperty[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemMoldProperty", temp);
        temp = [];
        this.CatItemUnitBusiness.find((obj) => {
          for (var i = 0, iLen = item2.CatItemUnitBusiness.length; i < iLen; i++) {
            if (item2.CatItemUnitBusiness[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemUnitBusiness", temp);
        temp = [];
        this.CatItemStatus.find((obj) => {
          for (var i = 0, iLen = item2.CatItemStatus.length; i < iLen; i++) {
            if (item2.CatItemStatus[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemStatus", temp);
        temp = [];
        this.CatItemPackageMeasurement.find((obj) => {
          for (var i = 0, iLen = item2.CatItemPackageMeasurement.length; i < iLen; i++) {
            if (item2.CatItemPackageMeasurement[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemPackageMeasurement", temp);
        temp = [];
        this.CatItemMoldCavity.find((obj) => {
          for (var i = 0, iLen = item2.CatItemMoldCavity.length; i < iLen; i++) {
            if (item2.CatItemMoldCavity[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemMoldCavity", temp);
        temp = [];
        this.CatItemProductFamily.find((obj) => {
          for (var i = 0, iLen = item2.CatItemProductFamily.length; i < iLen; i++) {
            if (item2.CatItemProductFamily[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemProductFamily", temp);
        temp = [];
        this.CatItemSize.find((obj) => {
          for (var i = 0, iLen = item2.CatItemSize.length; i < iLen; i++) {
            if (item2.CatItemSize[i] === obj.id) {
              temp.push(obj);
            }
          }
        });
        this.$store.commit("setExtraCatItemSize", temp);
        temp = [];
        this.CatItemMoldProperty.find((obj) => {
          for (var i = 0, iLen = item2.CatItemMoldProperty.length; i < iLen; i++) {
            if (item2.CatItemMoldProperty[i] === obj.id) {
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
    checkKey(e) {
      let code = e.event.code;
      if (code === "Escape") {
        if (this.showDialogNewItem || !this.showDialog) {
          return;
        }
        this.close();
      }
    },
    async getLastPriceItem() {
      this.itemLastPrice = null;
      this.value_item_last_price = 0;
      let show_last_price_sale = _.has(
        this.configuration,
        "show_last_price_sale"
      ) ? this.configuration.show_last_price_sale : false;
      if (show_last_price_sale) {
        if (this.customerId && this.form.item_id) {
          const params = {
            type_document: "CPE",
            customer_id: this.customerId,
            item_id: this.form.item_id
          };
          await this.$http.get(`/items/last-sale`, { params }).then((response) => {
            if (response.data.unit_price) {
              const text = this.lastSalePriceText(
                response.data.unit_price,
                response.data.currency_type_id
              );
              this.itemLastPrice = `Último precio de venta: ${text}`;
              this.value_item_last_price = text;
            }
          });
        }
      }
    },
    clickHistorySales() {
      if (!this.form.item_id) {
        return this.$message.error("Seleccione un item");
      }
      let item2 = _.find(this.items, { id: this.form.item_id });
      this.history_item_id = item2.id;
      this.showDialogHistorySales = true;
    },
    saveSearchByBarcodeSetting() {
      try {
        localStorage.setItem(
          SEARCH_BY_BARCODE_KEY,
          JSON.stringify(this.search_item_by_barcode)
        );
      } catch (e) {
      }
    },
    async setVariousItem() {
      if (this.various_item) {
        let original_value = this.search_item_by_barcode;
        this.search_item_by_barcode = true;
        await this.searchRemoteItems(this.various_item_barcode);
        this.search_item_by_barcode = original_value;
        if (this.form.item == null || this.form.item.barcode !== this.various_item_barcode) {
          this.$notify({
            title: "Producto Manual",
            message: `Debe registrar un producto con código de barras ${this.various_item_barcode}`,
            type: "error",
            duration: 1200
          });
          this.various_item = false;
        } else {
          this.form.item.description = "";
          this.$refs.inputItemDescription.$el.getElementsByTagName("input")[0].focus();
          return;
        }
      }
      this.initForm();
      this.filterItems();
    },
    openNewItemDialog() {
      this.namePdfToken = (this.namePdfToken || 0) + 1;
      clearTimeout(this._namePdfTimer);
      this.namePdfLock = false;
      this.showDialogNewItem = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "append-to-body": true, "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("Keypress", { attrs: { "key-event": "keyup" }, on: { "success": _vm.checkKey } }), _c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_dialog || _vm.loading_tables, expression: "loading_dialog || loading_tables" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("el-checkbox", { attrs: { "disabled": _vm.recordItem != null || _vm.hasPresetItem || _vm.onlyVariousItem }, on: { "change": _vm.setVariousItem }, model: { value: _vm.various_item, callback: function($$v) {
    _vm.various_item = $$v;
  }, expression: "various_item" } }, [_vm._v("Producto manual ")])], 1), _c("div", { staticClass: "product-model position-relative", class: { "col-md-7 col-lg-7 col-xl-7": _vm.affectation_igv_types.length > 1, "col-12": _vm.affectation_igv_types.length <= 1 } }, [_vm.various_item ? [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción del Producto/Servicio")]), _c("el-input", { ref: "inputItemDescription", attrs: { "maxlength": "500" }, model: { value: _vm.form.item.description, callback: function($$v) {
    _vm.$set(_vm.form.item, "description", $$v);
  }, expression: "form.item.description" } })], 1)] : [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.hasSelectedItem, expression: "hasSelectedItem" }], staticClass: "tooltips-container item-actions-tooltip", staticStyle: { "top": "46px" } }, [_c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.recordItem != null, "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "d-flex align-items-center", attrs: { "disabled": _vm.isEditItemNote }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.recordItem != null, "content": "Historial de ventas", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "d-flex align-items-center", attrs: { "disabled": _vm.isEditItemNote }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickHistorySales();
  } } }, [_c("i", { staticClass: "fa fa-list" })])], 1)], 1), _c("div", { staticClass: "form-group more-width-input", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _vm.can_add_new_product ? _c("span", { staticClass: "btn-add-new-product", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])]) : _vm._e()]), !_vm.search_item_by_barcode ? [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "disabled": _vm.recordItem != null || _vm.hasPresetItem, "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "", "tabindex": "1" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem, "visible-change": _vm.focusTotalItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm.itemSearchTerm ? _c("el-option", { key: "create-product-option", staticClass: "new-option", attrs: { "created": "", "label": _vm.createProductOptionLabel, "value": _vm.createProductOptionValue } }, [_c("span", [_vm._v(_vm._s(_vm.createProductOptionLabel))])]) : _vm._e(), _vm._l(_vm.items, function(option) {
    return [_c("el-tooltip", { key: option.id, attrs: { "disabled": option.variations_count > 0, "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(
      _vm.ItemSlotTooltipView(
        option
      )
    ) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(
      option
    ), "value": option.id } }, [option.variations_count > 0 ? _c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.toggleExpandVariations(option);
    } } }, [_c("span", [_vm._v(" " + _vm._s(_vm.ItemOptionDescriptionView(option)) + " "), _c("el-tag", { attrs: { "type": "info" } }, [_vm._v(_vm._s(option.variations_count) + " variaciones")])], 1), _c("span", { staticClass: "d-flex align-items-center" }, [_c("small", { staticClass: "me-2", class: _vm.variationsTotalStock(option) > 0 ? "text-success" : "text-danger" }, [_vm._v(" Stock en variaciones: " + _vm._s(_vm.variationsTotalStock(option)) + " ")]), _c("i", { class: _vm.expanded_parent_ids.includes(option.id) ? "el-icon-arrow-up" : "el-icon-arrow-down" })])]) : _vm._e()])], 1), option.variations_count > 0 && _vm.expanded_parent_ids.includes(option.id) ? [_vm._l(_vm.variationGroups(option), function(group) {
      return [group.name ? _c("div", { key: "variation-group-" + option.id + "-" + group.key, staticClass: "variation-group-header" }, [group.color ? _c("span", { staticClass: "variation-group-header__dot", style: { background: group.color } }) : _vm._e(), _c("span", { staticClass: "variation-group-header__name" }, [_vm._v(_vm._s(group.name))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.formatVariationStock(group.stock)) + " en stock")])]) : _vm._e(), _vm._l(group.variations, function(variation) {
        return _c("el-option", { key: "variation-" + variation.id, staticClass: "variation-child-option", attrs: { "label": variation.description, "value": variation.id } }, [_c("div", { staticClass: "d-flex align-items-center justify-content-between", on: { "click": function($event) {
          $event.stopPropagation();
          return _vm.selectVariation(variation);
        } } }, [_c("span", { staticClass: "d-flex align-items-center" }, [variation.rest_attributes.length ? _c("variation-chips", { attrs: { "attributes": variation.rest_attributes } }) : [_vm._v(_vm._s(variation.variation_label || variation.description))], _c("small", { staticClass: "text-muted ms-2" }, [_vm._v(_vm._s(variation.internal_id)), variation.barcode ? [_vm._v(" · " + _vm._s(variation.barcode))] : _vm._e()], 2)], 2), _c("span", { staticClass: "text-end", staticStyle: { "line-height": "1.3" } }, [_vm._v(" " + _vm._s(option.currency_type_symbol) + " " + _vm._s(variation.sale_unit_price) + " "), _c("small", { staticClass: "d-block", class: _vm.variationStockClass(variation) }, [variation.stock > 0 ? [_vm._v(_vm._s(_vm.formatVariationStock(variation.stock)) + " disponibles")] : [_vm._v("Sin stock")]], 2)])])]);
      })];
    })] : _vm._e()];
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search || _vm.itemSearchTerm ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2)], 1)] : [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectBarcode", attrs: { "slot": "prepend", "id": "select-width", "disabled": _vm.recordItem != null || _vm.hasPresetItem, "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "", "value-key": "id" }, on: { "change": _vm.changeItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), _vm.itemSearchTerm ? _c("el-option", { key: "create-product-option-barcode", staticClass: "new-option", attrs: { "created": "", "label": _vm.createProductOptionLabel, "value": _vm.createProductOptionValue } }, [_c("span", [_vm._v(_vm._s(_vm.createProductOptionLabel))])]) : _vm._e()], 2), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.recordItem != null, "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { attrs: { "disabled": _vm.isEditItemNote }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1)], 1)], _vm.hasSelectedItem ? [_vm.isRestrictedForSale ? _c("span", { staticClass: "text-danger mt-1 mb-2 d-block" }, [_vm._v("Restringido para venta")]) : _vm._e()] : _vm._e(), !_vm.is_client ? [_c("el-checkbox", { attrs: { "disabled": _vm.recordItem != null }, on: { "change": _vm.saveSearchByBarcodeSetting }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras ")]), _c("br"), _vm.search_item_by_barcode ? [_c("el-checkbox", { model: { value: _vm.search_item_by_barcode_presentation, callback: function($$v) {
    _vm.search_item_by_barcode_presentation = $$v;
  }, expression: "\n                                            search_item_by_barcode_presentation\n                                        " } }, [_vm._v("Por presentación ")]), _c("br")] : _vm._e()] : _vm._e(), _c("el-checkbox", { attrs: { "disabled": _vm.isEditItemNote }, model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
  }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Impuesto a la Bolsa Plástica ")]), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]], 2), _vm.affectation_igv_types.length > 1 ? _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: {
    "has-danger": _vm.errors.affectation_igv_type_id
  } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación Igv")]), _c("el-select", { attrs: { "disabled": !_vm.change_affectation_igv_type_id, "filterable": "" }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _c("el-checkbox", { attrs: { "disabled": _vm.recordItem != null || _vm.hasPresetItem }, model: { value: _vm.change_affectation_igv_type_id, callback: function($$v) {
    _vm.change_affectation_igv_type_id = $$v;
  }, expression: "change_affectation_igv_type_id" } }, [_vm._v(" Editar ")]), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { ref: "inputQuantity", attrs: { "disabled": _vm.form.item.calculate_quantity, "min": _vm.getMinQuantity(), "step": _vm.quantityStep }, on: { "change": _vm.onQuantityChange }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_price_value } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio Unitario "), _vm.itemLastPrice ? _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.itemLastPrice, "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e()], 1), _vm.applyChangeCurrencyItem && _vm.isFromInvoice ? [_c("div", { staticClass: "position-relative el-select-currency-container" }, [_vm.form.item.currency_type_symbol ? [_c("el-select", { staticClass: "el-select-currency", attrs: { "slot": "prepend" }, slot: "prepend", model: { value: _vm.form.item.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form.item, "currency_type_id", $$v);
  }, expression: "\n                                        form.item.currency_type_id\n                                    " } }, _vm._l(_vm.currencyTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.symbol, "value": option.id } });
  }), 1)] : _vm._e(), _vm.form.item ? [_c("el-input", { ref: "inputUnitPrice", staticClass: "currency-container input-with-select", attrs: { "decimal": "", "tabindex": "3", "disabled": !_vm.hasPermissionEditItemPrices(
    _vm.permissionEditItemPrices
  ) }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.form.unit_price_value, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price_value", $$v);
  }, expression: "form.unit_price_value" } })] : _vm._e()], 2)] : [_c("el-input", { ref: "inputUnitPrice", staticClass: "currency-container", attrs: { "decimal": "", "tabindex": "3", "disabled": !_vm.hasPermissionEditItemPrices(
    _vm.permissionEditItemPrices
  ) }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.form.unit_price_value, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price_value", $$v);
  }, expression: "form.unit_price_value" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(" " + _vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2)], _vm.errors.unit_price_value ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_price[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total")]), _c("el-input", { attrs: { "readonly": "" }, on: { "input": _vm.calculateTotal }, model: { value: _vm.readonly_total, callback: function($$v) {
    _vm.readonly_total = $$v;
  }, expression: "readonly_total" } })], 1)]), _vm.showLots ? _c("div", { staticClass: "col-6 col-sm-4", staticStyle: { "padding-top": "1%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lote]")])]) : _vm._e(), _vm.showSeries ? _c("div", { staticClass: "col-6 col-sm-4", staticStyle: { "padding-top": "1%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.item.calculate_quantity, expression: "form.item.calculate_quantity" }], staticClass: "col-md-3 col-sm-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_item } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total venta producto")]), _c("el-input", { ref: "total_item", attrs: { "min": 0.01 }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.total_item, callback: function($$v) {
    _vm.total_item = $$v;
  }, expression: "total_item" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(" " + _vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2), _vm.errors.total_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_item[0]) } }) : _vm._e()], 1)]), _vm.configShowLastPriceSale ? [_vm.form.item_id ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Último precio de venta "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "El último precio mostrado corresponde al historial del cliente.", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { staticClass: "input-locked", attrs: { "value": _vm.value_item_last_price, "suffix-icon": "el-icon-lock", "disabled": "" } })], 1)]) : _vm._e(), _vm.form.item ? _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Costo unitario")]), _c("el-input", { staticClass: "input-locked", attrs: { "value": _vm.form.item.purchase_unit_price, "suffix-icon": "el-icon-lock", "disabled": "" } })], 1)]) : _vm._e(), _vm.form.item_id ? _c("div", { staticClass: "col-md-4" }, [_c("weighted-average-cost", { attrs: { "item-id": _vm.form.item_id } })], 1) : _vm._e()] : _vm._e(), _vm.config.edit_name_product ? _c("div", { staticClass: "col-md-12 col-sm-12 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm.canAddDescriptionToDocumentItem ? [_vm._v(" Reemplazar nombre ")] : [_vm._v(" Nombre producto en PDF ")]], 2), _vm.showDialog && !_vm.showDialogNewItem ? _c("vue-ckeditor", { ref: "namePdfEditor", attrs: { "value": _vm.form.name_product_pdf, "editors": _vm.editors, "type": "classic" }, on: { "input": _vm.onNameProductPdfInput, "ready": _vm.onNamePdfEditorReady }, nativeOn: { "keydown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "mousedown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusin": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusout": function($event) {
    return _vm.onNamePdfUserBlur.apply(null, arguments);
  } } }) : _vm._e()], 1)]) : _vm._e(), _vm.canShowExtraData ? [_c("tenant-item-aditional-info-selector", { attrs: { "errors": _vm.errors, "form": _vm.form } })] : _vm._e(), !_vm.is_client ? [_vm.form.item_unit_types.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Lista de Precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("table", { staticClass: "table" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Descripción ")]), _c("th", { staticClass: "text-center" }, [_vm._v("Factor")]), _c("th", { staticClass: "text-center" }, [_vm._v("Precios")])])]), _c("tbody", _vm._l(_vm.form.item_unit_types, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.unit_type_label || row.unit_type_id) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.description) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.quantity_unit) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [row.prices && row.prices.length ? _c("div", { staticClass: "d-flex justify-content-center flex-wrap gap-1" }, _vm._l(row.prices, function(p) {
      return _c("el-button", { directives: [{ name: "show", rawName: "v-show", value: p.is_active, expression: "p.is_active" }], key: p.id, attrs: { "size": "small", "type": _vm.isSelectedUnitPrice(row, p) ? "primary" : "default" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.selectedPrice(row, p);
      } } }, [_vm._v(_vm._s(p.label) + " - " + _vm._s(p.price))]);
    }), 1) : _c("div", { staticClass: "text-muted" }, [_c("small", [_vm._v("Sin precios configurados")])])])]);
  }), 0)])])]) : _vm._e(), _vm.requiredAttributes.length ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-alert", { attrs: { "type": _vm.inactiveRequiredAttributes.length ? "error" : "warning", "closable": false, "show-icon": "", "title": `El tipo de operación ${_vm.operationTypeId} exige atributos en cada producto (SUNAT)` } }, [_c("div", [_vm._v(' Complete en "Atributos": ' + _vm._s(_vm.requiredAttributes.map((row) => row.id).join(", ")) + ". ")]), _vm.inactiveRequiredAttributes.length ? _c("div", { staticClass: "mt-1" }, [_vm._v(" Desactivados en el catálogo: " + _vm._s(_vm.inactiveRequiredAttributes.map((row) => `${row.id} ${row.description}`).join("; ")) + ". "), _c("el-button", { staticClass: "ml-2", attrs: { "size": "mini", "type": "primary", "loading": _vm.activating_required_attributes }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.activateRequiredAttributes.apply(null, arguments);
  } } }, [_vm._v("Activar atributos")])], 1) : _vm._e()])], 1) : _vm._e(), _vm.showDiscounts || _vm.requiredAttributes.length ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-collapse", { model: { value: _vm.activePanel, callback: function($$v) {
    _vm.activePanel = $$v;
  }, expression: "activePanel" } }, [_vm.showSpecialData ? _c("el-collapse-item", { attrs: { "name": "1", "title": "+ Agregar Descuentos/Cargos/Atributos especiales" } }, [!_vm.isCreditNote ? [_vm.discount_types.length > 0 ? _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuentos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddDiscount.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.discounts, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeDiscountType(
        index
      );
    } }, model: { value: row.discount_type_id, callback: function($$v) {
      _vm.$set(row, "discount_type_id", $$v);
    }, expression: "\n                                                                row.discount_type_id\n                                                            " } }, _vm._l(_vm.discount_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "\n                                                                row.description\n                                                            " } })], 1), _c("td", [row.is_amount ? [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "\n                                                                    row.amount\n                                                                " } })] : [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "\n                                                                    row.percentage\n                                                                " } })], _c("br"), _c("el-checkbox", { staticClass: "ml-1", on: { "change": function($event) {
      return _vm.changeIsDiscountAmount(
        index
      );
    } }, model: { value: row.is_amount, callback: function($$v) {
      _vm.$set(row, "is_amount", $$v);
    }, expression: "\n                                                                row.is_amount\n                                                            " } }, [_vm._v("Ingresar monto fijo ")])], 2), _c("td", [_c("button", { staticClass: "btn btn-transparent btn-trash", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveDiscount(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash text-danger", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()] : _vm._e(), _vm.charge_types.length > 0 ? _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Cargos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddCharge.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.charges, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { on: { "change": function($event) {
      return _vm.changeChargeType(
        index
      );
    } }, model: { value: row.charge_type_id, callback: function($$v) {
      _vm.$set(row, "charge_type_id", $$v);
    }, expression: "\n                                                                row.charge_type_id\n                                                            " } }, _vm._l(_vm.charge_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: row.description, callback: function($$v) {
      _vm.$set(row, "description", $$v);
    }, expression: "\n                                                                row.description\n                                                            " } })], 1), _c("td", [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "\n                                                                row.percentage\n                                                            " } })], 1), _c("td", [_c("button", { staticClass: "btn btn-transparent btn-trash", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveCharge(
        index
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash text-danger", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.attribute_types.length > 0 ? _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Atributos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddAttribute.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.attributes, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-select", { attrs: { "filterable": "" }, on: { "change": function($event) {
      return _vm.changeAttributeType(
        index
      );
    } }, model: { value: row.attribute_type_id, callback: function($$v) {
      _vm.$set(row, "attribute_type_id", $$v);
    }, expression: "\n                                                                row.attribute_type_id\n                                                            " } }, _vm._l(_vm.attribute_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_vm.attributeInput(row.attribute_type_id) === "date" ? _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd" }, on: { "change": function($event) {
      return _vm.inputAttribute(index);
    } }, model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } }) : _vm.attributeInput(row.attribute_type_id) === "number" ? _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 1, "precision": 0, "controls-position": "right" }, on: { "change": function($event) {
      return _vm.inputAttribute(index);
    } }, model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } }) : _c("el-input", { on: { "input": function($event) {
      return _vm.inputAttribute(
        index
      );
    } }, model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } })], 1), _c("td", { staticClass: "text-start", staticStyle: { "width": "5.7% !important" } }, [_c("button", { staticClass: "btn btn-transparent btn-trash", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAttribute(
        index
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash text-danger", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()], 2) : _vm._e()], 1)], 1) : _vm._e()] : _vm._e()], 2)])]), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("warehouses-detail", { attrs: { "isUpdateWarehouseId": _vm.isUpdateWarehouseId, "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("history-sales-form", { attrs: { "showDialog": _vm.showDialogHistorySales, "item_id": _vm.history_item_id, "customer_id": this.customerId, "type": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogHistorySales = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogHistorySales = $event;
  } } }), _c("lots-group", { attrs: { "lots-group": _vm.form.lots_group, "itemId": _vm.form.item_id, "quantity": _vm.form.quantity, "showDialog": _vm.showDialogLots }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("select-lots-form", { attrs: { "showDialog": _vm.showDialogSelectLots, "documentItemId": _vm.documentItem, "itemId": _vm.form.item_id, "lots": _vm.lots, "quantity": _vm.form.quantity, "inputSearch": _vm.input_search_by_serie, "documentId": _vm.documentId }, on: { "update:showDialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")]), _vm.form.item_id ? _c("el-button", { staticClass: "add", attrs: { "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v(" " + _vm._s(_vm.titleAction) + " ")]) : _vm._e()], 1)], 1);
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
const DocumentFormItem = __component__.exports;
const item = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: DocumentFormItem
}, Symbol.toStringTag, { value: "Module" }));
export {
  DocumentFormItem as D,
  item as i,
  validateItemsRequiredAttributes as v
};
