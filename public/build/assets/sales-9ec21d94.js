import "./index-9013fab9.js";
import { q as queryString } from "./base-f17dfd72.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: {
    resource: String,
    form: Object
  },
  data() {
    return {
      loading: false,
      columns: [],
      records: [],
      pagination: {}
    };
  },
  computed: {},
  created() {
    this.$eventHub.$on("reloadSimpleDataTableParams", () => {
      this.getRecords();
    });
  },
  async mounted() {
    await this.getRecords();
  },
  methods: {
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    getRecords() {
      this.loading = true;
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
        form: JSON.stringify(this.form),
        limit: this.limit
      });
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_vm._t("heading")], 2), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _vm._t("default", null, { "row": row, "index": _vm.customIndex(index) });
  })], 2)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)]);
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
const DataTable = __component__$1.exports;
const _sfc_main = {
  components: { DataTable },
  props: ["showDialog", "item_id", "customer_id", "type", "type"],
  data() {
    return {
      titleDialog: "Historial de ventas",
      loading: false,
      resource: "pos/history-sales",
      form: {}
    };
  },
  async created() {
  },
  methods: {
    initForm() {
      this.form = {
        item_id: this.item_id,
        customer_id: this.customer_id,
        all_user: false,
        all_user: false
      };
    },
    async create() {
      await this.initForm();
      await this.$eventHub.$emit("reloadSimpleDataTableParams");
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    async clickAllUser() {
      this.form.all_user = true;
      await this.$eventHub.$emit("reloadSimpleDataTableParams");
    },
    async clickUser() {
      this.form.all_user = false;
      await this.$eventHub.$emit("reloadSimpleDataTableParams");
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "", "top": "7vh" }, on: { "open": _vm.create, "close": _vm.close } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("button", { directives: [{ name: "show", rawName: "v-show", value: _vm.type, expression: "type" }], staticClass: "btn btn-danger me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickUser();
  } } }, [_vm._v(" Ventas por usuario ")]), _c("button", { directives: [{ name: "show", rawName: "v-show", value: _vm.type, expression: "type" }], staticClass: "btn btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAllUser();
  } } }, [_vm._v(" Ventas por usuarios ")]), _c("data-table", { attrs: { "resource": _vm.resource, "form": _vm.form }, scopedSlots: _vm._u([{ key: "default", fn: function({ index, row }) {
    return _c("tr", {}, [_c("td", [_vm._v(_vm._s(index))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.number_full))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_of_issue))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.price) + " ")]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.name) + " ")])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-center" }, [_vm._v("Documento")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha")]), _c("th", { staticClass: "text-center" }, [_vm._v("Precio")]), _c("th", { staticClass: "text-center" }, [_vm._v("Cliente")])]), _c("tr")])], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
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
const HistorySalesForm = __component__.exports;
export {
  DataTable as D,
  HistorySalesForm as H
};
