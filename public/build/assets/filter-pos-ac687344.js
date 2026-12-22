import { D as DataTable } from "./Datatable-51cfc2a9.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { C as CashForm, a as CashOptions } from "./options-34a23dd0.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./search-debounce-e1e33ec1.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
import "./base-f17dfd72.js";
const _sfc_main = {
  mixins: [deletable],
  components: { DataTable, CashForm, CashOptions },
  props: ["typeUser"],
  data() {
    return {
      showDialog: false,
      showDialogOptions: false,
      open_cash: true,
      resource: "restaurant/cash",
      recordId: null,
      cash: null
    };
  },
  async created() {
  },
  methods: {
    clickOptions(recordId) {
      this.showDialogOptions = true;
      this.recordId = recordId;
    },
    clickDownloadReport(id, template, mm = 80) {
      if (template == "ticket") {
        window.open(`/cash/report-${template}/${id}/${mm}`, "_blank");
      } else {
        window.open(`/cash/report-${template}/${id}`, "_blank");
      }
    },
    clickDownload(id) {
      window.open(`/${this.resource}/report/${id}`, "_blank");
    },
    clickDownloadIncomeSummary(id) {
      window.open(`/cash/report/income-summary/${id}`, "_blank");
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickCloseCash(recordId) {
      this.recordId = recordId;
      const h = this.$createElement;
      this.$msgbox({
        title: "Cerrar caja chica POS",
        type: "warning",
        message: h("p", null, [
          h("p", { style: "text-align: justify; font-size:15px" }, "¿Está seguro de cerrar la caja?")
        ]),
        showCancelButton: true,
        confirmButtonText: "Cerrar",
        cancelButtonText: "Cancelar",
        beforeClose: (action, instance, done) => {
          if (action === "confirm") {
            this.createRegister(instance, done);
          } else {
            done();
          }
        }
      }).then((action) => {
      }).catch((action) => {
      });
    },
    createRegister(instance, done) {
      instance.confirmButtonLoading = true;
      instance.confirmButtonText = "Cerrando caja...";
      this.$http.get(`/${this.resource}/close/${this.recordId}`).then((response) => {
        if (response.data.success) {
          this.$eventHub.$emit("reloadData");
          this.open_cash = true;
          this.$message.success(response.data.message);
        } else {
          console.log(response);
        }
      }).catch((error) => {
        console.log(error);
      }).then(() => {
        instance.confirmButtonLoading = false;
        instance.confirmButtonText = "Iniciar prueba";
        done();
      });
    },
    clickOpenPos() {
      window.open("/pos");
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDownloadGeneral() {
      window.open(`/${this.resource}/report`, "_blank");
    },
    clickDownloadProducts(id, type) {
      if (type == "excel") {
        window.open(`/${this.resource}/report/products-excel/${id}`, "_blank");
        return;
      }
      window.open(`/${this.resource}/report/products/${id}`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.open_cash ? [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownloadGeneral();
  } } }, [_c("i", { staticClass: "fas fa-shopping-cart" }), _vm._v(" Reporte general")])] : _vm._e()], 2)]), _c("div", { staticClass: "card mb-0" }, [_vm._m(2), _c("div", { staticClass: "card-body" }, [_c("data-table", { attrs: { "resource": _vm.resource, "reference": "pos" }, scopedSlots: _vm._u([{ key: "default", fn: function({ index, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index))]), _c("td", [_vm._v(_vm._s(row.user))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.opening))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.closed))]), _c("td", [_vm._v(_vm._s(row.beginning_balance))]), _c("td", [_vm._v(_vm._s(row.final_balance))]), _c("td", [_vm._v(_vm._s(row.state_description))]), _c("td", { staticClass: "text-center" }, [_c("div", { staticClass: "btn-group flex-wrap dropdown" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text dropdown-toggle", attrs: { "type": "button", "data-bs-toggle": "dropdown", "aria-expanded": "false" } }, [_vm._v("Reporte "), _c("span", { staticClass: "caret" })]), _c("div", { staticClass: "dropdown-menu", staticStyle: { "position": "absolute", "will-change": "transform", "top": "0px", "left": "0px", "transform": "translate3d(0px, 42px, 0px)" }, attrs: { "role": "menu", "x-placement": "bottom-start" } }, [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadReport(row.id, "a4");
    } } }, [_vm._v("PDF A4")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadReport(row.id, "ticket");
    } } }, [_vm._v("PDF Ticket")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadReport(row.id, "ticket", "58");
    } } }, [_vm._v("PDF Ticket 58")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadReport(row.id, "excel");
    } } }, [_vm._v("Excel")])])]), _c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text dropdown-toggle", attrs: { "type": "button", "data-toggle": "dropdown", "aria-expanded": "false" } }, [_vm._v("Reporte Productos "), _c("span", { staticClass: "caret" })]), _c("div", { staticClass: "dropdown-menu", staticStyle: { "position": "absolute", "will-change": "transform", "top": "0px", "left": "0px", "transform": "translate3d(0px, 42px, 0px)" }, attrs: { "role": "menu", "x-placement": "bottom-start" } }, [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadProducts(row.id, "pdf");
    } } }, [_vm._v("PDF")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadProducts(row.id, "excel");
    } } }, [_vm._v("Excel")])])]), _c("button", { staticClass: "btn btn-xs btn-success btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadIncomeSummary(row.id);
    } } }, [_vm._v("R. Ingreso")]), row.state ? [_c("button", { staticClass: "btn btn-xs btn-warning btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCloseCash(row.id);
    } } }, [_vm._v("Cerrar caja")]), _vm.typeUser === "admin" ? _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_vm._v("Editar")]) : _vm._e(), _vm.typeUser === "admin" ? _c("button", { staticClass: "btn btn-xs btn-danger btn-shad btn-shad-text me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_vm._v("Eliminar")]) : _vm._e()] : _vm._e(), _c("button", { staticClass: "btn btn-xs btn-info btn-shad btn-shad-text", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickOptions(row.id);
    } } }, [_vm._v("C. Electrónico")])], 2)]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Vendedor")]), _c("th", { staticClass: "text-center" }, [_vm._v("Apertura")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cierre")]), _c("th", [_vm._v("Saldo inicial")]), _c("th", [_vm._v("Saldo final")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acciones")])]), _c("tr")])], 1)]), _c("cash-form", { attrs: { "showDialog": _vm.showDialog, "typeUser": _vm.typeUser, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("cash-options", { attrs: { "showDialog": _vm.showDialogOptions, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialogOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Cajas Restaurant")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Listado de cajas")])]);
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
const filterPos = __component__.exports;
export {
  filterPos as default
};
