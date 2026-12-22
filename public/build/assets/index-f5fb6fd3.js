import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { p as paymentOrigins } from "./payment-destinations-2d4c05f4.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { P as PurchasePayments } from "./payments-295e2338.js";
import { P as PurchaseOptions } from "./options-a45652f6.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
import "./search-debounce-e1e33ec1.js";
import "./payment-destinations-65fab7a6.js";
import "./vuex-5d38ee4a.js";
const import_vue_vue_type_style_index_0_scoped_172d7901_lang = "";
const _sfc_main$2 = {
  props: ["showDialog"],
  mixins: [paymentOrigins],
  data() {
    return {
      titleDialog: "Importar factura de compra (XML)",
      resource: "purchases",
      step: "upload",
      loading_preview: false,
      loading_submit: false,
      tables_loaded: false,
      warehouses: [],
      payment_method_types: [],
      payment_destinations: [],
      xml: null,
      preview: null,
      lines: [],
      result: null,
      form: this.initForm()
    };
  },
  computed: {
    paymentRow() {
      return this.form.payments[0];
    },
    documentLabel() {
      return this.preview && this.preview.document.document_type_id === "03" ? "Boleta" : "Factura";
    },
    counts() {
      return {
        found: this.lines.filter((line) => line.action === "link").length,
        pending: this.lines.filter((line) => line.action === "pending").length,
        create: this.lines.filter((line) => line.action === "create").length
      };
    },
    saveBlockedReason() {
      if (!this.preview)
        return null;
      if (this.preview.duplicate)
        return "La factura ya fue registrada.";
      if (!this.form.warehouse_id)
        return "Selecciona el almacén.";
      if (this.counts.pending)
        return `Confirma o cambia ${this.counts.pending} producto(s) parecido(s).`;
      if (this.lines.some((line) => line.action === "link" && line.blocked_reason)) {
        return "Hay productos que no se pueden importar (series, lotes o variaciones).";
      }
      if (this.preview.document.currency_type_id !== "PEN" && !(this.form.exchange_rate_sale > 0)) {
        return "Ingresa el tipo de cambio.";
      }
      if (this.form.payment_condition_id === "01" && !this.paymentRow.payment_method_type_id) {
        return "Selecciona el método de pago.";
      }
      return null;
    }
  },
  methods: {
    initForm() {
      return {
        warehouse_id: null,
        payment_condition_id: "01",
        currency_type_id: "PEN",
        exchange_rate_sale: 1,
        payments: [{ payment_method_type_id: null, payment_destination_id: null }]
      };
    },
    create() {
      if (this.tables_loaded)
        return;
      this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.warehouses = response.data.warehouses || [];
        this.payment_method_types = response.data.payment_method_types || [];
        this.payment_destinations = response.data.payment_destinations || [];
        this.tables_loaded = true;
      });
    },
    handleChange(file) {
      if (!file || !file.raw)
        return;
      const data = new FormData();
      data.append("file", file.raw);
      this.loading_preview = true;
      this.$http.post(`/${this.resource}/import/preview`, data).then((response) => {
        if (!response.data.success) {
          this.$message.error(response.data.message);
          return;
        }
        this.xml = response.data.xml;
        this.loadPreview(response.data.data);
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo leer el XML.");
      }).then(() => {
        this.loading_preview = false;
        if (this.$refs.upload)
          this.$refs.upload.clearFiles();
      });
    },
    loadPreview(preview) {
      this.preview = preview;
      this.form = this.initForm();
      this.form.warehouse_id = preview.defaults.warehouse_id;
      this.form.payment_condition_id = preview.document.payment_condition_id;
      this.form.currency_type_id = preview.document.currency_type_id;
      const cash = this.payable_payment_methods.find((method) => method.goes_to_cash_drawer);
      this.paymentRow.payment_method_type_id = cash ? cash.id : (this.payable_payment_methods[0] || {}).id || null;
      this.initPaymentOrigin(this.paymentRow);
      this.lines = preview.lines.map((line) => {
        const item = line.item;
        return {
          ...line,
          action: line.status === "found" ? "link" : line.status === "suggested" ? "pending" : "create",
          item_id: item ? item.id : null,
          options: item ? [item] : [],
          unit_types: item ? item.item_unit_types : [],
          blocked_reason: item ? item.blocked_reason : null,
          sale_unit_price: Number(Number(line.unit_price).toFixed(2)),
          searching: false
        };
      });
      if (this.form.currency_type_id !== "PEN") {
        this.$http.get(`/services/exchange/${preview.document.date_of_issue}`).then((response) => {
          const rate = parseFloat(response.data.sale);
          if (rate > 0)
            this.form.exchange_rate_sale = rate;
        }).catch(() => {
        });
        this.form.exchange_rate_sale = null;
      }
      this.step = "review";
    },
    statusIcon(line) {
      return { link: "✅", pending: "🟡", create: "🆕" }[line.action];
    },
    searchItems(line, query) {
      if (!query || query.length < 2)
        return;
      line.searching = true;
      this.$http.get(`/${this.resource}/search-items?input=${encodeURIComponent(query)}&search_by_barcode=0`).then((response) => {
        line.options = (response.data.items || []).map((item) => ({
          id: item.id,
          full_description: item.full_description || item.description,
          item_unit_types: item.item_unit_types || [],
          blocked_reason: item.series_enabled ? 'maneja series: regístralo desde "Nueva compra"' : item.lots_enabled ? 'maneja lotes: regístralo desde "Nueva compra"' : null
        }));
      }).then(() => {
        line.searching = false;
      });
    },
    changeItem(line, value) {
      if (!value) {
        this.markCreate(line);
        return;
      }
      const option = line.options.find((row) => row.id === value) || {};
      line.action = "link";
      line.item_unit_type_id = null;
      line.unit_types = option.item_unit_types || [];
      line.blocked_reason = option.blocked_reason || null;
    },
    confirmSuggestion(line) {
      line.action = "link";
    },
    confirmAllSuggestions() {
      this.lines.filter((line) => line.action === "pending").forEach((line) => this.confirmSuggestion(line));
    },
    markCreate(line) {
      line.action = "create";
      line.item_id = null;
      line.item_unit_type_id = null;
      line.unit_types = [];
      line.blocked_reason = null;
    },
    submit() {
      if (this.saveBlockedReason)
        return;
      const payload = {
        xml: this.xml,
        warehouse_id: this.form.warehouse_id,
        payment_condition_id: this.form.payment_condition_id,
        payment_method_type_id: this.form.payment_condition_id === "01" ? this.paymentRow.payment_method_type_id : null,
        payment_destination_id: this.form.payment_condition_id === "01" ? this.paymentRow.payment_destination_id : null,
        exchange_rate_sale: this.form.exchange_rate_sale,
        lines: this.lines.map((line) => ({
          index: line.index,
          item_id: line.action === "link" ? line.item_id : null,
          item_unit_type_id: line.action === "link" ? line.item_unit_type_id || null : null,
          create: line.action === "create",
          sale_unit_price: line.action === "create" ? line.sale_unit_price : null
        }))
      };
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/import`, payload).then((response) => {
        if (response.data.success) {
          this.result = response.data;
          this.step = "done";
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message({ message: response.data.message, type: "error", duration: 8e3 });
        }
      }).catch((error) => {
        const data = error.response && error.response.data;
        const message = data && data.errors ? Object.values(data.errors)[0][0] : data && data.message;
        this.$message.error(message || "No se pudo guardar la compra.");
      }).then(() => {
        this.loading_submit = false;
      });
    },
    money(value) {
      const symbol = this.preview && this.preview.document.currency_type_id === "USD" ? "$" : "S/";
      return `${symbol} ${Number(value || 0).toFixed(2)}`;
    },
    reset() {
      this.step = "upload";
      this.preview = null;
      this.lines = [];
      this.xml = null;
      this.result = null;
      this.form = this.initForm();
    },
    close() {
      this.$emit("update:showDialog", false);
      this.reset();
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import purchase-xml-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": _vm.step === "review" ? "95%" : "520px", "close-on-click-modal": false, "top": "4vh" }, on: { "close": _vm.close, "open": _vm.create } }, [_vm.step === "upload" ? _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_preview, expression: "loading_preview" }], staticClass: "text-center py-3" }, [_c("el-upload", { ref: "upload", attrs: { "auto-upload": false, "limit": 1, "multiple": false, "on-change": _vm.handleChange, "show-file-list": false, "accept": ".xml,text/xml,application/xml", "action": "''", "drag": "" } }, [_c("i", { staticClass: "el-icon-upload" }), _c("div", { staticClass: "el-upload__text" }, [_vm._v("Arrastra aquí el XML de la factura o "), _c("em", [_vm._v("haz clic para elegirlo")])]), _c("div", { staticClass: "el-upload__tip", attrs: { "slot": "tip" }, slot: "tip" }, [_vm._v(" Factura o boleta electrónica del proveedor. Antes de guardar verás una vista previa. ")])])], 1) : _vm._e(), _vm.step === "review" && _vm.preview ? _c("div", { staticClass: "xml-review" }, [_vm.preview.duplicate ? _c("el-alert", { staticClass: "mb-2", attrs: { "closable": false, "show-icon": "", "type": "error", "title": `Esta factura ya fue registrada (compra ${_vm.preview.duplicate.number_full} del ${_vm.preview.duplicate.date_of_issue}). No se puede importar otra vez.` } }) : _vm._e(), _vm._l(_vm.preview.warnings, function(warning, i) {
    return _c("el-alert", { key: "w" + i, staticClass: "mb-2", attrs: { "closable": false, "title": warning, "show-icon": "", "type": "warning" } });
  }), _c("div", { staticClass: "xml-review__header" }, [_c("div", [_c("div", { staticClass: "text-muted small" }, [_vm._v("Proveedor")]), _c("strong", [_vm._v(_vm._s(_vm.preview.supplier.number) + " · " + _vm._s(_vm.preview.supplier.registered_name || _vm.preview.supplier.name))]), !_vm.preview.supplier.exists ? _c("el-tag", { staticClass: "ml-1", attrs: { "size": "mini", "type": "warning" } }, [_vm._v("🆕 Se creará")]) : _vm._e()], 1), _c("div", [_c("div", { staticClass: "text-muted small" }, [_vm._v("Comprobante")]), _c("strong", [_vm._v(_vm._s(_vm.documentLabel) + " " + _vm._s(_vm.preview.document.series) + "-" + _vm._s(_vm.preview.document.number))])]), _c("div", [_c("div", { staticClass: "text-muted small" }, [_vm._v("Emisión")]), _c("strong", [_vm._v(_vm._s(_vm.preview.document.date_of_issue))])]), _c("div", [_c("div", { staticClass: "text-muted small" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.preview.document.currency_type_id))])])]), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Almacén")]), _c("el-select", { staticClass: "w-100", model: { value: _vm.form.warehouse_id, callback: function($$v) {
    _vm.$set(_vm.form, "warehouse_id", $$v);
  }, expression: "form.warehouse_id" } }, _vm._l(_vm.warehouses, function(row) {
    return _c("el-option", { key: row.id, attrs: { "label": row.description, "value": row.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Condición de pago")]), _c("el-select", { staticClass: "w-100", model: { value: _vm.form.payment_condition_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_condition_id", $$v);
  }, expression: "form.payment_condition_id" } }, [_c("el-option", { attrs: { "label": "Contado", "value": "01" } }), _c("el-option", { attrs: { "label": "Crédito", "value": "02" } })], 1)], 1), _vm.form.payment_condition_id === "01" ? [_c("div", { staticClass: "col-md-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Método de pago")]), _c("el-select", { staticClass: "w-100", attrs: { "filterable": "" }, on: { "change": function($event) {
    return _vm.onPaymentMethodChange(_vm.paymentRow);
  } }, model: { value: _vm.paymentRow.payment_method_type_id, callback: function($$v) {
    _vm.$set(_vm.paymentRow, "payment_method_type_id", $$v);
  }, expression: "paymentRow.payment_method_type_id" } }, _vm._l(_vm.payable_payment_methods, function(row) {
    return _c("el-option", { key: row.id, attrs: { "label": row.description, "value": row.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Sale de")]), _c("el-select", { staticClass: "w-100", attrs: { "disabled": _vm.originLockedForRow(_vm.paymentRow), "filterable": "" }, on: { "change": function($event) {
    return _vm.onPaymentDestinationChange(_vm.paymentRow);
  } }, model: { value: _vm.paymentRow.payment_destination_id, callback: function($$v) {
    _vm.$set(_vm.paymentRow, "payment_destination_id", $$v);
  }, expression: "paymentRow.payment_destination_id" } }, _vm._l(_vm.originsForRow(_vm.paymentRow), function(row) {
    return _c("el-option", { key: row.id, attrs: { "label": row.description, "value": row.id } });
  }), 1)], 1)] : _c("div", { staticClass: "col-md-5" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cuotas")]), _c("div", { staticClass: "pt-2 small" }, [_vm.preview.document.fees.length ? _c("span", _vm._l(_vm.preview.document.fees, function(fee, i) {
    return _c("span", { key: "f" + i, staticClass: "mr-2" }, [_vm._v(" " + _vm._s(fee.date) + ": " + _vm._s(_vm.money(fee.amount)) + " ")]);
  }), 0) : _c("span", [_vm._v("Una cuota de " + _vm._s(_vm.money(_vm.preview.totals.xml.total)) + " al " + _vm._s(_vm.preview.document.date_of_due))])])]), _vm.preview.document.currency_type_id !== "PEN" ? _c("div", { staticClass: "col-md-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de cambio")]), _c("el-input-number", { staticClass: "w-100", attrs: { "controls": false, "min": 0, "precision": 3 }, model: { value: _vm.form.exchange_rate_sale, callback: function($$v) {
    _vm.$set(_vm.form, "exchange_rate_sale", $$v);
  }, expression: "form.exchange_rate_sale" } })], 1) : _vm._e()], 2), _c("div", { staticClass: "xml-review__toolbar mt-3" }, [_c("span", { staticClass: "mr-3" }, [_vm._v("✅ " + _vm._s(_vm.counts.found) + " encontrados")]), _c("span", { staticClass: "mr-3" }, [_vm._v("🟡 " + _vm._s(_vm.counts.pending) + " por confirmar")]), _c("span", { staticClass: "mr-3" }, [_vm._v("🆕 " + _vm._s(_vm.counts.create) + " nuevos")]), _vm.counts.pending ? _c("el-button", { attrs: { "size": "mini", "type": "primary", "plain": "" }, on: { "click": _vm.confirmAllSuggestions } }, [_vm._v(" Confirmar todas las sugerencias ")]) : _vm._e()], 1), _c("div", { staticClass: "table-responsive mt-2" }, [_c("table", { staticClass: "table table-sm xml-review__table" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "40px" } }), _c("th", [_vm._v("Producto en la factura")]), _c("th", { staticStyle: { "min-width": "320px" } }, [_vm._v("Tu producto")]), _c("th", { staticClass: "text-right" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-right" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-right" }, [_vm._v("Total")])])]), _c("tbody", _vm._l(_vm.lines, function(line) {
    return _c("tr", { key: line.index, class: "xml-line--" + line.action }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(_vm.statusIcon(line)))]), _c("td", [_c("div", [_vm._v(_vm._s(line.description))]), _c("small", { staticClass: "text-muted" }, [line.supplier_code ? _c("span", [_vm._v("Cód. proveedor: " + _vm._s(line.supplier_code))]) : _vm._e(), line.barcode ? _c("span", [_vm._v(" · Barras: " + _vm._s(line.barcode))]) : _vm._e(), _vm._v(" · " + _vm._s(line.unit_type_id) + " ")])]), _c("td", [_c("div", { staticClass: "d-flex align-items-center" }, [_c("el-select", { staticClass: "flex-grow-1", attrs: { "loading": line.searching, "remote-method": (query) => _vm.searchItems(line, query), "clearable": "", "filterable": "", "placeholder": "Buscar producto...", "remote": "", "size": "small" }, on: { "change": (value) => _vm.changeItem(line, value) }, model: { value: line.item_id, callback: function($$v) {
      _vm.$set(line, "item_id", $$v);
    }, expression: "line.item_id" } }, _vm._l(line.options, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.full_description, "value": option.id } });
    }), 1), line.action === "pending" ? _c("el-button", { staticClass: "ml-1", attrs: { "size": "small", "type": "success" }, on: { "click": function($event) {
      return _vm.confirmSuggestion(line);
    } } }, [_vm._v("Confirmar ")]) : _vm._e(), line.action !== "create" ? _c("el-button", { staticClass: "ml-1", attrs: { "size": "small" }, on: { "click": function($event) {
      return _vm.markCreate(line);
    } } }, [_vm._v("Crear nuevo ")]) : _vm._e()], 1), line.action === "pending" ? _c("div", { staticClass: "small text-warning mt-1" }, [_vm._v(" Parecido" + _vm._s(line.source === "internal_id" ? " (mismo código interno)" : "") + ": confírmalo o elige otro. ")]) : _vm._e(), line.action === "create" ? _c("div", { staticClass: "d-flex align-items-center mt-1 small" }, [_c("span", { staticClass: "mr-2" }, [_vm._v("🆕 Se creará con precio de venta")]), _c("el-input-number", { staticStyle: { "width": "110px" }, attrs: { "controls": false, "min": 0, "precision": 2, "size": "mini" }, model: { value: line.sale_unit_price, callback: function($$v) {
      _vm.$set(line, "sale_unit_price", $$v);
    }, expression: "line.sale_unit_price" } })], 1) : _vm._e(), line.action === "link" && line.unit_types.length ? _c("div", { staticClass: "d-flex align-items-center mt-1 small" }, [_c("span", { staticClass: "mr-2" }, [_vm._v("Presentación")]), _c("el-select", { attrs: { "clearable": "", "placeholder": "Unidad", "size": "mini" }, model: { value: line.item_unit_type_id, callback: function($$v) {
      _vm.$set(line, "item_unit_type_id", $$v);
    }, expression: "line.item_unit_type_id" } }, _vm._l(line.unit_types, function(unit) {
      return _c("el-option", { key: unit.id, attrs: { "label": `${unit.description} (x${Number(unit.quantity_unit)})`, "value": unit.id } });
    }), 1)], 1) : _vm._e(), line.blocked_reason ? _c("div", { staticClass: "small text-danger mt-1" }, [_vm._v(" Este producto " + _vm._s(line.blocked_reason) + ". ")]) : _vm._e()]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(Number(line.quantity)))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(line.unit_price)))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(line.total)))])]);
  }), 0)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 offset-md-6" }, [_c("table", { staticClass: "table table-sm xml-review__totals" }, [_c("thead", [_c("tr", [_c("th"), _c("th", { staticClass: "text-right" }, [_vm._v("Calculado")]), _c("th", { staticClass: "text-right" }, [_vm._v("XML")])])]), _c("tbody", [_c("tr", [_c("td", [_vm._v("Valor de venta")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(_vm.preview.totals.lines.total_value)))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(_vm.preview.totals.xml.total_value)))])]), _c("tr", [_c("td", [_vm._v("Impuestos")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(_vm.preview.totals.lines.total_taxes)))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.money(_vm.preview.totals.xml.total_taxes)))])]), _vm.preview.totals.xml.total_discount > 0 ? _c("tr", [_c("td", [_vm._v("Descuento global")]), _c("td"), _c("td", { staticClass: "text-right" }, [_vm._v("-" + _vm._s(_vm.money(_vm.preview.totals.xml.total_discount)))])]) : _vm._e(), _c("tr", [_c("td", [_c("strong", [_vm._v("Total a pagar")])]), _c("td"), _c("td", { staticClass: "text-right" }, [_c("strong", [_vm._v(_vm._s(_vm.money(_vm.preview.totals.xml.total)))])])]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "3" } }, [_vm.preview.totals.matches ? _c("span", { staticClass: "text-success" }, [_vm._v("✅ La suma de las líneas cuadra con el XML")]) : _c("span", { staticClass: "text-danger" }, [_vm._v(" ⚠️ Diferencia de " + _vm._s(_vm.money(_vm.preview.totals.difference)) + " entre las líneas y el total del XML. Revisa la factura. ")])])])])])])])], 2) : _vm._e(), _vm.step === "done" && _vm.result ? _c("div", { staticClass: "py-2" }, [_c("el-alert", { attrs: { "closable": false, "title": _vm.result.message, "show-icon": "", "type": "success" } }), _c("ul", { staticClass: "mt-3 mb-0" }, [_c("li", [_vm._v(_vm._s(_vm.result.data.items_count) + " productos con stock ingresado.")]), _vm.result.data.supplier_created ? _c("li", [_vm._v("Se registró el proveedor.")]) : _vm._e(), _vm.result.data.created_items.length ? _c("li", [_vm._v(" Se crearon " + _vm._s(_vm.result.data.created_items.length) + " productos nuevos. Revisa su precio de venta: "), _c("ul", _vm._l(_vm.result.data.created_items, function(item) {
    return _c("li", { key: item.id }, [_vm._v(" " + _vm._s(item.internal_id ? item.internal_id + " - " : "") + _vm._s(item.description) + " (" + _vm._s(_vm.money(item.sale_unit_price)) + ") ")]);
  }), 0)]) : _vm._e()])], 1) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.step === "review" ? [_vm.saveBlockedReason ? _c("span", { staticClass: "text-danger small mr-3" }, [_vm._v(_vm._s(_vm.saveBlockedReason))]) : _vm._e(), _c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.reset.apply(null, arguments);
  } } }, [_vm._v("Subir otro XML")]), _c("el-button", { attrs: { "disabled": !!_vm.saveBlockedReason, "loading": _vm.loading_submit, "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v(" Guardar compra ")])] : _c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v(" " + _vm._s(_vm.step === "done" ? "Cerrar" : "Cancelar") + " ")])], 2)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "172d7901",
  null,
  null
);
const PurchaseImport = __component__$2.exports;
const _sfc_main$1 = {
  mixins: [deletable],
  props: {
    showDrawer: {
      type: Boolean,
      default: false
    },
    recordId: {
      type: [Number, String],
      default: null
    },
    initialRow: {
      type: Object,
      default: null
    },
    resource: {
      type: String,
      default: "purchases"
    },
    permissions: {
      type: Object,
      default: () => ({})
    },
    disableGuideBtn: {
      type: Boolean,
      default: true
    },
    canEditRow: {
      type: Function,
      default: null
    },
    canAnulateRow: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      voiding: false,
      record: null,
      activeTab: "products"
    };
  },
  computed: {
    visibleDrawer: {
      get() {
        return this.showDrawer;
      },
      set(value) {
        this.$emit("update:showDrawer", value);
      }
    },
    purchaseIdentifier() {
      var _a, _b;
      const number = ((_a = this.record) == null ? void 0 : _a.number) || `#${((_b = this.record) == null ? void 0 : _b.id) || ""}`;
      const docType = this.documentTypeLabel;
      return docType ? `${number} · ${docType}` : number;
    },
    documentTypeLabel() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.document_type_description) || null;
    },
    stateLabel() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.state_type_description) || "—";
    },
    stateBadgeClass() {
      var _a;
      const stateId = String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "");
      if (stateId === "11") {
        return "badge-danger";
      }
      if (stateId === "05") {
        return "badge-success";
      }
      if (stateId === "13" || stateId === "07") {
        return "badge-warning";
      }
      if (stateId === "03" || stateId === "01") {
        return "badge-primary";
      }
      return "badge-secondary";
    },
    paymentStateLabel() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.state_type_payment_description) || null;
    },
    paymentStateBadgeClass() {
      return this.paymentStateLabel === "Pagado" ? "badge-success" : "badge-warning";
    },
    issueDateLabel() {
      var _a;
      return this.formatDisplayDate((_a = this.record) == null ? void 0 : _a.date_of_issue);
    },
    supplierData() {
      var _a;
      return this.parseSupplier((_a = this.record) == null ? void 0 : _a.supplier) || {};
    },
    supplierName() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_name) || this.supplierData.name || "—";
    },
    supplierInitials() {
      const words = String(this.supplierName || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "PR";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    supplierDocumentNumber() {
      var _a;
      return this.supplierData.number || ((_a = this.record) == null ? void 0 : _a.supplier_number) || "—";
    },
    supplierDocumentTypeLabel() {
      var _a, _b;
      return ((_a = this.supplierData.identity_document_type) == null ? void 0 : _a.description) || this.supplierData.document_type || ((_b = this.record) == null ? void 0 : _b.supplier_identity_document_type_description) || null;
    },
    supplierTelephone() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_telephone) || this.supplierData.telephone || null;
    },
    supplierEmail() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.supplier_email) || this.supplierData.email || null;
    },
    supplierAddress() {
      return this.supplierData.address || this.supplierData.direccion || "—";
    },
    establishmentData() {
      var _a;
      const establishment = (_a = this.record) == null ? void 0 : _a.establishment;
      if (!establishment) {
        return null;
      }
      if (typeof establishment === "string") {
        try {
          return JSON.parse(establishment);
        } catch (error) {
          return { description: establishment };
        }
      }
      return establishment;
    },
    establishmentLabel() {
      var _a;
      const establishment = this.establishmentData;
      const values = [establishment == null ? void 0 : establishment.description, establishment == null ? void 0 : establishment.address];
      const label = values.find((value) => this.hasDisplayValue(value));
      if (label) {
        return label;
      }
      return ((_a = this.record) == null ? void 0 : _a.establishment_id) ? `Establecimiento #${this.record.establishment_id}` : "—";
    },
    establishmentDisplayLabel() {
      const establishment = this.establishmentData;
      if (!establishment) {
        return this.establishmentLabel;
      }
      const name = [establishment.description, establishment.address].find((value) => this.hasDisplayValue(value));
      return [establishment.code, name].filter((value) => this.hasDisplayValue(value)).join(" — ") || this.establishmentLabel;
    },
    warehouseLabel() {
      var _a;
      if (Array.isArray((_a = this.record) == null ? void 0 : _a.warehouses) && this.record.warehouses.length) {
        const descriptions = this.record.warehouses.map((warehouse) => warehouse.description).filter((value) => this.hasDisplayValue(value));
        if (descriptions.length) {
          return descriptions.join(", ");
        }
      }
      const warehouseNames = /* @__PURE__ */ new Set();
      this.lineItems.forEach((item) => {
        if (item.warehouse_description) {
          warehouseNames.add(item.warehouse_description);
        }
      });
      if (warehouseNames.size) {
        return Array.from(warehouseNames).join(", ");
      }
      const warehouseIds = new Set(
        this.lineItems.map((item) => item.warehouse_id).filter(Boolean).map(String)
      );
      if (warehouseIds.size === 1) {
        return `Almacén #${Array.from(warehouseIds)[0]}`;
      }
      if (warehouseIds.size > 1) {
        return `${warehouseIds.size} almacenes asignados`;
      }
      return "Almacén predeterminado";
    },
    inventoryMovementNote() {
      var _a;
      if (String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "") === "11") {
        return "Esta compra fue anulada. El sistema registró la salida de las cantidades ingresadas y el movimiento correspondiente en kardex.";
      }
      return `Al registrar esta compra, el sistema ingresó las cantidades a ${this.warehouseLabel.toLowerCase()} y generó los movimientos de kardex correspondientes.`;
    },
    paymentConditionLabel() {
      var _a, _b;
      const condition = (_a = this.record) == null ? void 0 : _a.payment_condition;
      if (condition == null ? void 0 : condition.description) {
        return condition.description;
      }
      if (condition == null ? void 0 : condition.name) {
        return condition.name;
      }
      if ((_b = this.record) == null ? void 0 : _b.payment_condition_id) {
        return `Condición #${this.record.payment_condition_id}`;
      }
      return "—";
    },
    guideNumbers() {
      var _a;
      const guides = Array.isArray((_a = this.record) == null ? void 0 : _a.guides) ? this.record.guides : [];
      return guides.map((guide) => guide == null ? void 0 : guide.number).filter((number) => number !== void 0 && number !== null && String(number).trim() !== "");
    },
    currencyLabel() {
      var _a;
      const currencyId = (_a = this.record) == null ? void 0 : _a.currency_type_id;
      if (!currencyId) {
        return "—";
      }
      const symbol = currencyId === "PEN" ? "S/" : currencyId === "USD" ? "$" : currencyId;
      return `${currencyId} (${symbol})`;
    },
    currencySymbol() {
      var _a;
      return ((_a = this.record) == null ? void 0 : _a.currency_type_id) === "USD" ? "$" : "S/";
    },
    totalAmount() {
      var _a, _b;
      let total = this.parseAmount((_a = this.record) == null ? void 0 : _a.total);
      const perception = this.parseAmount((_b = this.record) == null ? void 0 : _b.total_perception);
      if (perception > 0) {
        total += perception;
      }
      return total;
    },
    perceptionAmount() {
      var _a;
      return this.parseAmount((_a = this.record) == null ? void 0 : _a.total_perception);
    },
    totalPaid() {
      return this.paymentRows.reduce((sum, payment) => sum + this.parseAmount(payment.payment), 0);
    },
    balanceAmount() {
      var _a;
      if (((_a = this.record) == null ? void 0 : _a.total_canceled) || this.paymentStateLabel === "Pagado") {
        return 0;
      }
      return Math.max(0, this.totalAmount - this.totalPaid);
    },
    balanceIsPaid() {
      return this.balanceAmount < 0.01;
    },
    balanceStatusLabel() {
      const status = this.balanceIsPaid ? "Pagado" : "Pendiente";
      return `${this.formatMoney(this.balanceAmount)} · ${status}`;
    },
    paymentRows() {
      var _a;
      return Array.isArray((_a = this.record) == null ? void 0 : _a.payments) ? this.record.payments : [];
    },
    lineItems() {
      var _a;
      const items = Array.isArray((_a = this.record) == null ? void 0 : _a.items) ? this.record.items : [];
      return items.map((row, index2) => {
        var _a2;
        const itemData = this.parseItemData(row.item);
        const quantity = Number(row.quantity || 0);
        const unitPrice = Number(row.unit_price || 0);
        const subtotal = row.total !== void 0 && row.total !== null ? Number(row.total) : quantity * unitPrice;
        return {
          key: row.id || row.key || index2,
          description: this.resolveItemDescription(row, itemData),
          quantity,
          unit_price: unitPrice,
          subtotal,
          warehouse_id: row.warehouse_id || (itemData == null ? void 0 : itemData.warehouse_id) || null,
          warehouse_description: ((_a2 = row.warehouse) == null ? void 0 : _a2.description) || null
        };
      });
    },
    canEdit() {
      var _a;
      if (typeof this.canEditRow === "function") {
        return this.canEditRow(this.buildActionRow());
      }
      return Boolean(this.permissions.edit_purchase) && String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canAnulate() {
      var _a;
      if (typeof this.canAnulateRow === "function") {
        return this.canAnulateRow(this.buildActionRow());
      }
      return Boolean(this.permissions.annular_purchase) && String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canGuide() {
      var _a;
      return !this.disableGuideBtn && String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    },
    canPayments() {
      var _a;
      return String((_a = this.record) == null ? void 0 : _a.state_type_id) !== "11";
    }
  },
  watch: {
    showDrawer(value) {
      if (value && this.recordId) {
        this.openDrawer();
      }
    },
    recordId(value) {
      if (this.showDrawer && value) {
        this.openDrawer();
      }
    }
  },
  methods: {
    hasDisplayValue(value) {
      const normalized = String(value ?? "").trim();
      return normalized !== "" && normalized !== "-" && normalized !== "—";
    },
    openDrawer() {
      this.activeTab = "products";
      this.applyInitialSnapshot();
      this.loadRecord();
    },
    applyInitialSnapshot() {
      if (!this.initialRow || String(this.initialRow.id) !== String(this.recordId)) {
        this.record = null;
        return;
      }
      this.record = {
        ...this.initialRow,
        payments: this.normalizePayments(this.initialRow.payments || [])
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      this.$http.get(`/${this.resource}/record/${requestedId}`).then((response) => {
        var _a, _b, _c;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = response.data) == null ? void 0 : _a.data;
        const purchase = data == null ? void 0 : data.purchase;
        if (!purchase) {
          throw new Error("missing purchase");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        const supplier = this.parseSupplier(purchase.supplier);
        this.record = {
          ...snapshot,
          id: data.id || purchase.id,
          external_id: data.external_id || purchase.external_id,
          number: data.number || purchase.number_full || snapshot.number,
          date_of_issue: data.date_of_issue || purchase.date_of_issue,
          date_of_due: purchase.date_of_due || snapshot.date_of_due,
          state_type_id: purchase.state_type_id ?? snapshot.state_type_id,
          state_type_description: ((_b = purchase.state_type) == null ? void 0 : _b.description) ?? snapshot.state_type_description,
          document_type_description: ((_c = purchase.document_type) == null ? void 0 : _c.description) ?? snapshot.document_type_description,
          supplier,
          supplier_name: (supplier == null ? void 0 : supplier.name) || snapshot.supplier_name,
          supplier_number: (supplier == null ? void 0 : supplier.number) || snapshot.supplier_number,
          supplier_telephone: (supplier == null ? void 0 : supplier.telephone) || snapshot.supplier_telephone,
          supplier_email: (supplier == null ? void 0 : supplier.email) || snapshot.supplier_email,
          establishment: purchase.establishment || purchase.relation_establishment,
          establishment_id: purchase.establishment_id,
          payment_condition: purchase.payment_condition,
          payment_condition_id: purchase.payment_condition_id,
          purchase_order: purchase.purchase_order || snapshot.purchase_order,
          guides: purchase.guides || snapshot.guides || [],
          warehouses: snapshot.warehouses || this.extractWarehousesFromItems(purchase.items),
          currency_type_id: purchase.currency_type_id || snapshot.currency_type_id,
          total_taxed: purchase.total_taxed ?? snapshot.total_taxed,
          total_igv: purchase.total_igv ?? snapshot.total_igv,
          total_perception: purchase.total_perception ?? snapshot.total_perception,
          total: purchase.total ?? snapshot.total,
          total_canceled: purchase.total_canceled ?? snapshot.total_canceled,
          state_type_payment_description: purchase.total_canceled ? "Pagado" : snapshot.state_type_payment_description || "Pendiente de pago",
          items: purchase.items || snapshot.items || [],
          payments: this.normalizePayments(purchase.purchase_payments || snapshot.payments || [])
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle de la compra.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    buildActionRow() {
      var _a, _b;
      return {
        id: (_a = this.record) == null ? void 0 : _a.id,
        state_type_id: (_b = this.record) == null ? void 0 : _b.state_type_id
      };
    },
    clickAnulate() {
      var _a;
      if (!((_a = this.record) == null ? void 0 : _a.id) || !this.canAnulate) {
        return;
      }
      this.voiding = true;
      this.anular(`/${this.resource}/anular/${this.record.id}`).then(() => {
        this.visibleDrawer = false;
        this.$eventHub.$emit("reloadData");
      }).finally(() => {
        this.voiding = false;
      });
    },
    normalizePayments(payments) {
      if (!Array.isArray(payments)) {
        return [];
      }
      return payments.map((payment) => {
        var _a;
        return {
          id: payment.id,
          date_of_payment: payment.date_of_payment,
          payment: payment.payment,
          reference: payment.reference,
          payment_method_type_description: payment.payment_method_type_description || ((_a = payment.payment_method_type) == null ? void 0 : _a.description) || null
        };
      });
    },
    extractWarehousesFromItems(items) {
      if (!Array.isArray(items)) {
        return [];
      }
      const warehouses = /* @__PURE__ */ new Map();
      items.forEach((item) => {
        const warehouse = item == null ? void 0 : item.warehouse;
        if (warehouse == null ? void 0 : warehouse.id) {
          warehouses.set(warehouse.id, {
            id: warehouse.id,
            description: warehouse.description
          });
        }
      });
      return Array.from(warehouses.values());
    },
    parseSupplier(value) {
      if (!value) {
        return null;
      }
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch (error) {
          return null;
        }
      }
      return value;
    },
    parseItemData(item) {
      if (!item) {
        return null;
      }
      if (typeof item === "string") {
        try {
          return JSON.parse(item);
        } catch (error) {
          return { description: item };
        }
      }
      return item;
    },
    resolveItemDescription(row, itemData) {
      if (row.name_product_pdf) {
        return this.stripHtml(row.name_product_pdf);
      }
      return (itemData == null ? void 0 : itemData.description) || (itemData == null ? void 0 : itemData.name) || row.description || "—";
    },
    stripHtml(value) {
      if (!value) {
        return "—";
      }
      return String(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "—";
    },
    parseAmount(value) {
      if (value === void 0 || value === null || value === "") {
        return 0;
      }
      if (typeof value === "number") {
        return value;
      }
      return Number(String(value).replace(/,/g, "").trim()) || 0;
    },
    formatMoney(value, withSymbol = true) {
      const amount = this.parseAmount(value);
      const formatted = amount.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      return withSymbol ? `${this.currencySymbol} ${formatted}` : formatted;
    },
    formatDisplayDate(value) {
      if (!value) {
        return "—";
      }
      const date = moment(value, ["DD-MM-YYYY", "YYYY-MM-DD", moment.ISO_8601], true);
      return date.isValid() ? date.format("DD-MM-YYYY") : value;
    },
    handleClosed() {
      this.record = null;
      this.loading = false;
      this.voiding = false;
      this.activeTab = "products";
      this.$emit("update:initialRow", null);
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer purchase-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner purchase-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header purchase-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title purchase-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle de la compra")]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.purchaseIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar purchase-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_vm.documentTypeLabel ? _c("span", { staticClass: "badge detail-drawer__doc-badge purchase-detail-drawer__doc-badge detail-drawer__doc-badge--default purchase-detail-drawer__doc-badge--default" }, [_vm._v(" " + _vm._s(_vm.documentTypeLabel) + " ")]) : _vm._e(), _c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(" " + _vm._s(_vm.stateLabel) + " ")]), _vm.paymentStateLabel ? _c("span", { staticClass: "badge", class: _vm.paymentStateBadgeClass }, [_vm._v(" " + _vm._s(_vm.paymentStateLabel) + " ")]) : _vm._e(), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))])]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body purchase-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card purchase-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header purchase-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems incluidos en la compra")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table purchase-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-end" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Subtotal")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.unit_price, false)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.subtotal, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Proveedor", "name": "supplier" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Proveedor")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del proveedor asociado a la compra")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.supplierInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.supplierName))]), _vm.supplierDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge" }, [_vm._v(_vm._s(_vm.supplierDocumentTypeLabel))]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.supplierDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.supplierTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.supplierEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M12.783 21.326a2 2 0 0 1 -2.196 -.426l-4.244 -4.243a8 8 0 1 1 13.657 -5.62" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.supplierAddress))])])])])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Establecimiento, almacén y condiciones de la compra")])]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Establecimiento")]), _c("strong", [_vm._v(_vm._s(_vm.establishmentDisplayLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Almacén / destino")]), _c("strong", [_vm._v(_vm._s(_vm.warehouseLabel))])])])]), _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v(_vm._s(_vm.inventoryMovementNote))])]), _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-credit-card", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M3 10l18 0" } }), _c("path", { attrs: { "d": "M7 15l.01 0" } }), _c("path", { attrs: { "d": "M11 15l2 0" } })]), _c("span", [_vm._v("Condición de pago: " + _vm._s(_vm.paymentConditionLabel))])]), _vm.record.purchase_order ? _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-description", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17h6" } }), _c("path", { attrs: { "d": "M9 13h6" } })]), _c("span", [_vm._v("Orden de compra: " + _vm._s(_vm.record.purchase_order.prefix) + "-" + _vm._s(_vm.record.purchase_order.id))])]) : _vm._e(), _vm.guideNumbers.length ? _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck-delivery", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 17a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 17a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-4m-1 -5h11v9m-4 0h6m4 0h2v-6l-3 -5h-5" } }), _c("path", { attrs: { "d": "M3 9l4 0" } })]), _c("span", [_vm._v("Guías asociadas: " + _vm._s(_vm.guideNumbers.join(", ")))])]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "label": "Totales y pagos", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Totales y pagos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Moneda, importes gravados, saldo e historial de pagos")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9m0 2a2 2 0 1 0 0 4a2 2 0 0 0 0 -4" } }), _c("path", { attrs: { "d": "M17 9m0 2a2 2 0 1 0 0 4a2 2 0 0 0 0 -4" } }), _c("path", { attrs: { "d": "M14 15a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M6 6h12a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Pagado")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.totalPaid)))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-receipt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2z" } }), _c("path", { attrs: { "d": "M9 7l6 0" } }), _c("path", { attrs: { "d": "M9 11l6 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Op. gravada")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_taxed)))])]), _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-percentage", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M7 7m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M6 18l12 -12" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("IGV")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_igv)))])]), _vm.perceptionAmount > 0 ? _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Percepción")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.perceptionAmount)))])]) : _vm._e(), _c("div", { staticClass: "detail-drawer__totals-row detail-drawer__totals-row--balance" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-wallet", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" } }), _c("path", { attrs: { "d": "M20 12v4h-4a2 2 0 0 1 0 -4z" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Saldo pendiente")]), _c("span", { staticClass: "detail-drawer__totals-status", class: _vm.balanceIsPaid ? "detail-drawer__totals-status--paid" : "detail-drawer__totals-status--pending" }, [_vm.balanceIsPaid ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]) : _vm._e(), _vm._v(_vm._s(_vm.balanceStatusLabel))])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.totalAmount, false)))])])]), _c("div", { staticClass: "detail-drawer__section-card mt-3 mb-0" }, [_c("div", { staticClass: "detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Pagos registrados")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de fechas, métodos y referencias")])]), _vm.paymentRows.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table purchase-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Fecha")]), _c("th", [_vm._v("Método")]), _c("th", { staticClass: "text-end" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.paymentRows, function(payment) {
    return _c("tr", { key: payment.id }, [_c("td", [_vm._v(_vm._s(_vm.formatDisplayDate(payment.date_of_payment)))]), _c("td", [_vm._v(" " + _vm._s(payment.payment_method_type_description || "—") + " "), payment.reference ? _c("small", { staticClass: "d-block text-muted" }, [_vm._v(" Ref: " + _vm._s(payment.reference) + " ")]) : _vm._e()]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(payment.payment, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin pagos registrados.")])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions detail-drawer__footer--wrap purchase-detail-drawer__footer" }, [_vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar compra ")]) : _vm._e(), _vm.canGuide ? _c("button", { staticClass: "btn btn-outline-secondary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("guide", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck-delivery", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-4m-1 -8h11v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } }), _c("path", { attrs: { "d": "M3 9l4 0" } })]), _vm._v(" Guía ")]) : _vm._e(), _vm.canPayments ? _c("button", { staticClass: "btn btn-outline-primary btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("payments", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash-banknote", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M3 8a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -8" } }), _c("path", { attrs: { "d": "M18 12h.01" } }), _c("path", { attrs: { "d": "M6 12h.01" } })]), _vm._v("Pagos ")]) : _vm._e(), _vm.canAnulate ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickAnulate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular compra ")]) : _vm._e()])] : _vm._e()], 2)]);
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
const PurchaseDetailDrawer = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_b619f7cf_lang = "";
const _sfc_main = {
  mixins: [deletable],
  // components: {DocumentsVoided, DocumentOptions, DataTable},
  components: {
    DataTable,
    PurchaseImport,
    PurchasePayments,
    PurchaseOptions,
    PurchaseDetailDrawer
  },
  props: ["typeUser", "configuration"],
  data() {
    return {
      disableGuideBtn: true,
      showModalGuide: false,
      showDialogVoided: false,
      resource: "purchases",
      recordId: null,
      showDialogOptions: false,
      showDialogPurchasePayments: false,
      showImportDialog: false,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null,
      columns: {
        date_of_issue: { title: "F. Emisión", visible: true, order: 0 },
        date_of_due: { title: "F. Vencimiento", visible: false, order: 1 },
        supplier: { title: "Proveedor", visible: true, order: 2 },
        state_type: { title: "Estado", visible: true, order: 3 },
        payment_state: { title: "Estado de pago", visible: true, order: 4 },
        number: { title: "Número", visible: true, order: 5 },
        products: { title: "Productos", visible: true, order: 6 },
        warehouse: { title: "Almacén", visible: true, order: 7 },
        payments: { title: "Pagos", visible: true, order: 8 },
        currency_type: { title: "Moneda", visible: true, order: 9 },
        guides: { title: "Guias", visible: false, order: 10 },
        purchase_order: { title: "Orden de Compra", visible: false, order: 11 },
        total_free: { title: "T.Gratuita", visible: false, order: 12 },
        total_unaffected: { title: "T.Inafecta", visible: false, order: 13 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 14 },
        total_taxed: { title: "T.Gravado", visible: false, order: 15 },
        total_igv: { title: "T.Igv", visible: false, order: 16 },
        total_perception: { title: "Percepcion", visible: false, order: 17 },
        total: { title: "Total", visible: true, order: 18 },
        actions: { title: "Acciones", visible: true, order: 19 }
      },
      permissions: {},
      decimal_quantity: 2
    };
  },
  computed: {
    ...mapState(["document_types_guide", "warehouses"]),
    orderedColumns() {
      return Object.entries(this.columns).map(([key, col]) => ({ key, ...col })).sort((a, b) => a.order - b.order);
    }
  },
  async created() {
    this.loadColumnVisibility();
    this.$store.commit("setConfiguration", this.configuration);
    this.$store.commit("setTypeUser", this.typeUser);
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.permissions = response.data.permissions;
    });
    this.getDocumentTypes();
    this.loadDecimalQuantity();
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
    formatDate(date) {
      if (!date)
        return null;
      return moment(date).format("DD-MM-YYYY");
    },
    saveColumnVisibility() {
      const columns = {};
      Object.keys(this.columns).forEach((key) => {
        columns[key] = { title: this.columns[key].title, visible: this.columns[key].visible, order: this.columns[key].order };
      });
      this.$http.post("/column-visibility/purchases_index", { columns }).catch(() => {
      });
    },
    loadColumnVisibility() {
      this.$http.get("/column-visibility/purchases_index").then((response) => {
        if (response.data.success && response.data.data) {
          const data = response.data.data;
          Object.keys(data).forEach((key) => {
            if (this.columns[key] !== void 0) {
              this.columns[key].visible = data[key].visible;
              if (data[key].order !== void 0) {
                this.columns[key].order = data[key].order;
              }
            }
          });
        }
      }).catch(() => {
      });
    },
    getItemDescription(scope) {
      return scope.row.name_product_pdf ? scope.row.name_product_pdf : scope.row.description;
    },
    ...mapActions(["loadConfiguration"]),
    clickPurchasePayment(recordId) {
      this.recordId = recordId;
      this.showDialogPurchasePayments = true;
    },
    clickVoided(recordId = null) {
      this.recordId = recordId;
      this.showDialogVoided = true;
    },
    clickDownload(download) {
      window.open(download, "_blank");
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    handleCommand(command, row) {
      switch (command) {
        case "detail":
          this.clickDetail(row);
          break;
        case "edit":
          if (row.state_type_id != "11")
            window.location.href = `/${this.resource}/edit/${row.id}`;
          break;
        case "anulate":
          if (row.state_type_id != "11")
            this.clickAnulate(row.id);
          break;
        case "delete":
          if (row.state_type_id == "11")
            this.clickDelete(row.id);
          break;
        case "options":
          this.clickOptions(row.id);
          break;
        case "guide":
          if (!this.disableGuideBtn)
            this.clickGuide(row.id);
          break;
        case "payments":
          if (row.state_type_id != "11")
            this.clickPurchasePayment(row.id);
          break;
      }
    },
    clickGuide(recordId = null) {
      this.recordId = recordId;
      this.showModalGuide = true;
    },
    clickAnulate(id) {
      this.anular(`/${this.resource}/anular/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDelete(id) {
      this.delete(`/${this.resource}/delete/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickImport() {
      this.showImportDialog = true;
    },
    clickDetail(row) {
      this.detailRecordId = row.id;
      this.detailInitialRow = { ...row };
      this.showDetailDrawer = true;
    },
    openEditFromDrawer(recordId) {
      this.showDetailDrawer = false;
      window.location.href = `/${this.resource}/edit/${recordId}`;
    },
    openGuideFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickGuide(recordId);
    },
    openPaymentsFromDrawer(recordId) {
      this.showDetailDrawer = false;
      this.clickPurchasePayment(recordId);
    },
    getDocumentTypes() {
      this.$http.post("/dispatches/getDocumentType").then((result) => {
        this.$store.commit("setDocumentTypesGuide", result.data);
      }).then(() => {
        this.disableGuideBtn = !this.disableGuideBtn;
      });
    },
    isDateWarning(date_due) {
      if (!date_due)
        return false;
      const due = moment(date_due, ["DD-MM-YYYY", "YYYY-MM-DD", "DD/MM/YYYY", moment.ISO_8601], true);
      if (!due.isValid())
        return false;
      return due.startOf("day").isBefore(moment().startOf("day"));
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "purchases" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/purchases" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z" } }), _c("path", { attrs: { "d": "M9 11v-5a3 3 0 0 1 6 0v5" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImport();
  } } }, [_c("i", { staticClass: "fa fa-upload" }), _vm._v(" Importar ")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.orderedColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(_vm._s(col.title))])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id === "11" } }, [_vm._l(_vm.orderedColumns, function(col) {
      return [col.visible && col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))]) : _vm._e(), col.visible && col.key === "date_of_due" ? _c("td", { key: col.key, staticClass: "text-center", class: { "text-danger": row.state_type_payment_description != "Pagado" && _vm.isDateWarning(row.date_of_due) } }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_due)))]) : _vm._e(), col.visible && col.key === "supplier" ? _c("td", { key: col.key }, [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
        if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
          return null;
        $event.preventDefault();
        return _vm.clickDetail(row);
      } } }, [_vm._v(_vm._s(row.supplier_name))]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.supplier_number) } })]) : _vm._e(), col.visible && col.key === "state_type" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.state_type_description))]) : _vm._e(), col.visible && col.key === "payment_state" ? _c("td", { key: col.key, class: row.state_type_payment_description == "Pagado" ? "text-success" : "text-warning" }, [_vm._v(_vm._s(row.state_type_payment_description))]) : _vm._e(), col.visible && col.key === "number" ? _c("td", { key: col.key }, [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_vm._v(" " + _vm._s(row.number) + " ")]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.document_type_description) } }), _c("br")]) : _vm._e(), col.visible && col.key === "products" ? _c("td", { key: col.key, on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-popover", { attrs: { "placement": "right", "width": "400", "trigger": "click" } }, [_c("el-table", { attrs: { "data": row.items } }, [_c("el-table-column", { attrs: { "width": "80", "property": "key", "label": "#" } }), _c("el-table-column", { attrs: { "width": "220", "label": "Nombre" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
        return [scope.row.name_product_pdf ? [_c("span", { domProps: { "innerHTML": _vm._s(scope.row.name_product_pdf) } })] : [_vm._v(_vm._s(scope.row.description))]];
      } }], null, true) }), _c("el-table-column", { attrs: { "width": "90", "property": "quantity", "label": "Cantidad" } })], 1), _c("el-button", { staticClass: "second-buton", attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1)], 1) : _vm._e(), col.visible && col.key === "warehouse" ? _c("td", { key: col.key }, [row.warehouses && row.warehouses.length ? _vm._l(row.warehouses, function(warehouse) {
        return _c("el-tag", { key: warehouse.id, staticClass: "me-1 mb-1", attrs: { "size": "small", "type": "success" } }, [_vm._v(_vm._s(warehouse.description))]);
      }) : _c("span", { staticClass: "text-muted" }, [_vm._v("-")])], 2) : _vm._e(), col.visible && col.key === "payments" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [row.state_type_id != "11" ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text m-1__2", staticStyle: { "min-width": "41px" }, attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickPurchasePayment(row.id);
      } } }, [_vm._v("Pagos")]) : _vm._e()]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.visible && col.key === "guides" ? _c("td", { key: col.key, staticClass: "text-center" }, _vm._l(row.guides, function(item, i) {
        return _c("span", { key: i }, [_vm._v(_vm._s(item.number) + " "), _c("br")]);
      }), 0) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("td", { key: col.key, staticClass: "text-end" }, [row.purchase_order ? _c("span", [_vm._v(_vm._s(row.purchase_order.prefix) + "-" + _vm._s(row.purchase_order.id))]) : _vm._e()]) : _vm._e(), col.visible && col.key === "total_free" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_free)))]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.visible && col.key === "total_perception" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(row.total_perception ? _vm.formatDecimal(row.total_perception) : _vm.formatDecimal(0)))]) : _vm._e(), col.visible && col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)))]) : _vm._e(), col.visible && col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
        return _vm.handleCommand($event, row);
      } }, scopedSlots: _vm._u([{ key: "dropdown", fn: function() {
        return [_c("el-dropdown-menu", [_c("el-dropdown-item", { attrs: { "command": "detail" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), _vm.permissions.edit_purchase && row.state_type_id != "11" ? _c("el-dropdown-item", { attrs: { "command": "edit" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": "options" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Opciones ")]), _c("el-dropdown-item", { attrs: { "disabled": _vm.disableGuideBtn, "command": "guide" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })]), _vm._v(" Guía ")]), _vm.permissions.annular_purchase && row.state_type_id != "11" || _vm.permissions.delete_purchase && row.state_type_id == "11" ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _vm.permissions.annular_purchase && row.state_type_id != "11" ? _c("el-dropdown-item", { staticClass: "option-delete text-danger", attrs: { "command": "anulate" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e(), _vm.permissions.delete_purchase && row.state_type_id == "11" ? _c("el-dropdown-item", { staticClass: "option-delete text-danger", attrs: { "command": "delete" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()], 1)];
      }, proxy: true }], null, true) }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })])], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.orderedColumns, function(col) {
    return [col.visible && col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("F. Emisión")]) : _vm._e(), col.visible && col.key === "date_of_due" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("F. Vencimiento")]) : _vm._e(), col.visible && col.key === "supplier" ? _c("th", { key: col.key }, [_vm._v("Proveedor")]) : _vm._e(), col.visible && col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.visible && col.key === "payment_state" ? _c("th", { key: col.key }, [_vm._v("Estado de pago")]) : _vm._e(), col.visible && col.key === "number" ? _c("th", { key: col.key }, [_vm._v("Número")]) : _vm._e(), col.visible && col.key === "products" ? _c("th", { key: col.key }, [_vm._v("Productos")]) : _vm._e(), col.visible && col.key === "warehouse" ? _c("th", { key: col.key }, [_vm._v("Almacén")]) : _vm._e(), col.visible && col.key === "payments" ? _c("th", { key: col.key }, [_vm._v("Pagos")]) : _vm._e(), col.visible && col.key === "currency_type" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.visible && col.key === "guides" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Guía")]) : _vm._e(), col.visible && col.key === "purchase_order" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Orden de compra")]) : _vm._e(), col.visible && col.key === "total_free" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gratuita")]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.visible && col.key === "total_perception" ? _c("th", { key: col.key }, [_vm._v("Percepcion")]) : _vm._e(), col.visible && col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.visible && col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Acciones")]) : _vm._e()];
  })], 2)])], 1), _c("purchase-import", { attrs: { "showDialog": _vm.showImportDialog }, on: { "update:showDialog": function($event) {
    _vm.showImportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showImportDialog = $event;
  } } })], 1), _c("tenant-guides-modal", { attrs: { "show": _vm.showModalGuide, "id": _vm.recordId, "type": "purchases" }, on: { "update:show": function($event) {
    _vm.showModalGuide = $event;
  } } }), _c("purchase-payments", { attrs: { "showDialog": _vm.showDialogPurchasePayments, "purchaseId": _vm.recordId, "external": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogPurchasePayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPurchasePayments = $event;
  } } }), _c("purchase-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("purchase-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource, "permissions": _vm.permissions, "disableGuideBtn": _vm.disableGuideBtn }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer, "guide": _vm.openGuideFromDrawer, "payments": _vm.openPaymentsFromDrawer } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Compras")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "b619f7cf",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
