import { d as dataTables_minExports } from "./data-tables.min-9d6522d6.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main$1 = {
  props: ["showDialog"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      errors: {},
      form: {},
      warehouses: []
    };
  },
  async created() {
    this.initForm();
  },
  methods: {
    onBeforeUpload(file) {
    },
    initForm() {
      this.errors = {};
      this.form = {
        warehouse_id: null
      };
    },
    create() {
      this.titleDialog = "Importar Series";
    },
    async submit() {
      this.loading_submit = true;
      await this.$refs.upload.submit();
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$eventHub.$emit("responseImportSeries", response);
        this.$message.success(response.message);
        this.$refs.upload.clearFiles();
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(error) {
      console.log(error);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "dialog-import", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": "" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group", class: { "has-danger": _vm.errors.file } }, [_c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "action": "/purchases/import-series", "show-file-list": true, "auto-upload": false, "multiple": false, "on-error": _vm.errorUpload, "before-upload": _vm.onBeforeUpload, "limit": 1, "data": _vm.form, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccione un archivo (xlsx)")])], 1), _vm.errors.file ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.file[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 mt-4 mb-2" }, [_c("a", { staticClass: "text-dark mr-auto", attrs: { "href": "/formats/formato_series.xlsx", "target": "_new" } }, [_c("span", { staticClass: "mr-2" }, [_vm._v("Descargar formato de ejemplo para importar")]), _c("i", { staticClass: "fa fa-download" })])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Procesar")])], 1)]);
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
const SeriesImport = __component__$1.exports;
const _sfc_main = {
  components: {
    DataTables: dataTables_minExports.DataTables,
    SeriesImport
  },
  props: ["showDialog", "lots", "stock", "recordId"],
  data() {
    return {
      titleDialog: "Series",
      showImportDialog: false,
      loading: false,
      errors: {},
      form: {},
      states: ["Activo", "Inactivo", "Desactivado", "Voz", "M2m"],
      tableProps: {
        border: true
      },
      currentPage: 1,
      per_page: 20
    };
  },
  async created() {
    this.$eventHub.$on("responseImportSeries", (response) => {
      this.responseImportSeries(response);
    });
  },
  methods: {
    async responseImportSeries(response) {
      let lots_import = response.data.news_rows;
      try {
        for (let index = 0; index < this.lots.length; index++) {
          this.lots[index].series = lots_import[index].series;
          this.lots[index].date = lots_import[index].date;
          this.lots[index].state = lots_import[index].state;
        }
      } catch (error) {
      }
      if (response.data.news_rows.length != this.lots.length) {
        this.$notify({ title: "", message: "La cantidad de registros del archivo importado, es diferente a la cantidad ingresada", type: "error", duration: 4e3 });
      }
      this.$emit("addRowLot", this.lots);
    },
    clickImport() {
      this.showImportDialog = true;
    },
    getMaxItems(index) {
      if (this.currentPage > 1) {
        index = index - this.per_page;
      }
      return this.per_page * (this.currentPage - 1) + index + 1;
    },
    async keyupEnterSeries(series, index) {
      if (index == this.getIndex() - 1) {
        return;
      }
      try {
        await this.changeFocus(index);
      } catch (e) {
        await this.nextPage();
        await this.$nextTick(() => {
          this.changeFocus(index);
        });
      }
    },
    changeFocus(index) {
      this.$refs[`ref_series_${index + 1}`].$el.getElementsByTagName("input")[0].focus();
    },
    nextPage() {
      this.currentPage++;
    },
    async duplicateSerie(data, index) {
      if (data) {
        let duplicates = await _.filter(this.lots, { "series": data });
        if (duplicates.length > 1) {
          this.$message.error("Ingresó una serie duplicada");
          this.lots[index].series = "";
        }
      }
    },
    create() {
      this.loading = true;
    },
    opened() {
      if (!this.recordId) {
        if (this.lots.length == 0) {
          this.addMoreLots(this.stock);
        } else {
          let quantity = this.stock - this.lots.length;
          if (quantity > 0) {
            this.addMoreLots(quantity);
          }
        }
      }
      this.loading = false;
    },
    addMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.clickAddLot();
      }
    },
    deleteMoreLots(number) {
      for (let i = 0; i < number; i++) {
        this.lots.pop();
        this.$emit("addRowLot", this.lots);
      }
    },
    async validateLots() {
      let error = 0;
      await this.lots.forEach((element) => {
        if (element.series == null) {
          error++;
        }
      });
      if (error > 0)
        return { success: false, message: "El campo serie es obligatorio" };
      return { success: true };
    },
    async submit() {
      let val_lots = await this.validateLots();
      if (!val_lots.success)
        return this.$message.error(val_lots.message);
      await this.$emit("addRowLot", this.lots);
      await this.$emit("update:showDialog", false);
    },
    async clickAddLot() {
      if (!this.recordId) {
        if (this.lots.length >= this.stock)
          return this.$message.error("La cantidad de registros es superior al stock o cantidad");
      }
      await this.lots.push({
        id: null,
        item_id: null,
        series: null,
        date: moment().format("YYYY-MM-DD"),
        state: "Activo",
        index: this.getIndex()
      });
      this.$emit("addRowLot", this.lots);
    },
    getIndex() {
      return this.lots.length;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("addRowLot", this.lots);
    },
    async clickCancel(index) {
      await this.lots.splice(index, 1);
      await this.renewIndexes();
      await this.$emit("addRowLot", this.lots);
    },
    async renewIndexes() {
      await this.lots.forEach((row, index) => {
        row.index = index;
      });
    },
    async clickCancelSubmit() {
      this.$emit("addRowLot", []);
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "50%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create, "opened": _vm.opened } }, [_c("div", { staticClass: "form-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-button", { staticClass: "me-2", attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddLot();
  } } }, [_vm._v("Agregar")]), _c("el-button", { attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickImport();
  } } }, [_vm._v("Importar")])], 1), _c("div", { staticClass: "col-md-12 mt-2" }, [_c("data-tables", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.lots, "current-page": _vm.currentPage, "table-props": _vm.tableProps, "pagination-props": { pageSizes: [20] } }, on: { "update:currentPage": function($event) {
    _vm.currentPage = $event;
  }, "update:current-page": function($event) {
    _vm.currentPage = $event;
  } } }, [_c("el-table-column", { attrs: { "width": "80", "prop": "index", "label": "#" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" " + _vm._s(scope.row.index + 1) + " ")];
  } }]) }), _c("el-table-column", { attrs: { "prop": "series", "label": "Series" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-input", { ref: `ref_series_${scope.row.index}`, on: { "blur": function($event) {
      return _vm.duplicateSerie(scope.row.series, scope.row.index);
    } }, nativeOn: { "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.keyupEnterSeries(scope.row.series, scope.row.index);
    } }, model: { value: scope.row.series, callback: function($$v) {
      _vm.$set(scope.row, "series", $$v);
    }, expression: "scope.row.series" } })];
  } }]) }), _c("el-table-column", { attrs: { "prop": "state", "label": "Estado" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-select", { model: { value: scope.row.state, callback: function($$v) {
      _vm.$set(scope.row, "state", $$v);
    }, expression: "scope.row.state" } }, _vm._l(_vm.states, function(option, index) {
      return _c("el-option", { key: index, attrs: { "value": option, "label": option } });
    }), 1)];
  } }]) }), _c("el-table-column", { attrs: { "prop": "date", "label": "Fecha" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "clearable": false }, model: { value: scope.row.date, callback: function($$v) {
      _vm.$set(scope.row, "date", $$v);
    }, expression: "scope.row.date" } })];
  } }]) }), _c("el-table-column", { staticStyle: { "width": "10%" }, attrs: { "width": "80", "label": "Acciones" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(scope.row.index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])];
  } }]) })], 1)], 1)]), _c("series-import", { attrs: { "showDialog": _vm.showImportDialog }, on: { "update:showDialog": function($event) {
    _vm.showImportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showImportDialog = $event;
  } } })], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancelSubmit();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const LotsForm = __component__.exports;
export {
  LotsForm as L
};
