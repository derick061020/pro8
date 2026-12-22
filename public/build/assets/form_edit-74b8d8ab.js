import { p as paymentOrigins } from "./payment-destinations-2d4c05f4.js";
import { P as PurchaseFormItem } from "./item-cc8ee50f.js";
import PersonForm from "./form-c3726be5.js";
import { P as PurchaseOptions } from "./options-a45652f6.js";
import { f as functions, e as exchangeRate, j as fnPaymentsFee } from "./functions-36dc29db.js";
import { s as showNamePdfOfDescription, f as fillMissingItemUnitPrice, c as calculateRowItem, a as getRowsWithInvalidUnitValue } from "./functions-fb58c2e1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./payment-destinations-65fab7a6.js";
import "./form-defc7ac1.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./modal_item-12272887.js";
import "./incomeLots-ec652abb.js";
import "./data-tables.min-9d6522d6.js";
import "./index-bb6ed83d.js";
import "./vuex-5d38ee4a.js";
import "./vue-ckeditor5-5219b520.js";
import "./WeightedAverageCost-6b1c8f56.js";
import "./variation_chips-24466956.js";
import "./ensure-active-affectation-igv-type-02210025.js";
import "./item-variations-4a4d39d0.js";
import "./name-product-pdf-editor-fa03afc7.js";
const _sfc_main = {
  props: {
    "resourceId": {
      required: true,
      default: 0
    }
  },
  components: { PurchaseFormItem, PersonForm, PurchaseOptions },
  mixins: [functions, exchangeRate, fnPaymentsFee, paymentOrigins],
  data() {
    return {
      input_person: {},
      type: "edit",
      resource: "purchases",
      showDialogAddItem: false,
      showDialogNewPerson: false,
      showDialogOptions: false,
      loading_submit: false,
      hide_button: false,
      is_perception_agent: false,
      errors: {},
      form: {},
      aux_supplier_id: null,
      total_amount: 0,
      document_types: [],
      currency_types: [],
      discount_types: [],
      charges_types: [],
      payment_method_types: [],
      all_suppliers: [],
      suppliers: [],
      all_customers: [],
      customers: [],
      company: null,
      operation_types: [],
      establishment: {},
      all_series: [],
      payment_destinations: [],
      payment_conditions: [],
      series: [],
      loading_search: false,
      currency_type: {},
      readonly_date_of_due: false,
      configuration: {},
      purchaseNewId: null,
      localHasGlobalIgv: false,
      warehouses: [],
      decimal_quantity: 2
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`, { params: { purchase_id: this.resourceId } }).then(async (response) => {
      this.document_types = response.data.document_types_invoice;
      this.currency_types = response.data.currency_types;
      this.establishment = response.data.establishment;
      this.all_suppliers = response.data.suppliers;
      this.discount_types = response.data.discount_types;
      this.payment_method_types = response.data.payment_method_types;
      this.payment_destinations = response.data.payment_destinations;
      this.all_customers = response.data.customers;
      this.configuration = response.data.configuration;
      this.payment_conditions = response.data.payment_conditions;
      this.warehouses = response.data.warehouses;
      this.charges_types = response.data.charges_types;
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      await this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
      await this.initRecord();
    });
    this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
    });
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
    await this.filterCustomers();
    await this.changeHasPayment();
    await this.changeHasClient();
    this.initGlobalIgv();
    this.loadDecimalQuantity();
  },
  computed: {
    creditPaymentMethod: function() {
      return _.filter(this.payment_method_types, { "is_credit": true });
    },
    isCreditPaymentCondition: function() {
      return ["02", "03"].includes(this.form.payment_condition_id);
    },
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.form.payments || [], (row) => parseFloat(row.payment) || 0), 2);
      return {
        paid,
        diff: _.round((parseFloat(this.form.total) || 0) - paid, 2)
      };
    }
  },
  methods: {
    loadDecimalQuantity() {
      this.$http ? this.$http.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      }) : window.axios && window.axios.get("/configurations/record").then((response) => {
        if (response.data && response.data.data && response.data.data.decimal_quantity) {
          this.decimal_quantity = response.data.data.decimal_quantity;
        }
      });
    },
    formatDecimal(value) {
      if (value === void 0 || value === null || isNaN(value))
        return "";
      return Number(value).toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    setDescriptionOfItem(item) {
      return showNamePdfOfDescription(item, this.configuration.show_pdf_name);
    },
    getWarehouse(id) {
      return _.find(this.warehouses, { id });
    },
    getWarehouseDescription(row) {
      let description = null;
      if (row.warehouse_description) {
        description = row.warehouse_description;
      } else if (row.warehouse) {
        description = row.warehouse.description;
      } else {
        const warehouse = this.getWarehouse(row.warehouse_id);
        if (warehouse)
          description = warehouse.description;
      }
      return description;
    },
    changeHasGlobalIgv() {
    },
    changeHasPayment() {
      if (!this.form.has_payment) {
        this.form.payments = [];
        this.form.fee = [];
        this.form.payment_condition_id = "01";
      } else {
        this.changePaymentCondition();
      }
    },
    changeHasClient() {
      if (!this.form.has_client) {
        this.form.customer_id = null;
      }
    },
    searchRemotePersons(input) {
      if (input.length > 1) {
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
    getFormatUnitPriceRow(unit_price) {
      return _.round(unit_price, 6);
    },
    async validate_payments() {
      let error_by_item = 0;
      let acum_total = this.paymentsBalance.paid;
      let q_affectation_free = 0;
      await this.form.payments.forEach((item) => {
        if (item.payment <= 0 || item.payment == null)
          error_by_item++;
      });
      await this.form.items.forEach((item) => {
        if (item.affectation_igv_type.free) {
          q_affectation_free++;
        }
      });
      let all_free = q_affectation_free == this.form.items.length ? true : false;
      if (!all_free && (acum_total > parseFloat(this.form.total) || error_by_item > 0)) {
        return {
          success: false,
          message: "Los montos ingresados superan al monto a pagar o son incorrectos"
        };
      }
      if (this.form.has_client && !this.form.customer_id) {
        return {
          success: false,
          message: "Debe seleccionar un cliente"
        };
      }
      if (this.form.has_payment) {
        if (this.form.payment_condition_id === "01" && this.form.payments.length == 0) {
          return {
            success: false,
            message: "Debe registrar al menos un pago"
          };
        }
        if (this.isCreditPaymentCondition && this.form.fee.length == 0) {
          return {
            success: false,
            message: "Debe registrar al menos una cuota"
          };
        }
      }
      return {
        success: true,
        message: null
      };
    },
    clickCancel(index) {
      if (this.form.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.form.payments.splice(index, 1);
      this.calculatePayments();
    },
    clickAddPayment() {
      const row = {
        id: null,
        purchase_id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: this.defaultPaymentMethodId(),
        reference: null,
        payment_destination_id: null,
        payment: 0
      };
      this.form.payments.push(this.initPaymentOrigin(row));
      this.calculatePayments();
    },
    defaultPaymentMethodId() {
      const methods = this.payable_payment_methods;
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      return cash ? cash.id : methods.length ? methods[0].id : null;
    },
    setTotalDefaultPayment() {
      if (this.form.payments.length > 0) {
        this.form.payments[0].payment = this.form.total;
      }
    },
    initInputPerson() {
      this.input_person = {
        number: "",
        identity_document_type_id: ""
      };
    },
    keyupEnterSupplier() {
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
    keyupSupplier(e) {
      if (e.key !== "Enter") {
        this.input_person.number = this.$refs.select_person.$el.getElementsByTagName("input")[0].value;
        let exist_persons = this.suppliers.filter((supplier) => {
          let pos = supplier.description.search(this.input_person.number);
          return pos > -1;
        });
        this.input_person.number = exist_persons.length == 0 ? this.input_person.number : null;
      }
    },
    inputSeries() {
      const pattern = new RegExp("^[A-Z0-9]+$", "i");
      if (!pattern.test(this.form.series)) {
        this.form.series = this.form.series.substring(0, this.form.series.length - 1);
      } else {
        this.form.series = this.form.series.toUpperCase();
      }
    },
    setCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
    },
    async initRecord() {
      await this.$http.get(`/${this.resource}/record/${this.resourceId}`).then((response) => {
        let dato = response.data.data.purchase;
        this.form.id = dato.id;
        this.form.document_type_id = dato.document_type_id;
        this.form.series = dato.series;
        this.form.number = dato.number;
        this.form.date_of_due = dato.date_of_due;
        this.form.date_of_issue = dato.date_of_issue;
        this.form.supplier_id = dato.supplier_id;
        this.aux_supplier_id = dato.supplier_id;
        this.form.payment_method_type_id = dato.purchase_payments.payment_method_type_id;
        this.form.currency_type_id = dato.currency_type_id;
        this.form.exchange_rate_sale = dato.exchange_rate_sale;
        this.form.items = dato.items.map((row) => fillMissingItemUnitPrice(row, dato.currency_type_id));
        this.form.payments = dato.purchase_payments;
        this.form.purchase_payments_id = dato.purchase_payments.id;
        this.form.purchase_order_id = dato.purchase_order_id;
        this.form.customer_id = dato.customer_id;
        this.form.establishment_id = dato.establishment_id;
        this.setCurrencyType();
        if (this.form.customer_id) {
          this.searchRemotePersons(dato.customer_number);
        }
        this.form.has_client = this.form.customer_id ? true : false;
        this.form.payment_condition_id = dato.payment_condition_id;
        this.form.fee = dato.fee;
        this.form.has_payment = this.form.fee.length > 0 || this.form.payments.length > 0 ? true : false;
        if (this.form.payment_condition_id == "02")
          this.readonly_date_of_due = true;
        this.changeDocumentType();
        this.calculateTotal();
      });
      await this.getPercentageIgv();
    },
    getPayments(payments) {
      payments.forEach((it) => {
        it.payment_destination_id = it.global_payment.destination_type == "AppModelsTenantCash" ? "cash" : it.global_payment.destination_id;
      });
      return payments;
    },
    changePaymentMethodType(index) {
      let id = "01";
      if (this.form.payments.length > 0) {
        id = this.form.payments[index].payment_method_type_id;
      } else if (this.form.fee.length > 0) {
        id = this.form.fee[index].payment_method_type_id;
      }
      let payment_method_type = _.find(this.payment_method_types, { "id": id });
      if (payment_method_type.number_days) {
        this.form.date_of_due = moment(this.form.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        this.readonly_date_of_due = true;
        let date = moment(this.form.date_of_issue).add(payment_method_type.number_days, "days").format("YYYY-MM-DD");
        if (this.form.fee.length > 0) {
          for (let index2 = 0; index2 < this.form.fee.length; index2++) {
            this.form.fee[index2].date = date;
          }
        }
      } else {
        this.form.date_of_due = this.form.date_of_issue;
        this.readonly_date_of_due = false;
      }
    },
    inputTotalPerception() {
      this.total_amount = parseFloat(this.form.total) + parseFloat(this.form.total_perception);
      if (isNaN(this.total_amount)) {
        this.hide_button = true;
      } else {
        this.hide_button = false;
      }
    },
    changeSupplier() {
      this.calculatePerception();
    },
    filterSuppliers() {
      if (this.form.document_type_id === "01") {
        this.suppliers = _.filter(this.all_suppliers, (item) => {
          return ["6", "0"].includes(item.identity_document_type_id);
        });
        this.selectSupplier();
      } else {
        this.suppliers = this.all_suppliers;
        this.selectSupplier();
      }
    },
    selectSupplier() {
      let supplier = _.find(this.suppliers, { "id": this.aux_supplier_id });
      this.form.supplier_id = supplier ? supplier.id : null;
      this.aux_supplier_id = null;
    },
    initForm() {
      this.errors = {};
      this.form = {
        purchase_payments_id: 0,
        id: 0,
        establishment_id: null,
        document_type_id: null,
        series: null,
        number: null,
        date_of_issue: moment().format("YYYY-MM-DD"),
        time_of_issue: moment().format("HH:mm:ss"),
        supplier_id: null,
        payment_method_type_id: "01",
        currency_type_id: null,
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        total: 0,
        perception_date: null,
        perception_number: null,
        total_perception: 0,
        date_of_due: moment().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        payments: [],
        guides: [],
        customer_id: null,
        has_client: false,
        has_payment: false,
        payment_condition_id: "01",
        fee: []
      };
      this.initInputPerson();
      this.readonly_date_of_due = false;
      this.initGlobalIgv();
    },
    initGlobalIgv() {
      this.localHasGlobalIgv = this.configuration.checked_global_igv_to_purchase;
    },
    resetForm() {
      this.initForm();
      this.form.currency_type_id = this.currency_types.length > 0 ? this.currency_types[0].id : null;
      this.form.establishment_id = this.establishment.id;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
    },
    changePaymentCondition() {
      this.form.fee = [];
      this.form.payments = [];
      if (this.form.payment_condition_id === "01") {
        this.clickAddPayment();
        this.initDataPaymentCondition();
      }
      if (this.form.payment_condition_id === "02") {
        this.clickAddFeeNew();
        this.readonly_date_of_due = true;
      }
      if (this.form.payment_condition_id === "03") {
        this.clickAddFee();
        this.initDataPaymentCondition();
      }
    },
    async changeDateOfIssue() {
      this.form.date_of_due = this.form.date_of_issue;
      await this.searchExchangeRateByDate(this.form.date_of_issue).then((response) => {
        if (response > 0)
          this.form.exchange_rate_sale = response;
      });
      await this.getPercentageIgv();
      this.changeCurrencyType();
    },
    changeDocumentType() {
      this.filterSuppliers();
    },
    addRow(row) {
      this.form.items.push(row);
      this.calculateTotal();
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    changeCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id });
      let items = [];
      this.form.items.forEach((row) => {
        items.push(calculateRowItem(row, this.form.currency_type_id, this.form.exchange_rate_sale, this.percentage_igv));
      });
      this.form.items = items;
      this.calculateTotal();
    },
    calculateTotal() {
      let total_discount = 0;
      let total_charge = 0;
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      let total_base_isc = 0;
      let total_isc = 0;
      this.form.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "20") {
          total_exonerated += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "30") {
          total_unaffected += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "40") {
          total_exportation += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        total_value += parseFloat(row.total_value);
        total_igv += parseFloat(row.total_igv);
        total += parseFloat(row.total);
        total_isc += parseFloat(row.total_isc);
        total_base_isc += parseFloat(row.total_base_isc);
      });
      this.form.total_base_isc = _.round(total_base_isc, 2);
      this.form.total_isc = _.round(total_isc, 2);
      this.form.total_exportation = _.round(total_exportation, 2);
      this.form.total_taxed = _.round(total_taxed, 2);
      this.form.total_exonerated = _.round(total_exonerated, 2);
      this.form.total_unaffected = _.round(total_unaffected, 2);
      this.form.total_free = _.round(total_free, 2);
      this.form.total_igv = _.round(total_igv, 2);
      this.form.total_value = _.round(total_value, 2);
      this.form.total_taxes = _.round(total_igv + total_isc, 2);
      this.form.total = _.round(total, 2);
      this.calculatePerception();
      this.calculatePayments();
      this.calculateFee();
    },
    calculatePerception() {
      let supplier = _.find(this.all_suppliers, { "id": this.form.supplier_id });
      if (supplier) {
        if (supplier.perception_agent) {
          let total_perception = 0;
          let quantity_item_perception = 0;
          let total_amount = 0;
          this.form.total_perception = 0;
          this.form.perception_date = moment().format("YYYY-MM-DD");
          this.form.items.forEach((row) => {
            quantity_item_perception += row.item.has_perception ? 1 : 0;
            total_perception += row.item.has_perception ? parseFloat(row.unit_price) * parseFloat(row.quantity) * (parseFloat(row.item.percentage_perception) / 100) : 0;
          });
          this.is_perception_agent = quantity_item_perception > 0 ? true : false;
          this.form.total_perception = _.round(total_perception, 2);
          total_amount = this.form.total + parseFloat(this.form.total_perception);
          this.total_amount = _.round(total_amount, 2);
        } else {
          this.is_perception_agent = false;
          this.form.perception_date = null;
          this.form.perception_number = null;
          this.form.total_perception = null;
        }
      }
    },
    validatePaymentDestination() {
      let error_by_item = 0;
      this.form.payments.forEach((item) => {
        if (item.payment_destination_id == null)
          error_by_item++;
      });
      return {
        error_by_item
      };
    },
    async submit() {
      const invalid_rows = getRowsWithInvalidUnitValue(this.form.items);
      if (invalid_rows.length > 0) {
        const names = invalid_rows.map((row) => row.item ? row.item.description : row.item_id).join(", ");
        return this.$message.error(`Precio unitario no válido en: ${names}. Revise el precio o el tipo de cambio y vuelva a agregar el producto.`);
      }
      let validate = await this.validate_payments();
      if (!validate.success) {
        return this.$message.error(validate.message);
      }
      let validate_payment_destination = await this.validatePaymentDestination();
      if (validate_payment_destination.error_by_item > 0) {
        return this.$message.error("El destino del pago es obligatorio");
      }
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/update`, this.form).then((response) => {
        if (response.data.success) {
          this.resetForm();
          this.purchaseNewId = response.data.data.id;
          this.showDialogOptions = true;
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
      location.href = "/purchases";
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.aux_supplier_id = supplier_id;
        this.all_suppliers = response.data;
        this.filterSuppliers();
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0 d-none d-md-block" }, [_c("h2", [_c("a", { attrs: { "href": "/purchases" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new mb-0 pt-2 pt-md-0 mt-0 mt-md-5" }, [_c("div", { staticClass: "tab-content tab-content-default card-body" }, [_c("div", { staticClass: "invoice p-1 p-md-3" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-6 col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { on: { "change": _vm.changeDocumentType }, model: { value: _vm.form.document_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "document_type_id", $$v);
  }, expression: "form.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-3 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series } }, [_vm._m(1), _c("el-input", { attrs: { "maxlength": 4 }, on: { "input": _vm.inputSeries }, model: { value: _vm.form.series, callback: function($$v) {
    _vm.$set(_vm.form, "series", $$v);
  }, expression: "form.series" } }), _vm.errors.series ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-3 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_vm._m(2), _c("el-input", { model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec Emisión")]), _c("el-date-picker", { attrs: { "readonly": _vm.readonly_date_of_due, "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-lg-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "readonly": _vm.readonly_date_of_due, "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Proveedor")]), _c("el-select", { ref: "select_person", attrs: { "filterable": "" }, on: { "change": _vm.changeSupplier }, nativeOn: { "keyup": [function($event) {
    return _vm.keyupSupplier.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.keyupEnterSupplier.apply(null, arguments);
  }] }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, _vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _c("span", { staticClass: "btn-add-new", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { on: { "change": _vm.changeCurrencyType }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-2 col-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_rate_sale } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Tipo de cambio del día, extraído de SUNAT", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } }), _vm.errors.exchange_rate_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_rate_sale[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "placeholder": "Observaciones" }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } })], 1), _c("div", { staticClass: "col-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-md-8 mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeHasClient }, model: { value: _vm.form.has_client, callback: function($$v) {
    _vm.$set(_vm.form, "has_client", $$v);
  }, expression: "form.has_client" } }, [_vm._v("¿Desea agregar el cliente para esta compra? ")])], 1)]), _c("div", { staticClass: "col-md-8 mt-2 mb-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.changeHasPayment }, model: { value: _vm.form.has_payment, callback: function($$v) {
    _vm.$set(_vm.form, "has_payment", $$v);
  }, expression: "form.has_payment" } }, [_vm._v("¿Desea agregar pagos a esta compra? ")])], 1)]), _vm.configuration.enabled_global_igv_to_purchase ? _c("div", { staticClass: "col-md-8 mt-2 mb-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { attrs: { "disabled": _vm.form.items.length != 0 && _vm.configuration.enabled_global_igv_to_purchase }, on: { "change": _vm.changeHasGlobalIgv }, model: { value: _vm.localHasGlobalIgv, callback: function($$v) {
    _vm.localHasGlobalIgv = $$v;
  }, expression: "localHasGlobalIgv" } }, [_vm._v("¿La compra tiene igv? "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Al estar la configuracion activa, sobreescribe el igv del item. Si no esta checado, el producto no tendra igv.", "effect": "dark", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)], 1)]) : _vm._e(), _vm.form.has_client ? _c("div", { staticClass: "col-lg-6 col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Clientes")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "popper-class": "el-select-customers", "clearable": "", "placeholder": "Nombre o número de documento", "remote-method": _vm.searchRemotePersons, "loading": _vm.loading_search }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1)]) : _vm._e()]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 d-flex align-items-end mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])]), _vm.form.items !== void 0 && _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-3 mx-0" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(3), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(" " + _vm._s(_vm.setDescriptionOfItem(row.item)) + " "), _c("br"), _c("small", [_vm._v(_vm._s(row.affectation_igv_type.description))])]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(_vm.getWarehouseDescription(row)))]), _c("td", { staticClass: "text-start" }, [_vm._v(_vm._s(row.lot_code))]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(row.item.unit_type_label || row.item.unit_type_id) + " "), row.item.presentation && row.item.presentation.id ? [_c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.item.presentation.description) + " (x" + _vm._s(row.item.presentation.quantity_unit) + ")")])] : _vm._e()], 2), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(parseInt(row.quantity)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_value)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_price)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_discount)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_charge)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)]), _vm.form.items.length > 0 ? _c("div", { staticClass: "total-rows" }, [_c("span", [_vm._v("Total de ítems: " + _vm._s(_vm.form.items.length))])]) : _vm._e()])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total_exportation > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" OP.EXPORTACIÓN: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exportation)) + " ")]) : _vm._e(), _vm.form.total_free > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" OP.GRATUITAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_free)) + " ")]) : _vm._e(), _vm.form.total_unaffected > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" OP.INAFECTAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_unaffected)) + " ")]) : _vm._e(), _vm.form.total_exonerated > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" OP.EXONERADAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exonerated)) + " ")]) : _vm._e(), _vm.form.total_taxed > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" OP.GRAVADA: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_taxed)) + " ")]) : _vm._e(), _vm.form.total_igv > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" IGV: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_igv)) + " ")]) : _vm._e(), _vm.form.total_isc > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" ISC: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_isc)) + " ")]) : _vm._e(), _vm.form.total_discount > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v(" DESCUENTOS TOTALES: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_discount)) + " ")]) : _vm._e(), _vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL COMPRAS: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total)) + " ")]) : _vm._e(), _vm.is_perception_agent ? [_c("hr"), _c("div", { staticClass: "row mt-1" }, [_vm._m(4), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_number } }, [_c("el-input", { model: { value: _vm.form.perception_number, callback: function($$v) {
    _vm.$set(_vm.form, "perception_number", $$v);
  }, expression: "form.perception_number" } }), _vm.errors.perception_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(5), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_date } }, [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.perception_date, callback: function($$v) {
    _vm.$set(_vm.form, "perception_date", $$v);
  }, expression: "form.perception_date" } }), _vm.errors.perception_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_date[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(6), _c("div", { staticClass: "col-lg-2 float-end" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_perception } }, [_c("el-input", { attrs: { "readonly": true }, on: { "input": _vm.inputTotalPerception }, model: { value: _vm.form.total_perception, callback: function($$v) {
    _vm.$set(_vm.form, "total_perception", $$v);
  }, expression: "form.total_perception" } }), _vm.errors.total_perception ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_perception[0]) } }) : _vm._e()], 1)])]), _vm.form.total > 0 && !_vm.hide_button ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("MONTO TOTAL : ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.total_amount)) + " ")]) : _vm._e()] : _vm._e()], 2)]) : _vm._e(), _vm.form.has_payment ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-12 col-lg-8 ms-auto mt-3" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "summary-list checkout-panel__payment-head checkout-panel__payment-head--actions" }, [_c("div", { staticClass: "summary-list__row flex-wrap" }, [_c("span", { staticClass: "summary-list__label" }, [_vm._v("Condición de pago")]), _c("span", { staticClass: "summary-list__value summary-list__control" }, [_c("el-select", { staticClass: "summary-list__select", on: { "change": _vm.changePaymentCondition }, model: { value: _vm.form.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_condition_id", $$v);
  }, expression: "form.payment_condition_id" } }, _vm._l(_vm.payment_conditions, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1)]), _vm.errors.payment_condition_id ? _c("small", { staticClass: "text-danger", domProps: { "textContent": _vm._s(_vm.errors.payment_condition_id[0]) } }) : _vm._e()]), _c("div", { staticClass: "table-overflow-x-auto px-1" }, [_vm.form.payment_condition_id === "01" ? _c("div", { staticClass: "payment-lines" }, [_vm.form.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Forma de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v(" Desde "), _c("el-tooltip", { attrs: { "content": "Aperture caja o cuentas bancarias", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Forma de pago" } }, [_c("el-select", { on: { "change": function($event) {
      _vm.onPaymentMethodChange(row);
      _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.payable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Desde" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": _vm.originLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.originsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.form.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.paid)))]), _vm.paymentsBalance.diff > 0 ? _c("span", [_vm._v(" · Por pagar " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.paymentsBalance.diff)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Excede " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(Math.abs(_vm.paymentsBalance.diff))) + " ")]) : _vm._e()])])], 2) : _vm.form.payment_condition_id === "02" ? _c("div", { staticClass: "payment-lines pb-1" }, [_vm.form.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.changePaymentMethodType(index);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.creditPaymentMethod, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "readonly": _vm.readonly_date_of_due, "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" })]);
  })], 2) : _c("div", { staticClass: "payment-lines" }, [_vm.form.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.form.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } }, [_c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm._v(_vm._s(_vm.currency_type.symbol))])])], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.form.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFee.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2)])])])]) : _vm._e()]), _c("div", { staticClass: "form-actions mt-4 footer-card-default gap-2 d-flex flex-column flex-md-row justify-content-center justify-content-md-between align-items-stretch align-items-md-center" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items !== void 0 && _vm.form.items.length > 0 && !_vm.hide_button ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "loading": _vm.loading_submit, "native-type": "submit", "type": "primary" } }, [_vm._v("Guardar cambios ")]) : _vm._e()], 1)])])]), _c("purchase-form-item", { attrs: { "showDialog": _vm.showDialogAddItem, "currency-type-id-active": _vm.form.currency_type_id, "currency-types": _vm.currency_types, "exchange-rate-sale": _vm.form.exchange_rate_sale, "localHasGlobalIgv": _vm.localHasGlobalIgv, "percentage-igv": _vm.percentage_igv }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.addRow } }), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "suppliers", "input_person": _vm.input_person, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("purchase-options", { attrs: { "type": _vm.type, "showDialog": _vm.showDialogOptions, "recordId": _vm.purchaseNewId, "showClose": false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Editar Compra ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Serie "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Número "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Almacén")]), _c("th", [_vm._v("Lote")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Valor Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Descuento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cargo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("NÚMERO PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("FEC EMISIÓN PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-end" }, [_c("label", { staticClass: "float-end control-label" }, [_vm._v("IMPORTE PERCEPCIÓN: ")])]);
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
const form_edit = __component__.exports;
export {
  form_edit as default
};
