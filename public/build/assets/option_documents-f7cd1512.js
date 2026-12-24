import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { D as DocumentOptions } from "./options-088b8349.js";
import { h as hooks } from "./index-9013fab9.js";
import { L as ListRestrictItems } from "./ListRestrictItems-0d498c16.js";
import { b as fnRestrictSaleItemsCpe } from "./functions-0f200c6c.js";
import { h as hydrateItemLots, v as validateItemsLots } from "./lotValidation-ac8eb332.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  components: { DocumentOptions, ListRestrictItems },
  mixins: [
    fnRestrictSaleItemsCpe,
    paymentDestinations
  ],
  props: [
    "show",
    "recordId",
    "showClose",
    "showGenerate"
  ],
  computed: {
    paymentsBalance() {
      const paid = _.round(_.sumBy(this.document.payments || [], (row) => parseFloat(row.payment) || 0), 2);
      return {
        paid,
        diff: _.round((parseFloat(this.document.total) || 0) - paid, 2)
      };
    }
  },
  data() {
    return {
      sellers: [],
      titleDialog: null,
      loading: false,
      resource: "sale-notes",
      resource_documents: "documents",
      errors: {},
      dateValid: false,
      form: {},
      document: {},
      document_types: [],
      all_document_types: [],
      all_series: [],
      series: [],
      generate: false,
      loading_submit: false,
      showDialogDocumentOptions: false,
      documentNewId: null,
      flag_generate: true,
      dispatches: [],
      generate_dispatch: false,
      dispatch_id: null,
      payment_destinations: [],
      payment_method_types: [],
      payment_condition_id: "01",
      fee: [],
      configuration: {},
      global_discount_types: [],
      load_list_document_items: false,
      disabledDateOfIssue: {
        disabledDate: (time) => {
          return false;
        }
      }
    };
  },
  created() {
    this.initForm();
    this.initDocument();
    this.validateDateOfIssue();
  },
  methods: {
    /**
     * Regenera IdLoteSelected en cada ítem (fila + item),
     * igual que invoice_generate.ensureItemsLotsForSubmit().
     */
    ensureItemsLotsForSubmit() {
      if (!Array.isArray(this.document.items))
        return;
      this.document.items.forEach((row, index) => {
        if (!row)
          return;
        hydrateItemLots(row);
        const resolved = row.IdLoteSelected;
        if (resolved === null || resolved === void 0 || resolved === "") {
          return;
        }
        const normalized = Array.isArray(resolved) ? resolved.map((lot) => ({
          id: lot.id,
          code: lot.code,
          compromise_quantity: Number(lot.compromise_quantity) || 0,
          date_of_due: lot.date_of_due || null
        })) : resolved;
        this.$set(row, "IdLoteSelected", normalized);
        if (row.item) {
          this.$set(row.item, "IdLoteSelected", normalized);
        }
        this.$set(this.document.items, index, row);
      });
    },
    firstLotValidationError(errors) {
      if (!errors || typeof errors !== "object")
        return null;
      const keys = Object.keys(errors);
      const preferred = keys.find((key2) => key2.includes("IdLoteSelected"));
      const key = preferred || keys[0];
      if (!key)
        return null;
      const messages = errors[key];
      return Array.isArray(messages) ? messages[0] : String(messages);
    },
    changeDatePaymentCondition(index) {
      const max_date = _.maxBy(this.document.fee, "date");
      if (max_date)
        this.document.date_of_due = max_date.date;
    },
    changePaymentCondition() {
      this.document.fee = [];
      this.document.payments = [];
      if (this.document.payment_condition_id === "01") {
        this.document.payments = this.form.sale_note.payments;
        if (this.document.payments === void 0 || this.document.payments.length < 1) {
          this.clickAddPayment();
        }
      }
      if (this.document.payment_condition_id === "02") {
        this.document.fee = this.getFeesData(this.form.sale_note);
        if (this.document.fee === void 0 || this.document.fee.length < 1) {
          this.clickAddFee();
        }
      }
    },
    validateDateOfIssue() {
      let minDate = hooks().subtract(
        this.configuration.shipping_time_days,
        "days"
      );
      let now = hooks(this.document.date_of_issue);
      if (now.isBefore(minDate) && this.document.document_type_id === "01") {
        this.dateValidError();
      } else if (now.isBefore(minDate) && this.configuration.restrict_receipt_date) {
        this.dateValidError();
      } else {
        this.dateValid = true;
      }
    },
    dateValidError() {
      this.$message.error(
        `No puede seleccionar una fecha menor a ${this.configuration.shipping_time_days} día(s).`
      );
      this.dateValid = false;
    },
    async changeDateOfIssue() {
      this.validateDateOfIssue();
    },
    clickRemoveFee(index) {
      if (this.document.fee.length <= 1) {
        this.$message.warning("Debe quedar al menos una cuota");
        return;
      }
      this.document.fee.splice(index, 1);
      this.calculateFee();
    },
    clickAddFee() {
      if (this.document.fee === void 0)
        this.document.fee = [];
      this.document.fee.push({
        id: null,
        date: hooks().format("YYYY-MM-DD"),
        currency_type_id: this.document.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    calculateFee() {
      let fee_count = this.document.fee.length;
      let total = this.document.total;
      let accumulated = 0;
      let amount = _.round(total / fee_count, 2);
      _.forEach(this.document.fee, (row) => {
        accumulated += amount;
        if (total - accumulated < 0) {
          amount = _.round(total - accumulated + amount, 2);
        }
        row.amount = amount;
      });
    },
    clickCancel(index) {
      if (this.document.payments.length <= 1) {
        this.$message.warning("Debe quedar al menos un pago");
        return;
      }
      this.document.payments.splice(index, 1);
    },
    clickAddPayment() {
      const methods = this.collectable_payment_methods;
      const cash = methods.find((method) => method.goes_to_cash_drawer);
      this.document.payments.push(this.initPaymentDestination({
        id: null,
        document_id: null,
        date_of_payment: hooks().format("YYYY-MM-DD"),
        payment_method_type_id: cash ? cash.id : methods.length ? methods[0].id : "01",
        payment_destination_id: null,
        reference: null,
        payment: 0
      }));
    },
    initForm() {
      this.generate = this.showGenerate ? true : false;
      this.errors = {};
      this.form = {
        id: null,
        external_id: null,
        identifier: null,
        number_full: null,
        date_of_issue: hooks().format("YYYY-MM-DD"),
        seller_id: null,
        sale_note: null
      };
      this.generate_dispatch = false;
    },
    initDocument() {
      this.document = {
        document_type_id: null,
        series_id: null,
        establishment_id: null,
        number: "#",
        date_of_issue: null,
        time_of_issue: null,
        customer_id: null,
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
        subtotal: 0,
        total_igv_free: 0,
        total: 0,
        operation_type_id: null,
        date_of_due: null,
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        additional_information: null,
        actions: {
          format_pdf: "a4"
        },
        quotation_id: null,
        sale_note_id: null,
        payments: [],
        seller_id: null,
        fee: [],
        hotel: {}
      };
    },
    resetDocument() {
      this.generate = this.showGenerate ? true : false;
      this.flag_generate = true;
      this.initDocument();
      this.document.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      this.changeDocumentType();
      this.load_list_document_items = false;
    },
    validatePaymentDestination() {
      let error_by_item = 0;
      let message = "";
      this.document.payments.forEach((item) => {
        if (item.payment_destination_id == null) {
          error_by_item++;
          message = "El destino del pago es obligatorio";
        }
      });
      return {
        error_by_item,
        message
      };
    },
    validatePaymentDate() {
      let error_by_item = 0;
      let message = "";
      this.document.fee.forEach((item) => {
        var date_issue = hooks(this.document.date_of_issue).format("YYYY-MM-DD");
        var date_payment = hooks(item.date).format("YYYY-MM-DD");
        if (date_issue >= date_payment) {
          error_by_item++;
          message = "Verificar fechas de pago, no pueden ser anteriores o igual a la fecha de emisión";
        }
      });
      return {
        error_by_item,
        message
      };
    },
    async submit() {
      const validate_restrict_sale_items_cpe = this.fnValidateRestrictSaleItemsCpe(this.document);
      if (!validate_restrict_sale_items_cpe.success)
        return this.$message.error(validate_restrict_sale_items_cpe.message);
      if (this.document.items.length === 0)
        return this.$message.error("No tiene productos agregados.");
      this.ensureItemsLotsForSubmit();
      const lotsValidation = validateItemsLots(this.document.items);
      if (!lotsValidation.valid) {
        return this.$message.error(lotsValidation.message);
      }
      if (this.generate_dispatch) {
        if (!this.dispatch_id) {
          return this.$message.error("Debe seleccionar una guía base");
        }
      }
      let validate_payment_destination = await this.validatePaymentDestination();
      if (validate_payment_destination.error_by_item > 0) {
        return this.$message.error(validate_payment_destination.message);
      }
      let validate_payment_date = this.validatePaymentDate();
      if (validate_payment_date.error_by_item > 0) {
        return this.$message.error(validate_payment_date.message);
      }
      this.loading_submit = true;
      this.document.exchange_rate_sale = 1;
      this.ensureItemsLotsForSubmit();
      await this.$http.post(`/${this.resource_documents}`, this.document).then(async (response) => {
        if (response.data.success) {
          this.documentNewId = response.data.data.id;
          if (this.configuration.send_auto && this.document.document_type_id === "01") {
            await this.sendDocument(this.documentNewId);
          } else if (this.configuration.ticket_single_shipment && this.document.document_type_id === "03") {
            await this.sendDocument(this.documentNewId);
          }
          this.showDialogDocumentOptions = true;
          this.$http.get(`/${this.resource}/changed/${this.form.id}`).then(() => {
            this.$eventHub.$emit("reloadData");
          });
          this.resetDocument();
          this.$emit("hasGeneratedDocument");
          this.$emit("update:show", false);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data;
          const lotError = this.firstLotValidationError(error.response.data);
          if (lotError) {
            this.$message.error(lotError);
          }
        } else {
          this.$message.error(error.response && error.response.data && error.response.data.message || "Ocurrió un error al generar el comprobante");
        }
      }).then(() => {
        this.loading_submit = false;
        $.each($(".v-modal"), function(a, b) {
          $(b).css("z-index", $(b).css("z-index") - 5);
        });
      });
    },
    // El comprobante ya está registrado: si el envío falla (504, red, etc.) no se debe
    // interrumpir el flujo de éxito, o el usuario cree que no se emitió y lo vuelve a generar.
    async sendDocument(id) {
      try {
        return await this.$http.get(`/documents/send/${id}`);
      } catch (error) {
        console.error(error);
        const message = "Ya se generó el comprobante, pero no se obtuvo respuesta del envío a SUNAT. Revise su estado en el listado y, de ser necesario, reenvíelo.";
        this.$message.warning(message);
        return {
          data: {
            success: false,
            message,
            response: { sent: false }
          }
        };
      }
    },
    validatePaymentDates() {
      var valid = _.filter(this.document.payments, (item) => {
        return true;
      });
      return valid;
    },
    getPaymentsData(q) {
      let sale_note_payments = q.payments;
      if (this.form.payments !== void 0 && Array.isArray(this.form.payments)) {
        let new_payments = [];
        this.form.payments.forEach((row) => {
          const payment = { ...row };
          if (!_.some(this.payment_destinations, { id: row.payment_destination_id })) {
            payment.payment_destination_id = null;
          }
          new_payments.push(payment);
        });
        sale_note_payments = new_payments;
      }
      return sale_note_payments;
    },
    getFeesData(q) {
      const fees = q && Array.isArray(q.fee) ? q.fee : [];
      return fees.map((row) => {
        const date = row.date && hooks(row.date).isValid() ? hooks(row.date).format("YYYY-MM-DD") : hooks().format("YYYY-MM-DD");
        return {
          id: null,
          document_id: null,
          payment_method_type_id: row.payment_method_type_id || null,
          date,
          currency_type_id: row.currency_type_id || this.document.currency_type_id,
          amount: _.round(parseFloat(row.amount) || 0, 2)
        };
      });
    },
    assignDocument() {
      let q = this.form.sale_note;
      this.document.establishment_id = q.establishment_id;
      this.document.date_of_issue = hooks().format("YYYY-MM-DD");
      this.document.date_of_due = q.due_date || hooks().format("YYYY-MM-DD");
      this.document.time_of_issue = hooks().format("HH:mm:ss");
      this.document.customer_id = q.customer_id;
      this.document.currency_type_id = q.currency_type_id;
      this.document.purchase_order = null;
      this.document.exchange_rate_sale = q.exchange_rate_sale;
      this.document.total_prepayment = q.total_prepayment;
      this.document.total_charge = q.total_charge;
      this.document.total_discount = q.total_discount;
      this.document.total_exportation = q.total_exportation;
      this.document.total_free = q.total_free;
      this.document.total_taxed = q.total_taxed;
      this.document.total_unaffected = q.total_unaffected;
      this.document.total_exonerated = q.total_exonerated;
      this.document.total_igv = q.total_igv;
      this.document.total_igv_free = q.total_igv_free;
      this.document.total_base_isc = q.total_base_isc;
      this.document.total_isc = q.total_isc;
      this.document.total_base_other_taxes = q.total_base_other_taxes;
      this.document.total_other_taxes = q.total_other_taxes;
      this.document.total_taxes = q.total_taxes;
      this.document.total_value = _.round(
        parseFloat(q.total_taxed || 0) + parseFloat(q.total_exonerated || 0) + parseFloat(q.total_unaffected || 0) + parseFloat(q.total_exportation || 0),
        2
      );
      this.document.subtotal = q.subtotal;
      this.document.total = q.total;
      this.document.operation_type_id = "0101";
      this.document.items = q.items;
      this.document.purchase_order = q.purchase_order || "";
      this.document.additional_information = q.observation || "";
      this.document.charges = q.charges;
      this.document.discounts = q.discounts;
      this.document.attributes = [];
      this.document.guides = q.guides;
      this.document.actions = {
        format_pdf: "a4"
      };
      this.document.sale_note_id = this.form.id;
      this.document.payments = this.getPaymentsData(q);
      this.document.seller_id = q.seller_id;
      this.document.user_id = q.user_id;
      this.document.fee = this.getFeesData(q);
      this.document.payment_condition_id = q.payment_condition_id;
      if (this.document.payment_condition_id === void 0 || this.document.payments.length > 0) {
        this.document.payment_condition_id = "01";
      }
      if (Array.isArray(this.document.items)) {
        this.document.items.forEach((row) => hydrateItemLots(row));
      }
      this.assignPlateNumberToItems(q);
    },
    async assignPlateNumberToItems(sale_note) {
      if (sale_note.plate_number) {
        await this.document.items.forEach((item) => {
          let empty_attributes = _.isEmpty(item.attributes);
          if (empty_attributes) {
            item.attributes = [];
            let attribute = _.find(item.attributes, { "attribute_type_id": "7000" });
            if (!attribute) {
              item.attributes.push({
                attribute_type_id: "7000",
                description: "Gastos Art. 37 Renta:  Número de Placa",
                value: sale_note.plate_number,
                start_date: null,
                end_date: null,
                duration: null
              });
            }
          }
        });
      }
    },
    async create() {
      await this.$http.get(`/${this.resource}/option/tables`).then((response) => {
        this.all_document_types = response.data.document_types_invoice;
        this.all_series = response.data.series;
        this.payment_destinations = response.data.payment_destinations;
        this.payment_method_types = response.data.payment_method_types;
        this.sellers = response.data.sellers;
        this.configuration = response.data.configuration;
        this.global_discount_types = response.data.global_discount_types;
        this.updateDatePickerOptions();
      });
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.validateIdentityDocumentType();
        this.assignDocument();
        this.load_list_document_items = true;
        this.titleDialog = "Nota de venta registrada: " + this.form.number_full;
      });
      await this.$http.get(`/${this.resource}/dispatches`).then((response) => {
        this.dispatches = response.data;
      });
    },
    changeDocumentType() {
      this.filterSeries();
    },
    async validateIdentityDocumentType() {
      let identity_document_types = ["0", "1"];
      if (identity_document_types.includes(this.form.sale_note.customer.identity_document_type_id)) {
        this.document_types = _.filter(this.all_document_types, { "id": "03" });
      } else {
        this.document_types = this.all_document_types;
      }
      this.document.document_type_id = this.document_types.length > 0 ? this.document_types[0].id : null;
      await this.changeDocumentType();
    },
    filterSeries() {
      this.document.series_id = null;
      this.series = _.filter(this.all_series, { "document_type_id": this.document.document_type_id });
      this.document.series_id = this.series.length > 0 ? this.series[0].id : null;
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewQuotation() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:show", false);
      this.initForm();
      this.resetDocument();
    },
    clickToPrint() {
      window.open(`/downloads/saleNote/sale_note/${this.form.external_id}`, "_blank");
    },
    updateDatePickerOptions() {
      if (this.configuration && this.configuration.shipping_time_days) {
        const minDate = hooks().subtract(this.configuration.shipping_time_days, "days");
        const maxDate = hooks().add(this.configuration.shipping_time_days, "days");
        this.disabledDateOfIssue = {
          disabledDate: (time) => {
            return time.getTime() < minDate.startOf("day").valueOf() || time.getTime() > maxDate.endOf("day").valueOf();
          }
        };
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.show, "width": "50%", "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.document_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo comprobante")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "popper-class": "el-select-document_type", "dusk": "document_type_id" }, on: { "change": _vm.changeDocumentType }, model: { value: _vm.document.document_type_id, callback: function($$v) {
    _vm.$set(_vm.document, "document_type_id", $$v);
  }, expression: "document.document_type_id" } }, _vm._l(_vm.document_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.document_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.document_type_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.number } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Observaciones")]), _c("el-input", { attrs: { "type": "textarea", "autosize": "" }, model: { value: _vm.document.additional_information, callback: function($$v) {
    _vm.$set(_vm.document, "additional_information", $$v);
  }, expression: "document.additional_information" } })], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.seller_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Vendedor")]), _c("el-select", { attrs: { "clearable": "" }, model: { value: _vm.document.seller_id, callback: function($$v) {
    _vm.$set(_vm.document, "seller_id", $$v);
  }, expression: "document.seller_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } }, [_vm._v(_vm._s(option.name) + " ")]);
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.payment_condition_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición de pago")]), _c("el-select", { attrs: { "popper-class": "el-select-document_type", "dusk": "document_type_id" }, on: { "change": _vm.changePaymentCondition }, model: { value: _vm.document.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.document, "payment_condition_id", $$v);
  }, expression: "document.payment_condition_id" } }, [_c("el-option", { attrs: { "value": "02", "label": "Crédito" } }), _c("el-option", { attrs: { "value": "01", "label": "Contado" } })], 1), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de emisión")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false, "picker-options": _vm.disabledDateOfIssue }, on: { "change": _vm.changeDateOfIssue }, model: { value: _vm.document.date_of_issue, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_issue", $$v);
  }, expression: "document.date_of_issue" } }), _vm.errors.date_of_issue ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_issue[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.date_of_issue } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de vencimiento")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: _vm.document.date_of_due, callback: function($$v) {
    _vm.$set(_vm.document, "date_of_due", $$v);
  }, expression: "document.date_of_due" } }), _vm.errors.date_of_due ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_of_due[0]) } }) : _vm._e()], 1)]), _c("br"), _c("div", { staticClass: "col-lg-8 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.dipatch_id } }, [_c("el-checkbox", { model: { value: _vm.generate_dispatch, callback: function($$v) {
    _vm.generate_dispatch = $$v;
  }, expression: "generate_dispatch" } }, [_vm._v("Generar Guía Remisión")]), _vm.generate_dispatch ? _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "popper-class": "el-select-document_type", "filterable": "" }, model: { value: _vm.dispatch_id, callback: function($$v) {
    _vm.dispatch_id = $$v;
  }, expression: "dispatch_id" } }, _vm._l(_vm.dispatches, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.number_full } });
  }), 1) : _vm._e(), _vm.errors.dipatch_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.dipatch_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-lg-12 mt-2" }, [_c("div", { staticClass: "checkout-panel__payment" }, [_c("div", { staticClass: "table-overflow-x-auto px-1" }, [_vm.document.payment_condition_id === "02" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.fee.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Fecha")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.fee, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Fecha" } }, [_c("el-date-picker", { attrs: { "clearable": false, "format": "dd/MM/yyyy", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": function($event) {
      return _vm.changeDatePaymentCondition(index);
    } }, model: { value: row.date, callback: function($$v) {
      _vm.$set(row, "date", $$v);
    }, expression: "row.date" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.amount, callback: function($$v) {
      _vm.$set(row, "amount", $$v);
    }, expression: "row.amount" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.fee.length <= 1 }, attrs: { "type": "button", "title": "Eliminar cuota" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveFee(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddFee.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar cuota ")])])], 2) : _vm._e(), _vm.document.payment_condition_id != "02" ? _c("div", { staticClass: "payment-lines" }, [_vm.document.payments.length > 0 ? _c("div", { staticClass: "payment-lines__head" }, [_c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Método de pago")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Destino")]), _c("span", { staticClass: "payment-lines__cell" }, [_vm._v("Referencia")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--amount" }, [_vm._v("Monto")]), _c("span", { staticClass: "payment-lines__cell payment-lines__cell--action" })]) : _vm._e(), _vm._l(_vm.document.payments, function(row, index) {
    return _c("div", { key: index, staticClass: "payment-lines__row" }, [_c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Método de pago" } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onPaymentMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, [_vm.paymentMethodOf(row) ? _c("span", { staticClass: "payment-lines__prefix", attrs: { "slot": "prefix" }, slot: "prefix" }, [_vm.paymentMethodOf(row).logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": _vm.paymentMethodOf(row).logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: _vm.paymentMethodOf(row).monogram_color } }, [_vm._v(_vm._s(_vm.paymentMethodOf(row).initials))])]) : _vm._e(), _vm._l(_vm.collectable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    })], 2)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Destino" } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1)], 1), _c("div", { staticClass: "payment-lines__cell", attrs: { "data-label": "Referencia" } }, [_c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--amount", attrs: { "data-label": "Monto" } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } })], 1), _c("div", { staticClass: "payment-lines__cell payment-lines__cell--action" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad payment-lines__remove", class: { "payment-lines__remove--hidden": _vm.document.payments.length <= 1 }, attrs: { "type": "button", "title": "Eliminar pago" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("div", { staticClass: "payment-lines__footer" }, [_c("button", { staticClass: "btn btn-sm btn-link text-decoration-none px-0", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPayment.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Agregar pago ")]), _vm.document.payments.length > 0 ? _c("span", { staticClass: "payment-lines__balance" }, [_vm._v(" Pagado "), _c("strong", [_vm._v(_vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.paid.toFixed(2)))]), _vm.paymentsBalance.diff > 0 ? _c("span", { staticClass: "text-danger" }, [_vm._v(" · Falta " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.paymentsBalance.diff.toFixed(2)) + " ")]) : _vm.paymentsBalance.diff < 0 ? _c("span", { staticClass: "text-warning" }, [_vm._v(" · Excede " + _vm._s(_vm.document.currency_type_id) + " " + _vm._s(Math.abs(_vm.paymentsBalance.diff).toFixed(2)) + " ")]) : _vm._e()]) : _vm._e()])], 2) : _vm._e()])])]), _vm.fnApplyRestrictSaleItemsCpe ? [_vm.load_list_document_items ? _c("list-restrict-items", { staticClass: "mt-3", attrs: { "form": _vm.document, "configuration": _vm.configuration, "globalDiscountTypes": _vm.global_discount_types } }) : _vm._e()] : _vm._e()], 2), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _vm.flag_generate ? _c("el-button", { attrs: { "type": "primary", "disabled": !_vm.dateValid, "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Generar")]) : _vm._e()], 1), _c("document-options", { attrs: { "showDialog": _vm.showDialogDocumentOptions, "recordId": _vm.documentNewId, "generatDispatch": _vm.generate_dispatch, "dispatchId": _vm.dispatch_id, "isContingency": false, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDocumentOptions = $event;
  } } }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.document.total > 0, expression: "document.total > 0" }], staticClass: "col-lg-12" }, [_c("div", { staticClass: "form-group pull-right" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Total ")]), _vm._v(" "), _c("br"), _c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.document.currency_type_id) + " " + _vm._s(_vm.document.total))])]), _c("br")])], 1)], 1);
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
const SaleNoteGenerate = __component__.exports;
export {
  SaleNoteGenerate as S
};
