import PersonForm from "./form-d777553e.js";
import Items from "./items-aca95e29.js";
import { I as ItemsForm } from "./form-defc7ac1.js";
import { L as LotsGroup, D as DispatchFinish, W as WarehousesDetail, R as ReceiverAddressForm, S as SelectLotsForm, a as ListLotsGroup, b as DialogReferenceDocument, c as ReplaceNamePencil } from "./ReplaceNamePencil-288ef37b.js";
import { D as DriverForm } from "./form-a0396be7.js";
import { D as DispatcherForm } from "./form-2da46142.js";
import { T as TransportForm } from "./form-9a0d9c48.js";
import { O as OriginAddressForm } from "./Form-6d82e7a1.js";
import { C as CustomFieldsRenderer } from "./custom_field_renderer-bd1cd371.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { s as serviceNumber, k as setDefaultSeriesByMultipleDocumentTypes } from "./functions-0f200c6c.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { s as syncServerClock, b as resyncAutoDispatchDates, a as setFreshDispatchDates, r as refreshStaleDispatchDates } from "./dispatch_dates-20d5f7fc.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
import "./lots_group-db589e36.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-9013fab9.js";
import "./modal_item-12272887.js";
import "./search-debounce-e1e33ec1.js";
import "./base-f17dfd72.js";
import "./QrApiTemplate-9f0b1137.js";
import "./dispatch-credential-alert-7f00ba76.js";
const _sfc_main$1 = {
  props: ["identity_document_types", "showDialog"],
  mixins: [serviceNumber],
  data() {
    return {
      form: {
        name: null,
        number: null,
        identity_document_type_id: null,
        address: null
      },
      errors: {},
      loading_submit: false,
      resource: "dispatch_persons"
    };
  },
  methods: {
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    searchNumber(data) {
      this.form.name = this.form.identity_document_type_id === "1" ? data.nombre_completo : data.nombre_o_razon_social;
      this.form.address = data.direccion_completa;
      this.form.location_id = data.location_id[2];
    },
    submit() {
      this.$http.post(`/${this.resource}/buyer`, this.form).then(({ data }) => {
        if (data.success) {
          this.$emit("addBuyer", data.data.buyer_id);
          this.$eventHub.$emit("reloadDataBuyers");
          this.close();
          this.$notify({
            title: "Éxito",
            message: "Comprador agregado",
            type: "success"
          });
        }
      }).catch(({ response }) => {
        if (response.status === 422) {
          this.errors = response.data.errors;
        } else {
          this.$notify({
            title: "Error",
            message: response.data.message,
            type: "error"
          });
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Agregar Comprador", "visible": _vm.showDialog, "close-on-click-modal": false, "append-to-body": "" }, on: { "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "filterable": "", "popper-class": "el-select-identity_document_type", "dusk": "identity_document_type_id" }, on: { "change": _vm.changeIdentityDocType }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group btn-sun-ren-container", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección ")]), _c("el-input", { attrs: { "dusk": "address" }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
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
const BuyerComp = __component__$1.exports;
const _sfc_main = {
  props: [
    "parentTable",
    "parentId",
    "document",
    "documentItems",
    "order_form",
    "configuration",
    "authUser"
  ],
  components: {
    itemForm: ItemsForm,
    LotsGroup,
    PersonForm,
    Items,
    DispatchFinish,
    WarehousesDetail,
    DriverForm,
    DispatcherForm,
    TransportForm,
    OriginAddressForm,
    DeliveryAddressForm: ReceiverAddressForm,
    SelectLotsForm,
    ListLotsGroup,
    DialogReferenceDocument,
    CustomFieldsRenderer,
    BuyerComp,
    ReplaceNamePencil
  },
  mixins: [setDefaultSeriesByMultipleDocumentTypes],
  computed: {
    ...mapState([
      "config",
      "item",
      "items",
      "all_items"
    ]),
    canEditNameProduct() {
      return !!(this.config && this.config.edit_name_product);
    },
    replaceNameLabel() {
      if (this.config && this.config.add_description_to_document_item) {
        return "Reemplazar nombre";
      }
      return "Nombre producto en PDF";
    },
    showSeries() {
      if (this.item.id && this.item.series_enabled) {
        return true;
      }
      return false;
    },
    showLotsGroup() {
      if (this.item && this.item.lots_enabled && this.item.lots_group.length) {
        return true;
      }
      return false;
    },
    showBuyer() {
      if (this.form.transfer_reason_type_id === "03") {
        return true;
      }
      return false;
    },
    personFormInput() {
      const term = (this.customerSearchTerm || "").trim();
      if (!term)
        return "";
      if (/^\d+$/.test(term)) {
        let identity_document_type_id = null;
        if (term.length === 8)
          identity_document_type_id = "1";
        if (term.length === 11)
          identity_document_type_id = "6";
        return {
          number: term,
          ...identity_document_type_id ? { identity_document_type_id } : {}
        };
      }
      return term;
    }
  },
  data() {
    return {
      showDialogReferenceDocumentForm: false,
      can_add_new_product: false,
      showDialogNewItem: false,
      showDialogAddItems: false,
      showDialogFinish: false,
      showDialogNewPerson: false,
      showDialogDriverForm: false,
      showDialogTransportForm: false,
      showDialogDispatcherForm: false,
      showDialogOriginAddressForm: false,
      showDialogDeliveryAddressForm: false,
      IdLoteSelected: false,
      showDialogLots: false,
      min_qty: 1e-4,
      input_person: {},
      buyers: [],
      identityDocumentTypes: [],
      transferReasonTypes: [],
      showDialogBuyerForm: false,
      related_document_types: [
        {
          id: 50,
          description: "Declaración Aduanera de Mercancías"
        },
        {
          id: 52,
          description: "Declaración Simplificada (DS)"
        }
      ],
      transportModeTypes: [],
      resource: "dispatches",
      loading_submit: false,
      establishments: [],
      drivers: [],
      loading_search_driver: false,
      driver: null,
      dispatchers: [],
      dispatcher: null,
      countries: [],
      seriesAll: [],
      unitTypes: [],
      all_customers: [],
      loading_search: false,
      loading_search_dispatcher: false,
      search_item_by_barcode: false,
      customers: [],
      code: null,
      locations: [],
      series: [],
      current_item: null,
      quantity: 1,
      draft_name_product_pdf: "",
      price: 0,
      total: 0,
      errors: {},
      form: {},
      recordId: null,
      company: {},
      customerAddresses: [],
      showWarehousesDetail: false,
      warehousesDetail: [],
      transports: [],
      loading_search_transport: false,
      origin: null,
      delivery: null,
      delivery_addresses: [],
      origin_addresses: [],
      send_sunat: false,
      selectedTransport: null,
      selectedTransports: [],
      selectedDriver: null,
      selectedDrivers: [],
      showDialogSelectLots: false,
      lots: [],
      showDialogLotsGroupSelected: false,
      lotsGroupSelected: [],
      supplier_data: {},
      customerSearchTerm: "",
      // Fecha de emisión puesta sola (no elegida por el usuario).
      autoIssueDate: null
    };
  },
  created() {
    this.initForm();
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.canCreateProduct();
    this.$eventHub.$on("reloadDataPersons", (customer_id) => {
      this.reloadDataCustomers(customer_id);
      this.customerSearchTerm = "";
    });
  },
  async mounted() {
    const itemsFromSummary = localStorage.getItem("items");
    const payload = {};
    if (itemsFromSummary) {
      const items = JSON.parse(itemsFromSummary);
      payload.itemIds = items.map((i) => i.id);
    }
    await this.$http.post(`/${this.resource}/tables`, payload).then((response) => {
      syncServerClock(response.data.server_clock);
      this.autoIssueDate = resyncAutoDispatchDates(this.form, this.autoIssueDate);
      this.company = response.data.company;
      this.identityDocumentTypes = response.data.identityDocumentTypes;
      this.transferReasonTypes = response.data.transferReasonTypes;
      this.transportModeTypes = response.data.transportModeTypes;
      this.establishments = response.data.establishments;
      this.unitTypes = response.data.unitTypes;
      this.all_customers = [];
      this.countries = response.data.countries;
      this.locations = response.data.locations;
      this.seriesAll = response.data.series;
      this.drivers = response.data.drivers;
      this.dispatchers = response.data.dispatchers;
      this.transports = response.data.transports;
      if (itemsFromSummary) {
        this.onLoadItemsFromSummary(response.data.itemsFromSummary, JSON.parse(itemsFromSummary));
      }
    });
    if (this.parentId) {
      this.form = Object.assign({}, this.form, this.document);
      this.autoIssueDate = setFreshDispatchDates(this.form);
      this.form.items = this.form.items.map((row) => {
        var _a, _b;
        return {
          ...row,
          unit_price: row.unit_price || ((_a = row.item) == null ? void 0 : _a.unit_price) || 0,
          total: row.total || ((_b = row.item) == null ? void 0 : _b.total) || 0
        };
      });
      this.calculatePackagesFromItems();
      await this.reloadDataCustomers(this.form.customer_id);
      await this.getDeliveryAddresses(this.form.customer_id);
      this.keepParentDeliveryAddress();
      await this.changeEstablishment();
      if (this.parentTable !== "dispatches") {
        this.setDefaults();
      }
    } else {
      this.searchRemoteCustomers("");
      if (this.establishments.length > 0) {
        if (this.config.establishment && this.config.establishment.id) {
          this.form.establishment_id = this.config.establishment.id;
        } else {
          this.form.establishment_id = _.head(this.establishments).id;
        }
      }
      await this.changeEstablishment();
      this.setSeriesByDefault();
      this.setDefaults();
    }
    if (this.order_form) {
      this.form = Object.assign({}, this.form, this.order_form);
      await this.reloadDataCustomers(this.form.customer_id);
      await this.getDeliveryAddresses(this.form.customer_id);
      await this.changeEstablishment();
    }
    this.$eventHub.$on("reloadDataPersons", (customer_id) => {
      this.reloadDataCustomers(customer_id);
    });
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
    this.$eventHub.$on("reloadDataBuyers", () => {
      this.getBuyers();
    });
    this.supplier_data = {
      name: this.company.name,
      number: this.company.number,
      identity_document_type_id: this.company.identity_document_type_id
    };
  },
  methods: {
    // Consulta de placa del vehículo M1 o L.
    searchLicensePlateM1l(data) {
      if (!data)
        return;
      if (data.plate_number)
        this.form.license_plate_m1l = data.plate_number;
      const detail = [data.brand, data.model].filter((v) => v).join(" ");
      if (detail)
        this.$message.success(`Vehículo: ${detail}`);
    },
    // Consulta de placa del semirremolque.
    searchSemitrailerPlate(data) {
      if (!data)
        return;
      if (data.plate_number)
        this.form.secondary_license_plates.semitrailer = data.plate_number;
      const detail = [data.brand, data.model].filter((v) => v).join(" ");
      if (detail)
        this.$message.success(`Semirremolque: ${detail}`);
    },
    addReferenceDocument(row) {
      this.form.reference_documents.push(JSON.parse(JSON.stringify(row)));
    },
    clickRemoveReferenceDocument(index) {
      this.form.reference_documents.splice(index, 1);
    },
    openDialogReferenceDocument() {
      this.showDialogReferenceDocumentForm = true;
    },
    ...mapActions([
      "loadItems",
      "loadConfiguration"
    ]),
    generalDisabledSeries() {
      return this.configuration && this.configuration.restrict_series_selection_seller && this.config.typeUser !== "admin";
    },
    initForm() {
      this.errors = {};
      let customer_id = parseInt(this.config.establishment.customer_id);
      let establishment_id = parseInt(this.config.establishment.id);
      if (isNaN(customer_id))
        customer_id = null;
      if (isNaN(establishment_id))
        establishment_id = null;
      this.form = {
        id: null,
        establishment_id,
        document_type_id: "09",
        series: null,
        number: "#",
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        date_of_shipping: moment().format("YYYY-MM-DD"),
        customer_id,
        observations: "",
        transport_mode_type_id: "02",
        transfer_reason_type_id: "01",
        transfer_reason_description: null,
        transshipment_indicator: false,
        port_code: null,
        unit_type_id: "KGM",
        total_weight: 0,
        packages_number: 0,
        container_number: null,
        dispatcher_id: null,
        dispatcher: {},
        driver_id: null,
        driver: null,
        transport_id: null,
        transport: null,
        items: [],
        reference_order_form_id: null,
        // license_plate: null,
        secondary_license_plates: {
          semitrailer: null
        },
        related: {},
        order_form_external: null,
        terms_condition: null,
        origin_address_id: null,
        delivery_address_id: null,
        date_delivery_to_transport: null,
        secondary_transports: null,
        reference_documents: [],
        secondary_drivers: null,
        has_transport_driver_01: false,
        is_transport_m1l: false,
        license_plate_m1l: null,
        custom_fields_data: {}
      };
      this.autoIssueDate = resyncAutoDispatchDates(this.form, this.form.date_of_issue);
      if (this.series && this.series.length > 0) {
        this.setSeriesByDefault();
      }
    },
    setDescriptionOfItem(item) {
      let description = "";
      if (item.item && item.item.name_product_pdf) {
        if (item.item.name_product_pdf !== "" && !_.isNull(item.item.name_product_pdf)) {
          description = item.item.name_product_pdf;
        }
      } else if (item.name_product_pdf) {
        if (item.name_product_pdf !== "" && !_.isNull(item.name_product_pdf)) {
          description = item.name_product_pdf;
        }
      }
      if (description === "") {
        description = item.description;
      }
      if (item && item.lots && item.lots.length > 0) {
        const series = item.lots.map((lot) => lot.series).join(", ");
        description += `<br/><strong>Series:</strong> ${series}`;
      }
      return description;
    },
    setDefaults() {
      if (this.origin_addresses.length > 0) {
        this.form.origin_address_id = _.head(this.origin_addresses).id;
      }
      if (this.drivers.length > 0) {
        let driver = _.find(this.drivers, { "is_default": true });
        this.selectedDriver = driver ? driver : _.head(this.drivers);
        this.addDriver(this.selectedDriver);
      }
      if (this.transports.length > 0) {
        let transport = _.find(this.transports, { "is_default": true });
        this.selectedTransport = transport ? transport : _.head(this.transports);
        this.addVehicle(this.selectedTransport);
      }
      if (this.dispatchers.length > 0) {
        let dispatcher = _.find(this.dispatchers, { "is_default": true });
        this.form.dispatcher_id = dispatcher ? dispatcher.id : _.head(this.dispatchers).id;
      }
    },
    clickWarehouseDetail() {
      if (!this.current_item) {
        return this.$message.error("Seleccione un producto");
      }
      const item = _.find(this.items, { "id": this.current_item });
      this.warehousesDetail = item.warehouses;
      this.showWarehousesDetail = true;
    },
    changeTransferReasonType() {
      const isReasonType09 = this.form.transfer_reason_type_id === "09";
      const isReasonType04 = this.form.transfer_reason_type_id === "04";
      this.form.customer_id = isReasonType09 || isReasonType04 ? null : this.form.customer_id;
      this.delivery = isReasonType09 ? { country_id: "PE", location_id: [], address: null } : { ...this.delivery, country_id: "PE" };
      isReasonType04 ? this.getAddressesOtherEstablishment(this.form.establishment_id) : this.searchRemoteCustomers("");
      if (this.showBuyer) {
        this.getBuyers();
      }
    },
    getFormatQuantity(quantity) {
      return _.round(quantity, 4);
    },
    getFormatWeight(quantity) {
      return _.round(quantity, 2);
    },
    canCreateProduct() {
      if (this.config.typeUser === "admin") {
        this.can_add_new_product = true;
      } else if (this.config.typeUser === "seller" && this.config.seller_can_create_product !== void 0) {
        this.can_add_new_product = this.config.seller_can_create_product;
      }
      return this.can_add_new_product;
    },
    getAllItems() {
      this.$http.post(`/${this.resource}/tables`).then((response) => {
        this.all_items = this.items;
        this.$store.commit("setItems", response.data.items);
        this.$store.commit("setAllItems", response.data.items);
      });
    },
    addRowLotGroup(id, quantity) {
      this.IdLoteSelected = id;
      this.quantity = quantity;
      this.calculateTotal(false);
    },
    clickLotGroup() {
      this.showDialogLots = true;
    },
    listLotGroupSelected(lotsGroupSelected) {
      this.showDialogLotsGroupSelected = true;
      this.lotsGroupSelected = lotsGroupSelected;
    },
    async searchRemoteItems(input) {
      this.customerSearchTerm = input;
      if (input.length > 2) {
        this.loading_search = true;
        const params = {
          "input": input,
          "search_by_barcode": this.search_item_by_barcode ? 1 : 0
        };
        await this.$http.get(`/documents/search-items`, { params }).then((response) => {
          this.$store.commit("setItems", response.data.items);
          this.loading_search = false;
          if (this.items.length == 0) {
            this.filterItems();
          }
        });
      } else {
        await this.filterItems();
      }
    },
    onChangeItem() {
      this.IdLoteSelected = null;
      let item = this.items.find((it) => it.id == this.current_item);
      this.price = item.sale_unit_price;
      this.total = this.price * this.quantity;
      this.$store.commit("setItem", item);
      this.prefillDraftNameProductPdf(item);
    },
    prefillDraftNameProductPdf(item) {
      if (!this.canEditNameProduct || !item) {
        this.draft_name_product_pdf = "";
        return;
      }
      if (this.config && this.config.add_description_to_document_item) {
        const name = item.description || "";
        const extra = item.name || "";
        this.draft_name_product_pdf = [name, extra].filter(Boolean).join("\n");
        return;
      }
      if (this.config && this.config.item_name_pdf_description && item.name_product_pdf) {
        this.draft_name_product_pdf = item.name_product_pdf;
        return;
      }
      this.draft_name_product_pdf = "";
    },
    formatNameProductPdf(value) {
      if (!value || !String(value).trim())
        return "";
      return String(value).trim();
    },
    filterItems() {
      this.$store.commit("setItems", this.all_items);
    },
    addAItemInRow() {
      this.errors = {};
      if (this.item.lots_enabled) {
        if (!this.IdLoteSelected)
          return this.$message.error("Debe seleccionar un lote.");
      }
      if (this.item.series_enabled) {
        if (this.lots.length < 1)
          return this.$message.error("Debe seleccionar series.");
      }
      if (this.current_item != null && this.quantity != null) {
        this.quantity = Math.abs(this.quantity);
        if (isNaN(this.quantity)) {
          this.quantity = 1;
        }
        const item = this.items.find((item2) => item2.id == this.current_item);
        item.IdLoteSelected = this.IdLoteSelected;
        this.IdLoteSelected = null;
        item.lots = this.lots;
        this.lots = [];
        item.unit_price = this.price;
        item.total = this.total;
        this.addItem({
          item,
          quantity: this.quantity,
          name_product_pdf: this.formatNameProductPdf(this.draft_name_product_pdf)
        });
        this.$store.commit("setItem", item);
        this.quantity = 1;
        this.draft_name_product_pdf = "";
        this.focusDescription();
        return null;
      }
      if (this.current_item == null) {
        this.$set(this.errors, "items", ["Seleccione el producto"]);
      }
      if (this.quantity == null) {
        this.$set(this.errors, "quantity", ["Digite la cantidad"]);
      }
      this.IdLoteSelected = null;
    },
    async reloadDataCustomers(customer_id) {
      await this.$http.get(`/documents/search/customer/${customer_id}`).then((response) => {
        this.customers = response.data.customers;
      });
    },
    async changeCustomer() {
      this.form.delivery_address_id = null;
      await this.getDeliveryAddresses(this.form.customer_id);
      if (this.delivery_addresses.length > 0) {
        this.form.delivery_address_id = _.head(this.delivery_addresses).id;
      }
    },
    onLoadItemsFromSummary(items, itemsFromStorage) {
      items.map((it) => {
        const quantityByItems = _.sumBy(itemsFromStorage.filter((i) => i.id == it.id), function(row) {
          return parseFloat(row.quantity);
        });
        if (quantityByItems) {
          this.addItem({
            item: it,
            quantity: quantityByItems
          });
        }
      });
      localStorage.removeItem("items");
    },
    searchRemoteCustomers(input) {
      this.customerSearchTerm = input;
      this.loading_search = true;
      let identity_document_type_id = ["6", "4", "1", "0"];
      if (this.form.transfer_reason_type_id === "09") {
        identity_document_type_id = ["6"];
      }
      this.$http.post(`/store/get_customers`, {
        "identity_document_type_id": identity_document_type_id,
        "input": input
      }).then((response) => {
        this.customers = response.data.customers;
        this.loading_search = false;
        this.input_person.number = this.customers.length == 0 ? input : null;
      });
    },
    searchRemoteDispatchers(input) {
      this.loading_search_dispatcher = true;
      if (this.form.transfer_reason_type_id === "09")
        ;
      this.$http.post(`/dispatchers/search`, {
        "input": input
      }).then((response) => {
        console.log(response.data);
        this.dispatchers = response.data.filter((dispatcher) => dispatcher.is_active === true);
        this.loading_search_dispatcher = false;
      }).catch((error) => {
        console.error(error);
        this.loading_search_dispatcher = false;
      });
    },
    searchRemoteDrivers(input) {
      this.loading_search_driver = true;
      this.$http.post(`/drivers/search`, { "input": input }).then((response) => {
        this.drivers = response.data.filter((driver) => driver.is_active === true);
        this.loading_search_driver = false;
      }).catch((error) => {
        console.error(error);
        this.loading_search_driver = false;
      });
    },
    searchRemoteTransports(input) {
      this.loading_search_transport = true;
      this.$http.post(`/transports/search`, { "input": input }).then((response) => {
        this.transports = response.data.filter((transport) => transport.is_active === true);
        this.loading_search_transport = false;
      }).catch((error) => {
        console.error(error);
        this.loading_search_transport = false;
      });
    },
    filterCustomers() {
      if (this.form.document_type_id === "01") {
        this.customers = _.filter(this.all_customers, { "identity_document_type_id": "6" });
      } else {
        if (this.document_type_03_filter) {
          this.customers = _.filter(this.all_customers, (c) => {
            return c.identity_document_type_id !== "6";
          });
        } else {
          this.customers = this.all_customers;
        }
      }
    },
    setDefaultCustomer() {
      if (this.config.establishment.customer_id) {
        let temp_customers = this.customers;
        let customer_id = this.config.establishment.customer_id;
        let custom = temp_customers.find((l) => l.id == customer_id);
        if (custom === void 0) {
          this.$http.get(`/${this.resource}/search/customer/${customer_id}`).then((response) => {
            let data_customer = response.data.customers;
            temp_customers = temp_customers.push(...data_customer);
          });
          temp_customers = this.customers.filter(
            (item, index, self) => index === self.findIndex((t) => t.id === item.id)
          );
          this.customers = temp_customers;
        }
        let alt = _.find(this.customers, { "id": customer_id });
        if (alt !== void 0) {
          this.form.customer_id = customer_id;
          this.changeCustomer();
        }
      }
    },
    async changeEstablishment() {
      if (this.form.establishment_id) {
        this.series = _.filter(this.seriesAll, {
          "establishment_id": this.form.establishment_id,
          "document_type_id": this.form.document_type_id
        });
        const serieExists = this.series.find((s) => s.number === this.form.series);
        if (!serieExists) {
          this.setSeriesByDefault();
        }
        await this.getOriginAddresses(this.form.establishment_id);
        if (this.form.transfer_reason_type_id === "04") {
          await this.getAddressesOtherEstablishment(this.form.establishment_id);
        }
      }
    },
    setSeriesByDefault() {
      this.form.series = null;
      if (this.config && this.config.user && this.config.user.document_id == this.form.document_type_id) {
        const existSerie = this.series.find((s) => s.id == this.config.user.serie || s.number == this.config.user.serie);
        if (existSerie) {
          this.form.series = existSerie.number;
          return;
        }
      }
      this.setDefaultSeries();
    },
    setDefaultSeries() {
      if (this.form.series)
        return;
      if (this.series.length > 0) {
        const defaultSeries = this.series.find((s) => s.is_default === true);
        this.form.series = defaultSeries ? defaultSeries.number : this.series[0].number;
      } else {
        this.form.series = null;
      }
    },
    addItem(form) {
      let it = form.item;
      let qty = form.quantity;
      let total_weight = 0;
      const name_product_pdf = (form.name_product_pdf || it.name_product_pdf || "").trim();
      if (it.attributes && it.attributes.length > 0) {
        it.attributes.forEach((attr) => {
          if (attr.attribute_type_id === "5031") {
            total_weight += parseFloat(attr.value) * qty;
          }
        });
      }
      this.form.total_weight += total_weight;
      let exist = this.form.items.find(
        (item) => item.id == it.id && (item.name_product_pdf || "").trim() === name_product_pdf
      );
      let attributes = null;
      if (exist) {
        exist.quantity = it.lots_enabled || it.series_enabled ? form.quantity : exist.quantity + form.quantity;
        if (it.lots_enabled) {
          Object.assign(exist, {
            IdLoteSelected: it.IdLoteSelected,
            unit_price: it.unit_price,
            total: it.total
          });
        } else if (it.series_enabled) {
          Object.assign(exist, {
            lots: it.lots,
            unit_price: it.unit_price,
            total: it.total
          });
        }
        return;
      }
      this.form.items.push({
        attributes,
        description: it.description,
        internal_id: it.internal_id,
        quantity: form.quantity,
        item_id: it.id,
        unit_type_id: it.unit_type_id,
        unit_type_label: it.unit_type_label || it.unit_type_id,
        id: it.id,
        IdLoteSelected: it.IdLoteSelected || "",
        lot_group: null,
        lots: it.lots || null,
        unit_price: it.unit_price,
        total: it.total,
        weight: it.weight || 0,
        name_product_pdf
      });
      if (this.config.enable_weight_in_dispatches) {
        this.form.total_weight += it.weight ? it.weight : 0;
      }
    },
    keyupCustomer() {
      if (this.input_person.number) {
        if (!isNaN(parseInt(this.input_person.number))) {
          switch (this.input_person.number.length) {
            case 8:
              this.input_person.identity_document_type_id = "1";
              this.showDialogNewPerson = true;
              break;
            case 11:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
            default:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
          }
        }
      }
    },
    decrementValueAttr(form) {
      let it = form;
      let attrib = it.attributes;
      let qty = parseFloat(it.quantity);
      this.form.packages_number -= qty;
      let total_weight = 0;
      if (attrib) {
        for (const [key, value] of Object.entries(attrib)) {
          if (key === "attributes" && value !== null) {
            let attr = JSON.parse(value);
            if (attr !== null) {
              attr.forEach((attr2) => {
                if (attr2.attribute_type_id === "5032") {
                  total_weight -= parseFloat(attr2.value) * qty;
                }
              });
            }
          }
        }
      }
      this.form.total_weight += total_weight;
    },
    incrementValueAttr(form) {
      let qty = parseFloat(form.quantity);
      let it = form.item;
      let attrib = it.attributes;
      this.form.packages_number += qty;
      let total_weight = 0;
      if (attrib) {
        for (const [key, value] of Object.entries(attrib)) {
          if (key === "attributes" && value !== null) {
            let attr = JSON.parse(value);
            if (attr !== null) {
              attr.forEach((attr2) => {
                if (attr2.attribute_type_id === "5032") {
                  total_weight += parseFloat(attr2.value) * qty;
                }
              });
            }
          }
        }
      }
      this.form.total_weight += total_weight;
    },
    clickRemoveItem(index) {
      this.decrementValueAttr(this.form.items[index]);
      this.form.items.splice(index, 1);
      this.calculatePackagesFromItems();
    },
    async submit() {
      if (this.config.affect_all_documents) {
        this.form.terms_condition = this.config.terms_condition_sale;
      }
      if (this.$refs.customFieldsRenderer) {
        const validation = this.$refs.customFieldsRenderer.validateRequiredFields();
        if (!validation.valid) {
          this.$message.error("Campos personalizados incompletos: " + validation.errors.join(", "));
          return false;
        }
      }
      if (this.form.transport_mode_type_id === "02") {
        this.form.dispatcher_id = null;
        this.form.dispatcher = null;
        if (this.selectedDrivers.length > 0) {
          this.form.driver_id = _.head(this.selectedDrivers).id;
        }
        if (this.selectedTransports.length > 0) {
          this.form.transport_id = _.head(this.selectedTransports).id;
        }
        if (!this.form.is_transport_m1l) {
          if (!this.form.driver_id) {
            return this.$message.error("El conductor es requerido");
          }
          if (!this.form.transport_id) {
            return this.$message.error("El vehículo es requerido");
          }
          this.form.driver = _.find(this.drivers, { "id": this.form.driver_id });
          this.form.transport = _.find(this.transports, { "id": this.form.transport_id });
          if (this.form.driver.identity_document_type_id === "" || _.isNull(this.form.driver.identity_document_type_id)) {
            return this.$message.error("El tipo de documento del conductor es requerido");
          }
          if (this.form.driver.number === "" || _.isNull(this.form.driver.number)) {
            return this.$message.error("El número del conductor es requerido");
          }
          if (this.form.driver.name === "" || _.isNull(this.form.driver.name)) {
            return this.$message.error("El nombre del conductor es requerido");
          }
          if (this.form.driver.license === "" || _.isNull(this.form.driver.license)) {
            return this.$message.error("La licencia del conductor es requerido");
          }
        }
        if (this.selectedDrivers.length > 1) {
          this.form.secondary_drivers = this.selectedDrivers.slice(1);
        }
        if (this.selectedTransports.length > 1) {
          this.form.secondary_transports = this.selectedTransports.slice(1);
        }
      }
      if (this.form.transport_mode_type_id === "01") {
        this.form.driver_id = null;
        this.form.driver = null;
        this.form.selectedDrivers = null;
        this.form.selectedTransports = null;
        if (this.form.is_transport_m1l) {
          this.form.has_transport_driver_01 = false;
          delete this.form.dispatcher;
          this.form.dispatcher_id = null;
        }
        if (!this.form.is_transport_m1l) {
          if (!this.form.dispatcher_id) {
            return this.$message.error("El transportista es requerido");
          }
          let v = _.find(this.dispatchers, { "id": this.form.dispatcher_id });
          this.form.dispatcher.identity_document_type_id = v.identity_document_type_id;
          this.form.dispatcher.number = v.number;
          this.form.dispatcher.name = v.name;
          this.form.dispatcher.number_mtc = v.number_mtc;
          if (this.form.dispatcher.identity_document_type_id !== "6") {
            return this.$message.error("El transportista debe tener RUC");
          }
          if (this.form.dispatcher.number === "" || _.isNull(this.form.dispatcher.number)) {
            return this.$message.error("El número del transportista es requerido");
          }
          if (this.form.dispatcher.name === "" || _.isNull(this.form.dispatcher.name)) {
            return this.$message.error("El nombre del transportista es requerido");
          }
        }
        if (this.form.has_transport_driver_01) {
          if (this.selectedDrivers.length > 0) {
            this.form.driver_id = _.head(this.selectedDrivers).id;
          }
          if (this.selectedTransports.length > 0) {
            this.form.transport_id = _.head(this.selectedTransports).id;
          }
          if (!this.form.driver_id) {
            return this.$message.error("El conductor es requerido");
          }
          if (!this.form.transport_id) {
            return this.$message.error("El vehículo es requerido");
          }
          this.form.driver = _.find(this.drivers, { "id": this.form.driver_id });
          this.form.transport = _.find(this.transports, { "id": this.form.transport_id });
          if (this.form.driver.identity_document_type_id === "" || _.isNull(this.form.driver.identity_document_type_id)) {
            return this.$message.error("El tipo de documento del conductor es requerido");
          }
          if (this.form.driver.number === "" || _.isNull(this.form.driver.number)) {
            return this.$message.error("El número del conductor es requerido");
          }
          if (this.form.driver.name === "" || _.isNull(this.form.driver.name)) {
            return this.$message.error("El nombre del conductor es requerido");
          }
          if (this.form.driver.license === "" || _.isNull(this.form.driver.license)) {
            return this.$message.error("La licencia del conductor es requerido");
          }
          if (this.selectedDrivers.length > 1) {
            this.form.secondary_drivers = this.selectedDrivers.slice(1);
          }
          if (this.selectedTransports.length > 1) {
            this.form.secondary_transports = this.selectedTransports.slice(1);
          }
        }
      }
      if (this.showBuyer) {
        if (!this.form.buyer_id) {
          return this.$message.error("El comprador es requerido");
        }
        let buyer = _.find(this.buyers, { "id": this.form.buyer_id });
        this.form.buyer = buyer;
      }
      const validateQuantity = await this.verifyQuantityItems();
      if (!validateQuantity.validate) {
        return this.$message.error("Los productos no pueden tener cantidad 0.");
      }
      this.form.origin = _.find(this.origin_addresses, { "id": this.form.origin_address_id });
      this.form.delivery = _.find(this.delivery_addresses, { "id": this.form.delivery_address_id });
      this.form.total_weight = _.round(this.form.total_weight, 3) > 0 ? _.round(this.form.total_weight, 3) : 1;
      this.autoIssueDate = refreshStaleDispatchDates(this.form, this.autoIssueDate);
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.initForm();
          this.recordId = response.data.data.id;
          this.send_sunat = response.data.data.send_sunat;
          this.showDialogFinish = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.loading_submit = false;
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.setDefaultCustomer();
        this.loading_submit = false;
      });
    },
    close() {
      location.href = "/dispatches";
    },
    verifyQuantityItems() {
      let validate = true;
      let v = 0;
      this.form.items.forEach((element) => {
        v = parseFloat(element.quantity);
        if (isNaN(v)) {
          validate = false;
        } else if (v < this.min_qty) {
          validate = false;
        }
      });
      return { validate };
    },
    focusDescription() {
      this.$refs.selectItem.$el.getElementsByTagName("input")[0].focus();
    },
    initInputPerson() {
      this.input_person = {
        number: null,
        identity_document_type_id: null
      };
    },
    async successDriver(id) {
      this.form.driver_id = id;
      await this.$http.get(`/drivers/get_options`).then((response) => {
        this.drivers = response.data;
      });
    },
    async successDispatcher(id) {
      this.form.dispatcher_id = id;
      await this.$http.get(`/dispatchers/get_options`).then((response) => {
        this.dispatchers = response.data;
      });
    },
    async successTransport(id) {
      this.form.transport_id = id;
      await this.$http.get(`/transports/get_options`).then((response) => {
        this.transports = response.data;
      });
    },
    async successOriginAddress(id) {
      this.form.origin_address_id = id;
      await this.getOriginAddresses(this.form.establishment_id);
    },
    async successDeliveryAddress(id) {
      this.form.delivery_address_id = id;
      await this.getDeliveryAddresses(this.form.customer_id);
    },
    async getOriginAddresses(establishment_id) {
      await this.$http.get(`/${this.resource}/get_origin_addresses/${establishment_id}`).then((response) => {
        this.origin_addresses = response.data;
      });
    },
    async getDeliveryAddresses(customer_id) {
      await this.$http.get(`/dispatch_addresses/get_by_person/${customer_id}`).then((response) => {
        this.delivery_addresses = response.data ? response.data.filter((el) => !el.has_consigned) : [];
      });
    },
    keepParentDeliveryAddress() {
      const parentId = this.document && this.document.delivery_address_id;
      const parentDelivery = this.document && this.document.delivery;
      const inList = parentId && _.find(this.delivery_addresses, { "id": parentId });
      if (parentId && !inList && parentDelivery && parentDelivery.address) {
        this.delivery_addresses.unshift({
          id: parentId,
          address: parentDelivery.address,
          location_id: parentDelivery.location_id,
          code: parentDelivery.code || "0000",
          has_consigned: false
        });
      }
      if (parentId && _.find(this.delivery_addresses, { "id": parentId })) {
        this.form.delivery_address_id = parentId;
      } else {
        this.form.delivery_address_id = this.delivery_addresses.length > 0 ? _.head(this.delivery_addresses).id : null;
      }
    },
    async getAddressesOtherEstablishment(establishment_id) {
      await this.$http.get(`/${this.resource}/get_addresses_other_establishments/${establishment_id}`).then((response) => {
        this.delivery_addresses = response.data;
      });
    },
    addVehicle() {
      if (this.selectedTransport && !this.selectedTransports.includes(this.selectedTransport)) {
        this.selectedTransports.push(this.selectedTransport);
        this.selectedTransport = null;
      }
    },
    removeVehicle(index) {
      this.selectedTransports.splice(index, 1);
      this.form.transport_id = null;
    },
    addDriver() {
      if (this.selectedDriver && !this.selectedDrivers.includes(this.selectedDriver)) {
        this.selectedDrivers.push(this.selectedDriver);
        this.selectedDriver = null;
      }
    },
    removeDriver(index) {
      this.selectedDrivers.splice(index, 1);
      this.form.driver_id = null;
    },
    calculateTotal(isTotal) {
      if (isTotal) {
        this.price = this.total / this.quantity;
      } else {
        this.total = this.price * this.quantity;
      }
    },
    async clickSelectLots() {
      this.showDialogSelectLots = true;
    },
    addRowSelectLot(lots) {
      this.lots = lots;
      this.quantity = lots.length;
      this.calculateTotal(false);
    },
    calculatePackagesFromItems() {
      if (!this.form.items || this.form.items.length === 0) {
        return;
      }
      let totalPackages = 0;
      this.form.items.forEach((item) => {
        const quantity = parseFloat(item.quantity || 0);
        totalPackages += quantity;
      });
      this.form.packages_number = totalPackages;
    },
    addBuyer(buyer) {
      this.form.buery_id = buyer.id;
      this.showDialogBuyerForm = false;
    },
    getBuyers() {
      this.$http.get(`/dispatch_persons/buyers`).then((response) => {
        console.log(response.data);
        this.buyers = response.data;
      });
    },
    openNewPersonDialog() {
      this.showDialogNewPerson = true;
    }
  },
  watch: {
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.customerSearchTerm = "";
      }
    },
    "config.establishment.id": {
      handler: function(newVal, oldVal) {
        if (newVal && newVal !== oldVal) {
          this.form.establishment_id = newVal;
          this.changeEstablishment();
        }
      },
      deep: true
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dispatches" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0 mt-5" }, [_c("div", { staticClass: "invoice p-3 invoice-dispatch" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishment } }, [_vm._m(1), _c("el-select", { on: { "change": _vm.changeEstablishment }, model: { value: _vm.form.establishment_id, callback: function($$v) {
    _vm.$set(_vm.form, "establishment_id", $$v);
  }, expression: "form.establishment_id" } }, _vm._l(_vm.establishments, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.establishment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.establishment[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(2), _c("el-select", { attrs: { "disabled": _vm.generalDisabledSeries() }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.number, attrs: { "label": option.number, "value": option.number } });
  }), 1), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_vm._m(3), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_shipping } }, [_vm._m(4), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_of_shipping, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_shipping", $$v);
  }, expression: "form.date_of_shipping" } }), _vm.errors.date_of_shipping ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_shipping[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_vm.form.transfer_reason_type_id != "04" ? [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.customer_id } }, [_vm._m(5), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteCustomers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeCustomer }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.keyupCustomer.apply(null, arguments);
  } }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, [_vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.customerSearchTerm ? `Crear cliente "${_vm.customerSearchTerm}"` : "Crear cliente"))])]) : _vm._e()])], 2), _c("span", { staticClass: "btn-add-new", attrs: { "title": "Agregar nuevo cliente" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.customer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_id[0]) } }) : _vm._e()], 1)] : _vm._e()], 2), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transport_mode_type_id } }, [_vm._m(6), _c("el-select", { model: { value: _vm.form.transport_mode_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transport_mode_type_id", $$v);
  }, expression: "form.transport_mode_type_id" } }, _vm._l(_vm.transportModeTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.transport_mode_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transport_mode_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_type_id } }, [_vm._m(7), _c("el-select", { on: { "change": _vm.changeTransferReasonType }, model: { value: _vm.form.transfer_reason_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_type_id", $$v);
  }, expression: "form.transfer_reason_type_id" } }, _vm._l(_vm.transferReasonTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.transfer_reason_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_type_id[0]) } }) : _vm._e()], 1)]), _vm.form.transfer_reason_type_id === "09" || _vm.form.transfer_reason_type_id === "08" ? [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["related.number"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de documento (DAM/DS) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Formato del campo: XXX-XXXX-XX-XXXXXX, Ejemplo: 001-0001-40-001234", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])], 1), _c("el-input", { attrs: { "placeholder": "001-0001-40-001234" }, model: { value: _vm.form.related.number, callback: function($$v) {
    _vm.$set(_vm.form.related, "number", $$v);
  }, expression: "form.related.number" } }), _vm.errors["related.number"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["related.number"][0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["related.document_type_id"] } }, [_vm._m(8), _c("el-select", { model: { value: _vm.form.related.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.related, "document_type_id", $$v);
  }, expression: "form.related.document_type_id" } }, _vm._l(_vm.related_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors["related.document_type_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["related.document_type_id"][0]) } }) : _vm._e()], 1)])] : _vm._e(), _c("div", { class: _vm.form.transfer_reason_type_id === "09" ? "col-lg-8" : "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transfer_reason_description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción de motivo de traslado")]), _c("el-input", { attrs: { "rows": 3, "maxlength": "100", "placeholder": "Descripción de motivo de traslado...", "type": "textarea" }, model: { value: _vm.form.transfer_reason_description, callback: function($$v) {
    _vm.$set(_vm.form, "transfer_reason_description", $$v);
  }, expression: "form.transfer_reason_description" } }), _vm.errors.transfer_reason_description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transfer_reason_description[0]) } }) : _vm._e()], 1)])], 2), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_vm._m(9), _c("el-select", { model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unitTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_weight } }, [_vm._m(10), _c("el-input-number", { attrs: { "max": 9999999999, "min": 0, "precision": 3, "step": 1 }, model: { value: _vm.form.total_weight, callback: function($$v) {
    _vm.$set(_vm.form, "total_weight", $$v);
  }, expression: "form.total_weight" } }), _vm.errors.total_weight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_weight[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.packages_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de paquetes ")]), _c("el-input-number", { attrs: { "max": 9999999999, "min": 0, "precision": 0, "step": 1 }, model: { value: _vm.form.packages_number, callback: function($$v) {
    _vm.$set(_vm.form, "packages_number", $$v);
  }, expression: "form.packages_number" } }), _vm.errors.packages_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.packages_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observations } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "autosize": "", "show-word-limit": "", "maxlength": "1500", "placeholder": "Observaciones...", "type": "textarea" }, model: { value: _vm.form.observations, callback: function($$v) {
    _vm.$set(_vm.form, "observations", $$v);
  }, expression: "form.observations" } }), _vm.errors.observations ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observations[0]) } }) : _vm._e()], 1)]), _c("custom-fields-renderer", { ref: "customFieldsRenderer", attrs: { "document-type": "dispatches", "form-data": _vm.form.custom_fields_data }, on: { "update:formData": function($event) {
    return _vm.$set(_vm.form, "custom_fields_data", $event);
  }, "update:form-data": function($event) {
    return _vm.$set(_vm.form, "custom_fields_data", $event);
  } } }), !_vm.order_form ? _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.order_form_external } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Orden de pedido "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Pedidos externos", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.order_form_external, callback: function($$v) {
    _vm.$set(_vm.form, "order_form_external", $$v);
  }, expression: "form.order_form_external" } }), _vm.errors.order_form_external ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.order_form_external[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.transport_mode_type_id === "01" ? _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_delivery_to_transport } }, [_vm._m(11), _c("el-date-picker", { attrs: { "clearable": false, "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_delivery_to_transport, callback: function($$v) {
    _vm.$set(_vm.form, "date_delivery_to_transport", $$v);
  }, expression: "form.date_delivery_to_transport" } }), _vm.errors.date_delivery_to_transport ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_delivery_to_transport[0]) } }) : _vm._e()], 1)]) : _vm._e()], 1), _c("div", { staticClass: "row" }), _c("div", { staticClass: "row" }), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openDialogReferenceDocument();
  } } }, [_vm._v(" Documento relacionado ")])]), _vm.form.reference_documents.length > 0 ? _c("div", { staticClass: "col-12 mt-2" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(12), _c("tbody", _vm._l(_vm.form.reference_documents, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.document_type.description))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.customer))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveReferenceDocument(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()]), _c("hr"), _vm.showBuyer ? [_c("h4", [_vm._v("Datos del comprador")]), _vm.showBuyer ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.buyer_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Comprador"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogBuyerForm = true;
  } } }, [_vm._v("[+ Agregar comprador]")])]), _c("el-select", { attrs: { "loading": _vm.loading_search, "popper-class": "el-select-customers", "remote": "" }, model: { value: _vm.form.buyer_id, callback: function($$v) {
    _vm.$set(_vm.form, "buyer_id", $$v);
  }, expression: "form.buyer_id" } }, _vm._l(_vm.buyers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.buyer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.buyer_id[0]) } }) : _vm._e()], 1)])]) : _vm._e(), _c("hr")] : _vm._e(), _c("h4", [_vm._v("Datos envío")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.origin_address_id } }, [_c("label", { staticClass: "control-label" }, [_c("span", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.transfer_reason_type_id != "02", expression: "form.transfer_reason_type_id != '02'" }] }, [_vm._v("Punto de partida")]), _c("span", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.transfer_reason_type_id == "02", expression: "form.transfer_reason_type_id == '02'" }] }, [_vm._v("Punto de llegada")]), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogOriginAddressForm = true;
  } } }, [_vm._v(" [+ Nuevo] ")])]), _c("el-select", { attrs: { "placeholder": "Seleccionar punto de partida" }, model: { value: _vm.form.origin_address_id, callback: function($$v) {
    _vm.$set(_vm.form, "origin_address_id", $$v);
  }, expression: "form.origin_address_id" } }, _vm._l(_vm.origin_addresses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.address, "value": option.id } });
  }), 1), _vm.errors.origin_address_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.origin_address_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.delivery_address_id } }, [_c("label", { staticClass: "control-label" }, [_c("span", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.transfer_reason_type_id != "02", expression: "form.transfer_reason_type_id != '02'" }] }, [_vm._v("Punto de llegada")]), _c("span", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.transfer_reason_type_id == "02", expression: "form.transfer_reason_type_id == '02'" }] }, [_vm._v("Punto de partida")]), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _vm.form.customer_id ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogDeliveryAddressForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _c("el-select", { attrs: { "placeholder": "Seleccionar punto de llegada" }, model: { value: _vm.form.delivery_address_id, callback: function($$v) {
    _vm.$set(_vm.form, "delivery_address_id", $$v);
  }, expression: "form.delivery_address_id" } }, _vm._l(_vm.delivery_addresses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.address, "value": option.id } });
  }), 1), _vm.errors.delivery_address_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.delivery_address_id[0]) } }) : _vm._e()], 1)])]), _c("hr"), _vm.form.transport_mode_type_id === "01" && !_vm.form.is_transport_m1l ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.form.has_transport_driver_01, callback: function($$v) {
    _vm.$set(_vm.form, "has_transport_driver_01", $$v);
  }, expression: "form.has_transport_driver_01" } }, [_vm._v(" Registrar vehículos y conductores del transportista ")])], 1)])]) : _vm._e(), _c("div", { staticClass: "row align-items-center" }, [_vm._m(13), _c("div", { staticClass: "col-lg-5" }, [_c("div", { staticClass: "form-comtrol border-0 p-0" }, [_c("el-checkbox", { model: { value: _vm.form.is_transport_m1l, callback: function($$v) {
    _vm.$set(_vm.form, "is_transport_m1l", $$v);
  }, expression: "form.is_transport_m1l" } }, [_vm._v(" Traslados de vehículos de la categoría M1 o L ")])], 1)]), _vm.form.is_transport_m1l ? _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": _vm.errors.license_plate_m1l } }, [_vm._m(14), _c("x-input-service", { attrs: { "service_type": "placa" }, on: { "search": _vm.searchLicensePlateM1l }, model: { value: _vm.form.license_plate_m1l, callback: function($$v) {
    _vm.$set(_vm.form, "license_plate_m1l", $$v);
  }, expression: "form.license_plate_m1l" } }), _vm.errors.license_plate_m1l ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.license_plate_m1l[0]) } }) : _vm._e()], 1)]) : _vm._e()]), !_vm.form.is_transport_m1l ? _c("div", { staticClass: "row" }, [_vm.form.transport_mode_type_id === "01" ? [_c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dispatcher_id } }, [_c("label", { staticClass: "control-label font-bold" }, [_vm._v(" Datos del transportista "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogDispatcherForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("el-select", { attrs: { "loading": _vm.loading_search_dispatcher, "remote-method": _vm.searchRemoteDispatchers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del transportista", "popper-class": "el-select-customers", "remote": "" }, model: { value: _vm.form.dispatcher_id, callback: function($$v) {
    _vm.$set(_vm.form, "dispatcher_id", $$v);
  }, expression: "form.dispatcher_id" } }, _vm._l(_vm.dispatchers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number + " - " + option.name + " - " + option.number_mtc, "value": option.id } });
  }), 1), _vm.errors.dispatcher_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispatcher_id[0]) } }) : _vm._e()], 1)])] : _vm._e(), _vm.form.transport_mode_type_id === "02" || _vm.form.has_transport_driver_01 ? [_c("div", { staticClass: "col-lg-7 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Datos del conductor "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogDriverForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e(), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.driver_id } }, [_vm.selectedDrivers.length ? _c("div", [_c("div", { staticClass: "table-responsive transfer-data-table pt-3 mb-1" }, [_c("table", { staticClass: "table" }, [_vm._m(15), _c("tbody", _vm._l(_vm.selectedDrivers, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index === 0 ? "Principal" : "Secundario"))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.license))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeDriver(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar conductor", "disabled": _vm.selectedDrivers.length >= 3, "remote-method": _vm.searchRemoteDrivers, "loading": _vm.loading_search_driver, "filterable": "", "remote": "" }, on: { "change": _vm.addDriver }, model: { value: _vm.selectedDriver, callback: function($$v) {
    _vm.selectedDriver = $$v;
  }, expression: "selectedDriver" } }, _vm._l(_vm.drivers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number + " - " + option.name + " - " + option.license, "value": option } });
  }), 1), _vm.errors.dispacher ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispacher[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transport_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Datos del vehículo "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogTransportForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _vm.selectedTransports.length ? _c("div", [_c("div", { staticClass: "table-responsive transfer-data-table pt-3 mb-1" }, [_c("table", { staticClass: "table" }, [_vm._m(16), _c("tbody", _vm._l(_vm.selectedTransports, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index === 0 ? "Principal" : "Secundario"))]), _c("td", [_vm._v(_vm._s(row.plate_number))]), _c("td", [_vm._v(_vm._s(row.model))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.brand))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeVehicle(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar vehículo", "disabled": _vm.selectedTransports.length >= 3, "remote-method": _vm.searchRemoteTransports, "loading": _vm.loading_search_transport, "filterable": "", "remote": "" }, on: { "change": _vm.addVehicle }, model: { value: _vm.selectedTransport, callback: function($$v) {
    _vm.selectedTransport = $$v;
  }, expression: "selectedTransport" } }, _vm._l(_vm.transports, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.plate_number + " - " + option.model + " - " + option.brand, "value": option } });
  }), 1), _vm.errors.transport_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transport_id[0]) } }) : _vm._e()], 1)]), _vm.form.transport_mode_type_id === "02" ? _c("div", { staticClass: "col-lg-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("N° placa semirremolque")]), _c("x-input-service", { attrs: { "service_type": "placa" }, on: { "search": _vm.searchSemitrailerPlate }, model: { value: _vm.form.secondary_license_plates.semitrailer, callback: function($$v) {
    _vm.$set(_vm.form.secondary_license_plates, "semitrailer", $$v);
  }, expression: "form.secondary_license_plates.semitrailer" } })], 1)]) : _vm._e()] : _vm._e()], 2) : _vm._e(), _c("hr"), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm.config.enabled_price_items_dispatch ? [_vm._m(17)] : [_c("tr", [_c("th", { staticStyle: { "min-width": "70px" } }, [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Unidad")]), _c("th", { staticClass: "font-weight-bold", staticStyle: { "min-width": "200px" } }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-end font-weight-bold", staticStyle: { "min-width": "100px" } }, [_vm._v("Cantidad")]), _vm.config.enable_weight_in_dispatches ? _c("th", { staticClass: "text-end font-weight-bold", staticStyle: { "min-width": "100px" } }, [_vm._v("Peso")]) : _vm._e(), _c("th", { staticStyle: { "min-width": "100px" } })])]], 2), _c("tbody", [_vm.config.enabled_price_items_dispatch ? _vm._l(_vm.form.items, function(row, index) {
    var _a, _b;
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("td", { domProps: { "innerHTML": _vm._s(_vm.setDescriptionOfItem(row)) } }), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.getFormatQuantity(row.quantity)) + " "), row.IdLoteSelected != "" ? _c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.listLotGroupSelected(row.IdLoteSelected);
    } } }, [_vm._v(" [Lotes] ")]) : _vm._e()]), _c("td", { staticClass: "text-end" }, [_vm._v("S/" + _vm._s(_vm.getFormatQuantity(row.unit_price || ((_a = row.item) == null ? void 0 : _a.unit_price) || 0)))]), _c("td", { staticClass: "text-end" }, [_vm._v("S/" + _vm._s(_vm.getFormatQuantity(row.total || ((_b = row.item) == null ? void 0 : _b.total) || 0)))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }) : _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("td", { domProps: { "innerHTML": _vm._s(_vm.setDescriptionOfItem(row)) } }), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.getFormatQuantity(row.quantity)) + " "), row.IdLoteSelected != "" ? _c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.listLotGroupSelected(row.IdLoteSelected);
    } } }, [_vm._v(" [Lotes] ")]) : _vm._e()]), _vm.config.enable_weight_in_dispatches && _vm.parentId ? _c("td", { staticClass: "text-end" }, [_vm.parentId ? _c("el-input-number", { staticStyle: { "width": "170px" }, attrs: { "max": 99999999, "min": _vm.min_qty, "precision": 3, "step": 1, "placeholder": "Cantidad" }, model: { value: row.weight, callback: function($$v) {
      _vm.$set(row, "weight", $$v);
    }, expression: "row.weight" } }) : _vm._e()], 1) : _vm.config.enable_weight_in_dispatches ? _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(_vm.getFormatWeight(row.weight)) + " ")]) : _vm._e(), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  })], 2), _c("tfoot", [_vm.config.enabled_price_items_dispatch ? [_c("tr", [_c("td", { staticClass: "text-end d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()])]), _c("td", { staticClass: "d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("div", { staticClass: "row" }, [_vm.showLotsGroup || _vm.showSeries ? [_c("div", { staticClass: "col-10" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.items }, attrs: { "id": "custom-select" } }, [_c("div", { staticClass: "d-flex align-items-stretch gap-1" }, [_c("el-input", { staticClass: "flex-grow-1", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectItem", staticClass: "w-100", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "popper-class": "el-select-items", "filterable": "", "remote": "" }, on: { "change": _vm.onChangeItem }, slot: "prepend", model: { value: _vm.current_item, callback: function($$v) {
    _vm.current_item = $$v;
  }, expression: "current_item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "ri-search-line" })])], 1)], 1), _vm.canEditNameProduct ? _c("replace-name-pencil", { attrs: { "disabled": !_vm.current_item, "label": _vm.replaceNameLabel }, model: { value: _vm.draft_name_product_pdf, callback: function($$v) {
    _vm.draft_name_product_pdf = $$v;
  }, expression: "draft_name_product_pdf" } }) : _vm._e()], 1), _vm.errors.items ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()]), _vm.item ? [_vm.showLotsGroup ? _c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar lote] ")])]) : _vm._e()] : _vm._e(), _vm.item ? [_vm.showSeries ? _c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar series] ")])]) : _vm._e()] : _vm._e()], 2)] : [_c("div", { staticClass: "col-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.items }, attrs: { "id": "custom-select" } }, [_c("div", { staticClass: "d-flex align-items-stretch gap-1" }, [_c("el-input", { staticClass: "flex-grow-1", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectItem", staticClass: "w-100", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "popper-class": "el-select-items", "filterable": "", "remote": "" }, on: { "change": _vm.onChangeItem }, slot: "prepend", model: { value: _vm.current_item, callback: function($$v) {
    _vm.current_item = $$v;
  }, expression: "current_item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1)], 1), _vm.canEditNameProduct ? _c("replace-name-pencil", { attrs: { "disabled": !_vm.current_item, "label": _vm.replaceNameLabel }, model: { value: _vm.draft_name_product_pdf, callback: function($$v) {
    _vm.draft_name_product_pdf = $$v;
  }, expression: "draft_name_product_pdf" } }) : _vm._e()], 1), _vm.errors.items ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()])]), _c("div", { staticClass: "col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("el-input-number", { attrs: { "max": 99999999, "min": _vm.min_qty, "precision": 4, "step": 1, "placeholder": "Cantidad" }, on: { "input": function($event) {
    return _vm.calculateTotal(false);
  } }, model: { value: _vm.quantity, callback: function($$v) {
    _vm.quantity = $$v;
  }, expression: "quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)])]], 2)]), _c("td", { staticClass: "text-end d-none d-md-table-cell" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.price } }, [_c("el-input", { attrs: { "placeholder": "Precio" }, on: { "input": function($event) {
    return _vm.calculateTotal(false);
  } }, model: { value: _vm.price, callback: function($$v) {
    _vm.price = $$v;
  }, expression: "price" } }), _vm.errors.price ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.price[0]) } }) : _vm._e()], 1)])]), _c("td", { staticClass: "text-end d-none d-md-table-cell" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total } }, [_c("el-input", { attrs: { "placeholder": "Total" }, on: { "input": function($event) {
    return _vm.calculateTotal(true);
  } }, model: { value: _vm.total, callback: function($$v) {
    _vm.total = $$v;
  }, expression: "total" } }), _vm.errors.total ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.total[0]) } }) : _vm._e()], 1)])]), _c("td", { staticClass: "text-end d-none d-md-table-cell" }, [_c("el-button", { staticStyle: { "width": "100%" }, attrs: { "type": "primary" }, on: { "click": _vm.addAItemInRow } }, [_vm._v("Agregar ")])], 1)])] : [_c("tr", [_c("td", { staticClass: "text-end d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()])]), _c("td", { staticClass: "d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.items }, attrs: { "id": "custom-select" } }, [_c("div", { staticClass: "d-flex align-items-stretch gap-1" }, [_c("el-input", { staticClass: "flex-grow-1", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectItem", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "popper-class": "el-select-items", "filterable": "", "remote": "" }, on: { "change": _vm.onChangeItem }, slot: "prepend", model: { value: _vm.current_item, callback: function($$v) {
    _vm.current_item = $$v;
  }, expression: "current_item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1)], 1), _vm.canEditNameProduct ? _c("replace-name-pencil", { attrs: { "disabled": !_vm.current_item, "label": _vm.replaceNameLabel }, model: { value: _vm.draft_name_product_pdf, callback: function($$v) {
    _vm.draft_name_product_pdf = $$v;
  }, expression: "draft_name_product_pdf" } }) : _vm._e()], 1), _vm.errors.items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()])]), _c("div", { staticClass: "col-5" }, [_vm.showSeries ? [_c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar series] ")])])] : _vm.showLotsGroup ? [_c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar lote] ")])])] : [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("el-input-number", { attrs: { "max": 99999999, "min": _vm.min_qty, "precision": 4, "step": 1, "placeholder": "Cantidad" }, on: { "input": function($event) {
    return _vm.calculateTotal(false);
  } }, model: { value: _vm.quantity, callback: function($$v) {
    _vm.quantity = $$v;
  }, expression: "quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]], 2)])]), _c("td", { staticClass: "text-end d-none d-md-table-cell" }, [_c("el-button", { staticClass: "mt-1", staticStyle: { "width": "100%" }, attrs: { "type": "primary" }, on: { "click": _vm.addAItemInRow } }, [_vm._v("Agregar ")])], 1)])], _c("tr", [_c("td", { staticClass: "text-center d-md-none", attrs: { "colspan": "5" } }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItems = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])], 2)])])]), _c("div", { staticClass: "col-lg-12" }), _c("div", { staticClass: "form-actions mt-4 footer-card-default gap-2 d-flex flex-column flex-md-row justify-content-center justify-content-md-between align-items-stretch align-items-md-center" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Generar ")]) : _vm._e()], 1)], 2)])]), _c("person-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewPerson, "input_person": _vm.personFormInput, "is_dispatch": true, "type": "customers" }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("driver-form", { attrs: { "showDialog": _vm.showDialogDriverForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogDriverForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDriverForm = $event;
  }, "success": _vm.successDriver } }), _c("dispatcher-form", { attrs: { "showDialog": _vm.showDialogDispatcherForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogDispatcherForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDispatcherForm = $event;
  }, "success": _vm.successDispatcher } }), _c("transport-form", { attrs: { "showDialog": _vm.showDialogTransportForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogTransportForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogTransportForm = $event;
  }, "success": _vm.successTransport } }), _c("origin-address-form", { attrs: { "showDialog": _vm.showDialogOriginAddressForm, "establishmentId": _vm.form.establishment_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogOriginAddressForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOriginAddressForm = $event;
  }, "success": _vm.successOriginAddress } }), _c("delivery-address-form", { attrs: { "showDialog": _vm.showDialogDeliveryAddressForm, "title": "Nuevo punto de llegada", "person-id": _vm.form.customer_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogDeliveryAddressForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDeliveryAddressForm = $event;
  }, "success": _vm.successDeliveryAddress } }), _c("items", { attrs: { "showWeightInput": _vm.config.enable_weight_in_dispatches && true, "dialogVisible": _vm.showDialogAddItems }, on: { "update:dialogVisible": function($event) {
    _vm.showDialogAddItems = $event;
  }, "update:dialog-visible": function($event) {
    _vm.showDialogAddItems = $event;
  }, "addItem": _vm.addItem } }), _c("dispatch-finish", { attrs: { "recordId": _vm.recordId, "showClose": false, "send-sunat": _vm.send_sunat, "showDialog": _vm.showDialogFinish }, on: { "update:showDialog": function($event) {
    _vm.showDialogFinish = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogFinish = $event;
  } } }), _c("item-form", { attrs: { "external": true, "showDialog": _vm.showDialogNewItem }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewItem = $event;
  } } }), _vm.item ? _c("lots-group", { attrs: { "lotsGroup": _vm.item.lots_group, "quantity": _vm.quantity, "showDialog": _vm.showDialogLots }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } }) : _vm._e(), _c("warehouses-detail", { attrs: { "showDialog": _vm.showWarehousesDetail, "warehouses": _vm.warehousesDetail }, on: { "update:showDialog": function($event) {
    _vm.showWarehousesDetail = $event;
  }, "update:show-dialog": function($event) {
    _vm.showWarehousesDetail = $event;
  } } }), _c("select-lots-form", { attrs: { "showDialog": _vm.showDialogSelectLots, "documentItemId": null, "itemId": _vm.item.id, "lots": _vm.lots, "quantity": _vm.quantity }, on: { "update:showDialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("list-lots-group", { attrs: { "showDialog": _vm.showDialogLotsGroupSelected, "lotsGroupSelected": _vm.lotsGroupSelected }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroupSelected = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroupSelected = $event;
  } } }), _c("DialogReferenceDocument", { attrs: { "dispatch_type_id": "09", "document_data": _vm.parentId ? _vm.document.document_data : {}, "showDialog": _vm.showDialogReferenceDocumentForm, "supplierData": _vm.supplier_data }, on: { "update:showDialog": function($event) {
    _vm.showDialogReferenceDocumentForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogReferenceDocumentForm = $event;
  }, "addReferenceDocument": _vm.addReferenceDocument } }), _c("BuyerComp", { attrs: { "identity_document_types": _vm.identityDocumentTypes, "showDialog": _vm.showDialogBuyerForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogBuyerForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogBuyerForm = $event;
  }, "addBuyer": _vm.addBuyer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nueva Guía de Remisión ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Sucursal"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Fecha de emisión"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Fecha de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v(" Cliente"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Modo de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Motivo de traslado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo documento relacionado"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Unidad de medida"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Peso total"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Fecha de entrega al transporte"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Tipo de Documento")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Número")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Proveedor")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("RUC")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-3" }, [_c("h4", { staticClass: "mb-0" }, [_vm._v("Datos modo de traslado")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número de placa"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Conductor")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Licencia")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Vehículo")]), _c("th", [_vm._v("Placa")]), _c("th", [_vm._v("Modelo")]), _c("th", { staticClass: "text-center" }, [_vm._v("Marca")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("tr", [_c("th", { staticStyle: { "min-width": "70px" } }, [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Unidad")]), _c("th", { staticClass: "font-weight-bold", staticStyle: { "min-width": "200px" } }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end font-weight-bold" }, [_vm._v("Precio")]), _c("th", { staticClass: "text-end font-weight-bold", staticStyle: { "min-width": "100px" } }, [_vm._v("Total")]), _c("th")]);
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
const create = __component__.exports;
export {
  create as default
};
