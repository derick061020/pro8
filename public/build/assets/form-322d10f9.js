import { P as PurchaseFormItem } from "./item-7e8ff8ee.js";
import { P as PurchaseOptions } from "./options-ce9dec4e.js";
import { f as functions, e as exchangeRate } from "./functions-36dc29db.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { d as defaultCurrencyTypeId } from "./default-currency-167ef33e.js";
import Logo from "./logo-d44c22e2.js";
import PersonForm from "./form-c3726be5.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./form-defc7ac1.js";
import "./lots-ef65fa23.js";
import "./extra_info-c2326203.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./modal_item-12272887.js";
import "./vue-ckeditor5-5219b520.js";
import "./vuex-5d38ee4a.js";
import "./ensure-active-affectation-igv-type-02210025.js";
import "./item-variations-4a4d39d0.js";
import "./variation_chips-24466956.js";
const form_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: ["id", "saleOpportunity"],
  components: { PurchaseFormItem, PersonForm, PurchaseOptions, Logo },
  computed: {
    paymentMethodGroups() {
      return [
        { label: "Para pagar", options: this.payment_method_types.filter((method) => !method.is_credit) },
        { label: "A crédito", options: this.payment_method_types.filter((method) => method.is_credit) }
      ].filter((group) => group.options.length > 0);
    },
    getCurrentLogo() {
      const isDarkMode = document.documentElement.classList.contains("dark");
      if (isDarkMode && this.company.logo_dark) {
        return `/storage/uploads/logos/${this.company.logo_dark}`;
      }
      if (this.company.logo) {
        return `/storage/uploads/logos/${this.company.logo}`;
      }
      return "";
    },
    personFormInput() {
      const term = (this.supplierSearchTerm || "").trim();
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
  mixins: [functions, exchangeRate],
  data() {
    return {
      input_person: {},
      personRecordId: null,
      resource: "purchase-orders",
      showDialogAddItem: false,
      headers: headers_token,
      showDialogNewPerson: false,
      showDialogOptions: false,
      loading_submit: false,
      hide_button: false,
      is_perception_agent: false,
      errors: {},
      loading_form: false,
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
      company: null,
      operation_types: [],
      establishment: {},
      all_series: [],
      series: [],
      propIsUpdate: false,
      fileList: [],
      currency_type: {},
      configuration: null,
      purchaseNewId: null,
      recordItem: null,
      supplierSearchTerm: "",
      decimal_quantity: 2
    };
  },
  watch: {
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.supplierSearchTerm = "";
      }
    }
  },
  async created() {
    await this.loadDecimalQuantity();
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.currency_types = response.data.currency_types;
      this.establishment = response.data.establishment;
      this.suppliers = response.data.suppliers;
      this.all_suppliers = response.data.suppliers;
      this.payment_method_types = response.data.payment_method_types;
      this.company = response.data.company;
      if (!this.id) {
        this.form.currency_type_id = defaultCurrencyTypeId(this.currency_types, this.configuration);
        this.form.establishment_id = this.establishment.id ? this.establishment.id : null;
      } else if (this.establishment && this.establishment.id) {
        this.form.establishment_id = this.establishment.id;
      }
    });
    this.$eventHub.$on("reloadDataPersons", (supplier_id) => {
      this.reloadDataSuppliers(supplier_id);
      this.supplierSearchTerm = "";
    });
    await this.getPercentageIgv();
    this.$eventHub.$on("initInputPerson", () => {
      this.initInputPerson();
    });
    await this.isUpdate();
    await this.generateFromSaleOpportunity();
    if (!this.id) {
      await this.changeDateOfIssue();
    } else {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id }) || null;
      if (!this.currency_type && this.currency_types.length > 0) {
        this.currency_type = this.currency_types[0];
      }
    }
    this.loading_form = true;
  },
  methods: {
    async loadDecimalQuantity() {
      try {
        const response = await this.$http.get("/configurations/record");
        this.configuration = response.data.data;
        const decimalQuantity = response.data.data.decimal_quantity;
        this.decimal_quantity = parseInt(decimalQuantity || 2);
      } catch (error) {
        this.decimal_quantity = 2;
      }
    },
    formatDecimal(value) {
      const number = parseFloat(value || 0);
      if (isNaN(number)) {
        return Number(0).toFixed(this.decimal_quantity);
      }
      return number.toFixed(this.decimal_quantity);
    },
    generateFromSaleOpportunity() {
      if (this.saleOpportunity) {
        this.form.currency_type_id = this.saleOpportunity.currency_type_id;
        this.form.items = this.saleOpportunity.items;
        this.form.total_exportation = this.saleOpportunity.total_exportation;
        this.form.total_free = this.saleOpportunity.total_free;
        this.form.total_taxed = this.saleOpportunity.total_taxed;
        this.form.total_unaffected = this.saleOpportunity.total_unaffected;
        this.form.total_exonerated = this.saleOpportunity.total_exonerated;
        this.form.total_igv = this.saleOpportunity.total_igv;
        this.form.total_taxes = this.saleOpportunity.total_taxes;
        this.form.total_value = this.saleOpportunity.total_value;
        this.form.total = this.saleOpportunity.total;
        this.form.sale_opportunity_id = this.saleOpportunity.id;
      }
    },
    getFormatUnitPriceRow(unit_price) {
      return this.formatDecimal(unit_price);
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.form.attached = response.data.filename;
        this.form.image_url = response.data.temp_image;
        this.form.attached_temp_path = response.data.temp_path;
        this.form.exchange_rate_sale = parseFloat(this.form.exchange_rate_sale);
      } else {
        this.cleanFileList();
        this.$message.error(response.message);
      }
    },
    handleRemove(file, fileList) {
      this.form.upload_filename = null;
      this.form.temp_path = null;
      this.fileList = [];
    },
    cleanFileList() {
      this.fileList = [];
    },
    async isUpdate() {
      if (!this.id) {
        this.propIsUpdate = false;
        return;
      }
      try {
        const response = await this.$http.get(`/${this.resource}/record/${this.id}`);
        const payload = response.data.data || {};
        const po = payload.purchase_order || {};
        const normalizeDate = (value) => {
          if (!value)
            return moment().format("YYYY-MM-DD");
          const parsed = moment(value);
          return parsed.isValid() ? parsed.format("YYYY-MM-DD") : value;
        };
        const normalizeItemRow = (row) => {
          let item = row.item;
          if (typeof item === "string") {
            try {
              item = JSON.parse(item);
            } catch (e) {
              item = null;
            }
          }
          if (!item || typeof item !== "object") {
            item = {
              id: row.item_id,
              description: "—",
              unit_type_id: "",
              unit_price: row.unit_price,
              currency_type_id: po.currency_type_id || this.form.currency_type_id
            };
          }
          if (!item.currency_type_id) {
            item.currency_type_id = po.currency_type_id || this.form.currency_type_id;
          }
          if (item.unit_price === void 0 || item.unit_price === null) {
            item.unit_price = row.unit_price;
          }
          return {
            ...row,
            item,
            affectation_igv_type: row.affectation_igv_type || { description: "" }
          };
        };
        this.form = {
          ...this.form,
          ...po,
          date_of_issue: normalizeDate(po.date_of_issue),
          date_of_due: normalizeDate(po.date_of_due),
          items: (po.items || []).map(normalizeItemRow)
        };
        if (this.form.upload_filename) {
          this.fileList = [{
            name: this.form.upload_filename,
            url: this.form.upload_filename
          }];
        }
        if (this.form.supplier_id && !_.find(this.suppliers, { id: this.form.supplier_id })) {
          await this.reloadDataSuppliers(this.form.supplier_id);
        }
        this.button_text = "Actualizar";
        this.propIsUpdate = true;
      } catch (error) {
        console.error(error);
        this.$message.error("No se pudo cargar la orden de compra para editar");
        this.propIsUpdate = false;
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
    getSelectedSupplier() {
      return _.find(this.suppliers, { "id": this.form.supplier_id }) || _.find(this.all_suppliers, { "id": this.form.supplier_id }) || null;
    },
    getSupplierCreditDays() {
      const supplier = this.getSelectedSupplier();
      const days = supplier ? parseInt(supplier.credit_days, 10) : 0;
      return isNaN(days) || days < 0 ? 0 : days;
    },
    applyDueDate() {
      const paymentMethod = _.find(this.payment_method_types, { "id": this.form.payment_method_type_id });
      const paymentDays = paymentMethod ? parseInt(paymentMethod.number_days, 10) : 0;
      const days = paymentDays > 0 ? paymentDays : this.getSupplierCreditDays();
      this.form.date_of_due = moment(this.form.date_of_issue).add(days, "days").format("YYYY-MM-DD");
    },
    changePaymentMethodType(flag_submit = true) {
      if (!flag_submit) {
        return;
      }
      this.applyDueDate();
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
      this.applyDueDate();
    },
    filterSuppliers() {
    },
    selectSupplier() {
      let supplier = _.find(this.suppliers, { "id": this.aux_supplier_id });
      this.form.supplier_id = supplier ? supplier.id : null;
      this.aux_supplier_id = null;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        establishment_id: null,
        document_type_id: null,
        prefix: "OC",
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
        guides: [],
        attached_temp_path: null,
        attached: null,
        sale_opportunity_id: null
      };
      this.initInputPerson();
      this.fileList = [];
    },
    searchRemoteSuppliers(input) {
      this.supplierSearchTerm = input;
      if (input.length > 1) {
        this.loading_search = true;
        let parameters = `input=${input}`;
        this.$http.get(`/reports/data-table/persons/suppliers?${parameters}`).then((response) => {
          this.suppliers = response.data.persons;
          this.loading_search = false;
        });
      } else {
        this.filterSuppliers();
      }
    },
    resetForm() {
      this.initForm();
      this.form.currency_type_id = defaultCurrencyTypeId(this.currency_types, this.configuration);
      this.form.establishment_id = this.establishment.id;
      this.form.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDateOfIssue();
      this.changeDocumentType();
      this.changeCurrencyType();
    },
    async changeDateOfIssue() {
      this.applyDueDate();
      await this.searchExchangeRateByDate(this.form.date_of_issue).then((response) => {
        this.form.exchange_rate_sale = response == 0 ? 1 : response;
      });
      await this.getPercentageIgv();
      this.changeCurrencyType();
    },
    changeDocumentType() {
      this.filterSuppliers();
    },
    addRow(row) {
      if (this.recordItem) {
        this.form.items[this.recordItem.indexi] = row;
        this.recordItem = null;
      } else {
        this.form.items.push(row);
      }
      this.calculateTotal();
    },
    clickRemoveItem(index) {
      this.form.items.splice(index, 1);
      this.calculateTotal();
    },
    changeCurrencyType() {
      this.currency_type = _.find(this.currency_types, { "id": this.form.currency_type_id }) || null;
      if (!this.currency_type) {
        return;
      }
      let items = [];
      this.form.items.forEach((row) => {
        if (!row || !row.item) {
          return;
        }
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
      });
      this.form.total_exportation = parseFloat(this.formatDecimal(total_exportation));
      this.form.total_taxed = parseFloat(this.formatDecimal(total_taxed));
      this.form.total_exonerated = parseFloat(this.formatDecimal(total_exonerated));
      this.form.total_unaffected = parseFloat(this.formatDecimal(total_unaffected));
      this.form.total_free = parseFloat(this.formatDecimal(total_free));
      this.form.total_igv = parseFloat(this.formatDecimal(total_igv));
      this.form.total_value = parseFloat(this.formatDecimal(total_value));
      this.form.total_taxes = parseFloat(this.formatDecimal(total_igv));
      this.form.total = parseFloat(this.formatDecimal(total));
      this.calculatePerception();
    },
    calculatePerception() {
      let supplier = this.getSelectedSupplier();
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
          this.form.total_perception = parseFloat(this.formatDecimal(total_perception));
          total_amount = this.form.total + parseFloat(this.form.total_perception);
          this.total_amount = parseFloat(this.formatDecimal(total_amount));
        } else {
          this.is_perception_agent = false;
          this.form.perception_date = null;
          this.form.perception_number = null;
          this.form.total_perception = null;
        }
      }
    },
    async submit() {
      this.loading_submit = true;
      await this.changePaymentMethodType(false);
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.resetForm();
          this.purchaseNewId = response.data.data.id;
          if (this.saleOpportunity) {
            this.$message.success(`La orden de compra ${response.data.data.number_full} fue generada`);
            this.close();
          } else {
            this.isUpdate();
            this.showDialogOptions = true;
          }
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
      location.href = "/purchase-orders";
    },
    reloadDataSuppliers(supplier_id) {
      this.$http.get(`/${this.resource}/table/suppliers`).then((response) => {
        this.aux_supplier_id = supplier_id;
        this.all_suppliers = response.data;
        this.suppliers = this.all_suppliers;
        this.calculatePerception();
        this.selectSupplier();
        this.applyDueDate();
      });
    },
    async ediItem(row, index) {
      row.indexi = index;
      this.recordItem = row;
      this.showDialogAddItem = true;
    },
    openNewPersonDialog() {
      this.personRecordId = null;
      this.showDialogNewPerson = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 pt-2 pt-md-0" }, [_c("span", { staticClass: "module-title-marker", attrs: { "data-page-title": "Nueva Orden de Compra" } }), _vm.loading_form ? _c("div", { staticClass: "tab-content tab-content-default row-new" }, [_c("div", { staticClass: "invoice p-0" }, [_c("header", { staticClass: "clearfix clearfix-default py-2 px-0 px-md-2" }, [_c("div", { staticClass: "row mx-1 my-1 mx-md-1 my-md-0" }, [_c("div", { staticClass: "col-sm-2 text-center mt-3 mb-0 d-none d-md-block" }, [_c("logo", { attrs: { "url": "/", "path_logo": _vm.getCurrentLogo } })], 1), _c("div", { staticClass: "col-sm-5 text-start mt-3 mb-0 d-none d-md-block" }, [_c("address", { staticClass: "ib me-2" }, [_c("span", { staticClass: "font-weight-bold d-block" }, [_vm._v("ORDEN DE COMPRA")]), _c("span", { staticClass: "font-weight-bold" }, [_vm._v(_vm._s(_vm.company.name))]), _c("br"), _vm.establishment.address != "-" ? _c("div", [_vm._v(_vm._s(_vm.establishment.address) + ",")]) : _vm._e(), _vm._v(" " + _vm._s(_vm.establishment.district.description) + ", " + _vm._s(_vm.establishment.province.description) + ", " + _vm._s(_vm.establishment.department.description) + " - " + _vm._s(_vm.establishment.country.description) + " "), _c("br"), _vm._v(" " + _vm._s(_vm.establishment.email) + " - "), _vm.establishment.telephone != "-" ? _c("span", [_vm._v(_vm._s(_vm.establishment.telephone))]) : _vm._e()])]), _c("div", { staticClass: "row p-0 m-0 col-md-5" }, [_c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec Emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_issue", $$v);
  }, expression: "form.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_due } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fec. Vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)])])])]), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body p-3 p-md-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-sm-6 col-12", class: { "col-lg-3": _vm.currency_types.length > 1, "col-lg-6": _vm.currency_types.length <= 1 } }, [_c("div", { staticClass: "form-group position-relative", class: { "has-danger": _vm.errors.supplier_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Proveedor ")]), _c("el-select", { ref: "select_person", attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteSuppliers, "loading": _vm.loading_search }, on: { "change": _vm.changeSupplier }, nativeOn: { "keyup": [function($event) {
    return _vm.keyupSupplier.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.keyupEnterSupplier.apply(null, arguments);
  }] }, model: { value: _vm.form.supplier_id, callback: function($$v) {
    _vm.$set(_vm.form, "supplier_id", $$v);
  }, expression: "form.supplier_id" } }, [_vm._l(_vm.suppliers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.supplierSearchTerm ? `Crear cliente "${_vm.supplierSearchTerm}"` : "Crear cliente"))])]) : _vm._e()])], 2), _vm.form.supplier_id ? [_c("span", { staticClass: "btn-add-new btn-edit-person", attrs: { "title": "Editar proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = _vm.form.supplier_id;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new", attrs: { "title": "Agregar nuevo proveedor" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.personRecordId = null;
    _vm.showDialogNewPerson = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _vm.errors.supplier_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.supplier_id[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-sm-3 col-4", class: { "col-lg-2": _vm.currency_types.length > 1, "col-lg-3": _vm.currency_types.length <= 1 } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.payment_method_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Forma de pago ")]), _c("el-select", { attrs: { "filterable": "" }, on: { "change": _vm.changePaymentMethodType }, model: { value: _vm.form.payment_method_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_method_type_id", $$v);
  }, expression: "form.payment_method_type_id" } }, _vm._l(_vm.paymentMethodGroups, function(group) {
    return _c("el-option-group", { key: group.label, attrs: { "label": group.label } }, _vm._l(group.options, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    }), 1);
  }), 1), _vm.errors.payment_method_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.payment_method_type_id[0]) } }) : _vm._e()], 1)]), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-sm-3 col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.currency_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Moneda")]), _c("el-select", { on: { "change": _vm.changeCurrencyType }, model: { value: _vm.form.currency_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "currency_type_id", $$v);
  }, expression: "form.currency_type_id" } }, _vm._l(_vm.currency_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.currency_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_type_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.currency_types.length > 1 ? _c("div", { staticClass: "col-lg-2 col-sm-5 col-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.exchange_rate_sale } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio "), _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "content": "Tipo de cambio del día, extraído de SUNAT", "placement": "top-end" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "readonly": true }, model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } }), _vm.errors.exchange_rate_sale ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.exchange_rate_sale[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-lg-3 col-sm-7 col-12", staticStyle: { "margin-top": "24px" } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { staticClass: "upload-demo-default", attrs: { "data": { "type": "purchase-order-attached" }, "headers": _vm.headers, "multiple": false, "on-remove": _vm.handleRemove, "action": `/${_vm.resource}/upload`, "show-file-list": true, "file-list": _vm.fileList, "on-success": _vm.onSuccess, "limit": 1 } }, [_c("el-button", { staticClass: "btn-archive-upload", attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (PDF/JPG) ")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-6 d-flex align-items-end mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("button", { staticClass: "btn btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogAddItem = true;
  } } }, [_vm._v("+ Agregar Producto ")])])])]), _vm.form.items.length > 0 ? _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(row.item && row.item.description)), _c("br"), row.affectation_igv_type ? _c("small", [_vm._v(_vm._s(row.affectation_igv_type.description))]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item && row.item.unit_type_id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type && _vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.unit_price)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(_vm.currency_type && _vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_discount)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(_vm.currency_type && _vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total_charge)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.currency_type && _vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(row.total)))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveItem(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])]), _c("button", { staticClass: "btn btn-xs btn-info btn-shad ms-1", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.ediItem(row, index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  }), 0)]), _vm.form.items.length > 0 ? _c("div", { staticClass: "total-rows" }, [_c("span", [_vm._v("Total de ítems: " + _vm._s(_vm.form.items.length))])]) : _vm._e()])]), _c("div", { staticClass: "col-md-12" }, [_vm.form.total_exportation > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXPORTACIÓN: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exportation)))]) : _vm._e(), _vm.form.total_free > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRATUITAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_free)))]) : _vm._e(), _vm.form.total_unaffected > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.INAFECTAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_unaffected)))]) : _vm._e(), _vm.form.total_exonerated > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.EXONERADAS: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_exonerated)))]) : _vm._e(), _vm.form.total_taxed > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("OP.GRAVADA: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_taxed)))]) : _vm._e(), _vm.form.total_igv > 0 ? _c("p", { staticClass: "text-end" }, [_vm._v("IGV: " + _vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total_igv)))]) : _vm._e(), _vm.form.total > 0 ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("TOTAL COMPRAS: ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.form.total)))]) : _vm._e(), _vm.is_perception_agent ? [_c("hr"), _c("div", { staticClass: "row mt-1" }, [_vm._m(1), _c("div", { staticClass: "col-lg-2 float-right" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_number } }, [_c("el-input", { model: { value: _vm.form.perception_number, callback: function($$v) {
    _vm.$set(_vm.form, "perception_number", $$v);
  }, expression: "form.perception_number" } }), _vm.errors.perception_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_number[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(2), _c("div", { staticClass: "col-lg-2 float-right" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.perception_date } }, [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.form.perception_date, callback: function($$v) {
    _vm.$set(_vm.form, "perception_date", $$v);
  }, expression: "form.perception_date" } }), _vm.errors.perception_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.perception_date[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-1" }, [_vm._m(3), _c("div", { staticClass: "col-lg-2 float-right" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.total_perception } }, [_c("el-input", { attrs: { "readonly": true }, on: { "input": _vm.inputTotalPerception }, model: { value: _vm.form.total_perception, callback: function($$v) {
    _vm.$set(_vm.form, "total_perception", $$v);
  }, expression: "form.total_perception" } }), _vm.errors.total_perception ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.total_perception[0]) } }) : _vm._e()], 1)])]), _vm.form.total > 0 && !_vm.hide_button ? _c("h3", { staticClass: "text-end" }, [_c("b", [_vm._v("MONTO TOTAL : ")]), _vm._v(_vm._s(_vm.currency_type.symbol) + " " + _vm._s(_vm.formatDecimal(_vm.total_amount)))]) : _vm._e()] : _vm._e()], 2)]) : _vm._e()]), _c("div", { staticClass: "form-actions text-end footer-card-default mt-4 px-4 py-3" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.form.items.length > 0 && !_vm.hide_button ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Generar ")]) : _vm._e()], 1)])])]) : _vm._e(), _c("purchase-form-item", { attrs: { "showDialog": _vm.showDialogAddItem, "currency-type-id-active": _vm.form.currency_type_id, "exchange-rate-sale": _vm.form.exchange_rate_sale, "percentage-igv": _vm.percentage_igv, "recordItem": _vm.recordItem }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:recordItem": function($event) {
    _vm.recordItem = $event;
  }, "update:record-item": function($event) {
    _vm.recordItem = $event;
  }, "add": _vm.addRow } }), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "suppliers", "recordId": _vm.personRecordId, "input_person": _vm.personFormInput, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("purchase-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.purchaseNewId, "isUpdate": _vm.propIsUpdate, "showClose": false }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Unidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("Precio Unitario")]), _c("th", { staticClass: "text-end" }, [_vm._v("Descuento")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cargo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Total")]), _c("th")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-right" }, [_c("label", { staticClass: "float-right control-label" }, [_vm._v("NÚMERO PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-right" }, [_c("label", { staticClass: "float-right control-label" }, [_vm._v("FEC EMISIÓN PERCEPCIÓN: ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-lg-10 float-right" }, [_c("label", { staticClass: "float-right control-label" }, [_vm._v("IMPORTE PERCEPCIÓN: ")])]);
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
const form = __component__.exports;
export {
  form as default
};
