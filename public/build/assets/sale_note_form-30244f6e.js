import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { S as SelectLotsForm } from "./lots-ad045c92.js";
import { L as LotsGroup } from "./lots_group-556b96f9.js";
import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
const _sfc_main$2 = {
  props: ["showDialog", "lots", "stock"],
  data() {
    return {
      titleDialog: "Series",
      loading: false,
      errors: {},
      form: {},
      search: "",
      lots_: []
    };
  },
  async created() {
  },
  watch: {
    lots(val) {
      this.lots_ = val;
    }
  },
  methods: {
    filter() {
      if (this.search) {
        this.lots_ = _.filter(this.lots, (x) => x.series.toUpperCase().includes(this.search.toUpperCase()));
      } else {
        this.lots_ = this.lots;
      }
    },
    create() {
    },
    async submit() {
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("addRowSelectLot", this.lots_);
    },
    async clickCancelSubmit() {
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "40%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12 table-responsive" }, [_c("div", { staticClass: "col-lg-5 col-md-5 col-sm-12 pb-2" }, [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar serie ...", "prefix-icon": "el-icon-search" }, on: { "input": _vm.filter }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } })], 1), _c("table", { staticClass: "table", attrs: { "width": "100%" } }, [_c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_c("th", { staticClass: "text-center" }, [_vm._v("Seleccionar")]), _c("th", [_vm._v("Cod. Lote")]), _c("th", [_vm._v("Serie")]), _c("th", [_vm._v("Fecha")])])]), _c("tbody", _vm._l(_vm.lots_, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", { staticClass: "text-center" }, [_c("el-checkbox", { model: { value: row.has_sale, callback: function($$v) {
      _vm.$set(row, "has_sale", $$v);
    }, expression: "row.has_sale" } })], 1), _c("td", [_vm._v(" " + _vm._s(row.lot_code) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.series) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.date) + " ")]), _c("br")]);
  }), 0)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const Lots = __component__$2.exports;
const _sfc_main$1 = {
  components: { Lots },
  props: ["order_id", "user"],
  data() {
    return {
      form: null,
      resource: "orders",
      showDialogLots: false,
      showDialog: false,
      lots: [],
      stock: 0,
      loader: false,
      title: null,
      showDialogLots: false,
      all_series: [],
      establishments: [],
      establishment_id: [],
      document_types: []
    };
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.all_series = response.data.series;
      this.establishments = response.data.establishments;
      this.establishment_id = this.establishments.length > 0 ? this.establishments[0].id : null;
      this.document_types = response.data.document_types;
    });
  },
  computed: {
    headerConfig() {
      let token = this.user.api_token;
      let httpConfig = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      };
      return httpConfig;
    }
  },
  methods: {
    async submit() {
      let validate_items = await this.validateQuantityandSeries();
      if (!validate_items.success)
        return this.$message.error(validate_items.message);
      const { codigo_tipo_documento } = this.form;
      const series_id = await this.filterSeries(codigo_tipo_documento);
      if (!series_id)
        return this.$message.error("Serie de documento no disponibles");
      this.form.serie_documento = series_id;
      try {
        this.loader = true;
        const { data } = await this.$http.post(`/api/documents`, this.form, this.headerConfig);
        const { datos_del_cliente_o_receptor, totales } = this.form;
        const payloadFinally = {
          document_external_id: data.data.external_id,
          number_document: data.data.number,
          orderId: this.order_id,
          product: "Compras Ecommerce Facturador Pro",
          precio_culqi: Number(totales.total_venta),
          identity_document_type_id: datos_del_cliente_o_receptor.codigo_tipo_documento_identidad,
          number: datos_del_cliente_o_receptor.numero_documento
        };
        await this.finallyProcess(payloadFinally);
        await this.saveUpdateStatus();
        this.$message.success("Transaccion finalizada correctamente");
        this.closeDialog();
      } catch (error) {
        this.$message.error(error.response.data.message);
      } finally {
        this.loader = false;
      }
    },
    async finallyProcess(form) {
      await this.$http.post(`/ecommerce/transaction_finally`, form);
    },
    saveUpdateStatus() {
      this.$http.post(`/statusOrder/update`, { record: { id: this.order_id, status_order_id: 2 } });
    },
    async sendPreview(purchase) {
      this.showDialog = true;
      this.loader = true;
      this.form = purchase;
      const type = await _.find(this.document_types, { "id": this.form.codigo_tipo_documento });
      this.title = `Generar ${type.description}`;
      await this.setLotsItem();
      this.loader = false;
    },
    async create() {
    },
    async setLotsItem() {
      for (const element of this.form.items) {
        const item = await this.getItem(element.codigo_interno);
        element["lots"] = item.lots;
        element["series_enabled"] = item.series_enabled;
      }
    },
    close() {
      this.$eventHub.$emit("reloadData");
      this.form = null;
    },
    async getItem(id) {
      const record = await this.$http.get(`${this.resource}/tables/item/${id}`);
      return record.data;
    },
    openDialog() {
      this.showDialog = true;
    },
    closeDialog() {
      this.showDialog = false;
    },
    openDialogLots(lt, stk) {
      this.lots = lt;
      this.stock = stk;
      this.showDialogLots = true;
    },
    async validateQuantityandSeries() {
      let error = 0;
      await this.form.items.forEach((element) => {
        if (element.series_enabled) {
          const select_lots = _.filter(element.lots, { has_sale: true }).length;
          if (select_lots != element.cantidad)
            error++;
        }
      });
      if (error > 0)
        return { success: false, message: "Las cantidades y series seleccionadas deben ser iguales." };
      return { success: true };
    },
    filterSeries(document_type_id) {
      let series_id = null;
      let series = _.filter(this.all_series, {
        "establishment_id": this.establishment_id,
        "document_type_id": document_type_id,
        "contingency": false
      });
      series_id = series.length > 0 ? series[0].number : null;
      return series_id;
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog, "top": "7vh", "close-on-click-modal": false }, on: { "open": _vm.create, "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loader, expression: "loader" }], staticClass: "row" }, [_vm.form ? [_vm.form.items ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Productos ")]), _c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad")]), _c("th")])]), _c("tbody", _vm._l(_vm.form.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.descripcion))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.cantidad))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-md btn-success", attrs: { "disabled": !row.lots || row.lots.length == 0, "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLots(row.lots, row.cantidad);
    } } }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Series ")])])]);
  }), 0)])])]) : _vm._e()] : _vm._e()], 2)])]), _c("lots", { attrs: { "showDialog": _vm.showDialogLots, "lots": _vm.lots, "stock": _vm.stock }, on: { "update:showDialog": function($event) {
    _vm.showDialogLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLots = $event;
  } } }), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.closeDialog();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { staticClass: "add", attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loader } }, [_vm._v("Generar")])], 1)], 1);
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
const DocumentForm = __component__$1.exports;
const _sfc_main = {
  components: { SelectLotsForm, LotsGroup },
  // Aqui el pago es un solo campo del formulario, no una fila: el mixin
  // trabaja sobre cualquier objeto con payment_method_type_id, asi que se le
  // pasa el propio componente.
  mixins: [paymentDestinations],
  props: [
    "showDialog",
    "orderId",
    "dataSaleNote",
    "statusField",
    "statusValue"
  ],
  computed: {},
  data() {
    return {
      titleDialog: "Generar nota de venta",
      loading: false,
      resource: "sale-notes",
      errors: {},
      document: {},
      all_series: [],
      series: [],
      payment_method_types: [],
      payment_destinations: [],
      payment_method_type_id: null,
      payment_destination_id: null,
      lots: [],
      loading_submit: false,
      showDialogSelectLots: false,
      documentNewId: null,
      itemId: null,
      showDialogLotsGroup: false,
      lots_group_quantity: 0,
      lots_group_quantity: 0,
      lots_group: [],
      current_index_item: -1
    };
  },
  async created() {
    await this.initDocument();
  },
  methods: {
    addRowLotGroup(lots_selecteds) {
      this.document.items[this.current_index_item].IdLoteSelected = lots_selecteds;
      this.current_index_item = -1;
    },
    openDialogLotsGroup(index, row) {
      this.current_index_item = index;
      this.showDialogLotsGroup = true;
      this.lots_group_quantity = row.quantity;
      this.lots_group = this.document.items[index].item.lots_group;
    },
    openDialogLots(index, row) {
      this.showDialogSelectLots = true;
      this.lots = this.document.items[index].item.lots;
      this.itemId = row.item_id;
    },
    addRowSelectLot(lots) {
      this.lots = lots;
    },
    initDocument() {
      this.document = {
        document_type_id: "80",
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
        total: 0,
        items: [],
        charges: [],
        discounts: [],
        attributes: []
      };
    },
    resetDocument() {
      this.initDocument();
    },
    async submit() {
      let validate_items = await this.validateQuantitySeriesLots();
      if (!validate_items.success)
        return this.$message.error(validate_items.message);
      if (!this.payment_method_type_id)
        return this.$message.error("Seleccione el método de pago");
      if (!this.payment_destination_id)
        return this.$message.error("Seleccione la caja / destino del pago");
      this.loading_submit = true;
      this.document.prefix = "NV";
      this.document.order_id = this.orderId;
      this.document.payments = [{
        date_of_payment: this.paymentDate(),
        payment_method_type_id: this.payment_method_type_id,
        payment_destination_id: this.payment_destination_id,
        reference: null,
        payment: this.document.total,
        payment_received: true
      }];
      await this.$http.post(`/${this.resource}`, this.document).then((response) => {
        if (response.data.success) {
          this.documentNewId = response.data.data.id;
          this.saveUpdateStatus();
          this.$eventHub.$emit("reloadData");
          this.$message.success("Transaccion finalizada correctamente");
          this.clickClose();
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
    saveUpdateStatus() {
      const field = this.statusField || "status_order_id";
      this.$http.post(`/statusOrder/update`, {
        record: { id: this.orderId, [field]: this.statusValue },
        field
      });
    },
    async getTransformDataForOrder() {
      await this.$http.post(`/${this.resource}/transform-data-order`, this.dataSaleNote).then((response) => {
        this.assignDocument(response.data.data);
      });
    },
    assignDocument(data_transform) {
      this.document = data_transform;
    },
    async create() {
      await this.getTransformDataForOrder();
      await this.getTables();
    },
    async getTables() {
      await this.$http.get(`/${this.resource}/option/tables`).then((response) => {
        this.all_series = response.data.series;
        this.payment_method_types = response.data.payment_method_types || [];
        this.payment_destinations = response.data.payment_destinations || [];
        this.filterSeries();
        this.presetPayment();
      });
    },
    // Preselecciona método y caja (obligatorios). El pago se registra completo al generar.
    presetPayment() {
      this.payment_method_type_id = this.payment_method_types.length > 0 ? this.payment_method_types[0].id : null;
      this.payment_destination_id = this.payment_destinations.length > 0 ? this.payment_destinations[0].id : null;
    },
    // Fecha local YYYY-MM-DD para el registro de pago
    paymentDate() {
      const d = /* @__PURE__ */ new Date();
      const p = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    },
    filterSeries() {
      this.document.series_id = null;
      this.series = _.filter(this.all_series, { document_type_id: this.document.document_type_id });
      this.document.series_id = this.series.length > 0 ? this.series[0].id : null;
    },
    clickFinalize() {
      location.href = `/${this.resource}`;
    },
    clickNewQuotation() {
      this.clickClose();
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.resetDocument();
      this.payment_method_type_id = null;
      this.payment_destination_id = null;
    },
    // Cancelar sin generar: revierte el estado recargando el listado (el backend no avanzó)
    cancel() {
      this.$eventHub.$emit("reloadData");
      this.clickClose();
    },
    async validateQuantitySeriesLots() {
      let error = 0;
      let error_lots_group = 0;
      await this.document.items.forEach((element) => {
        if (element.item.series_enabled) {
          let select_lots = _.filter(element.item.lots, { has_sale: true }).length;
          if (select_lots != element.quantity)
            error++;
        }
        if (element.item.lots_enabled) {
          if (!element.IdLoteSelected)
            error_lots_group++;
        }
      });
      if (error > 0) {
        return {
          success: false,
          message: "Las cantidades y series seleccionadas deben ser iguales."
        };
      }
      if (error_lots_group > 0) {
        return {
          success: false,
          message: "Las cantidades y lotes seleccionados deben ser iguales."
        };
      }
      return {
        success: true
      };
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "width": "50%" }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _vm.document.items ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive", staticStyle: { "margin": "3px" } }, [_c("h5", { staticClass: "separator-title" }, [_vm._v(" Productos ")]), _c("table", { staticClass: "table mt-2" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center" }, [_vm._v("#")]), _c("th", { staticClass: "text-center" }, [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cantidad")]), _c("th")])]), _c("tbody", _vm._l(_vm.document.items, function(row, index) {
    return _c("tr", { key: index }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(index + 1))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.quantity))]), _c("td", { staticClass: "series-table-actions text-end" }, [row.item.lots_enabled ? [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text me-1", on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLotsGroup(index, row);
    } } }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Lotes ")])] : _vm._e(), row.item.series_enabled ? [_c("button", { staticClass: "btn btn-xs btn-success btn-shad btn-shad-text", on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openDialogLots(index, row);
    } } }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Series ")])] : _vm._e()], 2)]);
  }), 0)])])]) : _vm._e(), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Método de pago")]), _c("el-select", { attrs: { "placeholder": "Seleccione" }, on: { "change": function($event) {
    return _vm.onPaymentMethodChange(this);
  } }, model: { value: _vm.payment_method_type_id, callback: function($$v) {
    _vm.payment_method_type_id = $$v;
  }, expression: "payment_method_type_id" } }, _vm._l(_vm.collectable_payment_methods, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Caja / destino")]), _c("el-select", { attrs: { "placeholder": "Seleccione", "disabled": _vm.destinationLockedForRow(this) }, on: { "change": function($event) {
    return _vm.onPaymentDestinationChange(this);
  } }, model: { value: _vm.payment_destination_id, callback: function($$v) {
    _vm.payment_destination_id = $$v;
  }, expression: "payment_destination_id" } }, _vm._l(_vm.destinationsForRow(this), function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.cancel } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Generar")])], 1)]), _c("select-lots-form", { attrs: { "documentItemId": null, "itemId": _vm.itemId, "lots": _vm.lots, "showDialog": _vm.showDialogSelectLots }, on: { "update:showDialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSelectLots = $event;
  }, "addRowSelectLot": _vm.addRowSelectLot } }), _c("lots-group", { attrs: { "lots_group": _vm.lots_group, "quantity": _vm.lots_group_quantity, "showDialog": _vm.showDialogLotsGroup }, on: { "update:showDialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogLotsGroup = $event;
  }, "addRowLotGroup": _vm.addRowLotGroup } })], 1);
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
const SaleNoteForm = __component__.exports;
export {
  DocumentForm as D,
  SaleNoteForm as S
};
