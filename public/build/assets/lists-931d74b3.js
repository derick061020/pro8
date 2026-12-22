import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  data() {
    return {
      resource: "reports/consistency-documents",
      loading_submit: false,
      pickeroptions: {
        onPick: ({ maxDate, minDate }) => {
          this.selectDate = 1;
          this.minDate = minDate && minDate.getTime();
          if (maxDate) {
            this.minDate = "";
          }
          if (minDate && maxDate) {
            this.selectDate = 0;
          }
        },
        disabledDate: (date) => {
          let now = /* @__PURE__ */ new Date();
          let tiempo = date.getTime();
          let Dias = 30 * 24 * 60 * 60 * 1e3;
          if (this.minDate !== "" && this.selectDate == 1) {
            if (this.minDate + Dias > now.getTime() || this.minDate - Dias < this.minBaseDate) {
              return false;
            }
            return tiempo > this.minDate + Dias || tiempo < this.minDate - Dias;
          }
          return tiempo > now.getTime() || tiempo < this.minDate;
        }
      },
      showDialog: false,
      minDate: /* @__PURE__ */ new Date(),
      maxDate: /* @__PURE__ */ new Date(),
      minBaseDate: /* @__PURE__ */ new Date(),
      /* Variable temporal para que no sea sobreescrita.*/
      selectDate: 0,
      form: {
        date_start: [
          /* @__PURE__ */ new Date(),
          /* @__PURE__ */ new Date()
        ]
      },
      columns: {
        sent: {
          title: "Enviados",
          visible: false
        },
        accepted: {
          title: "Aceptados",
          visible: false
        },
        observed: {
          title: "Observados",
          visible: false
        },
        rejected: {
          title: "Rechazados",
          visible: false
        },
        canceled: {
          title: "Anulados",
          visible: false
        },
        byVoiding: {
          title: "Por anular",
          visible: false
        }
      },
      tableData: []
    };
  },
  created() {
    this.loadColumnVisibility();
    this.minDate = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), 1);
    this.form.date_start[0] = this.minDate;
    this.refresh();
  },
  methods: {
    saveColumnVisibility() {
      localStorage.setItem("columnVisibilityConsistencydocuments", JSON.stringify(this.columns));
    },
    loadColumnVisibility() {
      const savedColumns = localStorage.getItem("columnVisibilityConsistencydocuments");
      if (savedColumns) {
        this.columns = JSON.parse(savedColumns);
      }
    },
    refresh() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/lists`, this.form).then((response) => {
        this.tableData = response.data;
        if (this.tableData !== void 0 && this.tableData[0] !== void 0) {
          this.minDate = new Date(this.tableData[0].min);
          this.maxDate = new Date(this.tableData[0].max);
          this.maxDate = this.maxDate.getTime();
          this.minDate = this.minDate.getTime();
          this.minBaseDate = this.minDate;
        }
      }).catch((error) => {
        console.log(error);
      }).then(() => {
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/list-reports" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-analytics", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -1" } }), _c("path", { attrs: { "d": "M15 17l0 -3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card tab-content-default row-new" }, [_c("div", { staticClass: "data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.columns, function(column, index) {
    return _c("el-dropdown-item", { key: index }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: column.visible, callback: function($$v) {
      _vm.$set(column, "visible", $$v);
    }, expression: "column.visible" } }, [_vm._v(_vm._s(column.title))])], 1);
  }), 1)], 1)], 1), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label mb-2" }, [_vm._v(" Rango de fechas ")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "clearable": false, "picker-options": _vm.pickeroptions, "end-placeholder": "Fecha de fin", "range-separator": "-", "start-placeholder": "Fecha de inicio", "type": "daterange", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_start, callback: function($$v) {
    _vm.$set(_vm.form, "date_start", $$v);
  }, expression: "form.date_start" } })], 1)]), _c("div", { staticClass: "col-md-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-md-4 d-flex pt-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.refresh.apply(null, arguments);
  } } }, [_vm._v(" Buscar ")])], 1)])]), [_c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.tableData } }, [_c("el-table-column", { attrs: { "label": "Serie", "prop": "serie.number" } }), _c("el-table-column", { attrs: { "label": "Número inicial", "prop": "start" } }), _c("el-table-column", { attrs: { "label": "Número final", "prop": "end" } }), _c("el-table-column", { attrs: { "label": "Faltantes", "prop": "diff" } }), _c("el-table-column", { attrs: { "label": "Registrados", "prop": "registered" } }), _vm.columns.sent.visible ? _c("el-table-column", { attrs: { "label": "Enviados", "prop": "sent" } }) : _vm._e(), _vm.columns.accepted.visible ? _c("el-table-column", { attrs: { "label": "Aceptados", "prop": "accepted" } }) : _vm._e(), _vm.columns.observed.visible ? _c("el-table-column", { attrs: { "label": "Observados", "prop": "observed" } }) : _vm._e(), _vm.columns.rejected.visible ? _c("el-table-column", { attrs: { "label": "Rechazados", "prop": "rejected" } }) : _vm._e(), _vm.columns.canceled.visible ? _c("el-table-column", { attrs: { "label": "Anulados", "prop": "canceled" } }) : _vm._e(), _vm.columns.byVoiding.visible ? _c("el-table-column", { attrs: { "label": "Por anular", "prop": "byVoiding" } }) : _vm._e()], 1)]], 2), _c("tenant-tasks-form", { attrs: { "showDialog": _vm.showDialog, "tableData": _vm.tableData }, on: { "update:showDialog": function($event) {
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
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" Consistencia de documentos ")])])]);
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
