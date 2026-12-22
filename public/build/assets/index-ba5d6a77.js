import { Q as QuotationOptions } from "./options-a6345505.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { h as hooks } from "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { a as paymentDestinations } from "./payment-destinations-2d4c05f4.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { Q as QrApi } from "./QrApiTemplate-9f0b1137.js";
import "./payment-destinations-65fab7a6.js";
import "./options-bb00b78f.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./index-bb6ed83d.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
import "./vue.esm-79369350.js";
import "./options-60c378da.js";
import "./lots-ad045c92.js";
import "./functions-fb58c2e1.js";
import "./lots_group-db589e36.js";
import "./lotValidation-ac8eb332.js";
import "./functions-36dc29db.js";
const _sfc_main$6 = {
  props: ["showDialog", "recordId", "showClose"],
  data() {
    return {
      titleDialog: null,
      resource: "quotations",
      form: {},
      loading: false
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        id: null,
        external_id: null
      };
    },
    create() {
      this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.form = response.data.data;
        this.titleDialog = `Cotización registrada: ${this.form.identifier}`;
      });
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickToPrint(format) {
      const timestamp = (/* @__PURE__ */ new Date()).getTime();
      window.open(`/${this.resource}/print/${this.form.external_id}/${format}?v=${timestamp}`, "_blank");
    },
    clickDownload(format) {
      const timestamp = (/* @__PURE__ */ new Date()).getTime();
      window.open(`/${this.resource}/download/${this.form.external_id}/${format}?v=${timestamp}`, "_blank");
    },
    clickSendEmail() {
      this.loading = true;
      this.$http.post(`/${this.resource}/email`, {
        customer_email: this.customer_email,
        id: this.form.id,
        customer_id: this.form.quotation.customer_id
      }).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        this.$message.error("Error al enviar el correo");
      }).then(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render$6 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%" }, on: { "open": _vm.create } }, [_c("span", [_vm._v("Formatos disponibles para la descarga del documento:")]), _c("div", { staticClass: "row print-buttons-container mt-3" }, [_c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button", "title": "Imprimir A4" }, on: { "click": function($event) {
    return _vm.clickToPrint("a4");
  } } }, [_vm._v(" A4 ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button", "title": "Imprimir Ticket" }, on: { "click": function($event) {
    return _vm.clickToPrint("ticket");
  } } }, [_vm._v(" Ticket ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", attrs: { "type": "button", "title": "Imprimir A5" }, on: { "click": function($event) {
    return _vm.clickToPrint("a5");
  } } }, [_vm._v(" A5 ")])])]), _c("br"), _c("div", { staticClass: "row print-buttons-container" }, [_c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", staticStyle: { "white-space": "normal" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("a4");
  } } }, [_vm._v(" Descargar A4 ")])]), _c("div", { staticClass: "col text-center font-weight-bold" }, [_c("button", { staticClass: "btn btn-lg btn-info w-100", staticStyle: { "white-space": "normal" }, attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.clickDownload("ticket");
  } } }, [_vm._v(" Descargar Ticket ")])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)])], 1);
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const QuotationOptionsPdf = __component__$6.exports;
const _sfc_main$5 = {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    recordId: {
      default: null
    }
  },
  data() {
    return {
      loading: false,
      saving: false,
      quotation: null,
      items: []
    };
  },
  computed: {
    dialogTitle() {
      if (this.quotation && this.quotation.needs_price_confirmation) {
        return "Definir precios";
      }
      return "Edición rápida";
    },
    saveButtonLabel() {
      if (this.quotation && this.quotation.needs_price_confirmation) {
        return "Confirmar precios";
      }
      return "Guardar cambios";
    },
    currencySymbol() {
      return this.quotation && this.quotation.currency_type_id === "USD" ? "$" : "S/";
    },
    summary() {
      let taxed = 0;
      let igv = 0;
      let total = 0;
      let discount = 0;
      this.items.forEach((row) => {
        const gross = this.lineGross(row);
        const line = this.lineTotal(row);
        discount += Math.max(0, gross - line);
        total += line;
        if ((row.affectation_igv_type_id || "10") === "10") {
          const base = line / (1 + Number(row.percentage_igv || 18) / 100);
          taxed += base;
          igv += line - base;
        }
      });
      return {
        discount: Math.round(discount * 100) / 100,
        taxed: Math.round(taxed * 100) / 100,
        igv: Math.round(igv * 100) / 100,
        total: Math.round(total * 100) / 100
      };
    },
    canSave() {
      return this.items.length > 0 && this.items.every((row) => {
        const qty = Number(row.quantity);
        const price = Number(row.unit_price);
        const disc = Number(row.discount_percentage || 0);
        return qty > 0 && price > 0 && disc >= 0 && disc <= 100;
      }) && !this.loading && !this.saving;
    }
  },
  methods: {
    close() {
      this.$emit("update:showDialog", false);
      this.quotation = null;
      this.items = [];
    },
    formatMoney(value) {
      const num = Number(value || 0);
      return num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },
    lineGross(row) {
      return Math.round(Number(row.quantity || 0) * Number(row.unit_price || 0) * 100) / 100;
    },
    lineTotal(row) {
      const pct = Math.min(100, Math.max(0, Number(row.discount_percentage || 0)));
      const factor = 1 - pct / 100;
      return Math.round(this.lineGross(row) * factor * 100) / 100;
    },
    useSuggested(row) {
      if (Number(row.suggested_unit_price) > 0) {
        row.unit_price = Number(row.suggested_unit_price);
      }
    },
    async getData() {
      if (!this.recordId)
        return;
      this.loading = true;
      this.quotation = null;
      this.items = [];
      try {
        const { data } = await this.$http.get(`/quotations/prices/${this.recordId}`);
        if (!data.success) {
          this.$message.error(data.message || "No se pudo cargar la cotización.");
          this.close();
          return;
        }
        this.quotation = data.data;
        this.items = (data.data.items || []).map((row) => ({
          ...row,
          quantity: Number(row.quantity) > 0 ? Number(row.quantity) : 1,
          discount_percentage: Number(row.discount_percentage || 0),
          unit_price: Number(row.unit_price) > 0 ? Number(row.unit_price) : Number(row.suggested_unit_price) > 0 ? Number(row.suggested_unit_price) : 0
        }));
      } catch (e) {
        this.$message.error("Error al cargar los ítems de la cotización.");
        this.close();
      } finally {
        this.loading = false;
      }
    },
    async submit() {
      if (!this.canSave) {
        this.$message.warning("Revise cantidad, precio unitario y descuento de cada producto.");
        return;
      }
      this.saving = true;
      try {
        const { data } = await this.$http.post("/quotations/update-prices", {
          id: this.recordId,
          items: this.items.map((row) => ({
            id: row.id,
            quantity: Number(row.quantity),
            unit_price: Number(row.unit_price),
            discount_percentage: Number(row.discount_percentage || 0)
          }))
        });
        if (data.success) {
          this.$message.success(data.message || "Cotización actualizada.");
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(data.message || "No se pudieron guardar los cambios.");
        }
      } catch (e) {
        const msg = e.response && e.response.data && e.response.data.message || "Error al guardar la cotización.";
        this.$message.error(msg);
      } finally {
        this.saving = false;
      }
    }
  }
};
var _sfc_render$5 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.dialogTitle, "visible": _vm.showDialog, "width": "920px", "close-on-click-modal": false, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_vm.quotation ? _c("div", { staticClass: "mb-3" }, [_c("div", [_c("strong", [_vm._v("Cotización:")]), _vm._v(" " + _vm._s(_vm.quotation.identifier || _vm.quotation.number_full))]), _c("div", [_c("strong", [_vm._v("Cliente:")]), _vm._v(" " + _vm._s(_vm.quotation.customer_name))]), _vm.quotation.needs_price_confirmation ? _c("el-alert", { staticClass: "mt-2", attrs: { "type": "warning", "closable": false, "show-icon": "", "title": "Esta cotización de tienda virtual no tiene precios definidos. Ingrese los precios unitarios para confirmarla." } }) : _vm._e()], 1) : _vm._e(), _vm.items.length > 0 ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "36px" } }, [_vm._v("#")]), _c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-right", staticStyle: { "width": "110px" } }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-right", staticStyle: { "width": "120px" } }, [_vm._v("P. unitario")]), _c("th", { staticClass: "text-right", staticStyle: { "width": "100px" } }, [_vm._v("Desc. (%)")]), _c("th", { staticClass: "text-right", staticStyle: { "width": "120px" } }, [_vm._v("Total línea")])])]), _c("tbody", _vm._l(_vm.items, function(row, index2) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_c("div", [_vm._v(_vm._s(row.description))]), row.internal_id ? _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.internal_id))]) : _vm._e(), row.suggested_unit_price > 0 ? _c("div", [_c("small", { staticClass: "text-muted" }, [_vm._v(" Ref. catálogo: " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(row.suggested_unit_price)) + " "), _c("el-button", { attrs: { "type": "text", "size": "mini" }, on: { "click": function($event) {
      return _vm.useSuggested(row);
    } } }, [_vm._v("Usar")])], 1)]) : _vm._e()]), _c("td", { staticClass: "text-right" }, [_c("el-input-number", { staticStyle: { "width": "100px" }, attrs: { "min": 0.01, "precision": 2, "step": 1, "controls": false }, model: { value: row.quantity, callback: function($$v) {
      _vm.$set(row, "quantity", $$v);
    }, expression: "row.quantity" } })], 1), _c("td", { staticClass: "text-right" }, [_c("el-input-number", { staticStyle: { "width": "110px" }, attrs: { "min": 0, "precision": 2, "step": 0.1, "controls": false }, model: { value: row.unit_price, callback: function($$v) {
      _vm.$set(row, "unit_price", $$v);
    }, expression: "row.unit_price" } })], 1), _c("td", { staticClass: "text-right" }, [_c("el-input-number", { staticStyle: { "width": "90px" }, attrs: { "min": 0, "max": 100, "precision": 2, "step": 1, "controls": false }, model: { value: row.discount_percentage, callback: function($$v) {
      _vm.$set(row, "discount_percentage", $$v);
    }, expression: "row.discount_percentage" } })], 1), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(_vm.lineTotal(row))))])]);
  }), 0)])]) : _vm._e(), _vm.items.length > 0 ? _c("div", { staticClass: "text-right mt-3" }, [_vm.summary.discount > 0 ? _c("div", [_c("strong", [_vm._v("Descuentos:")]), _vm._v(" " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(_vm.summary.discount)) + " ")]) : _vm._e(), _c("div", [_c("strong", [_vm._v("Gravado:")]), _vm._v(" " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(_vm.summary.taxed)))]), _c("div", [_c("strong", [_vm._v("IGV:")]), _vm._v(" " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(_vm.summary.igv)))]), _c("div", { staticClass: "h5 mb-0 mt-1" }, [_c("strong", [_vm._v("Total:")]), _vm._v(" " + _vm._s(_vm.currencySymbol) + " " + _vm._s(_vm.formatMoney(_vm.summary.total)))])]) : _vm._e()]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.close } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving, "disabled": !_vm.canSave }, on: { "click": _vm.submit } }, [_vm._v(" " + _vm._s(_vm.saveButtonLabel) + " ")])], 1)]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const QuotationDefinePrices = __component__$5.exports;
const _sfc_main$4 = {
  mixins: [searchDebounce],
  props: {
    resource: String,
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    },
    stateTypes: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      search: {
        column: null,
        form: null,
        value: null
      },
      columns: [],
      records: [],
      form: {},
      pagination: {},
      isVisible: false,
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM-DD");
          return this.form.date_start > time;
        }
      },
      pickerOptionsMonths: {
        disabledDate: (time) => {
          time = hooks(time).format("YYYY-MM");
          return this.form.month_start > time;
        }
      },
      loading: false,
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  computed: {},
  created() {
    this.initForm();
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
    let column_resource = _.split(this.resource, "/");
    await this.$http.get(`/${_.head(column_resource)}/columns`).then((response) => {
      this.columns = response.data;
      this.search.column = _.head(Object.keys(this.columns));
    });
    await this.getRecords();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      const threshold = 2;
      this.showLeftShadow = scrollLeft > threshold;
      this.showRightShadow = scrollRight > threshold;
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    changeStateType() {
      this.getRecords();
    },
    changeDisabledDates() {
      if (this.form.date_end < this.form.date_start) {
        this.form.date_end = this.form.date_start;
      }
      this.selectDate();
    },
    selectDate() {
      this.form.date_start = null;
      this.form.date_end = null;
      if (this.form.period === "week" && this.form.week) {
        this.form.date_start = hooks(this.form.week).startOf("week").format("YYYY-MM-DD");
        this.form.date_end = hooks(this.form.week).endOf("week").format("YYYY-MM-DD");
      } else if (this.form.period === "month" && this.form.month) {
        this.form.date_start = hooks(this.form.month).startOf("month").format("YYYY-MM-DD");
        this.form.date_end = hooks(this.form.month).endOf("month").format("YYYY-MM-DD");
      } else {
        this.form.date_start = this.form.d_start;
        this.form.date_end = this.form.d_end;
      }
      this.getRecords();
    },
    changeDisabledMonths() {
    },
    changePeriod() {
      this.form.date_start = null;
      this.form.date_end = null;
      this.form.week = null;
      this.form.month = null;
      this.form.d_start = null;
      this.form.d_end = null;
      this.getRecords();
    },
    initForm() {
      this.form = {
        week: null,
        month: null,
        d_start: null,
        d_end: null,
        period: "month",
        date_start: null,
        date_end: null,
        state_type_id: null,
        // Unificado: empresa + tienda virtual
        source: "all"
      };
    },
    customIndex(index2) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index2 + 1;
    },
    getRecords() {
      this.loading = true;
      this.search.form = JSON.stringify(this.form);
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(response.data.meta.per_page);
      }).then(() => {
        this.loading = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    }
  }
};
var _sfc_render$4 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12 filter-container mb-2" }, [_c("div", { staticClass: "btn-filter-content" }, [_c("el-button", { staticClass: "btn-show-filter mb-2", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.applyFilter && _vm.isVisible ? _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2 ml-1" }, [_c("div", { staticClass: "d-flex" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "width": "100px" } }, [_vm._v(" Filtrar por: ")]), _c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.changeClearInput }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 pb-2" }, [_vm.search.column == "date_of_issue" || _vm.search.column == "date_of_payment" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.getRecords }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", $event);
  } }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2)]) : _vm._e(), _vm.isVisible ? _c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row mt-2 mx-0" }, [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("el-select", { on: { "change": _vm.changePeriod }, model: { value: _vm.form.period, callback: function($$v) {
    _vm.$set(_vm.form, "period", $$v);
  }, expression: "form.period" } }, [_c("el-option", { key: "month", attrs: { "value": "month", "label": "Por mes" } }), _c("el-option", { key: "week", attrs: { "value": "week", "label": "Por semana" } }), _c("el-option", { key: "between_dates", attrs: { "value": "between_dates", "label": "Entre fechas" } })], 1)], 1), _vm.form.period === "week" ? [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Semana")]), _c("el-date-picker", { attrs: { "type": "week", "format": "Week WW", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.week, callback: function($$v) {
    _vm.$set(_vm.form, "week", $$v);
  }, expression: "form.week" } })], 1)] : _vm._e(), _vm.form.period === "month" ? [_c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mes")]), _c("el-date-picker", { attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.month, callback: function($$v) {
    _vm.$set(_vm.form, "month", $$v);
  }, expression: "form.month" } })], 1)] : _vm._e(), _vm.form.period === "date" || _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-6 col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha del")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.d_start, callback: function($$v) {
    _vm.$set(_vm.form, "d_start", $$v);
  }, expression: "form.d_start" } })], 1)] : _vm._e(), _vm.form.period === "between_dates" ? [_c("div", { staticClass: "col-6 col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha al")]), _c("el-date-picker", { attrs: { "type": "date", "picker-options": _vm.pickerOptionsDates, "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": true }, on: { "change": _vm.changeDisabledDates }, model: { value: _vm.form.d_end, callback: function($$v) {
    _vm.$set(_vm.form, "d_end", $$v);
  }, expression: "form.d_end" } })], 1)] : _vm._e(), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("el-select", { attrs: { "placeholder": "Seleccionar", "clearable": "" }, on: { "change": _vm.changeStateType }, model: { value: _vm.form.state_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "state_type_id", $$v);
  }, expression: "form.state_type_id" } }, _vm._l(_vm.stateTypes, function(option, key) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1)], 1), _c("div", { staticClass: "col-md-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Origen")]), _c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.getRecords }, model: { value: _vm.form.source, callback: function($$v) {
    _vm.$set(_vm.form, "source", $$v);
  }, expression: "form.source" } }, [_c("el-option", { attrs: { "value": "all", "label": "Todos" } }), _c("el-option", { attrs: { "value": "admin", "label": "Empresa" } }), _c("el-option", { attrs: { "value": "ecommerce", "label": "Tienda virtual" } })], 1)], 1)], 2)]) : _vm._e()])]), _c("div", { staticClass: "col-md-12 position-relative card-table-container-quotation" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index2) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index2) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const DataTable = __component__$4.exports;
const _sfc_main$3 = {
  props: ["showDialog", "recordId"],
  mixins: [deletable, paymentDestinations],
  data() {
    return {
      title: null,
      resource: "quotation_payments",
      records: [],
      payment_destinations: [],
      payment_method_types: [],
      headers: headers_token,
      index_file: null,
      fileList: [],
      showAddButton: true,
      document: {}
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.payment_destinations = response.data.payment_destinations;
      this.payment_method_types = response.data.payment_method_types;
    });
  },
  methods: {
    clickDownloadFile(filename) {
      window.open(
        `/finances/payment-file/download-file/${filename}/quotations`,
        "_blank"
      );
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.index_file = response.data.index;
        this.records[this.index_file].filename = response.data.filename;
        this.records[this.index_file].temp_path = response.data.temp_path;
      } else {
        this.cleanFileList();
        this.$message.error(response.message || "No se pudo cargar el archivo.");
      }
    },
    onUploadError(error, file, fileList) {
      this.cleanFileList();
      this.$message.error(this.getRequestErrorMessage(error));
    },
    getRequestErrorMessage(error) {
      const data = error && error.response ? error.response.data : null;
      if (typeof data === "string" && data.trim()) {
        return data;
      }
      if (data && data.message) {
        return data.message;
      }
      if (error && error.message) {
        return error.message;
      }
      return "Ocurrió un error al procesar la solicitud.";
    },
    cleanFileList() {
      this.fileList = [];
    },
    handleRemove(file, fileList) {
      this.records[this.index_file].filename = null;
      this.records[this.index_file].temp_path = null;
      this.fileList = [];
      this.index_file = null;
    },
    initForm() {
      this.records = [];
      this.fileList = [];
      this.showAddButton = true;
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/document/${this.recordId}`).then((response) => {
        this.document = response.data;
        this.title = "Pagos a cuenta del comprobante: " + this.document.number_full;
      });
      await this.$http.get(`/${this.resource}/records/${this.recordId}`).then((response) => {
        this.records = response.data.data;
      });
      this.$eventHub.$emit("reloadDataUnpaid");
    },
    clickAddRow() {
      this.records.push({
        id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: null,
        payment_destination_id: null,
        reference: null,
        filename: null,
        temp_path: null,
        payment: 0,
        errors: {},
        loading: false
      });
      this.showAddButton = false;
    },
    clickCancel(index2) {
      this.records.splice(index2, 1);
      this.showAddButton = true;
      this.fileList = [];
    },
    clickSubmit(index2) {
      if (this.records[index2].payment > parseFloat(this.document.total_difference)) {
        this.$message.error("El monto ingresado supera al monto pendiente de pago, verifique.");
        return;
      }
      let form = {
        id: this.records[index2].id,
        quotation_id: this.recordId,
        date_of_payment: this.records[index2].date_of_payment,
        payment_method_type_id: this.records[index2].payment_method_type_id,
        payment_destination_id: this.records[index2].payment_destination_id,
        reference: this.records[index2].reference,
        filename: this.records[index2].filename,
        temp_path: this.records[index2].temp_path,
        payment: this.records[index2].payment
      };
      this.$http.post(`/${this.resource}`, form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getData();
          this.$eventHub.$emit("reloadData");
          this.showAddButton = true;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422 && error.response.data && !error.response.data.message) {
          this.records[index2].errors = error.response.data;
        } else {
          this.$message.error(this.getRequestErrorMessage(error));
        }
      });
    },
    // filterDocumentType(row){
    //
    //     if(row.contingency){
    //         this.document_types = _.filter(this.all_document_types, item => (item.id == '01' || item.id =='03'))
    //         row.document_type_id = (this.document_types.length > 0)?this.document_types[0].id:null
    //     }else{
    //         row.document_type_id = null
    //         this.document_types = this.all_document_types
    //     }
    // },
    // initDocumentTypes(){
    //     this.document_types = (this.all_document_types.length > 0) ? this.all_document_types : []
    // },
    close() {
      this.$emit("update:showDialog", false);
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => {
          this.getData();
          this.$eventHub.$emit("reloadData");
        }
        // this.initDocumentTypes()
      );
    }
  }
};
var _sfc_render$3 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog, "width": "65%" }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_vm.records.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Fecha de pago")]), _c("th", [_vm._v("Método de pago")]), _c("th", [_vm._v("Destino")]), _c("th", [_vm._v("Referencia")]), _c("th", [_vm._v("Archivo")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto")]), _c("th")])]), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 }, [row.id ? [_c("td", [_vm._v("PAGO-" + _vm._s(row.id))]), _c("td", [_vm._v(_vm._s(row.date_of_payment))]), _c("td", [_vm._v(_vm._s(row.payment_method_type_description))]), _c("td", [_vm._v(_vm._s(row.destination_description))]), _c("td", [_vm._v(_vm._s(row.reference))]), _c("td", { staticClass: "text-center" }, [row.filename ? _c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadFile(row.filename);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-download", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 17v-6" } }), _c("path", { attrs: { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" } })])]) : _vm._e()]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.payment))]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "title": "Eliminar", "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])] : [_c("td"), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.date_of_payment } }, [_c("el-date-picker", { attrs: { "type": "date", "clearable": false, "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd" }, model: { value: row.date_of_payment, callback: function($$v) {
      _vm.$set(row, "date_of_payment", $$v);
    }, expression: "row.date_of_payment" } }), row.errors.date_of_payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.date_of_payment[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_method_type_id } }, [_c("el-select", { on: { "change": function($event) {
      return _vm.onPaymentMethodChange(row);
    } }, model: { value: row.payment_method_type_id, callback: function($$v) {
      _vm.$set(row, "payment_method_type_id", $$v);
    }, expression: "row.payment_method_type_id" } }, _vm._l(_vm.collectable_payment_methods, function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
    }), 1), row.errors.payment_method_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_method_type_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment_destination_id } }, [_c("el-select", { attrs: { "filterable": "", "disabled": row.payment_destination_disabled || _vm.destinationLockedForRow(row) }, on: { "change": function($event) {
      return _vm.onPaymentDestinationChange(row);
    } }, model: { value: row.payment_destination_id, callback: function($$v) {
      _vm.$set(row, "payment_destination_id", $$v);
    }, expression: "row.payment_destination_id" } }, _vm._l(_vm.destinationsForRow(row), function(option) {
      return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
    }), 1), row.errors.payment_destination_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment_destination_id[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.reference } }, [_c("el-input", { model: { value: row.reference, callback: function($$v) {
      _vm.$set(row, "reference", $$v);
    }, expression: "row.reference" } }), row.errors.reference ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.reference[0]) } }) : _vm._e()], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0" }, [_c("el-upload", { attrs: { "data": { "index": index2 }, "headers": _vm.headers, "multiple": false, "on-remove": _vm.handleRemove, "action": `/finances/payment-file/upload`, "show-file-list": true, "file-list": _vm.fileList, "on-success": _vm.onSuccess, "on-error": _vm.onUploadError, "limit": 1 } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo")])], 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-0", class: { "has-danger": row.errors.payment } }, [_c("el-input", { model: { value: row.payment, callback: function($$v) {
      _vm.$set(row, "payment", $$v);
    }, expression: "row.payment" } }), row.errors.payment ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(row.errors.payment[0]) } }) : _vm._e()], 1)]), _c("td", { staticClass: "series-table-actions text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickSubmit(index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index2);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]], 2);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL PAGADO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_paid))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("TOTAL A PAGAR")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "6" } }, [_vm._v("PENDIENTE DE PAGO")]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(_vm.document.total_difference))]), _c("td")])])])])]) : _vm._e(), _vm.showAddButton && _vm.document.total_difference > 0 ? _c("div", { staticClass: "col-md-12 text-center pt-2" }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-plus" }, on: { "click": _vm.clickAddRow } }, [_vm._v("Nuevo")])], 1) : _vm._e()])])]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const QuotationPayments = __component__$3.exports;
const _sfc_main$2 = {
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
      default: "quotations"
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
    quotationIdentifier() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.identifier) || ((_b = this.record) == null ? void 0 : _b.number_full) || `#${((_c = this.record) == null ? void 0 : _c.id) || ""}`;
    },
    stateLabel() {
      var _a, _b, _c;
      return ((_a = this.record) == null ? void 0 : _a.state_type_description) || ((_c = (_b = this.record) == null ? void 0 : _b.state_type) == null ? void 0 : _c.description) || "—";
    },
    stateBadgeClass() {
      var _a;
      const stateId = String(((_a = this.record) == null ? void 0 : _a.state_type_id) || "");
      if (stateId === "11" || stateId === "09") {
        return "badge-danger";
      }
      if (stateId === "05") {
        return "badge-success";
      }
      if (stateId === "07" || stateId === "13") {
        return "badge-warning";
      }
      if (stateId === "03") {
        return "badge-primary";
      }
      return "badge-info";
    },
    issueDateLabel() {
      var _a;
      return this.formatDisplayDate((_a = this.record) == null ? void 0 : _a.date_of_issue);
    },
    dueDateLabel() {
      var _a;
      const date = (_a = this.record) == null ? void 0 : _a.date_of_due;
      if (!date) {
        return null;
      }
      return this.formatDisplayDate(date);
    },
    validityDaysLabel() {
      var _a, _b;
      const issueDate = (_a = this.record) == null ? void 0 : _a.date_of_issue;
      const dueDate = (_b = this.record) == null ? void 0 : _b.date_of_due;
      if (!issueDate || !dueDate) {
        return "—";
      }
      const start = moment(issueDate);
      const end = moment(dueDate);
      if (!start.isValid() || !end.isValid()) {
        return "—";
      }
      const days = end.diff(start, "days");
      return days >= 0 ? `${days} día${days === 1 ? "" : "s"}` : "—";
    },
    customerName() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.customer) == null ? void 0 : _b.name) || ((_c = this.record) == null ? void 0 : _c.customer_name) || "—";
    },
    customerInitials() {
      const words = String(this.customerName || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "CL";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    customerDocumentNumber() {
      var _a, _b;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return (customer == null ? void 0 : customer.number) || ((_b = this.record) == null ? void 0 : _b.customer_number) || "—";
    },
    customerDocumentTypeLabel() {
      var _a, _b, _c;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return ((_b = customer == null ? void 0 : customer.identity_document_type) == null ? void 0 : _b.description) || (customer == null ? void 0 : customer.document_type) || ((_c = this.record) == null ? void 0 : _c.customer_identity_document_type_description) || null;
    },
    customerDocumentTypeIsWarning() {
      var _a, _b, _c;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      const typeId = (customer == null ? void 0 : customer.identity_document_type_id) || ((_b = customer == null ? void 0 : customer.identity_document_type) == null ? void 0 : _b.id) || ((_c = this.record) == null ? void 0 : _c.customer_identity_document_type_id);
      const label = String(this.customerDocumentTypeLabel || "").toLowerCase();
      return String(typeId) === "0" || label.includes("no domiciliado");
    },
    contactLabel() {
      var _a, _b;
      const parts = [(_a = this.record) == null ? void 0 : _a.contact, (_b = this.record) == null ? void 0 : _b.phone].filter(Boolean);
      return parts.length ? parts.join(" · ") : null;
    },
    customerTelephone() {
      var _a, _b, _c, _d;
      return ((_a = this.record) == null ? void 0 : _a.phone) || ((_c = (_b = this.record) == null ? void 0 : _b.customer) == null ? void 0 : _c.telephone) || ((_d = this.record) == null ? void 0 : _d.customer_telephone) || null;
    },
    customerEmail() {
      var _a, _b, _c;
      return ((_b = (_a = this.record) == null ? void 0 : _a.customer) == null ? void 0 : _b.email) || ((_c = this.record) == null ? void 0 : _c.customer_email) || null;
    },
    customerAddress() {
      var _a, _b;
      const customer = (_a = this.record) == null ? void 0 : _a.customer;
      return (customer == null ? void 0 : customer.address) || (customer == null ? void 0 : customer.direccion) || ((_b = this.record) == null ? void 0 : _b.customer_address) || null;
    },
    sellerLabel() {
      var _a, _b, _c, _d, _e, _f;
      return ((_b = (_a = this.record) == null ? void 0 : _a.seller) == null ? void 0 : _b.name) || ((_c = this.record) == null ? void 0 : _c.seller_name) || ((_e = (_d = this.record) == null ? void 0 : _d.user) == null ? void 0 : _e.name) || ((_f = this.record) == null ? void 0 : _f.user_name) || "—";
    },
    sellerInitials() {
      const words = String(this.sellerLabel || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        return "VE";
      }
      const initials = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[words.length - 1][0]}`;
      return initials.toUpperCase();
    },
    sellerAccountLabel() {
      var _a, _b;
      const seller = ((_a = this.record) == null ? void 0 : _a.seller) || ((_b = this.record) == null ? void 0 : _b.user) || {};
      const role = String(seller.role || seller.type || "").toLowerCase();
      const name = String(this.sellerLabel || "").toLowerCase();
      const isMainAccount = seller.is_admin || seller.is_main || role.includes("admin") || name.includes("administrador");
      return isMainAccount ? "Cuenta principal" : null;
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
      const establishment = this.establishmentData;
      const values = [establishment == null ? void 0 : establishment.description, establishment == null ? void 0 : establishment.address];
      return values.find((value) => this.hasDisplayValue(value)) || "—";
    },
    establishmentDisplayLabel() {
      const establishment = this.establishmentData;
      if (!establishment) {
        return "—";
      }
      const name = [establishment.description, establishment.address].find((value) => this.hasDisplayValue(value));
      return [establishment.code, name].filter((value) => this.hasDisplayValue(value)).join(" — ") || "—";
    },
    warehouseLabel() {
      const warehouseIds = /* @__PURE__ */ new Set();
      this.lineItems.forEach((item) => {
        if (item.warehouse_id) {
          warehouseIds.add(String(item.warehouse_id));
        }
      });
      if (!warehouseIds.size) {
        return "Almacén predeterminado";
      }
      if (warehouseIds.size === 1) {
        return `Almacén #${Array.from(warehouseIds)[0]}`;
      }
      return `${warehouseIds.size} almacenes asignados`;
    },
    inventoryReferenceNote() {
      return "La cotización no descuenta ni reserva stock. El almacén mostrado es solo una referencia para el documento de venta que se genere.";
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
    igvPercentage() {
      var _a, _b;
      const percentage = ((_a = this.record) == null ? void 0 : _a.percentage_igv) ?? ((_b = this.record) == null ? void 0 : _b.igv_percentage) ?? 18;
      return Number(percentage) || 18;
    },
    lineItems() {
      var _a;
      const items = Array.isArray((_a = this.record) == null ? void 0 : _a.items) ? this.record.items : [];
      return items.map((row, index2) => {
        const itemData = this.parseItemData(row.item);
        const quantity = Number(row.quantity || 0);
        const unitPrice = Number(row.unit_price || 0);
        const subtotal = row.total !== void 0 && row.total !== null ? Number(row.total) : quantity * unitPrice;
        return {
          key: row.id || index2,
          description: (itemData == null ? void 0 : itemData.description) || (itemData == null ? void 0 : itemData.name) || "—",
          quantity,
          unit_price: unitPrice,
          subtotal,
          warehouse_id: row.warehouse_id || (itemData == null ? void 0 : itemData.warehouse_id) || null
        };
      });
    },
    canEdit() {
      if (typeof this.canEditRow === "function") {
        return this.canEditRow(this.buildActionRow());
      }
      const row = this.buildActionRow();
      return row.documents.length === 0 && String(row.state_type_id) !== "11";
    },
    canAnulate() {
      if (typeof this.canAnulateRow === "function") {
        return this.canAnulateRow(this.buildActionRow());
      }
      const row = this.buildActionRow();
      return row.documents.length === 0 && String(row.state_type_id) !== "11";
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
        identifier: this.initialRow.identifier,
        customer_name: this.initialRow.customer_name,
        customer_number: this.initialRow.customer_number,
        customer_telephone: this.initialRow.customer_telephone,
        customer_email: this.initialRow.customer_email,
        seller_name: this.initialRow.seller_name,
        user_name: this.initialRow.user_name,
        state_type_description: this.initialRow.state_type_description,
        state_type_id: this.initialRow.state_type_id,
        documents: this.initialRow.documents || [],
        sale_notes: this.initialRow.sale_notes || []
      };
    },
    loadRecord() {
      const requestedId = this.recordId;
      if (!requestedId) {
        return;
      }
      this.loading = true;
      this.$http.get(`/${this.resource}/record/${requestedId}`).then((response) => {
        var _a, _b, _c, _d;
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        const data = (_a = response.data) == null ? void 0 : _a.data;
        const quotation = data == null ? void 0 : data.quotation;
        const customer = data == null ? void 0 : data.customer;
        if (!quotation) {
          throw new Error("missing quotation");
        }
        const snapshot = this.initialRow && String(this.initialRow.id) === String(requestedId) ? this.initialRow : {};
        this.record = {
          ...snapshot,
          ...quotation,
          customer: customer || quotation.customer || snapshot.customer,
          identifier: quotation.identifier || snapshot.identifier || (data == null ? void 0 : data.number_full),
          number_full: (data == null ? void 0 : data.number_full) || quotation.number_full || snapshot.number_full,
          state_type_description: ((_b = quotation.state_type) == null ? void 0 : _b.description) || snapshot.state_type_description,
          state_type_id: quotation.state_type_id ?? snapshot.state_type_id,
          seller_name: ((_c = quotation.seller) == null ? void 0 : _c.name) || snapshot.seller_name,
          user_name: ((_d = quotation.user) == null ? void 0 : _d.name) || snapshot.user_name,
          customer_name: (customer == null ? void 0 : customer.name) || snapshot.customer_name,
          customer_number: (customer == null ? void 0 : customer.number) || snapshot.customer_number,
          customer_telephone: (data == null ? void 0 : data.customer_telephone) || (customer == null ? void 0 : customer.telephone) || snapshot.customer_telephone,
          customer_email: (data == null ? void 0 : data.customer_email) || (customer == null ? void 0 : customer.email) || snapshot.customer_email,
          documents: snapshot.documents || quotation.documents || [],
          sale_notes: snapshot.sale_notes || quotation.sale_notes || []
        };
      }).catch(() => {
        if (String(requestedId) !== String(this.recordId)) {
          return;
        }
        if (!this.record) {
          this.$message.error("No se pudo cargar el detalle de la cotización.");
          this.visibleDrawer = false;
        }
      }).finally(() => {
        if (String(requestedId) === String(this.recordId)) {
          this.loading = false;
        }
      });
    },
    buildActionRow() {
      var _a, _b, _c, _d, _e, _f;
      return {
        id: (_a = this.record) == null ? void 0 : _a.id,
        state_type_id: (_b = this.record) == null ? void 0 : _b.state_type_id,
        state_type_description: ((_c = this.record) == null ? void 0 : _c.state_type_description) || ((_e = (_d = this.record) == null ? void 0 : _d.state_type) == null ? void 0 : _e.description) || "",
        documents: ((_f = this.record) == null ? void 0 : _f.documents) || []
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
      const date = moment(value);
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
var _sfc_render$2 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-drawer", { attrs: { "visible": _vm.visibleDrawer, "with-header": false, "size": "560px", "direction": "rtl", "custom-class": "detail-drawer quotation-detail-drawer", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.visibleDrawer = $event;
  }, "closed": _vm.handleClosed } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "detail-drawer__inner quotation-detail-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header detail-drawer__header quotation-detail-drawer__header" }, [_c("div", { staticClass: "detail-drawer__title quotation-detail-drawer__title" }, [_c("h5", [_vm._v("Detalle de la cotización")]), _vm.record ? _c("small", [_vm._v(_vm._s(_vm.quotationIdentifier))]) : _vm._e()]), _c("a", { staticClass: "close-btn detail-drawer__close", attrs: { "href": "#", "aria-label": "Cerrar panel" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visibleDrawer = false;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm.record ? [_c("div", { staticClass: "detail-drawer__status-bar quotation-detail-drawer__status-bar" }, [_c("div", { staticClass: "d-flex align-items-center gap-2 flex-wrap" }, [_c("span", { staticClass: "badge", class: _vm.stateBadgeClass }, [_vm._v(" " + _vm._s(_vm.stateLabel) + " ")]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.issueDateLabel))]), _vm.dueDateLabel ? _c("small", { staticClass: "text-muted" }, [_vm._v("· Vence: " + _vm._s(_vm.dueDateLabel))]) : _vm._e()]), _c("small", { staticClass: "text-muted" }, [_vm._v("#" + _vm._s(_vm.record.id))])]), _c("div", { staticClass: "detail-drawer__body quotation-detail-drawer__body" }, [_c("el-tabs", { model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "Productos", "name": "products" } }, [_c("div", { staticClass: "detail-drawer__section-card quotation-detail-drawer__section-card" }, [_c("div", { staticClass: "detail-drawer__section-card-header quotation-detail-drawer__section-card-header" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Productos")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Detalle de ítems incluidos en la cotización")])]), _vm.lineItems.length ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-sm detail-drawer__items-table quotation-detail-drawer__items-table mb-0" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-end" }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-end" }, [_vm._v("Subtotal")])])]), _c("tbody", _vm._l(_vm.lineItems, function(item, index2) {
    return _c("tr", { key: item.key || index2 }, [_c("td", [_vm._v(_vm._s(item.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(item.quantity))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.unit_price, false)))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(_vm.formatMoney(item.subtotal, false)))])]);
  }), 0)])]) : _c("p", { staticClass: "text-muted small mb-0" }, [_vm._v("Sin productos registrados.")])])]), _c("el-tab-pane", { attrs: { "label": "Cliente", "name": "customer" } }, [_c("div", { staticClass: "detail-drawer__customer-section" }, [_c("div", { staticClass: "detail-drawer__customer-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Cliente")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Datos del cliente asociado a la cotización")])]), _c("div", { staticClass: "detail-drawer__customer-summary" }, [_c("div", { staticClass: "detail-drawer__customer-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.customerInitials))]), _c("div", { staticClass: "detail-drawer__customer-identity" }, [_c("strong", { staticClass: "detail-drawer__customer-name" }, [_vm._v(_vm._s(_vm.customerName))]), _vm.customerDocumentTypeLabel ? _c("span", { staticClass: "detail-drawer__customer-badge", class: { "detail-drawer__customer-badge--warning": _vm.customerDocumentTypeIsWarning } }, [_vm.customerDocumentTypeIsWarning ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-alert-triangle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 14.54a1.914 1.914 0 0 0 1.636 2.869h16.214a1.914 1.914 0 0 0 1.636 -2.869l-8.106 -14.54a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]) : _vm._e(), _vm._v(" " + _vm._s(_vm.customerDocumentTypeLabel) + " ")]) : _vm._e()])]), _c("div", { staticClass: "detail-drawer__customer-grid" }, [_c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-id", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M15 8l2 0" } }), _c("path", { attrs: { "d": "M15 12l2 0" } }), _c("path", { attrs: { "d": "M7 16l10 0" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Documento")]), _c("strong", [_vm._v(_vm._s(_vm.customerDocumentNumber))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-phone", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Teléfono")]), _c("strong", [_vm._v(_vm._s(_vm.customerTelephone || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Correo")]), _c("strong", [_vm._v(_vm._s(_vm.customerEmail || "—"))])])]), _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-map-pin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Dirección")]), _c("strong", [_vm._v(_vm._s(_vm.customerAddress || "—"))])])]), _vm.contactLabel ? _c("div", { staticClass: "detail-drawer__customer-field" }, [_c("span", { staticClass: "detail-drawer__customer-field-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } }), _c("path", { attrs: { "d": "M6.168 18.849a4 4 0 0 1 3.832 -2.849h4a4 4 0 0 1 3.834 2.855" } })])]), _c("div", { staticClass: "detail-drawer__customer-field-content" }, [_c("span", { staticClass: "detail-drawer__customer-field-label" }, [_vm._v("Contacto")]), _c("strong", [_vm._v(_vm._s(_vm.contactLabel))])])]) : _vm._e()])])]), _c("el-tab-pane", { attrs: { "label": "Información operativa", "name": "operational" } }, [_c("div", { staticClass: "detail-drawer__operation-section" }, [_c("div", { staticClass: "detail-drawer__operation-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Información operativa")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Asignación comercial y referencia de almacén")])]), _c("div", { staticClass: "detail-drawer__operation-seller" }, [_c("div", { staticClass: "detail-drawer__operation-avatar", attrs: { "aria-hidden": "true" } }, [_vm._v(_vm._s(_vm.sellerInitials))]), _c("div", { staticClass: "detail-drawer__operation-seller-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Vendedor")]), _c("strong", [_vm._v(_vm._s(_vm.sellerLabel))])]), _vm.sellerAccountLabel ? _c("span", { staticClass: "detail-drawer__operation-badge" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shield", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3c3.866 0 7 1.79 7 4v5c0 4.418 -3.134 8 -7 9c-3.866 -1 -7 -4.582 -7 -9v-5c0 -2.21 3.134 -4 7 -4z" } })]), _vm._v(" " + _vm._s(_vm.sellerAccountLabel) + " ")]) : _vm._e()]), _c("div", { staticClass: "detail-drawer__operation-flow" }, [_c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Establecimiento")]), _c("strong", [_vm._v(_vm._s(_vm.establishmentDisplayLabel))])])]), _c("span", { staticClass: "detail-drawer__operation-arrow", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-right", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M13 18l6 -6" } }), _c("path", { attrs: { "d": "M13 6l6 6" } })])]), _c("div", { staticClass: "detail-drawer__operation-card" }, [_c("span", { staticClass: "detail-drawer__operation-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-warehouse", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "21", "height": "21", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21v-13l9 -4l9 4v13" } }), _c("path", { attrs: { "d": "M13 13h4v8h-10v-6h6" } }), _c("path", { attrs: { "d": "M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" } })])]), _c("div", { staticClass: "detail-drawer__operation-card-content" }, [_c("span", { staticClass: "detail-drawer__operation-label" }, [_vm._v("Almacén / referencia")]), _c("strong", [_vm._v(_vm._s(_vm.warehouseLabel))])])])]), _c("div", { staticClass: "detail-drawer__operation-note" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-info-circle", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9h.01" } }), _c("path", { attrs: { "d": "M11 12h1v4h1" } }), _c("path", { attrs: { "d": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0 -18" } })]), _c("span", [_vm._v(_vm._s(_vm.inventoryReferenceNote))])]), _vm.record.delivery_date ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-event", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M16 3l0 4" } }), _c("path", { attrs: { "d": "M8 3l0 4" } }), _c("path", { attrs: { "d": "M4 11l16 0" } }), _c("path", { attrs: { "d": "M8 15h2v2h-2z" } })]), _c("span", [_vm._v("Fecha de entrega: " + _vm._s(_vm.formatDisplayDate(_vm.record.delivery_date)))])]) : _vm._e(), _vm.record.referential_information ? _c("div", { staticClass: "detail-drawer__operation-note detail-drawer__operation-note--observation" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-message", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 9h8" } }), _c("path", { attrs: { "d": "M8 13h6" } }), _c("path", { attrs: { "d": "M9 18h-3a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-3l-3 3z" } })]), _c("span", [_vm._v(_vm._s(_vm.record.referential_information))])]) : _vm._e()])]), _c("el-tab-pane", { attrs: { "label": "Vigencia y totales", "name": "totals" } }, [_c("div", { staticClass: "detail-drawer__totals-section" }, [_c("div", { staticClass: "detail-drawer__totals-heading" }, [_c("h5", { staticClass: "section-title" }, [_vm._v("Vigencia y totales")]), _c("p", { staticClass: "section-subtitle" }, [_vm._v("Validez, moneda e importes de la cotización")])]), _c("div", { staticClass: "detail-drawer__totals-summary" }, [_c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-calendar-time", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M11.5 21h-5.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v4" } }), _c("path", { attrs: { "d": "M16 3v4" } }), _c("path", { attrs: { "d": "M8 3v4" } }), _c("path", { attrs: { "d": "M4 11h16" } }), _c("path", { attrs: { "d": "M15 18h2l1 2" } }), _c("path", { attrs: { "d": "M16 22a4 4 0 1 0 0 -8a4 4 0 0 0 0 8" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Días de validez")]), _c("strong", [_vm._v(_vm._s(_vm.validityDaysLabel))])])]), _c("div", { staticClass: "detail-drawer__totals-summary-card" }, [_c("span", { staticClass: "detail-drawer__totals-summary-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coin", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0" } }), _c("path", { attrs: { "d": "M6 6v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } }), _c("path", { attrs: { "d": "M6 12v6c0 1.657 2.686 3 6 3s6 -1.343 6 -3v-6" } })])]), _c("div", { staticClass: "detail-drawer__totals-summary-content" }, [_c("span", { staticClass: "detail-drawer__totals-label" }, [_vm._v("Moneda")]), _c("strong", [_vm._v(_vm._s(_vm.currencyLabel))])])])]), _c("div", { staticClass: "detail-drawer__totals-card" }, [_c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-receipt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2z" } }), _c("path", { attrs: { "d": "M9 7l6 0" } }), _c("path", { attrs: { "d": "M9 11l6 0" } }), _c("path", { attrs: { "d": "M13 15l2 0" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("Op. gravada")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_taxed)))])]), _c("div", { staticClass: "detail-drawer__totals-row" }, [_c("span", { staticClass: "detail-drawer__totals-row-icon", attrs: { "aria-hidden": "true" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-percentage", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 17m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M7 7m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M6 18l12 -12" } })])]), _c("span", { staticClass: "detail-drawer__totals-row-label" }, [_vm._v("IGV (" + _vm._s(_vm.igvPercentage) + "%)")]), _c("strong", [_vm._v(_vm._s(_vm.formatMoney(_vm.record.total_igv)))])]), _c("div", { staticClass: "detail-drawer__totals-total" }, [_c("span", [_vm._v("Total")]), _c("strong", [_c("small", [_vm._v(_vm._s(_vm.currencySymbol))]), _vm._v(" " + _vm._s(_vm.formatMoney(_vm.record.total, false)))])])])])])], 1)], 1), _c("div", { staticClass: "detail-drawer__footer detail-drawer__footer--actions quotation-detail-drawer__footer" }, [_vm.canAnulate ? _c("button", { staticClass: "btn btn-outline-danger btn-sm", attrs: { "type": "button", "disabled": _vm.voiding }, on: { "click": _vm.clickAnulate } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Anular cotización ")]) : _vm._e(), _vm.canEdit ? _c("button", { staticClass: "btn btn-custom btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("edit", _vm.record.id);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar cotización ")]) : _vm._e()])] : _vm._e()], 2)]);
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
const QuotationDetailDrawer = __component__$2.exports;
const _sfc_main$1 = {
  props: [
    "showDialog",
    "recordId",
    "resource",
    "config"
  ],
  components: {
    QrApi
  },
  computed: {},
  data() {
    return {
      customer_email: "",
      titleDialog: null,
      loading: false,
      errors: {},
      form: {},
      loading_submit: false,
      qr_api_enable_ws: false,
      wsConfig: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    clickSendWhatsapp() {
      if (!this.form.customer_telephone) {
        return this.$message.error("El número es obligatorio");
      }
      window.open(`https://wa.me/51${this.form.customer_telephone}?text=${this.form.message_text}`, "_blank");
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        number_full: null,
        customer_email: null,
        customer_telephone: null,
        customer_id: null,
        message_text: null
      };
    },
    async create() {
      await this.getRecord();
      await this.getRecordQrApi();
    },
    async getRecord() {
      await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
        this.setDataToForm(response.data.data);
      });
    },
    async getRecordQrApi() {
      await this.$http.get(`/qrapi/configuration`).then((response) => {
        this.qr_api_enable_ws = response.data.qr_api_enable_ws;
        this.wsConfig = {
          qr_api_enable_ws: response.data.qr_api_enable_ws,
          qr_api_use_bot_instance: response.data.qr_api_use_bot_instance,
          qr_api_instance: response.data.qr_api_instance,
          evolution_instance: response.data.evolution_instance
        };
      });
    },
    setDataToForm(data) {
      this.form.id = data.id;
      this.form.number_full = data.number_full;
      this.form.customer_email = data.customer_email;
      this.form.customer_telephone = data.customer_telephone;
      this.form.customer_id = data.customer_id;
      this.form.message_text = data.message_text;
      this.form.pdf_a4_filename = data.pdf_a4_filename;
      this.form.pdf_a4_data = data.pdf_a4_data;
      this.form.message_text = data.message_text;
      this.titleDialog = `Documento: ` + this.form.number_full;
    },
    clickClose() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    async clickSendEmail() {
      this.loading = true;
      await this.$http.post(`/${this.resource}/email`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success("El correo fue enviado satisfactoriamente");
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error("Error al enviar el correo");
        }
      }).then(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render$1 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "30%" }, on: { "open": _vm.create } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12", class: { "has-danger": _vm.errors.customer_email } }, [_c("el-input", { attrs: { "placeholder": "Correo electrónico" }, model: { value: _vm.form.customer_email, callback: function($$v) {
    _vm.$set(_vm.form, "customer_email", $$v);
  }, expression: "form.customer_email" } }, [_c("el-button", { attrs: { "slot": "append", "loading": _vm.loading, "icon": "el-icon-message" }, on: { "click": _vm.clickSendEmail }, slot: "append" }, [_vm._v("Enviar ")])], 1), _vm.errors.customer_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row mt-3" }, [!_vm.qr_api_enable_ws ? _c("div", { staticClass: "col-md-12" }, [_c("el-input", { model: { value: _vm.form.customer_telephone, callback: function($$v) {
    _vm.$set(_vm.form, "customer_telephone", $$v);
  }, expression: "form.customer_telephone" } }, [_c("template", { slot: "prepend" }, [_vm._v("+51")]), _c("el-button", { attrs: { "slot": "append" }, on: { "click": _vm.clickSendWhatsapp }, slot: "append" }, [_vm._v("Enviar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se recomienda tener abierta la sesión de Whatsapp web", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fab fa-whatsapp" })])], 1)], 2), _vm.errors.customer_telephone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_telephone[0]) } }) : _vm._e()], 1) : _c("QrApi", { attrs: { "colClass": "col-12", "wsPhone": _vm.form.customer_telephone, "wsFile": _vm.form.pdf_a4_filename, "wsData": _vm.form.pdf_a4_data, "wsMessage": _vm.form.message_text, "wsConfig": _vm.wsConfig } })], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")])], 1)])], 1);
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
const SendEmailDocument = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_3287c594_lang = "";
const index_vue_vue_type_style_index_1_scoped_3287c594_lang = "";
const _sfc_main = {
  props: ["typeUser", "soapCompany", "generateOrderNoteFromQuotation"],
  mixins: [deletable],
  components: {
    DataTable,
    QuotationOptions,
    QuotationOptionsPdf,
    QuotationDefinePrices,
    QuotationPayments,
    QuotationDetailDrawer,
    SendEmailDocument
  },
  computed: {
    ...mapState(["config"]),
    isNrus() {
      return !!(this.config && this.config.is_nrus);
    },
    orderedColumns() {
      const nrusHidden = ["total_exportation", "total_taxed", "total_igv"];
      return Object.entries(this.columns).filter(([key]) => !(this.isNrus && nrusHidden.includes(key))).map(([key, col]) => ({ key, ...col })).sort((a, b) => a.order - b.order);
    },
    tenantSelectableColumns() {
      return this.orderedColumns.filter((col) => col.key !== "personalized");
    },
    // Anulado se gestiona por acción dedicada; no se ofrece en el selector inline
    editableStateTypes() {
      return (this.state_types || []).filter((s) => s.id !== "11");
    }
  },
  data() {
    return {
      resource: "quotations",
      showDialogSendEmailDocument: false,
      recordId: null,
      showDialogPayments: false,
      showDialogOptions: false,
      showDialogOptionsPdf: false,
      showDialogDefinePrices: false,
      state_types: [],
      columns: {
        date_of_issue: { title: "Fecha Emisión", visible: true, order: 0 },
        delivery_date: { title: "T.Entrega", visible: false, order: 1 },
        registered_by: { title: "Registrado por", visible: false, order: 2 },
        seller: { title: "Vendedor", visible: false, order: 3 },
        customer: { title: "Cliente", visible: true, order: 4 },
        state_type: { title: "Estado", visible: true, order: 5 },
        identifier: { title: "Cotización", visible: true, order: 6 },
        source: { title: "Origen", visible: true, order: 6.5 },
        documents: { title: "Comprobantes", visible: false, order: 7 },
        sale_notes: { title: "Notas de venta", visible: false, order: 8 },
        order_note: { title: "Pedidos", visible: false, order: 9 },
        sale_opportunity: { title: "Oportunidad Venta", visible: false, order: 10 },
        referential_information: { title: "Inf.Referencial", visible: false, order: 11 },
        contract: { title: "Contrato", visible: false, order: 12 },
        exchange_rate_sale: { title: "Tipo de cambio", visible: false, order: 13 },
        currency_type_id: { title: "Moneda", visible: false, order: 14 },
        payments: { title: "Pagos", visible: true, order: 15 },
        total_exportation: { title: "T.Exportación", visible: false, order: 16 },
        total_free: { title: "T.Gratuito", visible: false, order: 17 },
        total_unaffected: { title: "T.Inafecto", visible: false, order: 18 },
        total_exonerated: { title: "T.Exonerado", visible: false, order: 19 },
        total_taxed: { title: "T.Gravado", visible: true, order: 20 },
        total_igv: { title: "T.Igv", visible: true, order: 21 },
        total: { title: "Total", visible: true, order: 22 },
        pdf: { title: "PDF", visible: true, order: 23 },
        actions: { title: "Acciones", visible: true, order: 24 },
        personalized: { title: "Personalizados", visible: true, order: 25 }
      },
      customFieldColumns: [],
      savedCustomFieldVisibilities: {},
      decimal_quantity: 2,
      showDetailDrawer: false,
      detailRecordId: null,
      detailInitialRow: null
    };
  },
  async created() {
    await this.loadColumnVisibilityQuotations();
    await this.loadCustomFieldsColumns();
    await this.filter();
    this.loadDecimalQuantity();
  },
  mounted() {
    this.loadConfiguration();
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
      if (value === void 0 || value === null || value === "")
        return "";
      let cleanValue = value;
      if (typeof cleanValue === "string") {
        cleanValue = cleanValue.replace(/,/g, "").trim();
      }
      if (isNaN(Number(cleanValue)))
        return "";
      const num = Number(cleanValue);
      return num.toLocaleString("en-US", { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity });
    },
    formatDate(date) {
      if (!date)
        return null;
      return moment(date).format("DD-MM-YYYY");
    },
    async loadCustomFieldsColumns() {
      try {
        const response = await this.$http.get(
          "/configurations/custom-fields/quotations"
        );
        const defaultVisible = this.columns.personalized ? this.columns.personalized.visible : true;
        this.customFieldColumns = (response.data.data || []).map((field) => {
          const savedVisible = this.savedCustomFieldVisibilities[field.slug];
          return {
            ...field,
            visible: savedVisible !== void 0 ? savedVisible : defaultVisible
          };
        });
      } catch (error) {
        console.error("Error cargando columnas de campos personalizados:", error);
        this.customFieldColumns = [];
      }
    },
    updateCustomFieldColumns() {
      this.saveColumnVisibilityQuotations();
    },
    formatCustomFieldValue(value) {
      if (value === null || value === void 0 || value === "") {
        return "";
      }
      if (Array.isArray(value)) {
        return value.join(", ");
      }
      if (typeof value === "object") {
        return JSON.stringify(value);
      }
      return value;
    },
    saveColumnVisibilityQuotations() {
      const columns = {};
      Object.keys(this.columns).forEach((key) => {
        columns[key] = { title: this.columns[key].title, visible: this.columns[key].visible, order: this.columns[key].order };
      });
      const personalized = { fields: this.customFieldColumns.reduce((acc, f) => {
        acc[f.slug] = f.visible;
        return acc;
      }, {}) };
      this.$http.post("/column-visibility/quotations_index", { columns, personalized }).catch(() => {
      });
    },
    loadColumnVisibilityQuotations() {
      return this.$http.get("/column-visibility/quotations_index").then((response) => {
        if (response.data.success && response.data.data) {
          const data = response.data.data;
          Object.keys(data).forEach((key) => {
            if (key !== "personalized" && this.columns[key] !== void 0) {
              this.columns[key].visible = data[key].visible;
              if (data[key].order !== void 0) {
                this.columns[key].order = data[key].order;
              }
            }
          });
          if (data.personalized && data.personalized.fields) {
            this.savedCustomFieldVisibilities = data.personalized.fields;
          }
          if (data.columns && data.columns.personalized) {
            this.columns.personalized.visible = data.columns.personalized.visible;
          } else if (data.personalized && data.personalized.visible !== void 0) {
            this.columns.personalized.visible = data.personalized.visible;
          }
        }
      }).catch(() => {
      });
    },
    clickSendQuotation(id) {
      this.recordId = id;
      this.showDialogSendEmailDocument = true;
    },
    clickDefinePrices(id) {
      this.recordId = id;
      this.showDialogDefinePrices = true;
    },
    canQuickEditPrices(row) {
      return row && row.source === "ecommerce" && String(row.state_type_id) !== "11" && (!row.documents || row.documents.length === 0);
    },
    clickRegeneratePdf(row) {
      if (!row || !row.external_id) {
        return;
      }
      window.open(`/quotations/print/${row.external_id}/a4`, "_blank");
    },
    ...mapActions(["loadConfiguration"]),
    canMakeOrderNote(row) {
      let permission = true;
      if (row.order_note.full_number) {
        permission = false;
      } else {
        if (this.typeUser !== "admin") {
          permission = this.generateOrderNoteFromQuotation;
        }
      }
      return permission;
    },
    clickPrintContract(external_id) {
      window.open(`/contracts/print/${external_id}/a4`, "_blank");
    },
    clickPayment(recordId) {
      this.recordId = recordId;
      this.showDialogPayments = true;
    },
    async changeStateType(row) {
      await this.updateStateType(
        `/${this.resource}/state-type/${row.state_type_id}/${row.id}`
      ).then(() => this.$eventHub.$emit("reloadData"));
    },
    async filter() {
      await this.$http.get(`/${this.resource}/filter`).then((response) => {
        this.state_types = response.data.state_types;
      });
    },
    clickEdit(id) {
      this.recordId = id;
      this.showDialogFormEdit = true;
    },
    clickOptions(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptions = true;
    },
    clickOptionsPdf(recordId = null) {
      this.recordId = recordId;
      this.showDialogOptionsPdf = true;
    },
    clickDetail(row) {
      this.detailRecordId = row.id;
      this.detailInitialRow = { ...row };
      this.showDetailDrawer = true;
    },
    openEditFromDrawer(recordId) {
      this.showDetailDrawer = false;
      window.location.href = `/${this.resource}/create/${recordId}`;
    },
    canEditQuotation(row) {
      return row.documents.length === 0 && String(row.state_type_id) !== "11";
    },
    canAnulateQuotation(row) {
      return row.documents.length === 0 && String(row.state_type_id) !== "11";
    },
    clickAnulate(id) {
      this.anular(`/${this.resource}/anular/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    makeOrder(quotation) {
      let tos = parseInt(quotation);
      localStorage.setItem("Quotation", tos);
      localStorage.setItem("FromQuotation", true);
      window.location.href = "/order-notes/create";
    },
    duplicate(id) {
      this.$http.post(`${this.resource}/duplicate`, { id }).then((response) => {
        if (response.data.success) {
          this.$message.success(
            "Se guardaron los cambios correctamente."
          );
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
      this.$eventHub.$emit("reloadData");
    },
    clickGenerateDocument(recordId) {
      window.location.href = `/documents/create/quotations/${recordId}`;
    },
    // Métodos auxiliares para redirecciones en dropdown
    goToEdit(id) {
      window.location.href = `/${this.resource}/create/${id}`;
    },
    goToDispatch(id) {
      window.location.href = `/dispatches/create_new/quotation/${id}`;
    },
    goTodispatch_carrier(id) {
      window.location.href = `/dispatch_carrier/create_new/quotation/${id}`;
    },
    goToContract(id) {
      window.location.href = `/contracts/generate-quotation/${id}`;
    },
    go(url) {
      window.location.href = url;
    }
  }
};
var _sfc_render = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "quotations" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/quotations" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/${_vm.resource}/create` } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { staticStyle: { "min-width": "220px" }, attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("div", { staticStyle: { "max-height": "520px", "overflow-y": "auto" } }, [_vm.customFieldColumns.length > 0 ? _c("el-dropdown-item", { attrs: { "divided": "", "disabled": "" } }, [_c("strong", [_vm._v("Campos personalizados")])]) : _vm._e(), _vm._l(_vm.customFieldColumns, function(field) {
    return _c("el-dropdown-item", { key: `custom-field-${field.id}` }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.updateCustomFieldColumns();
    } }, model: { value: field.visible, callback: function($$v) {
      _vm.$set(field, "visible", $$v);
    }, expression: "field.visible" } }, [_vm._v(_vm._s(field.name))])], 1);
  }), _vm.customFieldColumns.length > 0 ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _c("el-dropdown-item", { attrs: { "disabled": "" } }, [_c("strong", [_vm._v("Seleccionar columnas")])]), _vm._l(_vm.tenantSelectableColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibilityQuotations }, model: { value: _vm.columns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.columns[col.key], "visible", $$v);
    }, expression: "columns[col.key].visible" } }, [_vm._v(" " + _vm._s(col.title) + " ")])], 1);
  })], 2)])], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource, "state-types": _vm.state_types }, scopedSlots: _vm._u([{ key: "default", fn: function({ index: index2, row }) {
    return _c("tr", { class: { anulate_color: row.state_type_id == "11" } }, [_vm._l(_vm.orderedColumns, function(col) {
      return [col.visible && col.key === "date_of_issue" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))]) : _vm._e(), col.visible && col.key === "delivery_date" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.delivery_date))]) : _vm._e(), col.visible && col.key === "registered_by" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.user_name))]) : _vm._e(), col.visible && col.key === "seller" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.seller_name))]) : _vm._e(), col.visible && col.key === "customer" ? _c("td", { key: col.key }, [_c("span", { attrs: { "role": "button", "tabindex": "0" }, on: { "keyup": function($event) {
        if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
          return null;
        $event.preventDefault();
        return _vm.clickDetail(row);
      } } }, [_vm._v(_vm._s(row.customer_name))]), _c("br"), _c("small", { domProps: { "textContent": _vm._s(row.customer_number) } })]) : _vm._e(), col.visible && col.key === "state_type" ? _c("td", { key: col.key }, [row.state_type_id == "11" ? [_c("el-tag", { attrs: { "size": "mini", "type": "info", "effect": "plain" } }, [_vm._v(_vm._s(row.state_type_description))])] : [_c("el-select", { staticStyle: { "width": "140px !important" }, on: { "change": function($event) {
        return _vm.changeStateType(row);
      } }, model: { value: row.state_type_id, callback: function($$v) {
        _vm.$set(row, "state_type_id", $$v);
      }, expression: "row.state_type_id" } }, _vm._l(_vm.editableStateTypes, function(option) {
        return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
      }), 1)]], 2) : _vm._e(), col.visible && col.key === "identifier" ? _c("td", { key: col.key }, [_c("span", { staticClass: "customer-link", on: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_vm._v(" " + _vm._s(row.identifier) + " ")])]) : _vm._e(), col.visible && col.key === "source" ? _c("td", { key: col.key }, [_c("el-tag", { attrs: { "size": "mini", "type": row.source === "ecommerce" ? "warning" : "info", "effect": "plain" } }, [_vm._v(" " + _vm._s(row.source_label || (row.source === "ecommerce" ? "Tienda virtual" : "Empresa")) + " ")])], 1) : _vm._e(), col.visible && col.key === "documents" ? _c("td", { key: col.key }, [_vm._l(row.documents, function(document, i) {
        return [document.is_voided_or_rejected ? [_c("label", { key: i, staticClass: "d-block text-danger" }, [_vm._v(_vm._s(document.number_full))])] : [_c("label", { key: i, staticClass: "d-block", domProps: { "textContent": _vm._s(document.number_full) } })]];
      })], 2) : _vm._e(), col.visible && col.key === "sale_notes" ? _c("td", { key: col.key }, [_vm._l(row.sale_notes, function(sale_note, i) {
        return [_c("label", { key: i, staticClass: "d-block", domProps: { "textContent": _vm._s(sale_note.number_full) } })];
      })], 2) : _vm._e(), col.visible && col.key === "order_note" ? _c("td", { key: col.key }, [row.order_note !== void 0 && row.order_note.full_number !== void 0 ? [_c("label", { staticClass: "d-block" }, [_vm._v(_vm._s(row.order_note.full_number))])] : _vm._e()], 2) : _vm._e(), col.visible && col.key === "sale_opportunity" ? _c("td", { key: col.key, on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [row.sale_opportunity ? _c("el-popover", { attrs: { "placement": "right", "width": "400", "trigger": "click" } }, [_c("div", { staticClass: "col-md-12 mt-4" }, [_c("table", [_c("tr", [_c("td", [_c("strong", [_vm._v("O. Venta: ")])]), _c("td", [_c("strong", [_vm._v(_vm._s(row.sale_opportunity_number_full))])])]), _c("tr", [_c("td", [_c("strong", [_vm._v("Detalle: ")])]), _c("td", [_c("strong", [_vm._v(_vm._s(row.sale_opportunity.detail))])])]), _c("tr", { staticClass: "mt-4 mb-4" }, [_c("td", [_c("strong", [_vm._v("F. Emisión:")])]), _c("td", [_c("strong", [_vm._v(_vm._s(_vm._f("toDate")(row.date_of_issue)))])])])]), _c("div", { staticClass: "table-responsive mt-4" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Cantidad")]), _c("th", [_vm._v("Total")])])]), _c("tbody", _vm._l(row.sale_opportunity.items, function(row2, index3) {
        return _c("tr", { key: index3 }, [_c("td", [_vm._v(_vm._s(index3 + 1))]), _c("td", [_vm._v(_vm._s(row2.item.description))]), _c("td", [_vm._v(_vm._s(row2.quantity))]), _c("td", [_vm._v(_vm._s(row2.total))])]);
      }), 0)])])]), _c("el-button", { attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1) : _vm._e()], 1) : _vm._e(), col.visible && col.key === "referential_information" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.referential_information))]) : _vm._e(), col.visible && col.key === "contract" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.contract_number_full))]) : _vm._e(), col.visible && col.key === "exchange_rate_sale" ? _c("td", { key: col.key }, [_vm._v(_vm._s(row.exchange_rate_sale))]) : _vm._e(), col.visible && col.key === "currency_type_id" ? _c("td", { key: col.key, staticClass: "text-center" }, [_vm._v(_vm._s(row.currency_type_id))]) : _vm._e(), col.visible && col.key === "payments" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickPayment(row.id);
      } } }, [_vm._v("Pagos")])]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exportation)))]) : _vm._e(), col.visible && col.key === "total_free" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_free)))]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_unaffected)))]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_exonerated)))]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_taxed)))]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total_igv)))]) : _vm._e(), col.visible && col.key === "total" ? _c("td", { key: col.key, staticClass: "text-end text-nowrap" }, [_c("span", { staticClass: "quotation-total-cell" }, [row.needs_price_confirmation ? [_c("el-tag", { attrs: { "size": "mini", "type": "warning", "effect": "plain" } }, [_vm._v("Sin precios")])] : [_vm._v(" " + _vm._s(row.currency_type_id === "PEN" ? "S/" : "$") + " " + _vm._s(_vm.formatDecimal(row.total)) + " ")], _vm.canQuickEditPrices(row) ? _c("button", { staticClass: "btn btn-link btn-sm p-0 ms-1 quotation-total-edit", attrs: { "type": "button", "title": row.needs_price_confirmation ? "Definir precios" : "Edición rápida" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDefinePrices(row.id);
      } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]) : _vm._e()], 2)]) : _vm._e(), col.visible && col.key === "pdf" ? _c("td", { key: col.key, staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickOptionsPdf(row.id);
      } } }, [_vm._v("PDF")])]) : _vm._e(), col.key === "personalized" ? [_vm._l(_vm.customFieldColumns, function(field) {
        return [field.visible ? _c("td", { key: `cf-data-${field.id}`, staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatCustomFieldValue(row.custom_fields_data ? row.custom_fields_data[field.slug] : null)) + " ")]) : _vm._e()];
      })] : _vm._e(), col.visible && col.key === "actions" ? _c("td", { key: col.key, staticClass: "text-end", on: { "click": function($event) {
        $event.stopPropagation();
      } } }, [_c("el-dropdown", { attrs: { "trigger": "click", "placement": "bottom-end" } }, [_c("el-button", { staticClass: "btn-dropdown" }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickDetail(row);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver detalle ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), row.btn_options ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickGenerateDocument(row.id);
      } } }, [_c("svg", { staticClass: "me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M19 12v7a1.78 1.78 0 0 1 -3.1 1.4a1.65 1.65 0 0 0 -2.6 0a1.65 1.65 0 0 1 -2.6 0a1.65 1.65 0 0 0 -2.6 0a1.78 1.78 0 0 1 -3.1 -1.4v-14a2 2 0 0 1 2 -2h7l5 5v4.25" } })]), _vm._v(" Generar comprobante ")]) : _vm._e(), row.btn_options ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickOptions(row.id);
      } } }, [_c("svg", { staticClass: "me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4v17l2 -2l2 2l2 -2l2 2l2 -2l2 2l2 -2v-17z" } }), _c("path", { attrs: { "d": "M14 8h-4" } }), _c("path", { attrs: { "d": "M14 12h-4" } }), _c("path", { attrs: { "d": "M14 16h-4" } })]), _vm._v(" Generar nota de venta ")]) : _vm._e(), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickSendQuotation(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-arrow-right me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 15h6" } }), _c("path", { attrs: { "d": "M12.5 17.5l2.5 -2.5l-2.5 -2.5" } })]), _vm._v(" Enviar cotización ")]), row.external_id ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickRegeneratePdf(row);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-refresh me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Regenerar PDF ")]) : _vm._e(), _vm.canMakeOrderNote(row) ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.makeOrder(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17h-11v-14h-2" } }), _c("path", { attrs: { "d": "M6 5l14 1l-1 7h-13" } })]), _vm._v(" Generar Pedido ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "divided": "" } }), !_vm.isNrus ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.goToDispatch(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-truck me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5" } })]), _vm._v(" Guía ")]) : _vm._e(), row.btn_generate_cnt && row.state_type_id != "11" ? [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.goToContract(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-contract me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 21h-2a3 3 0 0 1 -3 -3v-1h5.5" } }), _c("path", { attrs: { "d": "M17 8.5v-3.5a2 2 0 1 1 2 2h-2" } }), _c("path", { attrs: { "d": "M19 3h-11a3 3 0 0 0 -3 3v11" } }), _c("path", { attrs: { "d": "M9 7h4" } }), _c("path", { attrs: { "d": "M9 11h4" } }), _c("path", { attrs: { "d": "M18.42 12.61a2.1 2.1 0 0 1 2.97 2.97l-6.39 6.42h-3v-3z" } })]), _vm._v(" Generar contrato ")])] : [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickPrintContract(row.external_id_contract);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 15l2 2l4 -4" } })]), _vm._v(" Ver contrato ")])], _c("el-dropdown-item", { attrs: { "divided": "" } }), _vm.canQuickEditPrices(row) ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.clickDefinePrices(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tag me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3z" } })]), _vm._v(" " + _vm._s(row.needs_price_confirmation ? "Definir precios" : "Edición rápida") + " ")]) : _vm._e(), row.documents.length == 0 && row.state_type_id != "11" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.goToEdit(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]) : _vm._e(), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
        return _vm.duplicate(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })]), _vm._v(" Duplicar ")]), row.documents.length == 0 && row.state_type_id != "11" ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), row.documents.length == 0 && row.state_type_id != "11" ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", nativeOn: { "click": function($event) {
        return _vm.clickAnulate(row.id);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M10 10l4 4m0 -4l-4 4" } })]), _vm._v(" Anular ")]) : _vm._e()], 2)], 1)], 1) : _vm._e()];
    })], 2);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_vm._l(_vm.orderedColumns, function(col) {
    return [col.visible && col.key === "date_of_issue" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Fecha Emisión")]) : _vm._e(), col.visible && col.key === "delivery_date" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("T. Entrega")]) : _vm._e(), col.visible && col.key === "registered_by" ? _c("th", { key: col.key }, [_vm._v("Registrado por")]) : _vm._e(), col.visible && col.key === "seller" ? _c("th", { key: col.key }, [_vm._v("Vendedor")]) : _vm._e(), col.visible && col.key === "customer" ? _c("th", { key: col.key }, [_vm._v("Cliente")]) : _vm._e(), col.visible && col.key === "state_type" ? _c("th", { key: col.key }, [_vm._v("Estado")]) : _vm._e(), col.visible && col.key === "identifier" ? _c("th", { key: col.key }, [_vm._v("Cotización")]) : _vm._e(), col.visible && col.key === "source" ? _c("th", { key: col.key }, [_vm._v("Origen")]) : _vm._e(), col.visible && col.key === "documents" ? _c("th", { key: col.key }, [_vm._v("Comprobantes")]) : _vm._e(), col.visible && col.key === "sale_notes" ? _c("th", { key: col.key }, [_vm._v("Notas de venta")]) : _vm._e(), col.visible && col.key === "order_note" ? _c("th", { key: col.key }, [_vm._v("Pedido")]) : _vm._e(), col.visible && col.key === "sale_opportunity" ? _c("th", { key: col.key }, [_vm._v("Oportunidad Venta")]) : _vm._e(), col.visible && col.key === "referential_information" ? _c("th", { key: col.key }, [_vm._v("Inf.Referencial")]) : _vm._e(), col.visible && col.key === "contract" ? _c("th", { key: col.key }, [_vm._v("Contrato")]) : _vm._e(), col.visible && col.key === "exchange_rate_sale" ? _c("th", { key: col.key }, [_vm._v("T.C.")]) : _vm._e(), col.visible && col.key === "currency_type_id" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("Moneda")]) : _vm._e(), col.visible && col.key === "payments" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Pagos")]) : _vm._e(), col.visible && col.key === "total_exportation" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exportación")]) : _vm._e(), col.visible && col.key === "total_free" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gratuito")]) : _vm._e(), col.visible && col.key === "total_unaffected" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Inafecta")]) : _vm._e(), col.visible && col.key === "total_exonerated" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Exonerado")]) : _vm._e(), col.visible && col.key === "total_taxed" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Gravado")]) : _vm._e(), col.visible && col.key === "total_igv" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("T.Igv")]) : _vm._e(), col.visible && col.key === "total" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Total")]) : _vm._e(), col.visible && col.key === "pdf" ? _c("th", { key: col.key, staticClass: "text-center" }, [_vm._v("PDF")]) : _vm._e(), col.key === "personalized" ? [_vm._l(_vm.customFieldColumns, function(field) {
      return [field.visible ? _c("th", { key: `cf-header-${field.id}` }, [_vm._v(_vm._s(field.name))]) : _vm._e()];
    })] : _vm._e(), col.visible && col.key === "actions" ? _c("th", { key: col.key, staticClass: "text-end" }) : _vm._e()];
  })], 2)])], 1), _c("quotation-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId, "showGenerate": true, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } }), _c("quotation-options-pdf", { attrs: { "showDialog": _vm.showDialogOptionsPdf, "recordId": _vm.recordId, "showClose": true }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptionsPdf = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptionsPdf = $event;
  } } }), _c("quotation-payments", { attrs: { "showDialog": _vm.showDialogPayments, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogPayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPayments = $event;
  } } }), _c("send-email-document", { attrs: { "config": _vm.config, "showDialog": _vm.showDialogSendEmailDocument, "recordId": _vm.recordId, "resource": _vm.resource }, on: { "update:showDialog": function($event) {
    _vm.showDialogSendEmailDocument = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSendEmailDocument = $event;
  } } }), _c("quotation-define-prices", { attrs: { "showDialog": _vm.showDialogDefinePrices, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogDefinePrices = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDefinePrices = $event;
  } } }), _c("quotation-detail-drawer", { attrs: { "showDrawer": _vm.showDetailDrawer, "recordId": _vm.detailRecordId, "initialRow": _vm.detailInitialRow, "resource": _vm.resource, "canEditRow": _vm.canEditQuotation, "canAnulateRow": _vm.canAnulateQuotation }, on: { "update:showDrawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:show-drawer": function($event) {
    _vm.showDetailDrawer = $event;
  }, "update:initialRow": function($event) {
    _vm.detailInitialRow = $event;
  }, "update:initial-row": function($event) {
    _vm.detailInitialRow = $event;
  }, "edit": _vm.openEditFromDrawer } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Cotizaciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "3287c594",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
