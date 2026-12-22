import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const HelpTooltip_vue_vue_type_style_index_0_scoped_599054bf_lang = "";
const HelpTooltip_vue_vue_type_style_index_1_lang = "";
const _sfc_main = {
  name: "HelpTooltip",
  props: {
    topic: { type: String, required: true },
    section: { type: String, required: true },
    placement: { type: String, default: "top-end" },
    defaultText: { type: String, default: "" }
  },
  data() {
    return {
      content: this.defaultText || "Cargando información...",
      loading: false,
      enableHelp: false
    };
  },
  mounted() {
    const config = this.$root.config || window.config || {};
    this.enableHelp = config.enable_help_center !== void 0 ? config.enable_help_center : true;
    if (this.enableHelp) {
      this.fetchContent();
    }
  },
  methods: {
    async fetchContent() {
      this.loading = true;
      try {
        const response = await this.$http.get(`/api/help-center/${this.topic}?section=${this.section}`);
        if (response.data.success) {
          this.content = response.data.html;
        }
      } catch (e) {
        console.error("Error al cargar el tooltip de ayuda:", e);
      } finally {
        this.loading = false;
      }
    },
    openManual() {
      this.$eventHub.$emit("openHelpDrawer", `${this.topic}#${this.section}`);
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-tooltip", { staticClass: "item", attrs: { "effect": "light", "popper-class": "modern-help-tooltip", "placement": _vm.placement } }, [_c("div", { staticClass: "help-tooltip-content", attrs: { "slot": "content" }, slot: "content" }, [_vm.loading ? _c("div", [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Cargando...")]) : _c("div", { domProps: { "innerHTML": _vm._s(_vm.content) } }), _vm.enableHelp ? [_c("div", { staticClass: "mt-2 text-right border-top pt-1" }, [_c("a", { staticClass: "help-link", attrs: { "href": "javascript:void(0)" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openManual.apply(null, arguments);
  } } }, [_vm._v(" Ver manual completo "), _c("i", { staticClass: "fas fa-external-link-alt ml-1" })])])] : _vm._e()], 2), _c("i", { staticClass: "fa fa-info-circle help-tooltip-icon" })]);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "599054bf",
  null,
  null
);
const HelpTooltip = __component__.exports;
export {
  HelpTooltip as default
};
