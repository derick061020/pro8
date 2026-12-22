import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { I as ItemPerPackageForm } from "./form-7813f055.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const index_vue_vue_type_style_index_0_scoped_590ab62f_lang = "";
const _sfc_main = {
  props: [
    "configuration"
  ],
  mixins: [],
  components: {
    ItemPerPackageForm
  },
  computed: {
    ...mapState([
      "color",
      "config",
      "records",
      "showColorDialog",
      "loading_submit"
    ])
  },
  data() {
    return {
      resource: "item-package-measurements",
      ccolor: {},
      recordId: null,
      showDialogOptions: false,
      showDialogOptionsPdf: false,
      pagination: {
        current_page: 0,
        per_page: 0,
        total: 0
      }
    };
  },
  created() {
    this.loadConfiguration();
    this.$store.commit("setConfiguration", this.configuration);
    this.getRecords();
  },
  methods: {
    ...mapActions(["loadConfiguration"]),
    clickDownload(external_id) {
      window.open(`${this.resource}/download/${external_id}/a4`, "_blank");
    },
    EditItem(id) {
      this.ccolor = { id, name: "" };
      this.$store.commit("setColor", this.ccolor);
      this.$store.commit("canShowColorDialog", true);
    },
    NewColor() {
      this.ccolor = { name: "" };
      this.$store.commit("setColor", this.ccolor);
      this.$store.commit("canShowColorDialog", true);
    },
    getRecords() {
      this.$store.commit("setLoadingSubmit", true);
      return this.$http.get(`./${this.resource}/records`).then((response) => {
        let data = response.data;
        this.$store.commit("setRecords", data.data);
        this.$store.commit("setPagination", {
          current_page: data.current_page,
          total: data.total,
          per_page: parseInt(data.per_page)
        });
      }).catch((error) => {
      }).then(() => {
        this.$store.commit("setLoadingSubmit", false);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.NewColor();
  } } }, [_vm._v("Nuevo ")])], 1)]), _c("div", { staticClass: "card mb-0" }, [_vm._m(2), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(3), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.name))]), _c("td", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.EditItem(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])])])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getRecords } })], 1)])])])]), _c("item-per-package-form", { attrs: { "resource": _vm.resource } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Medidas por paquete ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v(" Medidas por paquete ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-center" }, [_vm._v("Nombre")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acción")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "590ab62f",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
