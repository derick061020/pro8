import PersonForm from "./form-c3726be5.js";
import Items from "./items-aca95e29.js";
import { I as ItemsForm } from "./form-defc7ac1.js";
import { L as LotsGroup, D as DispatchFinish, W as WarehousesDetail, R as ReceiverAddressForm, S as SelectLotsForm, a as ListLotsGroup, b as DialogReferenceDocument, c as ReplaceNamePencil } from "./ReplaceNamePencil-288ef37b.js";
import { D as DriverForm } from "./form-384edd0f.js";
import { T as TransportForm } from "./form-9a0d9c48.js";
import { s as serviceNumber, k as setDefaultSeriesByMultipleDocumentTypes } from "./functions-36dc29db.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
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
  name: "DispatchPersonForm",
  mixins: [serviceNumber],
  props: [
    "showDialog",
    "title"
  ],
  data() {
    return {
      loading_submit: false,
      titleDialog: "",
      resource: "dispatch_persons",
      api_service_token: false,
      errors: {},
      form: {},
      identity_document_types: [],
      locations: []
    };
  },
  async created() {
    await this.initForm();
  },
  computed: {
    maxLength: function() {
      if (this.form.identity_document_type_id === "6") {
        return 11;
      }
      if (this.form.identity_document_type_id === "1") {
        return 8;
      }
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        type: "customers",
        country_id: "PE",
        identity_document_type_id: "6",
        number: "",
        name: null,
        location_id: null,
        address: null,
        condition: null,
        state: null
      };
    },
    async create() {
      this.titleDialog = this.title;
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.identity_document_types = response.data.identity_document_types;
        this.locations = response.data.locations;
      });
    },
    validateDigits() {
      const pattern_number = new RegExp("^[0-9]+$", "i");
      if (this.form.identity_document_type_id === "6") {
        if (this.form.number.length !== 11) {
          return {
            success: false,
            message: `El campo número debe tener 11 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (this.form.identity_document_type_id === "1") {
        if (this.form.number.length !== 8) {
          return {
            success: false,
            message: `El campo número debe tener 8 dígitos.`
          };
        }
        if (!pattern_number.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número debe contener solo números`
          };
        }
      }
      if (["4", "7", "0"].includes(this.form.identity_document_type_id)) {
        const pattern = new RegExp("^[A-Z0-9-]+$", "i");
        if (!pattern.test(this.form.number)) {
          return {
            success: false,
            message: `El campo número no cumple con el formato establecido`
          };
        }
      }
      return {
        success: true
      };
    },
    async submit() {
      let val_digits = await this.validateDigits();
      if (!val_digits.success) {
        return this.$message.error(val_digits.message);
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$emit("success", response.data.data);
          this.clickClose();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    searchNumber(data) {
      this.form.name = data.name;
      this.form.location_id = data.location_id;
      this.form.address = data.address;
      this.form.condition = data.condition;
      this.form.state = data.state;
    },
    clickClose() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": true }, on: { "close": _vm.clickClose, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.identity_document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type_id", $$v);
  }, expression: "form.identity_document_type_id" } }, _vm._l(_vm.identity_document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.identity_document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.identity_document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección")]), _c("el-input", { model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } }), _vm.errors.address ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.location_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Ubigeo")]), _c("el-cascader", { attrs: { "options": _vm.locations, "filterable": "" }, model: { value: _vm.form.location_id, callback: function($$v) {
    _vm.$set(_vm.form, "location_id", $$v);
  }, expression: "form.location_id" } }), _vm.errors.location_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.location_id[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClose.apply(null, arguments);
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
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
const ReceiverForm = __component__$1.exports;
const _sfc_main = {
  props: [
    "parentTable",
    "parentId",
    "document",
    "documentItems",
    "order_form_id",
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
    TransportForm,
    SenderForm: ReceiverForm,
    ReceiverForm,
    SenderAddressForm: ReceiverAddressForm,
    ReceiverAddressForm,
    SelectLotsForm,
    ListLotsGroup,
    DialogReferenceDocument,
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
    existReferenceDocuments() {
      return this.form.reference_documents.length > 0;
    }
  },
  data() {
    return {
      showDialogReferenceDocumentForm: false,
      can_add_new_product: false,
      showDialogNewItem: false,
      showDialogAddItems: false,
      showDialogFinish: false,
      showDialogSenderForm: false,
      showDialogReceiverForm: false,
      showDialogSenderAddressForm: false,
      showDialogReceiverAddressForm: false,
      showDialogDriverForm: false,
      showDialogTransportForm: false,
      IdLoteSelected: false,
      showDialogLots: false,
      min_qty: 1e-4,
      input_person: {},
      identityDocumentTypes: [],
      related_document_types: [],
      resource: "dispatch_carrier",
      loading_submit: false,
      establishments: [],
      drivers: [],
      loading_search_driver: false,
      driver: null,
      countries: [],
      seriesAll: [],
      unitTypes: [],
      all_customers: [],
      loading_search: false,
      search_item_by_barcode: false,
      customers: [],
      code: null,
      locations: [],
      series: [],
      current_item: null,
      quantity: 1,
      draft_name_product_pdf: "",
      errors: {},
      form: {},
      recordId: null,
      company: {},
      customerAddresses: [],
      showWarehousesDetail: false,
      warehousesDetail: [],
      transports: [],
      loading_search_transport: false,
      send_sunat: false,
      senders: [],
      sender_addresses: [],
      receivers: [],
      receiver_addresses: [],
      selectedTransport: null,
      selectedTransports: [],
      selectedDriver: null,
      selectedDrivers: [],
      has_payer: false,
      showDialogSelectLots: false,
      lots: [],
      showDialogLotsGroupSelected: false,
      lotsGroupSelected: [],
      supplier_data: {},
      // Fecha de emisión puesta sola (no elegida por el usuario).
      autoIssueDate: null
    };
  },
  created() {
    this.initForm();
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.canCreateProduct();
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
      this.related_document_types = response.data.related_document_types;
      this.establishments = response.data.establishments;
      this.unitTypes = response.data.unitTypes;
      this.all_customers = [];
      this.countries = response.data.countries;
      this.locations = response.data.locations;
      this.seriesAll = response.data.series;
      this.drivers = response.data.drivers;
      this.transports = response.data.transports;
      if (itemsFromSummary) {
        this.onLoadItemsFromSummary(response.data.itemsFromSummary, JSON.parse(itemsFromSummary));
      }
    });
    if (this.parentId) {
      this.form = Object.assign({}, this.form, this.document);
      this.autoIssueDate = setFreshDispatchDates(this.form);
      this.form.document_type_id = "31";
      if (this.parentTable !== "dispatch") {
        this.form.receiver_id = this.document.customer_id;
        this.receivers = [{
          id: this.document.customer_id,
          description: `${this.document.customer_number} - ${this.document.customer_name}`,
          name: this.document.customer_name,
          number: this.document.customer_number,
          identity_document_type_id: this.document.customer_identity_document_type_id,
          identity_document_type_description: this.document.customer_identity_document_type_description
        }];
        let document_type_description = "Cotización";
        if (this.document.reference_document_type_id) {
          document_type_description = this.document.reference_document_type_id === "01" ? "Factura" : this.document.reference_document_type_id === "03" ? "Boleta" : "Cotización";
        }
        this.form.reference_documents.push({
          document_type_id: this.document.reference_document_type_id || "COT",
          document_type: {
            id: this.document.reference_document_type_id || "COT",
            description: document_type_description
          },
          number: this.document.reference_number,
          customer: this.document.customer_name
        });
        await this.changeReceiver();
      } else {
        await this.reloadDataCustomers(this.form.customer_id);
        await this.getDeliveryAddresses(this.form.customer_id);
      }
    } else {
      await this.searchRemoteSenders("");
      await this.searchRemoteReceivers("");
      if (this.establishments.length > 0) {
        if (this.config.establishment && this.config.establishment.id) {
          this.form.establishment_id = this.config.establishment.id;
        } else {
          this.form.establishment_id = _.head(this.establishments).id;
        }
      }
    }
    await this.changeEstablishment();
    this.setDefaults();
    if (this.form.establishment_id) {
      const establishment = this.establishments.find((e) => e.id === this.form.establishment_id);
      if (establishment && establishment.customer_id) {
        this.form.sender_id = establishment.customer_id;
        await this.searchRemoteSenders("");
        await this.changeSender();
      }
    }
    this.$eventHub.$on("reloadDataPersons", (customer_id) => {
      this.reloadDataCustomers(customer_id);
    });
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
  },
  methods: {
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
        document_type_id: "31",
        series: null,
        number: "#",
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        date_of_shipping: moment().format("YYYY-MM-DD"),
        customer_id,
        observations: "",
        transshipment_indicator: false,
        port_code: null,
        unit_type_id: "KGM",
        total_weight: 1,
        packages_number: 1,
        container_number: null,
        driver_id: null,
        driver: {},
        transport_id: null,
        transport: {},
        items: [],
        reference_order_form_id: null,
        // license_plate: null,
        secondary_license_plates: {
          semitrailer: null
        },
        related: {},
        order_form_external: null,
        terms_condition: null,
        sender_id: null,
        sender_data: {},
        sender_address_id: null,
        sender_address_data: {},
        receiver_id: null,
        receiver_data: {},
        receiver_address_id: null,
        receiver_address_data: {},
        secondary_transports: null,
        secondary_drivers: null,
        reference_documents: [],
        payer: {
          identity_document_type_id: null,
          identity_document_type_description: null,
          number: null,
          name: null,
          description: null
        }
      };
      this.autoIssueDate = resyncAutoDispatchDates(this.form, this.form.date_of_issue);
    },
    setDefaults() {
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
    clickWarehouseDetail() {
      if (!this.current_item) {
        return this.$message.error("Seleccione un producto");
      }
      const item = _.find(this.items, { "id": this.current_item });
      this.warehousesDetail = item.warehouses;
      this.showWarehousesDetail = true;
    },
    getFormatQuantity(quantity) {
      return _.round(quantity, 4);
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
    },
    clickLotGroup() {
      this.showDialogLots = true;
    },
    listLotGroupSelected(lotsGroupSelected) {
      this.showDialogLotsGroupSelected = true;
      this.lotsGroupSelected = lotsGroupSelected;
    },
    async clickSelectLots() {
      this.showDialogSelectLots = true;
    },
    addRowSelectLot(lots) {
      this.lots = lots;
      this.quantity = lots.length;
      this.calculateTotal(false);
    },
    async searchRemoteItems(input) {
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
      const item = this.items.find((it) => it.id == this.current_item);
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
    async changeEstablishment() {
      if (this.form.establishment_id) {
        this.series = _.filter(this.seriesAll, {
          "establishment_id": this.form.establishment_id,
          "document_type_id": this.form.document_type_id
        });
        const serieExists = this.series.find((s) => s.number === this.form.series);
        if (!serieExists) {
          this.form.series = null;
          if (this.config.user && this.config.user.serie) {
            const defaultSeries = this.series.find((s) => s.number === this.config.user.serie);
            if (defaultSeries) {
              this.form.series = defaultSeries.number;
            } else {
              this.setDefaultSeries();
            }
          } else {
            this.setDefaultSeries();
          }
        }
      }
    },
    addItem(form) {
      let it = form.item;
      form.quantity;
      const name_product_pdf = (form.name_product_pdf || it.name_product_pdf || "").trim();
      let exist = this.form.items.find(
        (item) => item.id == it.id && (item.name_product_pdf || "").trim() === name_product_pdf
      );
      let attributes = null;
      if (it.attributes) {
        attributes = it.attributes;
        this.incrementValueAttr(form);
      }
      if (exist) {
        exist.quantity = it.lots_enabled || it.series_enabled ? form.quantity : exist.quantity + form.quantity;
        if (it.lots_enabled) {
          Object.assign(exist, {
            IdLoteSelected: it.IdLoteSelected
          });
        } else if (it.series_enabled) {
          Object.assign(exist, {
            lots: it.lots
          });
        }
        return;
      }
      let lot_group = null;
      if (it.IdLoteSelected) {
        lot_group = it.lots_group.find((l) => l.id == it.IdLoteSelected);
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
        lot_group: lot_group || null,
        lots: it.lots || null,
        name_product_pdf
      });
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
    },
    async submit() {
      if (this.config.affect_all_documents) {
        this.form.terms_condition = this.config.terms_condition_sale;
      }
      if (this.selectedDrivers.length > 0) {
        this.form.driver_id = _.head(this.selectedDrivers).id;
      }
      if (this.selectedTransports.length > 0) {
        this.form.transport_id = _.head(this.selectedTransports).id;
      }
      if (!this.form.sender_id) {
        return this.$message.error("El remitente es requerido");
      }
      if (!this.form.receiver_id) {
        return this.$message.error("El destinatario es requerido");
      }
      if (!this.form.driver_id) {
        return this.$message.error("El conductor es requerido");
      }
      if (!this.form.transport_id) {
        return this.$message.error("El vehículo es requerido");
      }
      const validateQuantity = await this.verifyQuantityItems();
      if (!validateQuantity.validate) {
        return this.$message.error("Los productos no pueden tener cantidad 0.");
      }
      this.form.driver = _.find(this.drivers, { "id": this.form.driver_id });
      this.form.transport = _.find(this.transports, { "id": this.form.transport_id });
      this.form.sender_data = _.find(this.senders, { "id": this.form.sender_id });
      this.form.receiver_data = _.find(this.receivers, { "id": this.form.receiver_id });
      this.form.sender_address_data = _.find(this.sender_addresses, { "id": this.form.sender_address_id });
      this.form.receiver_address_data = _.find(this.receiver_addresses, { "id": this.form.receiver_address_id });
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
      if (!this.has_payer) {
        this.form.payer = {};
      }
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
        this.loading_submit = false;
      });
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
    async successTransport(id) {
      this.form.transport_id = id;
      await this.$http.get(`/transports/get_options`).then((response) => {
        this.transports = response.data;
      });
    },
    async reloadDataSenders(customer_id) {
      await this.$http.get(`/documents/search/customer/${customer_id}`).then((response) => {
        this.senders = response.data.senders;
      });
    },
    async reloadDataReceivers(customer_id) {
      await this.$http.get(`/documents/search/customer/${customer_id}`).then((response) => {
        this.receivers = response.data.receivers;
      });
    },
    async changeSender() {
      this.form.sender_address_id = null;
      this.sender_addresses = [];
      await this.getSenderAddresses(this.form.sender_id);
      if (this.sender_addresses.length > 0) {
        this.form.sender_address_id = _.head(this.sender_addresses).id;
      }
      if (this.senders.length > 0) {
        let sender = this.senders.find((e) => e.id === this.form.sender_id);
        if (sender) {
          if (sender.identity_document_type_id == "6") {
            this.supplier_data = {
              identity_document_type_id: sender.identity_document_type_id,
              number: sender.number,
              name: sender.name
            };
          } else {
            this.supplier_data = {};
          }
        }
      }
    },
    async changeReceiver() {
      this.form.receiver_address_id = null;
      await this.getReceiverAddresses(this.form.receiver_id);
      if (this.receiver_addresses.length > 0) {
        this.form.receiver_address_id = _.head(this.receiver_addresses).id;
      }
    },
    async successSender(data) {
      this.form.sender_id = data["person_id"];
      await this.$http.get(`/dispatch_persons/get_options`).then((response) => {
        this.senders = response.data;
      });
      await this.successSenderAddress(data["address_id"]);
      await this.changeSender();
    },
    async successReceiver(data) {
      this.form.receiver_id = data["person_id"];
      await this.$http.get(`/dispatch_persons/get_options`).then((response) => {
        this.receivers = response.data;
      });
      await this.successReceiverAddress(data["address_id"]);
      await this.changeReceiver();
    },
    async successSenderAddress(id) {
      this.form.sender_address_id = id;
      await this.getSenderAddresses(this.form.sender_id);
    },
    async successReceiverAddress(id) {
      this.form.receiver_address_id = id;
      await this.getReceiverAddresses(this.form.receiver_id);
    },
    async getSenderAddresses(sender_id) {
      await this.$http.get(`/dispatch_addresses/get_by_person/${sender_id}`).then((response) => {
        this.sender_addresses = response.data.filter((address) => !address.has_consigned);
      });
    },
    async getReceiverAddresses(receiver_id) {
      await this.$http.get(`/dispatch_addresses/get_by_person/${receiver_id}`).then((response) => {
        this.receiver_addresses = response.data.filter((address) => !address.has_consigned);
      });
    },
    async searchRemoteSenders(input) {
      this.loading_search = true;
      await this.$http.post(`/dispatch_persons/get_filter_options`, {
        "input": input
      }).then((response) => {
        this.senders = response.data;
      });
      this.loading_search = false;
    },
    async searchRemoteReceivers(input) {
      this.loading_search = true;
      await this.$http.post(`/dispatch_persons/get_filter_options`, {
        "input": input
      }).then((response) => {
        this.receivers = response.data;
      });
      this.loading_search = false;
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
    clickClose() {
      location.href = "/dispatch_carrier";
    },
    addVehicle() {
      if (this.selectedTransport && !this.selectedTransports.includes(this.selectedTransport)) {
        this.selectedTransports.push(this.selectedTransport);
        this.selectedTransport = null;
      }
    },
    removeVehicle(index) {
      this.selectedTransports.splice(index, 1);
    },
    addDriver() {
      if (this.selectedDriver && !this.selectedDrivers.includes(this.selectedDriver)) {
        this.selectedDrivers.push(this.selectedDriver);
        this.selectedDriver = null;
      }
    },
    removeDriver(index) {
      this.selectedDrivers.splice(index, 1);
    },
    changeDocumentTypeDescriptionPayer() {
      let document_type = _.find(this.identityDocumentTypes, { "id": this.form.payer.identity_document_type_id });
      this.form.payer.identity_document_type_description = document_type.description;
    },
    changeDocumentTypePayer() {
      if (this.form.payer.description == "Remitente") {
        this.form.sender_data = _.find(this.senders, { "id": this.form.sender_id });
        this.form.payer.identity_document_type_id = this.form.sender_data.identity_document_type_id;
        this.form.payer.identity_document_type_description = this.form.sender_data.identity_document_type_description;
        this.form.payer.name = this.form.sender_data.name;
        this.form.payer.number = this.form.sender_data.number;
      } else {
        this.form.payer.identity_document_type_id = null;
        this.form.payer.identity_document_type_description = null;
        this.form.payer.name = null;
        this.form.payer.number = null;
      }
    },
    searchPayer(data) {
      this.form.payer.name = data.name;
    },
    setDefaultSeries() {
      if (this.series.length > 0) {
        const defaultSeries = this.series.find((s) => s.is_default === true);
        this.form.series = defaultSeries ? defaultSeries.number : this.series[0].number;
      } else {
        this.form.series = null;
      }
    }
  },
  watch: {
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
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dispatch_carrier" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0 pt-2 pt-md-0" }, [_c("div", { staticClass: "invoice p-3 invoice-dispatch" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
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
  }, expression: "form.date_of_shipping" } }), _vm.errors.date_of_shipping ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_shipping[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.unit_type_id } }, [_vm._m(5), _c("el-select", { model: { value: _vm.form.unit_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "unit_type_id", $$v);
  }, expression: "form.unit_type_id" } }, _vm._l(_vm.unitTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.unit_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.unit_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_weight } }, [_vm._m(6), _c("el-input-number", { attrs: { "max": 9999999999, "min": 0, "precision": 3, "step": 1 }, model: { value: _vm.form.total_weight, callback: function($$v) {
    _vm.$set(_vm.form, "total_weight", $$v);
  }, expression: "form.total_weight" } }), _vm.errors.total_weight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_weight[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.observations } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "rows": 3, "maxlength": "250", "placeholder": "Observaciones...", "type": "textarea" }, model: { value: _vm.form.observations, callback: function($$v) {
    _vm.$set(_vm.form, "observations", $$v);
  }, expression: "form.observations" } }), _vm.errors.observations ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.observations[0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("button", { staticClass: "btn btn-sm btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openDialogReferenceDocument();
  } } }, [_vm._v(" Documento relacionado ")])]), _vm.form.reference_documents.length > 0 ? _c("div", { staticClass: "col-12 mt-2" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(7), _c("tbody", _vm._l(_vm.form.reference_documents, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.document_type.description))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.customer))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveReferenceDocument(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e()]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sender_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Remitente"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogSenderForm = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteSenders, "filterable": "", "placeholder": "Escriba el nombre o número de documento del remitente", "remote": "" }, on: { "change": _vm.changeSender }, model: { value: _vm.form.sender_id, callback: function($$v) {
    _vm.$set(_vm.form, "sender_id", $$v);
  }, expression: "form.sender_id" } }, _vm._l(_vm.senders, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.sender_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sender_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sender_address_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Punto de partida"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _vm.form.sender_id ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogSenderAddressForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _c("el-select", { attrs: { "placeholder": "Seleccionar punto de partida" }, model: { value: _vm.form.sender_address_id, callback: function($$v) {
    _vm.$set(_vm.form, "sender_address_id", $$v);
  }, expression: "form.sender_address_id" } }, _vm._l(_vm.sender_addresses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.address, "value": option.id } });
  }), 1), _vm.errors.sender_address_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sender_address_id[0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.receiver_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Destinatario"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogReceiverForm = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { attrs: { "loading": _vm.loading_search, "remote-method": _vm.searchRemoteReceivers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del destinatario", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeReceiver }, model: { value: _vm.form.receiver_id, callback: function($$v) {
    _vm.$set(_vm.form, "receiver_id", $$v);
  }, expression: "form.receiver_id" } }, _vm._l(_vm.receivers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.receiver_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.receiver_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.receiver_address_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Punto de llegada"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")]), _vm.form.receiver_id ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogReceiverAddressForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _c("el-select", { attrs: { "placeholder": "Seleccionar punto de llegada" }, model: { value: _vm.form.receiver_address_id, callback: function($$v) {
    _vm.$set(_vm.form, "receiver_address_id", $$v);
  }, expression: "form.receiver_address_id" } }, _vm._l(_vm.receiver_addresses, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.address, "value": option.id } });
  }), 1), _vm.errors.receiver_address_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.receiver_address_id[0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.transport_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Datos del vehículo "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogTransportForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()]), _vm.selectedTransports.length ? _c("div", { staticClass: "transfer-data-table mb-1" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(8), _c("tbody", _vm._l(_vm.selectedTransports, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index === 0 ? "Principal" : "Secundario"))]), _c("td", [_vm._v(_vm._s(row.plate_number))]), _c("td", [_vm._v(_vm._s(row.model))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.brand))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeVehicle(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar vehículo", "disabled": _vm.selectedTransports.length >= 3, "remote-method": _vm.searchRemoteTransports, "loading": _vm.loading_search_transport, "filterable": "", "remote": "" }, on: { "change": _vm.addVehicle }, model: { value: _vm.selectedTransport, callback: function($$v) {
    _vm.selectedTransport = $$v;
  }, expression: "selectedTransport" } }, _vm._l(_vm.transports, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.plate_number + " - " + option.model + " - " + option.brand, "value": option } });
  }), 1), _vm.errors.transport_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.transport_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-12 col-md-7 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Datos del conductor "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogDriverForm = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e(), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.driver_id } }, [_vm.selectedDrivers.length ? _c("div", { staticClass: "transfer-data-table mb-1" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(9), _c("tbody", _vm._l(_vm.selectedDrivers, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index === 0 ? "Principal" : "Secundario"))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.license))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeDriver(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])]) : _vm._e(), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar conductor", "disabled": _vm.selectedDrivers.length >= 3, "remote-method": _vm.searchRemoteDrivers, "loading": _vm.loading_search_driver, "filterable": "", "remote": "" }, on: { "change": _vm.addDriver }, model: { value: _vm.selectedDriver, callback: function($$v) {
    _vm.selectedDriver = $$v;
  }, expression: "selectedDriver" } }, _vm._l(_vm.drivers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number + " - " + option.name + " - " + option.license, "value": option } });
  }), 1), _vm.errors.dispacher ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dispacher[0]) } }) : _vm._e()], 1)])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-comtrol" }, [_c("el-checkbox", { model: { value: _vm.has_payer, callback: function($$v) {
    _vm.has_payer = $$v;
  }, expression: "has_payer" } }, [_vm._v(" Agregar pagador de flete ")])], 1)])]), _vm.has_payer ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_vm._m(10), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeDocumentTypePayer }, model: { value: _vm.form.payer.description, callback: function($$v) {
    _vm.$set(_vm.form.payer, "description", $$v);
  }, expression: "form.payer.description" } }, [_c("el-option", { key: "Subcontratador", attrs: { "value": "Subcontratador", "label": "Subcontratador" } }), _c("el-option", { key: "Remitente", attrs: { "value": "Remitente", "label": "Remitente" } }), _c("el-option", { key: "Otro", attrs: { "value": "Otro", "label": "Otro(Tercero)" } })], 1)], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_vm._m(11), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changeDocumentTypeDescriptionPayer }, model: { value: _vm.form.payer.identity_document_type_id, callback: function($$v) {
    _vm.$set(_vm.form.payer, "identity_document_type_id", $$v);
  }, expression: "form.payer.identity_document_type_id" } }, [_vm.form.payer.description == "Subcontratador" ? [_c("el-option", { key: "6", attrs: { "value": "6", "label": "RUC" } })] : _vm._l(_vm.identityDocumentTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  })], 2)], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_vm._m(12), _c("x-input-service", { attrs: { "identity_document_type_id": _vm.form.payer.identity_document_type_id }, on: { "search": _vm.searchPayer }, model: { value: _vm.form.payer.number, callback: function($$v) {
    _vm.$set(_vm.form.payer, "number", $$v);
  }, expression: "form.payer.number" } })], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_vm._m(13), _c("el-input", { attrs: { "maxlength": 100, "placeholder": "Nombre y/o razón social..." }, model: { value: _vm.form.payer.name, callback: function($$v) {
    _vm.$set(_vm.form.payer, "name", $$v);
  }, expression: "form.payer.name" } })], 1)])])] : _vm._e(), _c("hr"), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(14), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.unit_type_label || row.unit_type_id))]), _c("td", { domProps: { "innerHTML": _vm._s(_vm.setDescriptionOfItem(row)) } }), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.getFormatQuantity(row.quantity)) + " "), row.IdLoteSelected != "" ? _c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.listLotGroupSelected(row.IdLoteSelected);
    } } }, [_vm._v(" [Lotes] ")]) : _vm._e()]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-end d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Producto "), _vm.can_add_new_product ? _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewItem = true;
  } } }, [_vm._v("[+ Nuevo]")]) : _vm._e()])]), _c("td", { staticClass: "d-none d-md-table-cell", attrs: { "colspan": "2" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.items }, attrs: { "id": "custom-select" } }, [_c("div", { staticClass: "d-flex align-items-stretch gap-1" }, [_c("el-input", { staticClass: "flex-grow-1", attrs: { "id": "custom-input" } }, [_c("el-select", { ref: "selectItem", attrs: { "slot": "prepend", "id": "select-width", "loading": _vm.loading_search, "remote-method": _vm.searchRemoteItems, "popper-class": "el-select-items", "filterable": "", "remote": "" }, on: { "change": _vm.onChangeItem }, slot: "prepend", model: { value: _vm.current_item, callback: function($$v) {
    _vm.current_item = $$v;
  }, expression: "current_item" } }, _vm._l(_vm.items, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
  }), 1), _c("el-tooltip", { staticClass: "item", attrs: { "slot": "append", "content": "Ver Stock del Producto", "effect": "dark", "placement": "bottom" }, slot: "append" }, [_c("el-button", { staticClass: "btn-search-default-carrier btn-search-border w-100 h-100", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickWarehouseDetail();
  } } }, [_c("i", { staticClass: "fa fa-search" })])], 1)], 1), _vm.canEditNameProduct ? _c("replace-name-pencil", { attrs: { "disabled": !_vm.current_item, "label": _vm.replaceNameLabel }, model: { value: _vm.draft_name_product_pdf, callback: function($$v) {
    _vm.draft_name_product_pdf = $$v;
  }, expression: "draft_name_product_pdf" } }) : _vm._e()], 1), _vm.errors.items ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.items[0]) } }) : _vm._e()])]), _c("div", { staticClass: "col-4" }, [_vm.showSeries ? [_c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSelectLots.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar series] ")])])] : _vm.showLotsGroup ? [_c("div", { staticClass: "col-12 mt-2" }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickLotGroup.apply(null, arguments);
  } } }, [_vm._v(" [✔ Seleccionar lote] ")])])] : [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.quantity } }, [_c("el-input-number", { attrs: { "max": 99999999, "min": _vm.min_qty, "precision": 4, "step": 1, "placeholder": "Cantidad" }, model: { value: _vm.quantity, callback: function($$v) {
    _vm.quantity = $$v;
  }, expression: "quantity" } }), _vm.errors.quantity ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity[0]) } }) : _vm._e()], 1)]], 2)])]), _c("td", { staticClass: "text-end d-none d-md-table-cell" }, [_c("el-button", { staticClass: "mt-1", staticStyle: { "width": "100%" }, attrs: { "type": "primary" }, on: { "click": _vm.addAItemInRow } }, [_vm._v("Agregar ")])], 1)]), _c("tr", [_c("td", { staticClass: "text-center d-md-none", attrs: { "colspan": "5" } }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItems = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])])])])]), _c("div", { staticClass: "col-lg-12" }), _c("div", { staticClass: "form-actions mt-4 footer-card-default gap-2 d-flex flex-column flex-md-row justify-content-center justify-content-md-between align-items-stretch align-items-md-center" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClose.apply(null, arguments);
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 || _vm.existReferenceDocuments ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Generar ")]) : _vm._e()], 1)], 2)])]), _c("sender-form", { attrs: { "showDialog": _vm.showDialogSenderForm, "title": "Nuevo Remitente" }, on: { "update:showDialog": function($event) {
    _vm.showDialogSenderForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSenderForm = $event;
  }, "success": _vm.successSender } }), _c("receiver-form", { attrs: { "showDialog": _vm.showDialogReceiverForm, "title": "Nuevo Destinatario" }, on: { "update:showDialog": function($event) {
    _vm.showDialogReceiverForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogReceiverForm = $event;
  }, "success": _vm.successReceiver } }), _c("sender-address-form", { attrs: { "showDialog": _vm.showDialogSenderAddressForm, "person-id": _vm.form.sender_id, "title": "Nuevo punto de partida" }, on: { "update:showDialog": function($event) {
    _vm.showDialogSenderAddressForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSenderAddressForm = $event;
  }, "success": _vm.successSenderAddress } }), _c("receiver-address-form", { attrs: { "showDialog": _vm.showDialogReceiverAddressForm, "title": "Nuevo punto de llegada", "person-id": _vm.form.receiver_id }, on: { "update:showDialog": function($event) {
    _vm.showDialogReceiverAddressForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogReceiverAddressForm = $event;
  }, "success": _vm.successReceiverAddress } }), _c("driver-form", { attrs: { "showDialog": _vm.showDialogDriverForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogDriverForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDriverForm = $event;
  }, "success": _vm.successDriver } }), _c("transport-form", { attrs: { "showDialog": _vm.showDialogTransportForm }, on: { "update:showDialog": function($event) {
    _vm.showDialogTransportForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogTransportForm = $event;
  }, "success": _vm.successTransport } }), _c("items", { attrs: { "showWeightInput": false, "dialogVisible": _vm.showDialogAddItems }, on: { "update:dialogVisible": function($event) {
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
  } } }), _c("DialogReferenceDocument", { attrs: { "dispatch_type_id": "31", "document_data": {}, "showDialog": _vm.showDialogReferenceDocumentForm, "supplierData": _vm.supplier_data }, on: { "update:showDialog": function($event) {
    _vm.showDialogReferenceDocumentForm = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogReferenceDocumentForm = $event;
  }, "addReferenceDocument": _vm.addReferenceDocument } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Nueva G.R. Transportista ")])])]);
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
  return _c("label", { staticClass: "control-label" }, [_vm._v("Unidad de medida"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Peso total"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Tipo de Documento")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Número")]), _c("th", { staticClass: "font-weight-bold" }, [_vm._v("Emisor")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Vehículo")]), _c("th", [_vm._v("Placa")]), _c("th", [_vm._v("Modelo")]), _c("th", { staticClass: "text-center" }, [_vm._v("Marca")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Conductor")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Licencia")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Pagador del flete"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo Doc. Identidad"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Nombre y/o razón social"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticStyle: { "min-width": "70px" } }, [_vm._v("#")]), _c("th", { staticClass: "font-weight-bold", staticStyle: { "min-width": "100px" } }, [_vm._v("Unidad")]), _c("th", { staticClass: "font-weight-bold", staticStyle: { "min-width": "200px" } }, [_vm._v("Descripción")]), _c("th", { staticClass: "text-end font-weight-bold", staticStyle: { "min-width": "100px" } }, [_vm._v("Cantidad")]), _c("th", { staticStyle: { "min-width": "100px" } })])]);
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
const Form = __component__.exports;
export {
  Form as default
};
