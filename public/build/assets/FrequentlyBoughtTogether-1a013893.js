import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const TrustBadges_vue_vue_type_style_index_0_scoped_c951d6a3_lang = "";
const ICONS = {
  shield: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  refresh: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
  truck: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  lock: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  check: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
};
const DEFAULT_BADGES = [
  { icon: "shield", text: "Pago 100% Seguro" },
  { icon: "refresh", text: "Devolución Garantizada" },
  { icon: "truck", text: "Envío Rápido" }
];
const _sfc_main$1 = {
  name: "TrustBadges",
  props: {
    badges: {
      type: Array,
      default: null
    },
    enabled: {
      type: Boolean,
      default: true
    },
    compact: {
      type: Boolean,
      default: false
    },
    fetchOnMount: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      remoteBadges: null,
      remoteEnabled: true,
      loaded: !this.fetchOnMount
    };
  },
  computed: {
    visibleBadges() {
      if (!this.enabled || !this.remoteEnabled) {
        return [];
      }
      const source = Array.isArray(this.badges) && this.badges.length ? this.badges : Array.isArray(this.remoteBadges) && this.remoteBadges.length ? this.remoteBadges : DEFAULT_BADGES;
      return source.filter((b) => b && b.text);
    },
    rootClass() {
      return {
        "sp-trust-badges--compact": this.compact
      };
    }
  },
  created() {
    if (this.fetchOnMount) {
      this.loadRemote();
    }
  },
  methods: {
    iconSvg(badge) {
      if (badge.svg) {
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${badge.svg}</svg>`;
      }
      return ICONS[badge.icon] || ICONS.shield;
    },
    loadRemote() {
      const url = "/ecommerce/social-proof/trust-badges";
      fetch(url, { headers: { Accept: "application/json" } }).then((r) => r.json()).then((payload) => {
        this.remoteEnabled = payload.enabled !== false;
        this.remoteBadges = Array.isArray(payload.data) ? payload.data : [];
      }).catch(() => {
        this.remoteBadges = DEFAULT_BADGES;
      }).finally(() => {
        this.loaded = true;
      });
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.visibleBadges.length ? _c("div", { staticClass: "sp-trust-badges", class: _vm.rootClass }, _vm._l(_vm.visibleBadges, function(badge, index) {
    return _c("div", { key: index, staticClass: "sp-trust-badge" }, [_c("span", { staticClass: "sp-trust-badge__icon", attrs: { "aria-hidden": "true" }, domProps: { "innerHTML": _vm._s(_vm.iconSvg(badge)) } }), _c("span", { staticClass: "sp-trust-badge__text" }, [_vm._v(_vm._s(badge.text))])]);
  }), 0) : _vm._e();
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "c951d6a3",
  null,
  null
);
const TrustBadges = __component__$1.exports;
const FrequentlyBoughtTogether_vue_vue_type_style_index_0_scoped_ca01321c_lang = "";
const _sfc_main = {
  name: "FrequentlyBoughtTogether",
  props: {
    itemId: {
      type: [Number, String],
      default: null
    },
    itemIds: {
      type: Array,
      default: () => []
    },
    limit: {
      type: Number,
      default: 8
    },
    title: {
      type: String,
      default: "Clientes que compraron esto también eligieron…"
    },
    subtitle: {
      type: String,
      default: "Recomendaciones basadas en compras reales"
    },
    showCount: {
      type: Boolean,
      default: false
    },
    autoFetch: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      items: [],
      loading: false,
      fetched: false
    };
  },
  computed: {
    showSection() {
      return this.loading || this.items.length > 0 || !this.fetched;
    },
    resolvedIds() {
      if (Array.isArray(this.itemIds) && this.itemIds.length) {
        return this.itemIds.map((id) => parseInt(id, 10)).filter((id) => id > 0);
      }
      const single = parseInt(this.itemId, 10);
      return single > 0 ? [single] : [];
    }
  },
  watch: {
    resolvedIds: {
      deep: true,
      handler() {
        if (this.autoFetch) {
          this.fetchItems();
        }
      }
    }
  },
  created() {
    if (this.autoFetch) {
      this.fetchItems();
    }
  },
  methods: {
    formatPrice(value) {
      const n = Number(value || 0);
      return n.toFixed(2);
    },
    scrollBy(direction) {
      const el = this.$refs.track;
      if (!el)
        return;
      const amount = Math.max(220, Math.floor(el.clientWidth * 0.8)) * direction;
      el.scrollBy({ left: amount, behavior: "smooth" });
    },
    fetchItems() {
      if (!this.resolvedIds.length) {
        this.items = [];
        this.fetched = true;
        return;
      }
      this.loading = true;
      let url = `/ecommerce/social-proof/frequently-bought-together?limit=${this.limit}`;
      if (this.resolvedIds.length === 1) {
        url = `/ecommerce/social-proof/frequently-bought-together/${this.resolvedIds[0]}?limit=${this.limit}`;
      } else {
        url += `&item_ids=${this.resolvedIds.join(",")}`;
      }
      fetch(url, { headers: { Accept: "application/json" } }).then((r) => r.json()).then((payload) => {
        this.items = Array.isArray(payload.data) ? payload.data : [];
      }).catch(() => {
        this.items = [];
      }).finally(() => {
        this.loading = false;
        this.fetched = true;
        if (!this.items.length) {
          this.$emit("empty");
        }
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _vm.showSection ? _c("div", { staticClass: "sp-fbt" }, [_c("div", { staticClass: "sp-fbt__header" }, [_c("h3", { staticClass: "sp-fbt__title" }, [_vm._v(_vm._s(_vm.title))]), _vm.subtitle ? _c("p", { staticClass: "sp-fbt__subtitle" }, [_vm._v(_vm._s(_vm.subtitle))]) : _vm._e()]), _vm.loading ? _c("div", { staticClass: "sp-fbt__loading" }, [_vm._v("Cargando recomendaciones…")]) : _vm.items.length ? _c("div", { staticClass: "sp-fbt__track-wrap" }, [_vm.items.length > 1 ? _c("button", { staticClass: "sp-fbt__nav sp-fbt__nav--prev", attrs: { "type": "button", "aria-label": "Anterior" }, on: { "click": function($event) {
    return _vm.scrollBy(-1);
  } } }, [_vm._v("‹")]) : _vm._e(), _c("div", { ref: "track", staticClass: "sp-fbt__track" }, _vm._l(_vm.items, function(item) {
    return _c("a", { key: item.id, staticClass: "sp-fbt__card", attrs: { "href": item.url } }, [_c("div", { staticClass: "sp-fbt__image-wrap" }, [_c("img", { attrs: { "src": item.image_url, "alt": item.description, "loading": "lazy" } })]), _c("div", { staticClass: "sp-fbt__body" }, [_c("div", { staticClass: "sp-fbt__name", attrs: { "title": item.description } }, [_vm._v(_vm._s(item.description))]), _c("div", { staticClass: "sp-fbt__price" }, [_vm._v(" " + _vm._s(item.currency_symbol) + " " + _vm._s(_vm.formatPrice(item.sale_unit_price)) + " ")]), _vm.showCount && item.times_bought_together ? _c("div", { staticClass: "sp-fbt__meta" }, [_vm._v(" Juntos " + _vm._s(item.times_bought_together) + " veces ")]) : _vm._e()])]);
  }), 0), _vm.items.length > 1 ? _c("button", { staticClass: "sp-fbt__nav sp-fbt__nav--next", attrs: { "type": "button", "aria-label": "Siguiente" }, on: { "click": function($event) {
    return _vm.scrollBy(1);
  } } }, [_vm._v("›")]) : _vm._e()]) : _vm._e()]) : _vm._e();
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "ca01321c",
  null,
  null
);
const FrequentlyBoughtTogether = __component__.exports;
export {
  FrequentlyBoughtTogether as F,
  TrustBadges as T
};
