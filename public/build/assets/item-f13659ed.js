import { I as ItemsForm } from "./form-defc7ac1.js";
import { i as itemDocumentCurrency } from "./item-document-currency-38dcbf8d.js";
import { S as SelectLotsGroup } from "./lots_group-db589e36.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemSlotTooltip, a as ItemOptionDescription } from "./modal_item-12272887.js";
import { c as checkPermissionEditPrices } from "./check-permission-edit-prices-53f94279.js";
import { e as ensureActiveAffectationIgvType } from "./ensure-active-affectation-igv-type-02210025.js";
import { n as nameProductPdfEditor } from "./name-product-pdf-editor-fa03afc7.js";
import { H as HistorySalesForm } from "./sales-9ec21d94.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const _sfc_main$1 = {
  props: ["showDialog", "warehouses"],
  data() {
    return {
      showImportDialog: false,
      resource: "items",
      recordId: null,
      titleDialog: "Stock de producto"
    };
  },
  created() {
  },
  methods: {
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.warehouses ? _c("div", { staticClass: "col-md-12" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Ubicación")]), _c("th", { staticClass: "text-right" }, [_vm._v("Stock")])])]), _c("tbody", _vm._l(_vm.warehouses, function(row) {
    return _c("tr", [_c("th", [_vm._v(_vm._s(row.warehouse_description))]), _c("th", { staticClass: "text-right" }, [_vm._v(_vm._s(row.stock))])]);
  }), 0)])]) : _vm._e()])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const WarehousesDetail = __component__$1.exports;
const item_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: [
    "recordItem",
    "showDialog",
    "currencyTypeIdActive",
    "exchangeRateSale",
    "typeUser",
    "configuration",
    "displayDiscount",
    "customerId",
    "percentageIgv",
    "currencyTypes",
    "showOptionChangeCurrency",
    "permissionEditItemPrices",
    "selectedOptionPrice"
  ],
  components: {
    itemForm: ItemsForm,
    WarehousesDetail,
    "vue-ckeditor": VueCkeditor.component,
    LotsGroup: SelectLotsGroup,
    HistorySalesForm
  },
  mixins: [itemDocumentCurrency, checkPermissionEditPrices, ensureActiveAffectationIgvType, nameProductPdfEditor],
  data() {
    return {
      loading_tables: false,
      tables_promise: null,
      selected_price_id: null,
      showDiscounts: true,
      extra_temp: void 0,
      operationTypeId: null,
      isEditItemNote: false,
      can_add_new_product: false,
      loading_search: false,
      titleAction: "",
      is_client: false,
      titleDialog: "Agregar Producto o Servicio",
      resource: "quotations",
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
      various_item: false,
      various_item_barcode: "VARIOUS_ITEM",
      itemSearchTerm: "",
      namePdfEditorKey: 0,
      showDialogHistorySales: false,
      history_item_id: null
      //item_unit_type: {}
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
    if (this.displayDiscount !== void 0) {
      if (this.displayDiscount == true) {
        this.showDiscounts = true;
      } else {
        this.showDiscounts = false;
      }
    }
    this.$eventHub.$on("reloadDataItems", (item_id) => {
      if (!this.tables_promise)
        return;
      this.reloadDataItems(item_id);
      this.itemSearchTerm = "";
    });
  },
  mounted() {
    this.$eventHub.$on("selectWarehouseId", (warehouse_id) => {
      this.form.warehouse_id = warehouse_id;
    });
    this.canCreateProduct();
  },
  computed: {
    ...mapState(["config", "item_search_extra_parameters"]),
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
    changeCurrencyFromParent() {
      return this.showOptionChangeCurrency !== void 0 && this.showOptionChangeCurrency && this.currencyTypes !== void 0 && Array.isArray(this.currencyTypes);
    },
    canAddDescriptionToDocumentItem() {
      if (this.configuration)
        return this.configuration.add_description_to_document_item;
      return false;
    },
    isUpdateItem() {
      return !_.isEmpty(this.recordItem);
    },
    hasSelectedItem() {
      return this.form.item_id && !_.isEmpty(this.form.item);
    }
  },
  methods: {
    async addItemQuickSale(item, operation_type_id) {
      await this.ensureTables();
      this.form.item_id = item.id;
      this.items = [{ ...item }];
      await this.changeItem();
      await this.generalSleep(500);
      const add_item = await this.clickAddItem();
      if (add_item == null || add_item == void 0)
        return add_item;
      throw new Error("No se pudo agregar el producto.");
    },
    ...mapActions(["loadConfiguration"]),
    hasAttributes() {
      if (this.form.item !== void 0 && this.form.item.attributes !== void 0 && this.form.item.attributes !== null && this.form.item.attributes.length > 0) {
        return true;
      }
      return false;
    },
    ItemSlotTooltipView(item) {
      return ItemSlotTooltip(item);
    },
    ItemOptionDescriptionView(item) {
      return ItemOptionDescription(item);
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
      let params = {};
      if (this.item_search_extra_parameters !== void 0) {
        if (Number(this.item_search_extra_parameters.only_service) === 1) {
          params.only_service = 1;
        }
      }
      return this.$http.get(`/${this.resource}/item/tables`, { params }).then((response) => {
        let data = response.data;
        this.all_items = data.items;
        this.operation_types = data.operation_types;
        this.all_affectation_igv_types = data.affectation_igv_types;
        this.affectation_igv_types = data.affectation_igv_types;
        this.system_isc_types = data.system_isc_types;
        this.discount_types = data.discount_types;
        this.charge_types = data.charge_types;
        this.attribute_types = data.attribute_types;
        this.is_client = data.is_client;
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
      this.form.quantity = parseInt(this.form.quantity + 1);
      this.calculateTotal();
    },
    async searchRemoteItems(input) {
      this.itemSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        let params = {
          input,
          search_by_barcode: this.search_item_by_barcode ? 1 : 0
        };
        if (this.item_search_extra_parameters !== void 0) {
          if (Number(this.item_search_extra_parameters.only_service) === 1) {
            params.only_service = 1;
          }
        }
        await this.$http.get(`/${this.resource}/search-items/`, { params }).then((response) => {
          this.items = response.data.items;
          this.loading_search = false;
          this.enabledSearchItemsBarcode();
          this.enabledSearchItemBySeries();
          if (this.items.length == 0) {
            this.filterItems();
            this.items = [];
          }
        });
      } else {
        this.filterItems();
      }
    },
    filterItems() {
      this.items = this.all_items;
    },
    enabledSearchItemsBarcode() {
      if (this.search_item_by_barcode) {
        if (this.$refs.selectBarcode) {
          this.$refs.selectBarcode.$data.selectedLabel = "";
        }
        if (this.items.length == 1) {
          this.form.item_id = this.items[0].id;
          if (this.$refs.selectBarcode) {
            this.$refs.selectBarcode.blur();
          }
          this.changeItem();
        }
      }
    },
    async enabledSearchItemBySeries() {
      if (this.config.search_item_by_series && this.items.length == 1) {
        this.$notify({
          title: "Serie ubicada",
          message: "Producto añadido!",
          type: "success",
          duration: 1200
        });
        this.form.item_id = this.items[0].id;
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
        await this.changeItem();
        this.lots = await this.form.item.lots.map((lot) => {
          lot.has_sale = true;
        });
        await this.clickAddItem();
        this.$refs.selectSearchNormal.$data.selectedLabel = "";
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
      let item = _.find(this.items, { internal_id: query });
      if (item) {
        this.form.item_id = item.id;
        this.changeItem();
      }
    },
    clickWarehouseDetail() {
      if (!this.form.item_id) {
        return this.$message.error("Seleccione un item");
      }
      let item = _.find(this.items, { id: this.form.item_id });
      this.warehousesDetail = item.warehouses;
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
        item_unit_type_id: null,
        unit_type_id: null,
        extra_attr_name: "Tiempo de entrega",
        extra_attr_value: "",
        name_product_pdf: ""
      };
      this.activePanel = 0;
      this.total_item = 0;
      this.item_unit_type = {};
      this.lots = [];
      this.has_list_prices = false;
    },
    async create() {
      this.titleDialog = this.recordItem ? " Editar Producto o Servicio" : " Agregar Producto o Servicio";
      this.titleAction = this.recordItem ? " Editar" : " Agregar";
      await this.ensureTables();
      if (this.operation_types !== void 0) {
        let operation_type = await _.find(this.operation_types, {
          id: this.operationTypeId
        });
        if (operation_type !== void 0) {
          this.affectation_igv_types = await _.filter(
            this.all_affectation_igv_types,
            { exportation: operation_type.exportation }
          );
        }
      }
      if (this.recordItem) {
        await this.reloadDataItems(this.recordItem.item_id);
        this.form.item_id = await this.recordItem.item_id;
        await this.changeItem();
        if (this.recordItem.item.barcode === this.various_item_barcode) {
          this.various_item = true;
          this.form.item.description = this.recordItem.item.description;
        } else {
          this.various_item = false;
        }
        this.form.quantity = this.recordItem.quantity;
        const editUnitPrice = this.resolveEditUnitPrice(this.recordItem);
        this.form.unit_price = editUnitPrice;
        this.form.unit_price_value = editUnitPrice;
        this.form.input_unit_price_value = editUnitPrice;
        this.setHasIgvUpdate();
        this.form.has_plastic_bag_taxes = this.recordItem.total_plastic_bag_taxes > 0 ? true : false;
        this.form.warehouse_id = this.recordItem.warehouse_id;
        this.form.discounts = (this.recordItem.discounts || []).map((discount) => {
          const row = { ...discount };
          row.discount_type = _.find(this.discount_types, { id: row.discount_type_id }) || row.discount_type || null;
          row.base = 0;
          row.amount_exact = 0;
          delete row.amount_without_rounded;
          return row;
        });
        this.form.charges = this.recordItem.charges ? [...this.recordItem.charges] : [];
        if (this.recordItem.attributes && this.recordItem.attributes.length) {
          this.form.attributes = [...this.recordItem.attributes];
        }
        if (this.recordItem.name_product_pdf) {
          this.form.name_product_pdf = this.recordItem.name_product_pdf;
        } else if (this.recordItem.item && this.recordItem.item.name_product_pdf) {
          this.form.name_product_pdf = this.recordItem.item.name_product_pdf;
        }
        this.applyNamePdfEditor();
        if (this.recordItem.item.change_free_affectation_igv) {
          this.form.affectation_igv_type_id = "15";
          this.form.item.change_free_affectation_igv = true;
        } else {
          if (this.recordItem.item.original_affectation_igv_type_id) {
            this.form.affectation_igv_type_id = this.recordItem.item.original_affectation_igv_type_id;
          }
        }
        this.calculateQuantity();
      } else {
        this.isUpdateWarehouseId = null;
        if (this.various_item) {
          await this.setFocusSelectItem();
        }
      }
    },
    setHasIgvUpdate() {
      if (this.recordItem.item) {
        this.form.has_igv = this.recordItem.item.has_igv;
        if (this.form.item)
          this.form.item.has_igv = this.recordItem.item.has_igv;
      }
    },
    /**
     * Precio unitario a mostrar al editar una línea ya guardada.
     * Prioriza el valor ingresado; si no existe, usa unit_price/unit_value de la cotización.
     */
    resolveEditUnitPrice(record) {
      const parsePrice = (value) => {
        if (value === void 0 || value === null || value === "")
          return null;
        const n = Number(value);
        return isNaN(n) ? null : n;
      };
      const input = parsePrice(record.input_unit_price_value);
      if (input !== null)
        return input;
      const hasIgv = !(record.item && record.item.has_igv === false);
      const fromRow = parsePrice(hasIgv ? record.unit_price : record.unit_value);
      if (fromRow !== null)
        return fromRow;
      const fallback = parsePrice(record.unit_price);
      return fallback !== null ? fallback : 0;
    },
    async regularizeLots() {
      if (this.form.document_item_id && this.form.item.lots.length > 0) {
        await this.$http.get(
          `/${this.resource}/regularize-lots/${this.form.document_item_id}`
        ).then((response) => {
          let all_lots = this.form.item.lots;
          let available_lots = response.data;
          all_lots.forEach((lot, index) => {
            let exist_lot = _.find(available_lots, (it) => {
              return it.id == lot.id;
            });
            if (!exist_lot) {
              this.form.item.lots.splice(index, 1);
            }
          });
        }).catch((error) => {
        }).then(() => {
        });
      }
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
        base: 0,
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
    inputAttribute(index) {
      let value = this.form.attributes[index].value;
      let hotelAttributes = ["4003", "4004"];
      this.form.attributes[index].start_date = hotelAttributes.includes(
        this.form.attributes[index].attribute_type_id
      ) ? value : null;
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    },
    async changeItem() {
      this.item_unit_type = {};
      this.form.item_unit_type_id = null;
      this.form.item = _.find(this.items, { id: this.form.item_id });
      if (!this.recordItem)
        this.form.item = this.itemInDocumentCurrency(this.form.item);
      this.item_unit_types = this.form.item.item_unit_types;
      this.form.item_unit_types = this.form.item.item_unit_types;
      this.form.unit_price = this.form.item.sale_unit_price;
      this.form.unit_price_value = this.form.item.sale_unit_price;
      if (this.selectedOptionPrice !== 1 && this.form.item_unit_types.length) {
        let price_label_id = null;
        if (typeof this.selectedOptionPrice === "string") {
          if (this.selectedOptionPrice.startsWith("price_label_")) {
            price_label_id = parseInt(
              this.selectedOptionPrice.replace("price_label_", "")
            );
          } else if (this.selectedOptionPrice.startsWith("price")) {
            price_label_id = parseInt(
              this.selectedOptionPrice.replace("price", "")
            );
          }
        }
        if (price_label_id) {
          let first_list = this.form.item_unit_types[0];
          if (first_list.prices && Array.isArray(first_list.prices)) {
            const priceObj = first_list.prices.find(
              (p) => p.price_label_id === price_label_id
            );
            if (priceObj && Number(priceObj.price) > 0) {
              this.selectedPrice(first_list, priceObj);
            }
          }
        }
      }
      this.form.has_igv = this.form.item.has_igv;
      this.form.has_plastic_bag_taxes = this.form.item.has_plastic_bag_taxes;
      this.form.affectation_igv_type_id = this.form.item.sale_affectation_igv_type_id;
      this.ensureActiveAffectationIgvType();
      this.form.quantity = 1;
      this.item_unit_types.length > 0 ? this.has_list_prices = true : this.has_list_prices = false;
      this.cleanTotalItem();
      this.showListStock = true;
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
      this.form.lots_group = this.form.item.lots_group;
      this.syncNameProductPdf();
      this.getLastPriceItem();
      this.readonly_total = this.form.unit_price_value;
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
        this.total_item = this.form.unit_price;
      }
    },
    calculateQuantity() {
      if (this.form.item.calculate_quantity) {
        this.form.quantity = _.round(
          this.total_item / this.form.unit_price,
          4
        );
      }
      this.calculateTotal();
    },
    calculateTotal() {
      this.readonly_total = _.round(
        this.form.quantity * this.form.unit_price,
        4
      );
    },
    cleanTotalItem() {
      this.total_item = null;
    },
    async clickAddItem() {
      this.commitNameProductPdf();
      if (!await this.ensureActiveAffectationIgvType())
        return false;
      if (!this.form.item.description || !this.form.item.description.trim().length) {
        return this.$message.error("La descripción es requerida");
      }
      this.validateQuantity();
      if (this.validateTotalItem().total_item)
        return;
      let affectation_igv_type_id = this.form.affectation_igv_type_id;
      let unit_price = this.form.unit_price;
      if (this.form.has_igv === false) {
        if (affectation_igv_type_id === "20" || affectation_igv_type_id === "21" || affectation_igv_type_id === "40")
          ;
        else {
          unit_price = this.form.unit_price * (1 + this.percentageIgv);
        }
      }
      this.form.input_unit_price_value = this.form.unit_price;
      this.form.unit_price = unit_price;
      this.form.item.unit_price = unit_price;
      this.form.unit_price_value = unit_price;
      this.form.item.extra_attr_name = this.form.extra_attr_name;
      this.form.item.extra_attr_value = this.form.extra_attr_value;
      this.form.unit_price_value = this.form.unit_price;
      const own_unit_types = this.form.item.item_unit_types;
      const is_own_presentation = _.isEmpty(this.item_unit_type) || !Array.isArray(own_unit_types) || own_unit_types.some((row) => String(row.id) === String(this.item_unit_type.id));
      this.form.item = { ...this.form.item, presentation: is_own_presentation ? this.item_unit_type : {} };
      this.form.affectation_igv_type = _.find(
        this.affectation_igv_types,
        { id: affectation_igv_type_id }
      );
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
        const affects_base = discount.discount_type && discount.discount_type.base || discount.discount_type_id === "00";
        const base = (affects_base ? total_value_partial : aux_total_line) * doc_factor;
        if (discount.is_amount) {
          const amount = (parseFloat(discount.amount) || 0) * doc_factor;
          const factor = base > 0 ? amount / base : 0;
          discount.base = _.round(base, 2);
          const amount_base = affects_base ? amount / igv_factor : amount;
          discount.amount = Number(amount_base.toFixed(2));
          discount.amount_without_rounded = affects_base ? amount / igv_factor : amount;
          discount.factor = _.round(factor, 5);
          discount.percentage = _.round(factor * 100, 5);
        } else {
          const percentage = parseFloat(discount.percentage) || 0;
          const factor = percentage / 100;
          const amount_base = Number((affects_base ? base * factor : discount.amount * doc_factor / igv_factor).toFixed(2));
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
      const IdLoteSelected = this.form.IdLoteSelected;
      this.row.IdLoteSelected = IdLoteSelected;
      if (this.row.item) {
        this.row.item.IdLoteSelected = IdLoteSelected;
      }
      this.initForm();
      if (this.recordItem) {
        this.row.indexi = this.recordItem.indexi;
      }
      this.$emit("add", this.row);
      if (this.search_item_by_barcode) {
        this.cleanItems();
      }
      if (this.recordItem) {
        this.close();
      } else {
        this.setFocusSelectItem();
      }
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
      let params = {};
      if (this.item_search_extra_parameters !== void 0) {
        if (Number(this.item_search_extra_parameters.only_service) === 1) {
          params.only_service = 1;
        }
      }
      if (!item_id) {
        await this.$http.get(`/${this.resource}/table/items`, { params }).then((response) => {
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
      this.form.unit_price = price;
      this.form.unit_price_value = price;
      this.form.item.unit_type_id = this.item_unit_type.unit_type_id;
      this.$set(this.form.item, "unit_type_label", this.item_unit_type.unit_type_label || this.item_unit_type.unit_type_id);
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
        let value = null;
        if (price) {
          value = Number(price.price) > 0 ? Number(price.price) : Number(row.unit_price);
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
      if (!this.calculateQuantity()) {
        this.calculateTotal();
      }
    },
    isSelectedUnitPrice(row, price) {
      return String(this.form.item_unit_type_id) === String(row.id) && String(this.selected_price_id) === String(price.id);
    },
    addRowLotGroup(id) {
      this.form.IdLoteSelected = id;
    },
    isSelectedPrice(item_unit_type) {
      if (!_.isEmpty(this.item_unit_type)) {
        return this.item_unit_type.id === item_unit_type.id;
      }
      return false;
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
    async getLastPriceItem() {
      this.itemLastPrice = null;
      if (this.config.show_last_price_sale) {
        if (this.customerId && this.form.item_id) {
          const params = {
            type_document: "QUOTATION",
            customer_id: this.customerId,
            item_id: this.form.item_id
          };
          await this.$http.get(`/items/last-sale`, { params }).then((response) => {
            if (response.data.unit_price) {
              this.itemLastPrice = `Último precio de venta: ${this.lastSalePriceText(
                response.data.unit_price,
                response.data.currency_type_id
              )}`;
            }
          });
        }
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
      this.showDialogNewItem = true;
    },
    clickHistorySales() {
      if (!this.form.item_id) {
        return this.$message.error("Seleccione un item");
      }
      const item = _.find(this.items, { id: this.form.item_id });
      if (!item) {
        return this.$message.error("Producto no encontrado");
      }
      this.history_item_id = item.id;
      this.showDialogHistorySales = true;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "top": "7vh", "append-to-body": true }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_tables, expression: "loading_tables" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.clickAddItem.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("el-checkbox", { attrs: { "disabled": _vm.isUpdateItem }, on: { "change": _vm.setVariousItem }, model: { value: _vm.various_item, callback: function($$v) {
    _vm.various_item = $$v;
  }, expression: "various_item" } }, [_vm._v("Producto manual ")])], 1), _c("div", { staticClass: "product-model position-relative", class: { "col-md-7 col-lg-7 col-xl-7": _vm.affectation_igv_types.length > 1, "col-12": _vm.affectation_igv_types.length <= 1 } }, [_vm.various_item ? [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción del Producto/Servicio")]), _c("el-input", { ref: "inputItemDescription", attrs: { "maxlength": "500" }, model: { value: _vm.form.item.description, callback: function($$v) {
    _vm.$set(_vm.form.item, "description", $$v);
  }, expression: "form.item.description" } })], 1)] : [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.hasSelectedItem, expression: "hasSelectedItem" }], staticClass: "tooltips-container item-actions-tooltip", staticStyle: { "top": "46px" } }, [_c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isEditItemNote || _vm.isUpdateItem, "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "btn-search-default btn-search-quotation d-flex align-items-center", attrs: { "disabled": _vm.isEditItemNote || _vm.isUpdateItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem, "content": "Historial de ventas", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "btn-search-default btn-search-quotation d-flex align-items-center", attrs: { "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickHistorySales();
  } } }, [_c("i", { staticClass: "fa fa-list" })])], 1)], 1), _c("div", { staticClass: "form-group more-width-input", class: { "has-danger": _vm.errors.item_id }, attrs: { "id": "custom-select" } }, [_c("label", { staticClass: "control-label d-flex align-items-center" }, [_vm._v(" Producto/Servicio "), _vm.can_add_new_product ? _c("span", { staticClass: "btn-add-new-product", on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])]) : _vm._e()]), !_vm.search_item_by_barcode ? [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectSearchNormal", attrs: { "slot": "prepend", "id": "select-width", "disabled": _vm.isUpdateItem, "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "" }, on: { "change": _vm.changeItem, "focus": _vm.focusSelectItem, "visible-change": _vm.focusTotalItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, [_vm._l(_vm.items, function(option) {
    return _c("el-tooltip", { key: option.id, attrs: { "placement": "left" } }, [_c("div", { attrs: { "slot": "content" }, domProps: { "innerHTML": _vm._s(
      _vm.ItemSlotTooltipView(
        option
      )
    ) }, slot: "content" }), _c("el-option", { attrs: { "label": _vm.ItemOptionDescriptionView(
      option
    ), "value": option.id } })], 1);
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewItemDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.itemSearchTerm ? `Crear producto "${_vm.itemSearchTerm}"` : "Crear producto"))])]) : _vm._e()])], 2)], 1)] : [_c("el-input", { staticClass: "input-search-product", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectBarcode", attrs: { "slot": "prepend", "id": "select-width", "disabled": _vm.isUpdateItem, "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "filterable": "", "placeholder": "Buscar", "popper-class": "el-select-items", "remote": "", "value-key": "id" }, on: { "change": _vm.changeItem }, slot: "prepend", model: { value: _vm.form.item_id, callback: function($$v) {
    _vm.$set(_vm.form, "item_id", $$v);
  }, expression: "form.item_id" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isEditItemNote || _vm.isUpdateItem, "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { attrs: { "disabled": _vm.isEditItemNote || _vm.isUpdateItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem, "content": "Historial de ventas", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { attrs: { "disabled": _vm.isUpdateItem || !_vm.hasSelectedItem }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickHistorySales();
  } } }, [_c("i", { staticClass: "fa fa-list" })])], 1)], 1)], !_vm.is_client ? [_c("el-checkbox", { attrs: { "disabled": _vm.isUpdateItem }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras ")]), _c("br")] : _vm._e(), _vm.showDiscounts ? _c("el-checkbox", { attrs: { "disabled": _vm.isEditItemNote }, model: { value: _vm.form.has_plastic_bag_taxes, callback: function($$v) {
    _vm.$set(_vm.form, "has_plastic_bag_taxes", $$v);
  }, expression: "form.has_plastic_bag_taxes" } }, [_vm._v("Impuesto a la Bolsa Plástica ")]) : _vm._e(), _vm.errors.item_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.item_id[0]) } }) : _vm._e()], 2)]], 2), _vm.affectation_igv_types.length > 1 ? _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: {
    "has-danger": _vm.errors.affectation_igv_type_id
  } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Afectación Igv")]), _c("el-select", { attrs: { "disabled": !_vm.change_affectation_igv_type_id, "filterable": "" }, model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.affectation_igv_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _c("el-checkbox", { attrs: { "disabled": _vm.isUpdateItem }, model: { value: _vm.change_affectation_igv_type_id, callback: function($$v) {
    _vm.change_affectation_igv_type_id = $$v;
  }, expression: "change_affectation_igv_type_id" } }, [_vm._v(" Editar ")]), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-4 col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cantidad")]), _c("el-input-number", { attrs: { "disabled": _vm.form.item.calculate_quantity, "min": 0.01 }, on: { "change": _vm.calculateTotal }, model: { value: _vm.form.quantity, callback: function($$v) {
    _vm.$set(_vm.form, "quantity", $$v);
  }, expression: "form.quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_price } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio Unitario "), _vm.itemLastPrice ? _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.itemLastPrice, "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e()], 1), _vm.applyChangeCurrencyItem && _vm.changeCurrencyFromParent ? [_c("el-input", { staticClass: "currency-container", attrs: { "decimal": "", "disabled": !_vm.hasPermissionEditItemPrices(
    _vm.permissionEditItemPrices
  ) }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.form.unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price", $$v);
  }, expression: "form.unit_price" } }, [_c("el-select", { staticClass: "custom-change-select-currency", attrs: { "slot": "prepend" }, slot: "prepend", model: { value: _vm.form.item.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form.item, "currency_type_id", $$v);
  }, expression: "form.item.currency_type_id" } }, _vm._l(_vm.currencyTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.symbol, "value": option.id } });
  }), 1)], 1)] : [_c("el-input", { staticClass: "currency-container", attrs: { "decimal": "", "disabled": !_vm.hasPermissionEditItemPrices(
    _vm.permissionEditItemPrices
  ) }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.form.unit_price, callback: function($$v) {
    _vm.$set(_vm.form, "unit_price", $$v);
  }, expression: "form.unit_price" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(" " + _vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2)], _vm.errors.unit_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_price[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-4 col-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total")]), _c("el-input", { attrs: { "readonly": "" }, on: { "input": _vm.calculateTotal }, model: { value: _vm.readonly_total, callback: function($$v) {
    _vm.readonly_total = $$v;
  }, expression: "readonly_total" } })], 1)]), _vm.showLots ? _c("div", { staticClass: "col-md-3 col-sm-3", staticStyle: { "padding-top": "1%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar lote]")])]) : _vm._e(), _vm.showSeries ? _c("div", { staticClass: "col-md-3 col-sm-3", staticStyle: { "padding-top": "1%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v("[✔ Seleccionar series]")])]) : _vm._e(), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.item.calculate_quantity, expression: "form.item.calculate_quantity" }], staticClass: "col-md-3 col-sm-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_item } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total venta producto")]), _c("el-input", { ref: "total_item", attrs: { "min": 0.01 }, on: { "input": _vm.calculateQuantity }, model: { value: _vm.total_item, callback: function($$v) {
    _vm.total_item = $$v;
  }, expression: "total_item" } }, [_vm.form.item.currency_type_symbol ? _c("template", { slot: "prepend" }, [_vm._v(" " + _vm._s(_vm.form.item.currency_type_symbol) + " ")]) : _vm._e()], 2), _vm.errors.total_item ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_item[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "clearfix" }), _vm.showDiscounts ? _c("div", { staticClass: "col-md-12 mt-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Atributo extra (visible en PDF)")])]) : _vm._e(), _vm.showDiscounts ? _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.extra_attr_name } }, [_c("el-input", { model: { value: _vm.form.extra_attr_name, callback: function($$v) {
    _vm.$set(_vm.form, "extra_attr_name", $$v);
  }, expression: "form.extra_attr_name" } }), _vm.errors.extra_attr_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.extra_attr_name[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.showDiscounts ? _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.extra_attr_value } }, [_c("el-input", { model: { value: _vm.form.extra_attr_value, callback: function($$v) {
    _vm.$set(_vm.form, "extra_attr_value", $$v);
  }, expression: "form.extra_attr_value" } }), _vm.errors.extra_attr_value ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.extra_attr_value[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.config.edit_name_product && _vm.showDiscounts ? _c("div", { staticClass: "col-md-12 col-sm-12 mt-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm.canAddDescriptionToDocumentItem ? [_vm._v(" Reemplazar nombre ")] : [_vm._v(" Nombre producto en PDF ")]], 2), _vm.showDialog ? _c("vue-ckeditor", { ref: "namePdfEditor", attrs: { "value": _vm.form.name_product_pdf, "editors": _vm.editors, "type": "classic" }, on: { "input": _vm.onNameProductPdfInput, "ready": _vm.onNamePdfEditorReady }, nativeOn: { "keydown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "mousedown": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusin": function($event) {
    return _vm.onNamePdfUserEdit.apply(null, arguments);
  }, "focusout": function($event) {
    return _vm.onNamePdfUserBlur.apply(null, arguments);
  } } }) : _vm._e()], 1)]) : _vm._e(), !_vm.is_client ? [_vm.has_list_prices ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Lista de Precios "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Aplica para realizar compra/venta en presentacion de diferentes precios y/o cantidades", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]), _c("table", { staticClass: "table" }, [_c("thead", { staticClass: "bg-light" }, [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Descripción ")]), _c("th", { staticClass: "text-center" }, [_vm._v("Factor")]), _c("th", { staticClass: "text-center" }, [_vm._v("Precios")])])]), _c("tbody", _vm._l(_vm.form.item_unit_types, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.unit_type_label || row.unit_type_id) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.description) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [_vm._v(" " + _vm._s(row.quantity_unit) + " ")]), _c("td", { staticClass: "text-center align-middle" }, [row.prices && row.prices.length ? _c("div", { staticClass: "d-flex justify-content-center flex-wrap gap-1" }, _vm._l(row.prices, function(p) {
      return _c("el-button", { directives: [{ name: "show", rawName: "v-show", value: p.is_active, expression: "p.is_active" }], key: p.id, attrs: { "size": "small", "type": _vm.isSelectedUnitPrice(row, p) ? "primary" : "default" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.selectedPrice(row, p);
      } } }, [_vm._v(_vm._s(p.label) + " - " + _vm._s(p.price))]);
    }), 1) : _c("div", { staticClass: "text-muted" }, [_c("small", [_vm._v("Sin precios configurados")])])])]);
  }), 0)])]) : _vm._e(), _vm.showDiscounts ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-collapse", { model: { value: _vm.activePanel, callback: function($$v) {
    _vm.activePanel = $$v;
  }, expression: "activePanel" } }, [_c("el-collapse-item", { attrs: { "name": "1", "title": "+ Agregar Descuentos/Cargos/Atributos especiales" } }, [_vm.discount_types.length > 0 ? _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Descuentos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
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
    }, expression: "\n                                                                row.description\n                                                            " } })], 1), _c("td", [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.changeIsDiscountAmount(
        index
      );
    } }, model: { value: row.is_amount, callback: function($$v) {
      _vm.$set(row, "is_amount", $$v);
    }, expression: "\n                                                                row.is_amount\n                                                            " } }, [_vm._v("Ingresar monto fijo")]), _c("br"), row.is_amount ? [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "\n                                                                    row.amount\n                                                                " } })] : [_c("el-input", { model: { value: row.percentage, callback: function($$v) {
      _vm.$set(row, "percentage", $$v);
    }, expression: "\n                                                                    row.percentage\n                                                                " } })]], 2), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveDiscount(
        index
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _vm.charge_types.length > 0 ? _c("div", [_c("label", { staticClass: "control-label" }, [_vm._v(" Cargos "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddCharge.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])]), _c("div", { staticClass: "table-overflow-x-auto" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "145px" } }, [_vm._v("Tipo")]), _c("th", { staticStyle: { "min-width": "155px" } }, [_vm._v("Descripción")]), _c("th", { staticStyle: { "min-width": "75px" } }, [_vm._v("Porcentaje")]), _c("th", { staticStyle: { "min-width": "48px" } })])]), _c("tbody", _vm._l(_vm.form.charges, function(row, index) {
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
    }, expression: "\n                                                                row.percentage\n                                                            " } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveCharge(
        index
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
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
    }), 1)], 1), _c("td", [_c("el-input", { on: { "input": function($event) {
      return _vm.inputAttribute(
        index
      );
    } }, model: { value: row.value, callback: function($$v) {
      _vm.$set(row, "value", $$v);
    }, expression: "row.value" } })], 1), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveAttribute(
        index
      );
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()])], 1)], 1) : _vm._e()] : _vm._e()], 2)])]), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem, "input_item": _vm.itemSearchTerm }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _c("warehouses-detail", { attrs: { "isUpdateWarehouseId": _vm.isUpdateWarehouseId, "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("history-sales-form", { attrs: { "showDialog": _vm.showDialogHistorySales, "item_id": _vm.history_item_id, "customer_id": _vm.customerId, "type": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogHistorySales = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogHistorySales = $event;
  } } }), _c("lots-group", { attrs: { "lotsGroup": _vm.form.lots_group, "quantity": _vm.form.quantity, "showDialog": _vm.showDialogLots }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }), _c("warehouses-detail", { attrs: { "isUpdateWarehouseId": _vm.isUpdateWarehouseId, "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const QuotationFormItem = __component__.exports;
export {
  QuotationFormItem as default
};
