import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const _sfc_main = {
  props: ["configuration", "typeUser"],
  mixins: [deletable],
  components: {},
  computed: {
    ...mapState(["config"]),
    columnsComputed: function() {
      return this.columns;
    }
  },
  data() {
    return {
      can_add_new_product: false,
      showDialog: false,
      showImportSetDialog: false,
      showImportSetIndividualDialog: false,
      showWarehousesDetail: false,
      resource: "packaging",
      recordId: null,
      warehousesDetail: [],
      // config: {},
      columns: {
        description: {
          title: "Descripción",
          visible: true
        },
        item_code: {
          title: "Cód. SUNAT",
          visible: false
        },
        /*
        purchase_unit_price: {
            title: 'P.Unitario (Compra)',
            visible: false
        },
        purchase_has_igv_description: {
            title: 'Tiene Igv (Compra)',
            visible: false
        },*/
        model: {
          title: "Modelo",
          visible: false
        }
        /*
                        brand: {
                            title: 'Marca',
                            visible: false
                        },
                        sanitary: {
                            title: 'N° Sanitario',
                            visible: false
                        },
                        cod_digemid: {
                            title: 'DIGEMID',
                            visible: false
                        },
        
                         */
      },
      pagination: {},
      records: [],
      showLeftShadow: false,
      showRightShadow: false
    };
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    if (this.config.is_pharmacy !== true)
      ;
    return this.$http.get(`/${this.resource}/records`).then((response) => {
      this.records = response.data.data;
      this.pagination = response.data.meta;
      this.pagination.per_page = parseInt(
        response.data.meta.per_page
      );
    }).catch((error) => {
    }).then(() => {
      this.loading_submit = false;
    });
  },
  mounted() {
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
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    formatDateTime(dateTime) {
      if (!dateTime)
        return null;
      const parsedDate = moment(dateTime, "YYYY-MM-DD HH:mm:ss");
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY h:mmA") : null;
    },
    ...mapActions(["loadConfiguration"]),
    canCreateProduct() {
      if (this.typeUser === "admin") {
        this.can_add_new_product = true;
      } else if (this.typeUser === "seller") {
        if (this.config !== void 0 && this.config.seller_can_create_product !== void 0) {
          this.can_add_new_product = this.config.seller_can_create_product;
        }
      }
      return this.can_add_new_product;
    },
    clickImportSetIndividual() {
      this.showImportSetIndividualDialog = true;
    },
    clickWarehouseDetail(warehouses) {
      this.warehousesDetail = warehouses;
      this.showWarehousesDetail = true;
    },
    clickCreate(recordId = null) {
      window.location.href = `./${this.resource}/create`;
    },
    clickImportSet() {
      this.showImportSetDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    clickDownloadPdf() {
      window.open(`${this.resource}/pdf`, "_blank");
    },
    clickDownloadExcel() {
      window.open(`${this.resource}/excel`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/packaging" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-factory-2", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-12l5 4v-4l5 4h4" } }), _c("path", { attrs: { "d": "M19 21v-8l-1.436 -9.574a.5 .5 0 0 0 -.495 -.426h-1.145a.5 .5 0 0 0 -.494 .418l-1.43 8.582" } }), _c("path", { attrs: { "d": "M9 17h1" } }), _c("path", { attrs: { "d": "M14 17h1" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [[_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])]], 2)]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("el-button", { staticClass: "me-2", attrs: { "type": "danger", "icon": "el-icon-tickets" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownloadPdf();
  } } }, [_vm._v("Exportar PDF")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownloadExcel();
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")])], 1), _c("div", { staticClass: "col-lg-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "col-12 p-t-20 table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", [_c("td", { staticClass: "text-end" }, [_vm._v("000" + _vm._s(row.id))]), _c("td", { staticClass: "text-end" }, [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.item.name))]), _c("td", [_vm._v(_vm._s(row.user))]), _c("td", [_vm._v(_vm._s(row.stablishment))]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.quantity) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(row.number_packages) + " ")]), _c("td", [_vm._v(_vm._s(row.lot_code))]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.date_start} ${row.time_start}`)) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(`${row.date_end} ${row.time_end}`)) + " ")]), _c("td", [_vm._v(_vm._s(row.packaging_collaborator))]), _c("td", [_vm._v(_vm._s(row.observation))])]);
  }), 0)])])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Zona de embalaje ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-end" }, [_vm._v(" Número de registro ")]), _c("th", { staticClass: "text-end" }, [_vm._v("Número de ficha")]), _c("th", [_vm._v("Producto")]), _c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Sucursal")]), _c("th", { staticClass: "text-end" }, [_vm._v("Cantidad")]), _c("th", { staticClass: "text-end" }, [_vm._v("# Paquetes")]), _c("th", [_vm._v("Lote")]), _c("th", [_vm._v("Fecha de inicio")]), _c("th", [_vm._v("Fecha de fin")]), _c("th", [_vm._v("Colaborador")]), _c("th", [_vm._v("Comentario")])])]);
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
const index = __component__.exports;
export {
  index as default
};
