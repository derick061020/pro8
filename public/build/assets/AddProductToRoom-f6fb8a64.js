import { f as findMethod, d as destinationForMethod } from "./paymentDestination-94e46bd8.js";
import { f as functions } from "./functions-36dc29db.js";
import { h as hooks } from "./index-9013fab9.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { S as SaleNoteOptions } from "./options-60c378da.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./functions-fb58c2e1.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./QrApiTemplate-9f0b1137.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
const _sfc_main = {
  components: {
    // DocumentFormItem,
    SaleNoteOptions
  },
  mixins: [
    functions
  ],
  props: {
    rent: {
      type: Object,
      required: true
    },
    products: {
      type: Array,
      required: false,
      default: []
    },
    configuration: {
      type: Object,
      required: true
    },
    establishment: {
      type: Object,
      required: true
    },
    allSeries: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      title: "",
      showDialogAddItem: false,
      recordItem: null,
      form: {
        products: [],
        subtotal: 0,
        total: 0,
        igv: 0,
        date_of_issue: hooks().format("YYYY-MM-DD"),
        establishment_id: null,
        sale_note_id: null
      },
      errors: {},
      typeUser: "admin",
      loading: false,
      payment_method_types: [],
      payment_destinations: [],
      resource_documents: "sale-notes",
      document: {
        payments: [],
        items: []
      },
      series: [],
      form_cash_document: {},
      showDialogSaleNoteOptions: false
    };
  },
  computed: {
    ...mapState([
      "config"
    ]),
    canMakePayment: function() {
      if (this.form.sale_note_id != null || !this.isAtLeastOneNotRegister()) {
        return false;
      }
      return true;
    }
  },
  async mounted() {
    this.form.establishment_id = this.establishment.id;
    this.getPercentageIgv();
    if (this.products) {
      const products = this.products.map((p) => {
        p.item.payment_status = p.payment_status;
        p.item.is_registered = p.id ? true : false;
        p.item.id = p.id;
        p.item.document = p.document;
        return p.item;
      });
      this.form.products = products;
      this.onCalculateTotals();
    }
    this.series = _.filter(this.allSeries, {
      document_type_id: "80"
    });
    await this.initDocument();
  },
  async created() {
    this.title = `Habitación ${this.rent.room.name} - Agregar productos`;
    await this.getTables();
  },
  methods: {
    onMethodChange(p) {
      const m = findMethod(this.payment_method_types, p.rent_payment.payment_method_type_id);
      p.rent_payment.payment_destination_id = destinationForMethod(m, this.payment_destinations, p.rent_payment.payment_destination_id);
    },
    changePaymentStatus(index) {
      this.form.products[index].rent_payment.payment_destination_id = null;
      this.form.products[index].rent_payment.payment_method_type_id = null;
    },
    isPaid(row) {
      return row.payment_status === "PAID";
    },
    isAtLeastOnePaid(items) {
      return items.some((item) => item.payment_status === "PAID");
    },
    isAtLeastOneNotRegister() {
      return this.form.products.some((item) => item.is_registered === false);
    },
    async getTables() {
      this.loading = true;
      await this.$http.get("/hotels/reception/rent-products-tables").then((response) => {
        this.payment_method_types = response.data.payment_method_types;
        this.payment_destinations = response.data.payment_destinations;
      }).finally(() => {
        this.loading = false;
      });
    },
    async onSubmit() {
      this.form.products = this.form.products.filter((item) => item.is_registered === false);
      if (this.isAtLeastOnePaid(this.form.products)) {
        const paidProducts = this.form.products.filter((item) => item.payment_status === "PAID");
        this.document.items.push(...paidProducts);
        this.$message({
          message: "Producto(s) pagado(s) agregado(s) a la habitación. No se generó comprobante automáticamente.",
          type: "info",
          duration: 3e3
        });
      }
      this.loading = true;
      this.$http.post(
        `/hotels/reception/${this.rent.id}/rent/products/store`,
        this.form
      ).then((response) => {
        if (this.form.sale_note_id == null) {
          window.location.href = this.getReturnUrl();
        }
        this.$message({
          message: response.data.message,
          type: "success"
        });
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onTotalDeleteProduct() {
      this.$confirm(
        "¿Estás seguro de eliminar todos los productos?",
        "Cuidado",
        {
          confirmButtonText: "Si",
          cancelButtonText: "No",
          type: "warning"
        }
      ).then(() => {
        this.onSubmit();
      }).catch(() => {
      });
    },
    onDeleteProduct(index) {
      this.$confirm(
        "¿Estás seguro de eliminar el producto seleccionado?",
        "Cuidado",
        {
          confirmButtonText: "Sí",
          cancelButtonText: "No",
          type: "warning"
        }
      ).then(() => {
        this.form.products.splice(index, 1);
        this.onCalculateTotals();
      }).catch(() => {
      });
    },
    onOpenModalProducts() {
      this.showDialogAddItem = true;
    },
    onCalculateTotals() {
      const unRegisteredProducts = this.form.products.filter((p) => p.is_registered === false);
      this.form.subtotal = unRegisteredProducts.map((p) => p.total_value).reduce((a, p) => a + p, 0);
      this.form.igv = unRegisteredProducts.map((p) => p.total_igv).reduce((a, p) => a + p, 0);
      this.form.total = this.form.subtotal + this.form.igv;
    },
    getDefaultValuesRentPayment() {
      let payment_method_type_id = null;
      let payment_destination_id = null;
      if (this.payment_method_types.length > 0) {
        payment_method_type_id = this.payment_method_types[0].id;
      }
      if (this.payment_destinations.length > 0) {
        const exist_cash = _.find(this.payment_destinations, { id: "cash" });
        payment_destination_id = exist_cash ? exist_cash.id : this.payment_destinations[0].id;
      }
      return {
        payment_method_type_id,
        payment_destination_id
      };
    },
    async onAddItem(product) {
      const { payment_method_type_id, payment_destination_id } = await this.getDefaultValuesRentPayment();
      const newProduct = {
        id: null,
        payment_status: "PAID",
        affectation_igv_type_id: product.affectation_igv_type_id,
        attributes: product.attributes,
        charges: product.charges,
        discounts: product.discounts,
        item_id: product.item_id,
        name_product_pdf: product.name_product_pdf,
        percentage_igv: product.percentage_igv,
        percentage_isc: product.percentage_isc,
        percentage_other_taxes: product.percentage_other_taxes,
        price_type_id: product.price_type_id,
        quantity: product.quantity,
        system_isc_type_id: product.system_isc_type_id,
        total: product.total,
        total_base_igv: product.total_base_igv,
        total_base_isc: product.total_base_isc,
        total_base_other_taxes: product.total_base_other_taxes,
        total_charge: product.total_charge,
        total_discount: product.total_discount,
        total_igv: product.total_igv,
        total_isc: product.total_isc,
        total_other_taxes: product.total_other_taxes,
        total_plastic_bag_taxes: product.total_plastic_bag_taxes,
        total_taxes: product.total_taxes,
        total_value: product.total_value,
        unit_price: product.unit_price,
        unit_value: product.unit_value,
        warehouse_id: product.warehouse_id,
        input_unit_price_value: product.input_unit_price_value,
        item: this.getNewItem(product),
        rent_payment: {
          payment_method_type_id,
          payment_destination_id,
          reference: null,
          payment: product.total
        },
        is_registered: false,
        document: "",
        is_various_item: product.various_item
      };
      const repeteads = this.form.products.filter(
        (p) => product.various_item && p.item_id === newProduct.item_id ? false : p.item_id === newProduct.item_id && p.is_registered == false
      );
      if (repeteads.length > 0) {
        this.form.products = this.form.products.map((p) => {
          if (!p.is_various_item && p.item_id === newProduct.item_id && p.is_registered == false) {
            return newProduct;
          }
          return p;
        });
      } else {
        this.form.products.push(newProduct);
      }
      this.onCalculateTotals();
    },
    getNewItem(product) {
      let new_item = product.item;
      new_item.item_type_id = product.item.item_type_id;
      new_item.item_code = product.item.item_code;
      new_item.item_code_gs1 = product.item.item_code_gs1;
      new_item.presentation = product.item.presentation;
      new_item.IdLoteSelected = product.item.IdLoteSelected;
      return new_item;
    },
    initDocument() {
      this.document = {
        customer_id: this.rent.customer_id,
        customer: this.rent.customer,
        document_type_id: "80",
        series_id: this.series.length > 0 ? this.series[0].id : null,
        prefix: "NV",
        establishment_id: this.establishment.id,
        number: "#",
        date_of_issue: hooks().format("YYYY-MM-DD"),
        time_of_issue: hooks().format("HH:mm:ss"),
        currency_type_id: "PEN",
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
        subtotal: 0,
        operation_type_id: "0101",
        date_of_due: hooks().format("YYYY-MM-DD"),
        delivery_date: hooks().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        additional_information: null,
        actions: {
          format_pdf: "a4"
        },
        dispatch_id: null,
        dispatch: null,
        is_receivable: false,
        payments: [],
        hotel: {},
        hotel_data_persons: [],
        source_module: "HOTEL",
        hotel_rent_id: null
      };
    },
    async onGoToInvoice() {
      try {
        await this.onCalculateTotalsDocument();
        await this.setDataPayments();
        let validate_payment_destination = this.validatePaymentDestination();
        if (validate_payment_destination.error_by_item > 0) {
          return this.$message.error("El destino del pago es obligatorio");
        }
        this.loading = true;
        const response = await this.$http.post(`/${this.resource_documents}`, this.document);
        if (response.data.success) {
          this.form.sale_note_id = response.data.data.id;
          this.successGoToInvoice();
          this.$emit("update:showDialog", false);
          this.saveCashDocument();
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        console.error("Error en onGoToInvoice:", error);
        if (error.response) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message || "Error inesperado");
        }
      } finally {
        this.loading = false;
      }
    },
    saveCashDocument() {
      this.$http.post(`/cash/cash_document`, this.form_cash_document).then((response) => {
        if (!response.data.success) {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onCalculateTotalsDocument() {
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      let total_plastic_bag_taxes = 0;
      let total_discount = 0;
      let total_charge = 0;
      this.document.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "20") {
          total_exonerated += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) > -1) {
          total_igv += parseFloat(row.total_igv);
          total += parseFloat(row.total);
        }
        total_value += parseFloat(row.total_value);
        total_plastic_bag_taxes += parseFloat(row.total_plastic_bag_taxes);
        if (["13", "14", "15"].includes(row.affectation_igv_type_id)) {
          let unit_value = row.total_value / row.quantity / (1 + this.percentage_igv / 100);
          let total_value_partial = unit_value * row.quantity;
          row.total_taxes = row.total_value - total_value_partial;
          row.total_igv = row.total_value - total_value_partial;
          row.total_base_igv = total_value_partial;
          total_value -= row.total_value;
        }
      });
      this.document.total_exportation = _.round(total_exportation, 2);
      this.document.total_taxed = _.round(total_taxed, 2);
      this.document.total_exonerated = _.round(total_exonerated, 2);
      this.document.total_unaffected = _.round(total_unaffected, 2);
      this.document.total_free = _.round(total_free, 2);
      this.document.total_igv = _.round(total_igv, 2);
      this.document.total_value = _.round(total_value, 2);
      this.document.total_taxes = _.round(total_igv, 2);
      this.document.total_plastic_bag_taxes = _.round(
        total_plastic_bag_taxes,
        2
      );
      this.document.total = _.round(
        total + this.document.total_plastic_bag_taxes,
        2
      );
      this.document.subtotal = _.round(
        this.document.total,
        2
      );
    },
    validatePaymentDestination() {
      let error_by_item = 0;
      this.document.payments.forEach((item) => {
        if (item.payment_destination_id == null)
          error_by_item++;
      });
      return {
        error_by_item
      };
    },
    successGoToInvoice() {
      this.initFormCashDocument();
      this.form_cash_document.sale_note_id = this.form.sale_note_id;
      this.showDialogSaleNoteOptions = true;
    },
    initFormCashDocument() {
      this.form_cash_document = {
        document_id: null,
        sale_note_id: null
      };
    },
    async setDataPayments() {
      this.document.payments = this.document.items.map((item) => ({
        id: null,
        document_id: null,
        date_of_payment: this.document.date_of_issue,
        payment_method_type_id: item.rent_payment.payment_method_type_id,
        payment_destination_id: item.rent_payment.payment_destination_id,
        reference: item.rent_payment.reference,
        payment: item.total
      }));
    },
    // Destino al salir de esta pantalla. Si se llegó desde el checkout
    // (?return=checkout) se vuelve al checkout de esa renta; si no, a
    // recepción como siempre.
    getReturnUrl() {
      const params = new URLSearchParams(window.location.search);
      if (params.get("return") === "checkout" && this.rent && this.rent.id) {
        return `/hotels/reception/${this.rent.id}/rent/checkout`;
      }
      return "/hotels/reception";
    },
    onGotoBack() {
      window.location.href = this.getReturnUrl();
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "pull-right right-wrapper" }, [_c("el-button", { staticClass: "mt-2 me-2", attrs: { "type": "primary" }, on: { "click": _vm.onOpenModalProducts } }, [_c("i", { staticClass: "fa fa-plus" }), _c("span", { staticClass: "ms-2" }, [_vm._v("Agregar Producto")])])], 1)]), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row justify-content-between" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.form.products, function(p, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(p.item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm._f("toDecimals")(p.quantity)))]), _c("td", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm._f("toDecimals")(p.input_unit_price_value)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm._f("toDecimals")(p.total)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(p.document))]), _c("td", { staticClass: "text-center" }, [_c("div", { staticClass: "d-inline-block", staticStyle: { "max-width": "150px" } }, [_c("el-select", { attrs: { "placeholder": "Proceso de pago", "disabled": p.is_registered }, on: { "change": function($event) {
      return _vm.changePaymentStatus(index);
    } }, model: { value: p.payment_status, callback: function($$v) {
      _vm.$set(p, "payment_status", $$v);
    }, expression: "p.payment_status" } }, [_c("el-option", { attrs: { "label": "Cancelado", "value": "PAID" } }), _c("el-option", { attrs: { "label": "Cargar a habitación", "value": "DEBT" } })], 1), _vm.errors.payment_status ? _c("div", { staticClass: "form-control-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.payment_status[0]) + " ")]) : _vm._e()], 1)]), _c("td", { staticStyle: { "max-width": "150px" } }, [_vm.isPaid(p) ? [_c("div", { staticClass: "form-group mb-2 me-2", class: { "has-danger": _vm.errors[`products.${index}.rent_payment.payment_method_type_id`] } }, [_c("el-select", { attrs: { "filterable": "", "disabled": p.is_registered }, on: { "change": function($event) {
      return _vm.onMethodChange(p);
    } }, model: { value: p.rent_payment.payment_method_type_id, callback: function($$v) {
      _vm.$set(p.rent_payment, "payment_method_type_id", $$v);
    }, expression: "p.rent_payment.payment_method_type_id" } }, _vm._l(_vm.payment_method_types, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color || "#64748b" } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    }), 1), _vm.errors[`products.${index}.rent_payment.payment_method_type_id`] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors[`products.${index}.rent_payment.payment_method_type_id`][0]) } }) : _vm._e()], 1)] : _vm._e()], 2), _c("td", { staticStyle: { "max-width": "150px" } }, [_vm.isPaid(p) ? [_c("div", { staticClass: "form-group mb-2 me-2", class: { "has-danger": _vm.errors[`products.${index}.rent_payment.payment_destination_id`] } }, [_c("el-select", { attrs: { "filterable": "", "disabled": p.is_registered }, model: { value: p.rent_payment.payment_destination_id, callback: function($$v) {
      _vm.$set(p.rent_payment, "payment_destination_id", $$v);
    }, expression: "p.rent_payment.payment_destination_id" } }, _vm._l(_vm.payment_destinations, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1), _vm.errors[`products.${index}.rent_payment.payment_destination_id`] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors[`products.${index}.rent_payment.payment_destination_id`][0]) } }) : _vm._e()], 1)] : _vm._e()], 2), _c("td", [_c("el-button", { attrs: { "type": "danger", "disabled": p.is_registered }, on: { "click": function($event) {
      return _vm.onDeleteProduct(index);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])], 1)]);
  }), 0), _vm.form.products.length > 0 ? _c("tfoot", [_c("tr", [_vm._m(1), _c("td", { staticClass: "text-end" }, [_c("strong", [_vm._v(_vm._s(_vm._f("toDecimals")(this.form.subtotal)))])]), _vm._m(2), _c("td", { staticClass: "text-end" }, [_c("strong", [_vm._v(_vm._s(_vm._f("toDecimals")(this.form.total)))])])]), _vm._m(3)]) : _vm._e()])]), _c("div", { staticClass: "d-flex align-items-center flex-column-mb", staticStyle: { "justify-content": "space-between" } }, [_vm._m(4), _vm.errors.products ? _c("div", { staticClass: "form-control-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.products[0]) + " ")]) : _vm._e(), _c("div", { staticClass: "pull-right col-md-2 form-group" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2 mt-4" }, [_c("el-button", { staticClass: "second-buton btn btn-default me-1", staticStyle: { "min-width": "180px" }, on: { "click": _vm.onGotoBack } }, [_vm._v(" Cancelar ")]), _vm.canMakePayment ? [_c("el-button", { staticClass: "btn m-1", staticStyle: { "min-width": "180px" }, attrs: { "disabled": _vm.loading, "loading": _vm.loading, "type": "primary" }, on: { "click": _vm.onSubmit } }, [_c("i", { staticClass: "fa fa-save" }), _c("span", { staticClass: "ms-2" }, [_vm._v("Guardar")])]), this.products.length > 0 && _vm.form.products.length < 1 ? _c("div", { staticClass: "pull-right" }, [_c("el-button", { staticClass: "btn m-1", staticStyle: { "min-width": "180px" }, attrs: { "disabled": _vm.loading, "loading": _vm.loading, "type": "primary" }, on: { "click": _vm.onTotalDeleteProduct } }, [_c("i", { staticClass: "fa fa-save" }), _c("span", { staticClass: "ms-2" }, [_vm._v("Guardar")])])], 1) : _vm._e()] : _vm._e()], 2)])])])]), _c("tenant-documents-items-list", { attrs: { "configuration": _vm.configuration, "editNameProduct": _vm.configuration.edit_name_product, "exchange-rate-sale": 0, "isEditItemNote": false, "recordItem": _vm.recordItem, "showDialog": _vm.showDialogAddItem, "typeUser": _vm.typeUser, "percentageIgv": _vm.percentage_igv, "currency-type-id-active": "PEN", "operation-type-id": "0101" }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddItem = $event;
  }, "add": _vm.onAddItem } }), _c("sale-note-options", { attrs: { "configuration": _vm.config, "recordId": _vm.form.sale_note_id, "showClose": true, "showDialog": _vm.showDialogSaleNoteOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-center" }, [_vm._v("Precio")]), _c("th", { staticClass: "text-end" }, [_vm._v("Importe")]), _c("th", { staticClass: "text-center" }, [_vm._v("Comprobante")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado del pago")]), _c("th", { staticClass: "text-center" }, [_vm._v("M. Pago")]), _c("th", { staticClass: "text-center" }, [_vm._v("Destino")]), _c("th", { staticClass: "text-end" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("td", { staticClass: "text-end" }, [_c("strong", [_vm._v("SUBTOTAL")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("td", { staticClass: "text-end" }, [_c("strong", [_vm._v("TOTAL")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("tr", [_c("td")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "form-control-feedback" }, [_c("p", [_vm._v("El valor total es del último pedido que esta realizando")])]);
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
const AddProductToRoom = __component__.exports;
export {
  AddProductToRoom as default
};
