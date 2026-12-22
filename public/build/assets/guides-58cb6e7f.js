import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
const _sfc_main = {
  props: {
    "establishment": {
      required: false,
      default: ""
    },
    id: {
      required: false,
      type: Number,
      default: 0
    },
    show: {
      required: false,
      type: Boolean,
      default: false
    },
    type: {
      required: false,
      type: String,
      default: ""
    }
  },
  computed: {
    ...mapState([
      "config",
      "document_types_guide"
    ])
  },
  data() {
    return {
      // document_types_guide: [],
      headers: headers_token,
      index_file: null,
      loading: true,
      title: "",
      fileList: [],
      form: {
        guides: [{}],
        id: null,
        number: "",
        document_type_description: ""
      }
    };
  },
  created() {
    this.loadConfiguration();
  },
  methods: {
    ...mapActions([
      "loadConfiguration",
      "loadDocumentTypesGuide"
    ]),
    getRecordGuide() {
      this.fileList = [];
      this.form.guides = [];
      this.loading = true;
      this.$http.post(`/${this.type}/guide/${this.id}`).then((result) => {
        this.form = result.data;
        this.title = "Guia para Documento: " + this.form.number;
        if (this.form.guides === void 0) {
          this.form.guides = [];
        }
      }).finally(() => {
        this.loading = false;
      });
    },
    clickAddInitGuides() {
      this.form.guides.push({
        document_type_id: "09",
        number: null
      }, {
        document_type_id: "31",
        number: null
      });
    },
    clickRemoveGuide(index) {
      this.form.guides.splice(index, 1);
      this.fileList.splice(index, 1);
    },
    cleanFileList() {
      this.fileList = [];
    },
    saveGuides() {
      this.loading = true;
      this.form.updateGuide = 1;
      this.$http.post(`/${this.type}/guide/${this.id}`, this.form).then((result) => {
        this.onClose();
      }).catch((error) => {
        if (error.response.status === 500) {
          console.log(error);
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading = false;
      });
    },
    clickAddGuide() {
      this.form.guides.push({
        document_type_id: null,
        number: null
      });
    },
    onClose() {
      this.title = "Guias";
      this.loading = false;
      this.form = {};
      this.form.guides = [];
      this.fileList = [];
      this.$emit("update:show", false);
    },
    handleRemove(file, fileList) {
      this.form.guides[this.index_file].filename = null;
      this.form.guides[this.index_file].temp_path = null;
      this.fileList = [];
      this.index_file = null;
    },
    hasFile(index) {
      if (this.fileList[index] !== void 0) {
        if (this.fileList[index] !== null) {
          return true;
        }
      }
      return false;
    },
    changeIndexFile(index) {
      this.index_file = index;
    },
    onSuccess(response, file, fileList) {
      if (this.index_file == null)
        this.index_file = this.fileList.length;
      if (response.success) {
        this.index_file = response.data.index;
        for (let i = 0; i < this.index_file; i++) {
          if (this.fileList[i] === void 0)
            this.fileList[i] = null;
        }
        this.fileList[this.index_file] = file;
        let t = this.form.guides[this.index_file];
        t.filename = response.data.filename;
        t.temp_path = response.data.temp_path;
        t.live = 1;
        this.form.guides[this.index_file] = t;
        let guides2 = this.form.guides;
        this.form.guides = [];
        this.form.guides = guides2;
        this.hasFile(this.index_file);
      } else {
        this.cleanFileList();
        this.$message.error(response.message);
      }
    },
    clickDownloadFile(filename) {
      window.open(
        `/${this.type}/guides-file/download-file/${this.id}/${filename}`,
        "_blank"
      );
    },
    onSubmit() {
      console.error("onSubmit");
    },
    handleExceed() {
      console.error("handleExceed");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "title": _vm.title, "visible": _vm.show }, on: { "close": _vm.onClose, "open": _vm.getRecordGuide } }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Guías ")]), _c("table", { staticStyle: { "width": "100%" } }, [_vm._l(_vm.form.guides, function(guide, index) {
    return _c("tr", [_c("td", [_c("el-select", { model: { value: guide.document_type_id, callback: function($$v) {
      _vm.$set(guide, "document_type_id", $$v);
    }, expression: "guide.document_type_id" } }, _vm._l(_vm.document_types_guide, function(option) {
      return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
    }), 1)], 1), _c("td", [_c("el-input", { model: { value: guide.number, callback: function($$v) {
      _vm.$set(guide, "number", $$v);
    }, expression: "guide.number" } })], 1), _c("td", [guide.filename ? [guide.filename && guide.live === void 0 ? _c("button", { staticClass: "btn btn-xs btn-primary btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDownloadFile(guide.filename);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-download", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M12 17v-6" } }), _c("path", { attrs: { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" } })])]) : _vm._e(), guide.filename && guide.live == 1 ? _c("div", [_c("span", [_vm._v(" " + _vm._s(guide.filename) + " ")])]) : _vm._e()] : [_c("el-upload", { attrs: { "action": `/${_vm.type}/guide-file/upload`, "data": { "index": index }, "file-list": _vm.fileList, "headers": _vm.headers, "limit": _vm.form.guides.length, "multiple": false, "on-remove": _vm.handleRemove, "on-success": _vm.onSuccess, "show-file-list": false } }, [_c("el-button", { staticClass: "btn btn-sm", attrs: { "slot": "trigger", "type": "primary" }, on: { "click": function($event) {
      return _vm.changeIndexFile(index);
    } }, slot: "trigger" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } })]), _vm._v(" Seleccione un archivo ")])], 1)]], 2), _c("td", { attrs: { "align": "right" } }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickRemoveGuide(index);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), _c("tr", [_c("td", { attrs: { "colspan": "4" } }, [!_vm.loading ? _c("div", { staticClass: "col add-row-table mx-0", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddGuide.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-plus", attrs: { "data-v-d812ec56": "", "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "data-v-d812ec56": "", "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M9 12h6" } }), _c("path", { attrs: { "data-v-d812ec56": "", "d": "M12 9v6" } })]), _vm._v(" Agregar guía ")]) : _vm._e()])])], 2)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "disabled": _vm.loading }, on: { "click": _vm.onClose } }, [_vm._v("Cerrar ")]), _vm.form.guides.length > 0 ? _c("el-button", { attrs: { "disabled": _vm.loading, "type": "primary", "loading": _vm.loading }, on: { "click": _vm.saveGuides } }, [_vm._v("Guardar Guia ")]) : _vm._e()], 1)])], 1);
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
const guides = __component__.exports;
export {
  guides as default
};
