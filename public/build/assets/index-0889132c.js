import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      resource: "operation-types",
      records: []
    };
  },
  created() {
    this.getRecords();
  },
  methods: {
    getRecords() {
      this.$http.get(`${this.resource}/records`).then((response) => {
        this.records = response.data;
      }).catch((error) => {
        console.error(error);
      });
    },
    changeActive(index2) {
      const record = this.records[index2];
      const active = Number(record.active);
      this.$http.get(`${this.resource}/active/${record.id}/${active}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
          record.active = !record.active;
        }
      }).catch((error) => {
        console.error(error);
        record.active = !record.active;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", { staticClass: "text-start" }, [_c("el-switch", { on: { "change": function($event) {
      return _vm.changeActive(index2);
    } }, model: { value: row.active, callback: function($$v) {
      _vm.$set(row, "active", $$v);
    }, expression: "row.active" } })], 1), _c("td", [_vm._v(_vm._s(row.description))])]);
  }), 0)])])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Listado de tipos de operacion ")])])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-start" }, [_vm._v("Activo")]), _c("th", [_vm._v("Descripcion")])])]);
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
