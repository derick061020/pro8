import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      resource: "tasks",
      showDialog: false,
      tableData: []
    };
  },
  created() {
    this.refresh();
  },
  methods: {
    refresh() {
      this.$http.post(`/${this.resource}/tables`).then((response) => {
        this.tableData = response.data;
      }).catch((error) => {
        console.log(error);
      }).then(() => {
      });
    },
    handleDelete(index, row) {
      this.$http.delete(`/${this.resource}/${row.id}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.tableData.splice(index, 1);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error(error.response.data.message);
      }).then(() => {
      });
    },
    clickCreate() {
      this.showDialog = true;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2 mb-3", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nueva")])])]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "card-body" }, [[_c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.tableData } }, [_c("el-table-column", { attrs: { "label": "Clase", "prop": "class" } }), _c("el-table-column", { attrs: { "label": "Hora de ejecución", "prop": "execution_time" } }), _c("el-table-column", { attrs: { "label": "Ultima ejecución", "prop": "updated_at" } }), _c("el-table-column", { attrs: { "label": "Log", "prop": "output" } }), _c("el-table-column", { attrs: { "fixed": "right", "label": "Acciones", "width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      return _vm.handleDelete(scope.$index, scope.row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])];
  } }]) })], 1)]], 2), _c("tenant-tasks-form", { attrs: { "showDialog": _vm.showDialog, "tableData": _vm.tableData }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "update:tableData": function($event) {
    _vm.tableData = $event;
  }, "update:table-data": function($event) {
    _vm.tableData = $event;
  }, "refresh": _vm.refresh } })], 1)]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Tareas programadas ")])])]);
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
const lists = __component__.exports;
export {
  lists as default
};
