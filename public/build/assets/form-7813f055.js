import { a as mapState, m as mapActions } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const _sfc_main = {
  props: [
    "resource"
  ],
  components: {},
  computed: {
    ...mapState([
      "records",
      "loading_submit",
      "config",
      "showColorDialog",
      "color"
    ])
  },
  data() {
    return {
      titleDialog: "Nuevo elemento",
      // resource: '${this.resource}',
      loading: false,
      showDialog: false,
      showDialogOptions: false,
      loading_form: false,
      errors: {},
      ccolor: {
        id: 0,
        name: ""
      },
      form: {},
      devolution_reasons: [],
      company: null,
      establishments: [],
      establishment: null
    };
  },
  created() {
    this.ccolor = this.color;
    this.loadConfiguration();
    this.loading_form = true;
    this.getRecord();
  },
  methods: {
    ...mapActions([
      "loadConfiguration"
    ]),
    create() {
      this.ccolor = this.color;
      this.getRecord();
    },
    getRecord() {
      let id = 0;
      if (this.ccolor.id !== void 0) {
        id = this.ccolor.id;
      }
      this.$http.post(`/extra_info_items/${this.resource}/record/${id}`).then((response) => {
        this.ccolor = response.data;
      }).catch((error) => {
        console.error(error);
      }).then(() => {
        if (this.ccolor.id !== void 0) {
          this.titleDialog = `Editando el elemento ${this.ccolor.name}`;
        } else {
          this.titleDialog = `Nuevo elemento`;
        }
      });
    },
    resetForm() {
    },
    changeEstablishment() {
    },
    addRow(row) {
      this.form.items.push(JSON.parse(JSON.stringify(row)));
    },
    clickRemoveItem(index) {
    },
    submit() {
    },
    save() {
      let id = 0;
      if (this.ccolor.id !== void 0) {
        id = this.ccolor.id;
      }
      let param = this.ccolor;
      this.loading = true;
      this.$http.post(`/extra_info_items/${this.resource}/save/${id}`, { param }).then((response) => {
        this.ccolor = response;
      }).catch((error) => {
        console.error(error);
      }).then(() => {
        this.loading = false;
        this.clickClose();
      });
      return null;
    },
    clickClose() {
      this.$store.commit("setLoadingSubmit", true);
      return this.$http.get(`/extra_info_items/${this.resource}/records`).then((response) => {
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
        this.$store.commit("canShowColorDialog", false);
        this.$store.commit("setColor", this.ccolor);
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false, "title": _vm.titleDialog, "visible": _vm.showColorDialog, "append-to-body": "", "width": "30%" }, on: { "open": _vm.create } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors["color.name"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.ccolor.name, callback: function($$v) {
    _vm.$set(_vm.ccolor, "name", $$v);
  }, expression: "ccolor.name" } }), _vm.errors["color.name"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["color.name"][0]) } }) : _vm._e()], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.clickClose } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.save();
  } } }, [_vm._v("Guardar")])], 1)]);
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
const ItemPerPackageForm = __component__.exports;
export {
  ItemPerPackageForm as I
};
