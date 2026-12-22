import { V as Vue } from "./vue.esm-79369350.js";
import { a as axios } from "./index-2203e924.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const marketplace = "";
const PATHS = {
  "map-pin": '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/>',
  search: '<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/>',
  x: '<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>',
  "arrow-left": '<path d="M5 12l14 0"/><path d="M5 12l6 6"/><path d="M5 12l6 -6"/>',
  "building-store": '<path d="M3 21l18 0"/><path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4"/><path d="M5 21l0 -10.15"/><path d="M19 21l0 -10.15"/><path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4"/>',
  whatsapp: '<path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9"/><path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1"/>',
  share: '<path d="M6 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M18 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M8.7 10.7l6.6 -3.4"/><path d="M8.7 13.3l6.6 3.4"/>',
  "chevron-left": '<path d="M15 6l-6 6l6 6"/>',
  "chevron-right": '<path d="M9 6l6 6l-6 6"/>',
  "zoom-question": '<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/><path d="M10 13l0 .01"/><path d="M10 10a1.5 1.5 0 1 0 -1.14 -2.474"/>',
  link: '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
  check: '<path d="M5 12l5 5l10 -10"/>',
  package: '<path d="M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5"/><path d="M12 12l8 -4.5"/><path d="M12 12l0 9"/><path d="M12 12l-8 -4.5"/>',
  flag: '<path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9z"/><path d="M5 21v-7"/>',
  // Recomendar. Trazo simple a propósito: el relleno se consigue con fill en
  // CSS (ver MktRecommend), sin una segunda variante del icono. Vacío es un
  // contorno; recomendado, un corazón sólido.
  heart: '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>',
  calendar: '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/>',
  "shopping-bag": '<path d="M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z"/><path d="M9 11v-5a3 3 0 0 1 6 0v5"/>',
  plus: '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>',
  minus: '<path d="M5 12l14 0"/>',
  trash: '<path d="M4 7l16 0"/><path d="M10 11l0 6"/><path d="M14 11l0 6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>',
  "info-circle": '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/>',
  // La capa de seguridad: candado del aviso de datos, mano del throttle.
  "shield-lock": '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/><path d="M12 11m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M12 12l0 2.5"/>',
  "hand-stop": '<path d="M8 13v-7.5a1.5 1.5 0 0 1 3 0v6.5"/><path d="M11 5.5v-2a1.5 1.5 0 1 1 3 0v8.5"/><path d="M14 5.5a1.5 1.5 0 0 1 3 0v6.5"/><path d="M17 7.5a1.5 1.5 0 0 1 3 0v8.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/>'
};
const _sfc_main$d = {
  name: "MktIcon",
  props: {
    name: { type: String, required: true },
    size: { type: [Number, String], default: 20 }
  },
  computed: {
    paths() {
      return PATHS[this.name] || "";
    }
  }
};
var _sfc_render$d = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": _vm.size, "height": _vm.size, "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", "focusable": "false" }, domProps: { "innerHTML": _vm._s(_vm.paths) } });
};
var _sfc_staticRenderFns$d = [];
var __component__$d = /* @__PURE__ */ normalizeComponent(
  _sfc_main$d,
  _sfc_render$d,
  _sfc_staticRenderFns$d,
  false,
  null,
  null,
  null,
  null
);
const MktIcon = __component__$d.exports;
const MktSearch_vue_vue_type_style_index_0_scoped_6916e687_lang = "";
const _sfc_main$c = {
  name: "MktSearch",
  components: { MktIcon },
  props: {
    value: { type: String, default: "" },
    prefix: { type: String, default: "marketplace" }
  },
  data() {
    return {
      focused: false,
      suggestions: { products: [], stores: [] },
      timer: null
    };
  },
  computed: {
    open() {
      return this.focused && this.value.trim().length > 0;
    },
    empty() {
      return !this.suggestions.products.length && !this.suggestions.stores.length;
    }
  },
  methods: {
    onInput(event) {
      const value = event.target.value;
      this.$emit("input", value);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.fetch(value), 300);
    },
    fetch(q) {
      if (!q.trim()) {
        this.suggestions = { products: [], stores: [] };
        return;
      }
      this.$http.get(`/${this.prefix}/feed`, { params: { suggest: 1, q } }).then(({ data }) => {
        this.suggestions = data;
      }).catch(() => {
        this.suggestions = { products: [], stores: [] };
      });
    },
    onBlur() {
      setTimeout(() => {
        this.focused = false;
      }, 150);
    },
    close() {
      this.focused = false;
    }
  }
};
var _sfc_render$c = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-search" }, [_c("mkt-icon", { staticClass: "mkt-search__icon", attrs: { "name": "search" } }), _c("input", { staticClass: "input mkt-search__input", attrs: { "type": "search", "role": "searchbox", "aria-label": "Buscar productos y tiendas", "placeholder": "Busca un producto o una tienda…" }, domProps: { "value": _vm.value }, on: { "input": _vm.onInput, "focus": function($event) {
    _vm.focused = true;
  }, "blur": _vm.onBlur, "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.close.apply(null, arguments);
  } } }), _vm.open ? _c("div", { staticClass: "mkt-search__panel" }, [_vm._l(_vm.suggestions.products, function(p) {
    return _c("button", { key: "p" + p.id, staticClass: "mkt-search__row", attrs: { "type": "button" }, on: { "mousedown": function($event) {
      $event.preventDefault();
      return _vm.$emit("pick-product", p);
    } } }, [_c("span", { staticClass: "mkt-search__thumb" }, [p.image_url ? _c("img", { attrs: { "src": p.image_url, "alt": p.name, "loading": "lazy" } }) : _c("mkt-icon", { attrs: { "name": "package", "size": 18 } })], 1), _c("span", { staticClass: "mkt-search__body" }, [_c("span", { staticClass: "mkt-search__name" }, [_vm._v(_vm._s(p.name))]), _c("span", { staticClass: "mkt-search__store" }, [_vm._v(_vm._s(p.store.name))])]), p.internal_code ? _c("span", { staticClass: "mkt-search__code mkt-mono" }, [_vm._v(_vm._s(p.internal_code))]) : _vm._e()]);
  }), _vm._l(_vm.suggestions.stores, function(s) {
    return _c("button", { key: "s" + s.slug, staticClass: "mkt-search__row mkt-search__row--store", attrs: { "type": "button" }, on: { "mousedown": function($event) {
      $event.preventDefault();
      return _vm.$emit("pick-store", s);
    } } }, [_c("span", { staticClass: "avatar avatar--sm avatar--navy" }, [_vm._v(_vm._s(s.initials))]), _c("span", { staticClass: "mkt-search__body" }, [_c("span", { staticClass: "mkt-search__name" }, [_vm._v(_vm._s(s.name))])]), _c("span", { staticClass: "badge badge--navy badge--status" }, [_vm._v("Tienda")])]);
  }), _vm.empty ? _c("p", { staticClass: "mkt-search__none" }, [_vm._v(" Sin coincidencias — presiona Enter para ver resultados ")]) : _vm._e()], 2) : _vm._e()], 1);
};
var _sfc_staticRenderFns$c = [];
var __component__$c = /* @__PURE__ */ normalizeComponent(
  _sfc_main$c,
  _sfc_render$c,
  _sfc_staticRenderFns$c,
  false,
  null,
  "6916e687",
  null,
  null
);
const MktSearch = __component__$c.exports;
const state$1 = Vue.observable({ ids: {} });
const recommendations = {
  /** Añade los ids que el servidor confirma como ya recomendados. */
  hydrate(ids) {
    (ids || []).forEach((id) => Vue.set(state$1.ids, id, true));
  },
  has(itemId) {
    return state$1.ids[itemId] === true;
  },
  // Optimistas: mueven el estado antes de que conteste el servidor, para que
  // el pulgar responda al instante. Si la petición falla, la pantalla revierte
  // llamando al opuesto.
  mark(itemId) {
    Vue.set(state$1.ids, itemId, true);
  },
  unmark(itemId) {
    Vue.delete(state$1.ids, itemId);
  }
};
const MktRecommend_vue_vue_type_style_index_0_scoped_217d737b_lang = "";
const _sfc_main$b = {
  name: "MktRecommend",
  components: { MktIcon },
  props: {
    product: { type: Object, required: true },
    prefix: { type: String, default: "marketplace" },
    // 'compact' en la grilla (solo el pulgar), 'full' en el modal, donde
    // hay sitio para la etiqueta.
    variant: { type: String, default: "compact" }
  },
  data() {
    return { busy: false };
  },
  computed: {
    done() {
      return recommendations.has(this.product.id);
    }
  },
  methods: {
    toggle() {
      if (this.busy)
        return;
      const recomendar = !this.done;
      const id = this.product.id;
      recomendar ? recommendations.mark(id) : recommendations.unmark(id);
      this.busy = true;
      this.$http.post(`/${this.prefix}/recomendacion`, { item_id: id, recomendar }).catch(() => {
        recomendar ? recommendations.unmark(id) : recommendations.mark(id);
      }).finally(() => {
        this.busy = false;
      });
    }
  }
};
var _sfc_render$b = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("button", { staticClass: "mkt-reco", class: [`mkt-reco--${_vm.variant}`, { "is-on": _vm.done }], attrs: { "type": "button", "aria-pressed": _vm.done ? "true" : "false", "aria-label": _vm.done ? "Quitar recomendación" : "Recomendar este producto", "disabled": _vm.busy }, on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.toggle.apply(null, arguments);
  } } }, [_c("mkt-icon", { attrs: { "name": "heart", "size": _vm.variant === "full" ? 20 : 18 } }), _vm.variant === "full" ? _c("span", { staticClass: "mkt-reco__label" }, [_vm._v(" " + _vm._s(_vm.done ? "Recomendado" : "Recomendar") + " ")]) : _vm._e()], 1);
};
var _sfc_staticRenderFns$b = [];
var __component__$b = /* @__PURE__ */ normalizeComponent(
  _sfc_main$b,
  _sfc_render$b,
  _sfc_staticRenderFns$b,
  false,
  null,
  "217d737b",
  null,
  null
);
const MktRecommend = __component__$b.exports;
const KEY$2 = "mkt:pedido";
const MAX_QTY = 99;
function isValidEntry(it) {
  return !!it && typeof it === "object" && typeof it.name === "string" && typeof it.qty === "number" && Number.isFinite(it.qty) && it.qty > 0 && !!it.store && typeof it.store.slug === "string" && typeof it.store.name === "string";
}
function load() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY$2));
    if (!raw || typeof raw !== "object")
      return {};
    const clean = {};
    Object.keys(raw).forEach((k) => {
      if (isValidEntry(raw[k]))
        clean[k] = raw[k];
    });
    return clean;
  } catch (e) {
    return {};
  }
}
const state = Vue.observable({ items: load() });
function persist() {
  try {
    window.localStorage.setItem(KEY$2, JSON.stringify(state.items));
  } catch (e) {
  }
}
function clamp(qty) {
  return Math.max(0, Math.min(MAX_QTY, qty));
}
const cart = {
  state,
  has(itemId) {
    return state.items[itemId] !== void 0;
  },
  /** Snapshot mínimo de un producto del feed, listo para el carrito. */
  snapshot(product) {
    return {
      id: product.id,
      name: product.name,
      code: product.internal_code || "",
      store: {
        slug: product.store.slug,
        name: product.store.name,
        initials: product.store.initials
      }
    };
  },
  add(product) {
    const id = product.id;
    const current = state.items[id];
    Vue.set(state.items, id, {
      ...this.snapshot(product),
      qty: current ? clamp(current.qty + 1) : 1
    });
    persist();
  },
  setQty(itemId, qty) {
    const entry = state.items[itemId];
    if (!entry)
      return;
    const next = clamp(qty);
    if (next <= 0) {
      Vue.delete(state.items, itemId);
    } else {
      Vue.set(state.items, itemId, { ...entry, qty: next });
    }
    persist();
  },
  remove(itemId) {
    Vue.delete(state.items, itemId);
    persist();
  },
  /**
   * Vacía el pedido de UNA tienda. Se llama cuando su mensaje de WhatsApp ya
   * se abrió: ese pedido está enviado y dejarlo en la lista solo invita a
   * reenviarlo por error. Las demás tiendas del carrito no se tocan.
   */
  removeStore(storeSlug) {
    Object.keys(state.items).forEach((id) => {
      if (state.items[id].store.slug === storeSlug)
        Vue.delete(state.items, id);
    });
    persist();
  },
  clear() {
    state.items = {};
    persist();
  },
  /** Total de unidades (suma de cantidades), no de líneas. */
  count() {
    return Object.values(state.items).reduce((sum, it) => sum + it.qty, 0);
  },
  /**
   * Agrupado por tienda, que es como se envía: una tienda, un mensaje. El
   * orden es estable (por nombre de tienda) para que el drawer no baile al
   * cambiar cantidades.
   */
  groups() {
    const byStore = {};
    Object.values(state.items).forEach((it) => {
      const slug = it.store.slug;
      if (!byStore[slug])
        byStore[slug] = { store: it.store, items: [] };
      byStore[slug].items.push(it);
    });
    return Object.values(byStore).sort((a, b) => a.store.name.localeCompare(b.store.name)).map((g) => ({
      store: g.store,
      items: g.items,
      units: g.items.reduce((sum, it) => sum + it.qty, 0)
    }));
  }
};
const MktCartButton_vue_vue_type_style_index_0_scoped_a19f5fe8_lang = "";
const _sfc_main$a = {
  name: "MktCartButton",
  components: { MktIcon },
  props: {
    product: { type: Object, required: true },
    // 'compact' en la grilla (solo icono), 'full' en el modal (con etiqueta).
    variant: { type: String, default: "compact" }
  },
  computed: {
    inCart() {
      return cart.has(this.product.id);
    }
  },
  methods: {
    add() {
      cart.add(this.product);
      this.$emit("added");
    }
  }
};
var _sfc_render$a = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("button", { staticClass: "mkt-add", class: [`mkt-add--${_vm.variant}`, { "is-in": _vm.inCart }], attrs: { "type": "button", "aria-label": _vm.inCart ? "En tu pedido" : "Agregar al pedido" }, on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.add.apply(null, arguments);
  } } }, [_c("mkt-icon", { attrs: { "name": _vm.inCart ? "check" : "plus", "size": _vm.variant === "full" ? 20 : 20 } }), _vm.variant === "full" ? _c("span", { staticClass: "mkt-add__label" }, [_vm._v(" " + _vm._s(_vm.inCart ? "En tu pedido" : "Agregar al pedido") + " ")]) : _vm._e()], 1);
};
var _sfc_staticRenderFns$a = [];
var __component__$a = /* @__PURE__ */ normalizeComponent(
  _sfc_main$a,
  _sfc_render$a,
  _sfc_staticRenderFns$a,
  false,
  null,
  "a19f5fe8",
  null,
  null
);
const MktCartButton = __component__$a.exports;
function compactCount(value) {
  const n = Number(value) || 0;
  if (n < 1e3)
    return String(n);
  if (n < 999500)
    return short(n / 1e3) + "k";
  return short(n / 1e6) + "M";
}
function short(n) {
  return String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n));
}
function formatPrice(value, symbol) {
  if (value == null)
    return "";
  const n = Number(value);
  if (!Number.isFinite(n))
    return "";
  const [int, dec] = n.toFixed(2).split(".");
  const withThousands = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${symbol || "S/"} ${withThousands}.${dec}`;
}
const MktProductCard_vue_vue_type_style_index_0_scoped_6bfa0bf8_lang = "";
const _sfc_main$9 = {
  name: "MktProductCard",
  components: { MktIcon, MktRecommend, MktCartButton },
  props: {
    product: { type: Object, required: true },
    prefix: { type: String, default: "marketplace" },
    currency: { type: String, default: "S/" }
  },
  computed: {
    // null cuando la tienda no muestra precios; el backend ya lo omite.
    priceLabel() {
      return this.product.price != null ? formatPrice(this.product.price, this.currency) : "";
    }
  }
};
var _sfc_render$9 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("article", { staticClass: "mkt-card" }, [_c("div", { staticClass: "mkt-card__media", attrs: { "role": "button", "tabindex": "0", "aria-label": _vm.product.name }, on: { "click": function($event) {
    return _vm.$emit("open", _vm.product);
  }, "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.$emit("open", _vm.product);
  } } }, [_vm.product.image_url ? _c("img", { attrs: { "src": _vm.product.image_url, "alt": _vm.product.name, "loading": "lazy" } }) : _c("span", { staticClass: "mkt-card__placeholder" }, [_c("span", { staticClass: "mkt-card__initial" }, [_vm._v(_vm._s(_vm.product.initial))]), _c("span", { staticClass: "mkt-card__store-name" }, [_vm._v(_vm._s(_vm.product.store.name))])])]), _c("div", { staticClass: "mkt-card__body" }, [_c("h3", { staticClass: "mkt-card__title", attrs: { "role": "button", "tabindex": "0" }, on: { "click": function($event) {
    return _vm.$emit("open", _vm.product);
  }, "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.$emit("open", _vm.product);
  } } }, [_vm._v(" " + _vm._s(_vm.product.name) + " ")]), _vm.priceLabel ? _c("div", { staticClass: "mkt-card__price" }, [_vm._v(_vm._s(_vm.priceLabel))]) : _vm._e(), _c("div", { staticClass: "mkt-card__foot" }, [_c("button", { staticClass: "mkt-card__store", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("open-store", _vm.product.store);
  } } }, [_c("span", { staticClass: "avatar avatar--sm avatar--navy" }, [_vm._v(_vm._s(_vm.product.store.initials))]), _c("span", { staticClass: "mkt-card__store-label" }, [_vm._v(_vm._s(_vm.product.store.name))])]), _c("div", { staticClass: "mkt-card__actions" }, [_c("mkt-recommend", { attrs: { "product": _vm.product, "prefix": _vm.prefix } }), _c("mkt-cart-button", { attrs: { "product": _vm.product }, on: { "added": function($event) {
    return _vm.$emit("added");
  } } }), _c("button", { staticClass: "mkt-card__wa", attrs: { "type": "button", "aria-label": "Escribir por WhatsApp" }, on: { "click": function($event) {
    return _vm.$emit("contact", _vm.product);
  } } }, [_c("mkt-icon", { attrs: { "name": "whatsapp", "size": 22 } })], 1)], 1)])])]);
};
var _sfc_staticRenderFns$9 = [];
var __component__$9 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$9,
  _sfc_render$9,
  _sfc_staticRenderFns$9,
  false,
  null,
  "6bfa0bf8",
  null,
  null
);
const MktProductCard = __component__$9.exports;
const MktProductModal_vue_vue_type_style_index_0_scoped_456ada06_lang = "";
const _sfc_main$8 = {
  name: "MktProductModal",
  components: { MktIcon, MktRecommend, MktCartButton },
  props: {
    product: { type: Object, required: true },
    prefix: { type: String, default: "marketplace" },
    currency: { type: String, default: "S/" }
  },
  computed: {
    priceLabel() {
      return this.product.price != null ? formatPrice(this.product.price, this.currency) : "";
    }
  },
  mounted() {
    document.addEventListener("keydown", this.onKey);
    document.body.style.overflow = "hidden";
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.onKey);
    document.body.style.overflow = "";
  },
  methods: {
    onKey(event) {
      if (event.key === "Escape")
        this.$emit("close");
    }
  }
};
var _sfc_render$8 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-modal", attrs: { "role": "dialog", "aria-modal": "true" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("div", { staticClass: "mkt-modal__box", on: { "click": function($event) {
    $event.stopPropagation();
  } } }, [_c("div", { staticClass: "mkt-modal__media" }, [_vm.product.image_url ? _c("img", { attrs: { "src": _vm.product.image_url, "alt": _vm.product.name } }) : _c("span", { staticClass: "mkt-modal__initial" }, [_vm._v(_vm._s(_vm.product.initial))])]), _c("div", { staticClass: "mkt-modal__body" }, [_c("div", { staticClass: "mkt-modal__top" }, [_vm.product.category ? _c("span", { staticClass: "badge" }, [_vm._v(_vm._s(_vm.product.category))]) : _c("span"), _c("button", { staticClass: "mkt-modal__close", attrs: { "type": "button", "aria-label": "Cerrar" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("mkt-icon", { attrs: { "name": "x", "size": 18 } })], 1)]), _c("h2", { staticClass: "mkt-modal__title" }, [_vm._v(_vm._s(_vm.product.name))]), _vm.priceLabel ? _c("p", { staticClass: "mkt-modal__price" }, [_vm._v(_vm._s(_vm.priceLabel))]) : _vm._e(), _vm.product.internal_code ? _c("p", { staticClass: "mkt-modal__code" }, [_vm._v(" Código "), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.product.internal_code))])]) : _vm._e(), _vm.product.description ? _c("p", { staticClass: "mkt-modal__desc" }, [_vm._v(_vm._s(_vm.product.description))]) : _vm._e(), _c("button", { staticClass: "mkt-modal__store", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("open-store", _vm.product.store);
  } } }, [_c("span", { staticClass: "avatar avatar--navy" }, [_vm._v(_vm._s(_vm.product.store.initials))]), _c("span", { staticClass: "mkt-modal__store-body" }, [_c("span", { staticClass: "mkt-modal__store-name" }, [_vm._v(_vm._s(_vm.product.store.name))]), _c("span", { staticClass: "mkt-modal__store-hint" }, [_vm._v("Ver todos sus productos")])]), _c("mkt-icon", { attrs: { "name": "chevron-right", "size": 18 } })], 1), _c("button", { staticClass: "mkt-wa mkt-modal__cta", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("contact", _vm.product);
  } } }, [_c("mkt-icon", { attrs: { "name": "whatsapp", "size": 24 } }), _vm._v(" Pedir por WhatsApp ")], 1), _c("mkt-cart-button", { attrs: { "product": _vm.product, "variant": "full" }, on: { "added": function($event) {
    return _vm.$emit("added");
  } } }), _c("mkt-recommend", { staticClass: "mkt-modal__reco", attrs: { "product": _vm.product, "prefix": _vm.prefix, "variant": "full" } }), _c("p", { staticClass: "mkt-modal__note" }, [_vm._v("Coordinas precio y entrega directamente con la tienda.")]), _c("button", { staticClass: "mkt-modal__report", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("report", _vm.product);
  } } }, [_vm._v(" Denunciar este producto ")])], 1)])]);
};
var _sfc_staticRenderFns$8 = [];
var __component__$8 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$8,
  _sfc_render$8,
  _sfc_staticRenderFns$8,
  false,
  null,
  "456ada06",
  null,
  null
);
const MktProductModal = __component__$8.exports;
const MktReportModal_vue_vue_type_style_index_0_scoped_da669f09_lang = "";
const _sfc_main$7 = {
  name: "MktReportModal",
  components: { MktIcon },
  props: {
    // Producto o tienda; uno de los dos.
    target: { type: Object, required: true },
    reasons: { type: Array, default: () => [] },
    prefix: { type: String, default: "marketplace" }
  },
  data() {
    return { reason: "", sending: false, sent: false, error: null };
  },
  computed: {
    isProduct() {
      return this.target.id !== void 0;
    },
    targetLabel() {
      return this.isProduct ? `Producto: ${this.target.name}` : `Tienda: ${this.target.name}`;
    }
  },
  methods: {
    send() {
      this.sending = true;
      this.error = null;
      const payload = this.isProduct ? { item_id: this.target.id, reason: this.reason } : { store: this.target.slug, reason: this.reason };
      this.$http.post(`/${this.prefix}/denuncia`, payload).then(() => {
        this.sent = true;
      }).catch((err) => {
        this.error = this.isThrottled(err) ? "Has enviado demasiadas denuncias. Inténtalo más tarde." : "No se pudo enviar la denuncia. Inténtalo de nuevo.";
      }).finally(() => {
        this.sending = false;
      });
    },
    /**
     * El throttle es de 5 denuncias por hora y por IP, pero NO se detecta
     * por el código 429: el handler global de la app
     * (app/Exceptions/Handler.php) devuelve 500 para cualquier excepción en
     * peticiones JSON. Lo mismo le pasa a otras rutas del proyecto, así que
     * en vez de tocar el handler se reconoce también por el mensaje.
     */
    isThrottled(err) {
      const res = err.response;
      if (!res)
        return false;
      if (res.status === 429)
        return true;
      const message = res.data && res.data.message;
      return typeof message === "string" && /too many attempts/i.test(message);
    }
  }
};
var _sfc_render$7 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-modal", attrs: { "role": "dialog", "aria-modal": "true" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("div", { staticClass: "mkt-report", on: { "click": function($event) {
    $event.stopPropagation();
  } } }, [!_vm.sent ? [_c("h3", { staticClass: "mkt-report__title" }, [_vm._v("Denunciar")]), _c("p", { staticClass: "mkt-report__target" }, [_vm._v(_vm._s(_vm.targetLabel))]), _c("div", { staticClass: "field" }, [_c("label", { attrs: { "for": "mkt-reason" } }, [_vm._v("Motivo")]), _c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.reason, expression: "reason" }], staticClass: "input mkt-report__select", attrs: { "id": "mkt-reason" }, on: { "change": function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.reason = $event.target.multiple ? $$selectedVal : $$selectedVal[0];
  } } }, [_c("option", { attrs: { "value": "" } }, [_vm._v("Elige un motivo…")]), _vm._l(_vm.reasons, function(r) {
    return _c("option", { key: r, domProps: { "value": r } }, [_vm._v(_vm._s(r))]);
  })], 2)]), _vm.error ? _c("p", { staticClass: "mkt-report__error" }, [_vm._v(_vm._s(_vm.error))]) : _vm._e(), _c("div", { staticClass: "mkt-report__actions" }, [_c("button", { staticClass: "btn btn--ghost btn--sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_vm._v("Cancelar")]), _c("button", { staticClass: "btn btn--primary btn--sm", attrs: { "type": "button", "disabled": !_vm.reason || _vm.sending }, on: { "click": _vm.send } }, [_vm._v(" " + _vm._s(_vm.sending ? "Enviando…" : "Enviar denuncia") + " ")])])] : _c("div", { staticClass: "mkt-report__done" }, [_c("span", { staticClass: "mkt-report__check" }, [_c("mkt-icon", { attrs: { "name": "check", "size": 24 } })], 1), _c("h3", { staticClass: "mkt-report__title" }, [_vm._v("Denuncia enviada")]), _c("p", [_vm._v("Gracias. El administrador la revisará pronto.")]), _c("button", { staticClass: "btn btn--secondary btn--sm", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_vm._v("Cerrar")])])], 2)]);
};
var _sfc_staticRenderFns$7 = [];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  "da669f09",
  null,
  null
);
const MktReportModal = __component__$7.exports;
const MktStoreHeader_vue_vue_type_style_index_0_scoped_4d2c0371_lang = "";
const _sfc_main$6 = {
  name: "MktStoreHeader",
  components: { MktIcon },
  props: {
    store: { type: Object, required: true }
  },
  methods: {
    compact: compactCount
  }
};
var _sfc_render$6 = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("section", { staticClass: "mkt-store" }, [_c("div", { staticClass: "mkt__wrap" }, [_c("button", { staticClass: "mkt-store__back", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("home");
  } } }, [_c("mkt-icon", { attrs: { "name": "arrow-left", "size": 16 } }), _vm._v(" Todo el marketplace ")], 1), _c("div", { staticClass: "mkt-store__row" }, [_c("span", { staticClass: "mkt-store__logo" }, [_vm.store.logo_url ? _c("img", { attrs: { "src": _vm.store.logo_url, "alt": _vm.store.name } }) : _c("span", { staticClass: "avatar avatar--lg avatar--navy mkt-store__initials" }, [_vm._v(_vm._s(_vm.store.initials))])]), _c("div", { staticClass: "mkt-store__info" }, [_c("h1", { staticClass: "mkt-store__name" }, [_vm._v(" " + _vm._s(_vm.store.name) + " "), _vm.store.is_new ? _c("span", { staticClass: "mkt-new" }, [_vm._v("Nuevo")]) : _vm._e()]), _vm.store.description ? _c("p", { staticClass: "mkt-store__desc" }, [_vm._v(_vm._s(_vm.store.description))]) : _vm._e(), _c("div", { staticClass: "mkt-store__meta" }, [_vm.store.address ? _c("span", [_c("mkt-icon", { attrs: { "name": "map-pin", "size": 16 } }), _vm._v(" " + _vm._s(_vm.store.address)), _vm.store.address_is_zone ? [_vm._v(" · zona referencial")] : _vm._e()], 2) : _vm._e(), _c("span", [_c("mkt-icon", { attrs: { "name": "building-store", "size": 16 } }), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.store.items_count))]), _vm._v(" productos ")], 1), _vm.store.created_label ? _c("span", { attrs: { "title": _vm.store.created_on ? "Desde el " + _vm.store.created_on : null } }, [_c("mkt-icon", { attrs: { "name": "calendar", "size": 16 } }), _vm._v(" " + _vm._s(_vm.store.created_label) + " ")], 1) : _vm._e(), _vm.store.recommendations_count ? _c("span", { staticClass: "mkt-store__reco", attrs: { "title": _vm.store.recommendations_count + " recomendaciones" } }, [_c("mkt-icon", { attrs: { "name": "heart", "size": 16 } }), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.compact(_vm.store.recommendations_count)))]), _vm._v(" recomendaciones ")], 1) : _vm._e()])]), _c("div", { staticClass: "mkt-store__actions" }, [_c("button", { staticClass: "mkt-wa mkt-store__wa", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("contact");
  } } }, [_c("mkt-icon", { attrs: { "name": "whatsapp", "size": 20 } }), _vm._v(" WhatsApp ")], 1), _c("button", { staticClass: "btn btn--secondary", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("share");
  } } }, [_c("mkt-icon", { attrs: { "name": "share", "size": 18 } }), _vm._v(" Compartir ")], 1), _c("button", { staticClass: "mkt-store__report", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("report");
  } } }, [_vm._v(" Denunciar ")])])])])]);
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  "4d2c0371",
  null,
  null
);
const MktStoreHeader = __component__$6.exports;
const MktCartFab_vue_vue_type_style_index_0_scoped_625bce58_lang = "";
const _sfc_main$5 = {
  name: "MktCartFab",
  components: { MktIcon },
  computed: {
    count() {
      return cart.count();
    }
  }
};
var _sfc_render$5 = function render9() {
  var _vm = this, _c = _vm._self._c;
  return _c("button", { staticClass: "mkt-fab", attrs: { "type": "button", "aria-label": "Ver mi pedido" }, on: { "click": function($event) {
    return _vm.$emit("open");
  } } }, [_c("mkt-icon", { attrs: { "name": "shopping-bag", "size": 26 } }), _c("span", { staticClass: "mkt-fab__count mkt-mono" }, [_vm._v(_vm._s(_vm.count))])], 1);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  "625bce58",
  null,
  null
);
const MktCartFab = __component__$5.exports;
const MktCartDrawer_vue_vue_type_style_index_0_scoped_dc4eb5c2_lang = "";
const _sfc_main$4 = {
  name: "MktCartDrawer",
  components: { MktIcon },
  computed: {
    groups() {
      return cart.groups();
    },
    count() {
      return cart.count();
    },
    isEmpty() {
      return this.groups.length === 0;
    }
  },
  mounted() {
    document.addEventListener("keydown", this.onKey);
    document.body.style.overflow = "hidden";
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.onKey);
    document.body.style.overflow = "";
  },
  methods: {
    onKey(event) {
      if (event.key === "Escape")
        this.$emit("close");
    },
    inc(it) {
      cart.setQty(it.id, it.qty + 1);
    },
    dec(it) {
      cart.setQty(it.id, it.qty - 1);
    },
    remove(it) {
      cart.remove(it.id);
    },
    clear() {
      cart.clear();
    }
  }
};
var _sfc_render$4 = function render10() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-drawer", attrs: { "role": "dialog", "aria-modal": "true" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("div", { staticClass: "mkt-drawer__panel", on: { "click": function($event) {
    $event.stopPropagation();
  } } }, [_c("header", { staticClass: "mkt-drawer__head" }, [_c("div", { staticClass: "mkt-drawer__title" }, [_c("h2", [_vm._v("Mi pedido")]), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.count))])]), _c("div", { staticClass: "mkt-drawer__head-actions" }, [!_vm.isEmpty ? _c("button", { staticClass: "mkt-drawer__clear", attrs: { "type": "button" }, on: { "click": _vm.clear } }, [_vm._v("Vaciar")]) : _vm._e(), _c("button", { staticClass: "mkt-drawer__close", attrs: { "type": "button", "aria-label": "Cerrar" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("mkt-icon", { attrs: { "name": "x", "size": 18 } })], 1)])]), _vm.groups.length > 1 ? _c("div", { staticClass: "mkt-drawer__multi" }, [_c("mkt-icon", { attrs: { "name": "info-circle", "size": 18 } }), _c("span", [_vm._v(" Tu pedido tiene productos de "), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.groups.length))]), _vm._v(" tiendas. Cada tienda recibe su propio WhatsApp solo con sus productos. ")])], 1) : _vm._e(), _c("div", { staticClass: "mkt-drawer__body" }, [_vm.isEmpty ? _c("div", { staticClass: "mkt-drawer__empty" }, [_c("mkt-icon", { attrs: { "name": "shopping-bag", "size": 36 } }), _c("p", [_vm._v(" Tu pedido está vacío. Agrega productos con el botón "), _c("mkt-icon", { attrs: { "name": "plus", "size": 13 } }), _vm._v(" de cada tarjeta. ")], 1)], 1) : _vm._e(), _vm._l(_vm.groups, function(g) {
    return _c("div", { key: g.store.slug, staticClass: "mkt-order" }, [_c("div", { staticClass: "mkt-order__head" }, [_c("span", { staticClass: "avatar avatar--sm avatar--navy" }, [_vm._v(_vm._s(g.store.initials))]), _c("span", { staticClass: "mkt-order__store" }, [_vm._v(_vm._s(g.store.name))])]), _vm._l(g.items, function(it) {
      return _c("div", { key: it.id, staticClass: "mkt-order__line" }, [_c("span", { staticClass: "mkt-order__info" }, [_c("span", { staticClass: "mkt-order__name" }, [_vm._v(_vm._s(it.name))]), it.code ? _c("span", { staticClass: "mkt-order__code mkt-mono" }, [_vm._v(_vm._s(it.code))]) : _vm._e()]), _c("span", { staticClass: "mkt-stepper" }, [_c("button", { attrs: { "type": "button", "aria-label": "Menos" }, on: { "click": function($event) {
        return _vm.dec(it);
      } } }, [_c("mkt-icon", { attrs: { "name": "minus", "size": 14 } })], 1), _c("span", { staticClass: "mkt-stepper__qty mkt-mono" }, [_vm._v(_vm._s(it.qty))]), _c("button", { attrs: { "type": "button", "aria-label": "Más" }, on: { "click": function($event) {
        return _vm.inc(it);
      } } }, [_c("mkt-icon", { attrs: { "name": "plus", "size": 14 } })], 1)]), _c("button", { staticClass: "mkt-order__remove", attrs: { "type": "button", "aria-label": "Quitar" }, on: { "click": function($event) {
        return _vm.remove(it);
      } } }, [_c("mkt-icon", { attrs: { "name": "trash", "size": 16 } })], 1)]);
    }), _c("div", { staticClass: "mkt-order__foot" }, [_c("button", { staticClass: "mkt-order__send", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.$emit("contact", g);
    } } }, [_c("mkt-icon", { attrs: { "name": "whatsapp", "size": 20 } }), _vm._v(" Enviar pedido · "), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(g.units))])], 1)])], 2);
  })], 2), !_vm.isEmpty ? _c("p", { staticClass: "mkt-drawer__note" }, [_vm._v(" Sin pagos en línea: coordinas precio y entrega con cada tienda por WhatsApp. ")]) : _vm._e()])]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  "dc4eb5c2",
  null,
  null
);
const MktCartDrawer = __component__$4.exports;
const KEY$1 = "mkt:contact-usage";
const ACK_KEY = "mkt:throttle-ack";
const WINDOW_MS = 60 * 60 * 1e3;
function read() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY$1));
    if (!raw || typeof raw !== "object")
      return null;
    if (typeof raw.used !== "number" || typeof raw.limit !== "number")
      return null;
    if (Date.now() - (raw.ts || 0) > WINDOW_MS)
      return null;
    return raw;
  } catch (e) {
    return null;
  }
}
const usage = {
  /** Guarda el meta {used, limit} que devolvió el servidor. */
  record(throttle) {
    if (!throttle || typeof throttle.used !== "number")
      return;
    try {
      window.localStorage.setItem(KEY$1, JSON.stringify({
        used: throttle.used,
        limit: throttle.limit,
        ts: Date.now()
      }));
    } catch (e) {
    }
  },
  /**
   * ¿Toca mostrar el aviso? A partir de la mitad del límite, una sola vez
   * por sesión (el «Entiendo, continuar» queda en sessionStorage).
   */
  shouldWarn() {
    const usage2 = read();
    if (!usage2)
      return false;
    if (usage2.used * 2 < usage2.limit)
      return false;
    try {
      return window.sessionStorage.getItem(ACK_KEY) !== "1";
    } catch (e) {
      return true;
    }
  },
  acknowledge() {
    try {
      window.sessionStorage.setItem(ACK_KEY, "1");
    } catch (e) {
    }
  }
};
const BATCH = 400;
async function fetchChallenge(http, prefix) {
  const { data } = await http.get(`/${prefix}/desafio`);
  return data;
}
async function solveChallenge(challenge) {
  const { salt, challenge: target, maxnumber, signature } = challenge;
  for (let n = 0; n <= maxnumber; n += BATCH) {
    const end = Math.min(n + BATCH - 1, maxnumber);
    for (let i = n; i <= end; i++) {
      if (await sha256Hex(salt + i) === target) {
        return { salt, challenge: target, number: i, signature };
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error("pow-unsolvable");
}
async function sha256Hex(text) {
  if (window.crypto && window.crypto.subtle) {
    const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256Fallback(text);
}
const K = [
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
];
function sha256Fallback(text) {
  const bytes = new TextEncoder().encode(text);
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array((bytes.length + 8 >> 6) + 1 << 6);
  padded.set(bytes);
  padded[bytes.length] = 128;
  new DataView(padded.buffer).setUint32(padded.length - 4, bitLen >>> 0);
  new DataView(padded.buffer).setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
  const h = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
  const w = new Array(64);
  const view = new DataView(padded.buffer);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++)
      w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3;
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = e & f ^ ~e & g;
      const t1 = hh + S1 + ch + K[i] + w[i] >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = S0 + maj >>> 0;
      hh = g;
      g = f;
      f = e;
      e = d + t1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 >>> 0;
    }
    h[0] = h[0] + a >>> 0;
    h[1] = h[1] + b >>> 0;
    h[2] = h[2] + c >>> 0;
    h[3] = h[3] + d >>> 0;
    h[4] = h[4] + e >>> 0;
    h[5] = h[5] + f >>> 0;
    h[6] = h[6] + g >>> 0;
    h[7] = h[7] + hh >>> 0;
  }
  return h.map((x) => x.toString(16).padStart(8, "0")).join("");
}
function rotr(x, n) {
  return (x >>> n | x << 32 - n) >>> 0;
}
const MktContactGate_vue_vue_type_style_index_0_scoped_2241080e_lang = "";
const BUYER_KEY = "mkt:buyer";
const _sfc_main$3 = {
  name: "MktContactGate",
  components: { MktIcon },
  props: {
    target: { type: Object, required: true },
    prefix: { type: String, default: "marketplace" }
  },
  data() {
    const buyer = this.loadBuyer();
    return {
      step: buyer ? "saved" : "form",
      name: buyer ? buyer.name : "",
      whatsapp: buyer ? buyer.whatsapp : "",
      remember: true,
      captcha: "idle",
      // idle | solving | done
      solution: null,
      sending: false,
      error: "",
      code: "",
      waLink: ""
    };
  },
  computed: {
    title() {
      return this.target.type === "cart" ? "Antes de enviar tu pedido" : "Antes de abrir WhatsApp";
    },
    captchaLabel() {
      if (this.captcha === "done")
        return "Verificado";
      if (this.captcha === "solving")
        return "Resolviendo desafío…";
      return "No soy un robot";
    },
    buyerInitial() {
      return (this.name || "?").charAt(0).toUpperCase();
    },
    formDisabled() {
      return this.sending || this.captcha !== "done" || !this.name.trim() || !/^\d{9,15}$/.test(this.whatsapp);
    }
  },
  mounted() {
    document.addEventListener("keydown", this.onKey);
    document.body.style.overflow = "hidden";
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.onKey);
    document.body.style.overflow = "";
  },
  methods: {
    onKey(event) {
      if (event.key === "Escape")
        this.$emit("close");
    },
    loadBuyer() {
      try {
        const raw = JSON.parse(window.localStorage.getItem(BUYER_KEY));
        if (raw && typeof raw.name === "string" && /^\d{9,15}$/.test(raw.whatsapp || ""))
          return raw;
      } catch (e) {
      }
      return null;
    },
    editBuyer() {
      this.step = "form";
      this.error = "";
    },
    /** Clic en el checkbox: pide el desafío y lo resuelve en el navegador. */
    async solve() {
      if (this.captcha !== "idle")
        return;
      this.captcha = "solving";
      this.error = "";
      try {
        const challenge = await fetchChallenge(this.$http, this.prefix);
        this.solution = await solveChallenge(challenge);
        this.captcha = "done";
      } catch (e) {
        this.captcha = "idle";
        this.error = "No se pudo completar la verificación. Inténtalo de nuevo.";
      }
    },
    async submit() {
      if (this.sending)
        return;
      this.sending = true;
      this.error = "";
      try {
        if (!this.solution) {
          this.solution = await solveChallenge(await fetchChallenge(this.$http, this.prefix));
        }
        const { data } = await this.$http.post(`/${this.prefix}/contacto`, {
          type: this.target.type,
          store: this.target.store,
          item_id: this.target.item_id || null,
          items: this.target.items || null,
          name: this.name.trim(),
          whatsapp: this.whatsapp,
          pow: this.solution
        });
        usage.record(data.throttle);
        this.persistBuyer();
        this.code = data.code;
        this.waLink = data.wa_link;
        this.step = "ready";
      } catch (e) {
        const status = e.response ? e.response.status : 0;
        const message = e.response && e.response.data && e.response.data.message;
        if (status === 429 && e.response.data.throttle)
          usage.record(e.response.data.throttle);
        this.error = message || "No se pudo generar el enlace. Inténtalo de nuevo.";
        this.solution = null;
        if (this.step === "form")
          this.captcha = "idle";
      } finally {
        this.sending = false;
      }
    },
    persistBuyer() {
      try {
        if (this.remember) {
          window.localStorage.setItem(BUYER_KEY, JSON.stringify({ name: this.name.trim(), whatsapp: this.whatsapp }));
        } else {
          window.localStorage.removeItem(BUYER_KEY);
        }
      } catch (e) {
      }
    }
  }
};
var _sfc_render$3 = function render11() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-gate", attrs: { "role": "dialog", "aria-modal": "true" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("div", { staticClass: "mkt-gate__box", on: { "click": function($event) {
    $event.stopPropagation();
  } } }, [_c("div", { staticClass: "mkt-gate__head" }, [_c("div", [_c("h3", [_vm._v(_vm._s(_vm.title))]), _c("p", [_vm._v("El enlace se genera en el servidor — el número de la tienda nunca se publica en la página.")])]), _c("button", { staticClass: "mkt-gate__close", attrs: { "type": "button", "aria-label": "Cerrar" }, on: { "click": function($event) {
    return _vm.$emit("close");
  } } }, [_c("mkt-icon", { attrs: { "name": "x", "size": 18 } })], 1)]), _vm.step === "form" ? [_c("div", { staticClass: "field" }, [_c("label", [_vm._v("Tu nombre")]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.name, expression: "name" }], staticClass: "input", attrs: { "placeholder": "¿Cómo te llamas?", "maxlength": "80" }, domProps: { "value": _vm.name }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.name = $event.target.value;
  } } })]), _c("div", { staticClass: "field" }, [_c("label", [_vm._v("Tu WhatsApp")]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.whatsapp, expression: "whatsapp" }], staticClass: "input mkt-mono", attrs: { "type": "tel", "inputmode": "numeric", "placeholder": "51987654321", "maxlength": "15" }, domProps: { "value": _vm.whatsapp }, on: { "input": [function($event) {
    if ($event.target.composing)
      return;
    _vm.whatsapp = $event.target.value;
  }, function($event) {
    _vm.whatsapp = _vm.whatsapp.replace(/\D/g, "");
  }] } })]), _c("div", { staticClass: "mkt-gate__captcha", attrs: { "role": "button", "tabindex": "0" }, on: { "click": _vm.solve, "keydown": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.solve.apply(null, arguments);
  } } }, [_vm.captcha === "idle" ? _c("span", { staticClass: "mkt-gate__cap-idle" }) : _vm.captcha === "solving" ? _c("span", { staticClass: "mkt-gate__cap-spin" }) : _c("span", { staticClass: "mkt-gate__cap-done" }, [_c("mkt-icon", { attrs: { "name": "check", "size": 14 } })], 1), _c("span", { staticClass: "mkt-gate__cap-text" }, [_c("strong", [_vm._v(_vm._s(_vm.captchaLabel))]), _c("small", [_vm._v("Verificación local, sin servicios externos")])])]), _c("label", { staticClass: "mkt-gate__remember" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.remember, expression: "remember" }], attrs: { "type": "checkbox" }, domProps: { "checked": Array.isArray(_vm.remember) ? _vm._i(_vm.remember, null) > -1 : _vm.remember }, on: { "change": function($event) {
    var $$a = _vm.remember, $$el = $event.target, $$c = $$el.checked ? true : false;
    if (Array.isArray($$a)) {
      var $$v = null, $$i = _vm._i($$a, $$v);
      if ($$el.checked) {
        $$i < 0 && (_vm.remember = $$a.concat([$$v]));
      } else {
        $$i > -1 && (_vm.remember = $$a.slice(0, $$i).concat($$a.slice($$i + 1)));
      }
    } else {
      _vm.remember = $$c;
    }
  } } }), _vm._v(" Recordar mis datos en este navegador ")]), _c("div", { staticClass: "mkt-gate__notice" }, [_c("mkt-icon", { attrs: { "name": "shield-lock", "size": 16 } }), _c("span", [_vm._v("Por motivos de seguridad, tu nombre, WhatsApp, cookie e IP quedan registrados al generar el enlace.")])], 1), _vm.error ? _c("p", { staticClass: "mkt-gate__error" }, [_vm._v(_vm._s(_vm.error))]) : _vm._e(), _c("button", { staticClass: "btn btn--primary btn--block", attrs: { "disabled": _vm.formDisabled }, on: { "click": _vm.submit } }, [_vm._v(" " + _vm._s(_vm.sending ? "Generando…" : "Generar enlace de WhatsApp") + " "), _c("span", { staticClass: "mkt-mono" }, [_vm._v("→")])])] : _vm.step === "saved" ? [_c("div", { staticClass: "mkt-gate__buyer" }, [_c("span", { staticClass: "avatar avatar--navy" }, [_vm._v(_vm._s(_vm.buyerInitial))]), _c("span", { staticClass: "mkt-gate__buyer-body" }, [_c("strong", [_vm._v(_vm._s(_vm.name))]), _c("small", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.whatsapp))])]), _c("button", { attrs: { "type": "button" }, on: { "click": _vm.editBuyer } }, [_vm._v("Editar")])]), _c("div", { staticClass: "mkt-gate__notice" }, [_c("mkt-icon", { attrs: { "name": "shield-lock", "size": 16 } }), _c("span", [_vm._v("Esta solicitud también queda registrada con tu cookie e IP.")])], 1), _vm.error ? _c("p", { staticClass: "mkt-gate__error" }, [_vm._v(_vm._s(_vm.error))]) : _vm._e(), _c("button", { staticClass: "btn btn--primary btn--block", attrs: { "disabled": _vm.sending }, on: { "click": _vm.submit } }, [_vm._v(" " + _vm._s(_vm.sending ? "Verificando…" : "Continuar") + " "), _c("span", { staticClass: "mkt-mono" }, [_vm._v("→")])])] : [_c("div", { staticClass: "mkt-gate__ready" }, [_c("span", { staticClass: "mkt-gate__ready-check" }, [_c("mkt-icon", { attrs: { "name": "check", "size": 26 } })], 1), _c("strong", [_vm._v("Enlace generado")]), _c("p", [_vm._v(" Solicitud registrada como "), _c("span", { staticClass: "mkt-mono mkt-gate__code" }, [_vm._v(_vm._s(_vm.code))]), _vm._v(". La tienda sabrá que vienes del marketplace. ")]), _c("a", { staticClass: "mkt-wa mkt-gate__open", attrs: { "href": _vm.waLink, "target": "_blank", "rel": "noopener nofollow" }, on: { "click": function($event) {
    return _vm.$emit("opened");
  } } }, [_c("mkt-icon", { attrs: { "name": "whatsapp", "size": 22 } }), _vm._v(" Abrir WhatsApp ")], 1)])]], 2)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "2241080e",
  null,
  null
);
const MktContactGate = __component__$3.exports;
const MktThrottleWarn_vue_vue_type_style_index_0_scoped_f220031d_lang = "";
const _sfc_main$2 = {
  name: "MktThrottleWarn",
  components: { MktIcon }
};
var _sfc_render$2 = function render12() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-warn", attrs: { "role": "dialog", "aria-modal": "true" } }, [_c("div", { staticClass: "mkt-warn__box" }, [_c("span", { staticClass: "mkt-warn__icon" }, [_c("mkt-icon", { attrs: { "name": "hand-stop", "size": 32 } })], 1), _c("h2", [_vm._v("Vas muy rápido")]), _c("p", [_vm._v(" Llevas la mitad del límite de contactos permitidos en esta ventana de tiempo. Cada solicitud queda registrada con tu cookie e IP; si alcanzas el límite, quedarás bloqueado temporalmente. ")]), _c("button", { staticClass: "mkt-warn__continue", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("continue");
  } } }, [_vm._v(" Entiendo, continuar "), _c("span", { staticClass: "mkt-mono" }, [_vm._v("→")])]), _c("button", { staticClass: "mkt-warn__cancel", attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.$emit("cancel");
  } } }, [_vm._v(" Volver al marketplace ")])])]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "f220031d",
  null,
  null
);
const MktThrottleWarn = __component__$2.exports;
const MktCookieBar_vue_vue_type_style_index_0_scoped_055edabc_lang = "";
const KEY = "mkt:cookies-ack";
const _sfc_main$1 = {
  name: "MktCookieBar",
  components: { MktIcon },
  props: {
    termsUrl: { type: String, default: null },
    arcoEmail: { type: String, default: "" }
  },
  data() {
    let acked = false;
    try {
      acked = window.localStorage.getItem(KEY) === "1";
    } catch (e) {
    }
    return { visible: !acked };
  },
  methods: {
    acknowledge() {
      this.visible = false;
      try {
        window.localStorage.setItem(KEY, "1");
      } catch (e) {
      }
    }
  }
};
var _sfc_render$1 = function render13() {
  var _vm = this, _c = _vm._self._c;
  return _vm.visible ? _c("div", { staticClass: "mkt-cookies" }, [_c("span", { staticClass: "mkt-cookies__text" }, [_c("mkt-icon", { attrs: { "name": "shield-lock", "size": 18 } }), _c("span", [_vm._v(" Usamos una cookie técnica y registramos tu IP; al pedir un contacto, también tu nombre y WhatsApp. Solo por motivos de seguridad (Ley 29733). "), _vm.termsUrl ? _c("a", { attrs: { "href": _vm.termsUrl } }, [_vm._v("Términos y condiciones")]) : _vm._e(), _vm.termsUrl && _vm.arcoEmail ? [_vm._v(" · ")] : _vm._e(), _vm.arcoEmail ? _c("a", { attrs: { "href": "mailto:" + _vm.arcoEmail } }, [_vm._v("Canal ARCO")]) : _vm._e()], 2)], 1), _c("button", { attrs: { "type": "button" }, on: { "click": _vm.acknowledge } }, [_vm._v("Entendido")])]) : _vm._e();
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "055edabc",
  null,
  null
);
const MktCookieBar = __component__$1.exports;
const logo = "" + new URL("buho-logo-19259b27.svg", import.meta.url).href;
const Marketplace_vue_vue_type_style_index_0_scoped_567a5a80_lang = "";
const _sfc_main = {
  name: "Marketplace",
  components: { MktIcon, MktSearch, MktProductCard, MktProductModal, MktReportModal, MktStoreHeader, MktCartFab, MktCartDrawer, MktContactGate, MktThrottleWarn, MktCookieBar },
  data() {
    const boot = window.__marketplace || {};
    return {
      logo,
      settings: boot.settings || {},
      termsUrl: boot.terms_url || null,
      gone: !!boot.gone,
      prefix: boot.prefix || "marketplace",
      store: boot.store || null,
      q: "",
      categoria: null,
      tab: "productos",
      // null = alfabético (el de siempre) · 'recomendados' = ranking.
      orden: null,
      page: 1,
      loading: true,
      products: [],
      stores: [],
      categories: [],
      totals: { products: 0, stores: 0 },
      lastPage: 1,
      // Deep-link ?p={id}: el servidor ya resolvió el producto.
      modalProduct: boot.initial_item || null,
      reportTarget: null,
      toast: "",
      toastIcon: "link",
      cartOpen: false,
      searchTimer: null,
      toastTimer: null,
      // La puerta de contacto y su aviso de throttle (plan de
      // seguridad, B1/B3). pendingGate guarda el destino mientras el
      // aviso a pantalla completa espera el «Entiendo».
      gateTarget: null,
      pendingGate: null,
      throttleWarn: false
    };
  },
  computed: {
    heroVisible() {
      return !!(this.settings.hero_title || this.settings.hero_highlight);
    },
    showProducts() {
      return (this.tab === "productos" || !!this.store) && this.products.length > 0;
    },
    showStores() {
      return !this.store && this.tab === "tiendas" && this.stores.length > 0;
    },
    showCategories() {
      return (this.tab === "productos" || !!this.store) && this.categories.length > 1;
    },
    hasFilters() {
      return !!this.q.trim() || !!this.categoria;
    },
    /** Nada publicado en todo el marketplace, y sin filtros de por medio. */
    isEmptyMarket() {
      return !this.hasFilters && this.totals.products === 0 && this.totals.stores === 0;
    },
    noResults() {
      if (this.isEmptyMarket)
        return false;
      return this.tab === "tiendas" && !this.store ? this.stores.length === 0 : this.products.length === 0;
    },
    chips() {
      const chips = [];
      if (this.categoria) {
        const cat = this.categories.find((c) => c.slug === this.categoria);
        chips.push({
          key: "cat",
          label: "Categoría: " + (cat ? cat.name : this.categoria),
          remove: () => {
            this.categoria = null;
            this.reload(1);
          }
        });
      }
      if (this.q.trim()) {
        chips.push({
          key: "q",
          label: `Búsqueda: «${this.q.trim()}»`,
          remove: () => {
            this.q = "";
            this.reload(1);
          }
        });
      }
      return chips;
    },
    /** Unidades en el pedido; mueve el FAB. Reactivo por cart.state observable. */
    cartCount() {
      return cart.count();
    },
    /** Ventana de 5 páginas alrededor de la actual. */
    pageNumbers() {
      const total = this.lastPage;
      const start = Math.max(1, Math.min(this.page - 2, total - 4));
      const end = Math.min(total, start + 4);
      const out = [];
      for (let n = start; n <= end; n++)
        out.push(n);
      return out;
    }
  },
  watch: {
    q() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.reload(1), 300);
    }
  },
  created() {
    recommendations.hydrate((window.__marketplace || {}).recommended_ids);
    this.reload(1);
  },
  methods: {
    reload(page) {
      if (page)
        this.page = page;
      this.loading = true;
      this.$http.get(`/${this.prefix}/feed`, {
        params: {
          q: this.q,
          categoria: this.categoria,
          tienda: this.store ? this.store.slug : null,
          tab: this.tab,
          orden: this.orden,
          page: this.page
        }
      }).then(({ data }) => {
        this.products = data.products.data;
        this.lastPage = data.products.last_page;
        this.stores = data.stores;
        this.categories = data.categories;
        this.totals = data.totals;
        recommendations.hydrate(data.recommended);
      }).finally(() => {
        this.loading = false;
      });
    },
    setTab(tab) {
      if (this.tab === tab)
        return;
      this.tab = tab;
      this.categoria = null;
      this.reload(1);
    },
    toggleOrden() {
      this.orden = this.orden === "recomendados" ? null : "recomendados";
      this.reload(1);
    },
    compact: compactCount,
    toggleCategory(slug) {
      this.categoria = this.categoria === slug ? null : slug;
      this.reload(1);
    },
    clearFilters() {
      this.q = "";
      this.categoria = null;
      clearTimeout(this.searchTimer);
      this.reload(1);
    },
    goPage(n) {
      if (n < 1 || n > this.lastPage)
        return;
      this.reload(n);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openProduct(product) {
      this.modalProduct = product;
      this.pushDeepLink(product.id);
    },
    closeProduct() {
      this.modalProduct = null;
      this.pushDeepLink(null);
    },
    /** Mantiene ?p={id} en la URL para que el modal se pueda compartir. */
    pushDeepLink(id) {
      if (!window.history || !window.history.replaceState)
        return;
      const url = new URL(window.location.href);
      if (id)
        url.searchParams.set("p", id);
      else
        url.searchParams.delete("p");
      window.history.replaceState({}, "", url);
    },
    goHome() {
      window.location.href = `/${this.prefix}`;
    },
    goStore(store) {
      window.location.href = `/${this.prefix}/tienda/${store.slug}`;
    },
    openReport(target) {
      this.modalProduct = null;
      this.reportTarget = target;
    },
    share() {
      const url = this.store ? this.store.url : window.location.href;
      if (navigator.share) {
        navigator.share({ title: this.store ? this.store.name : this.settings.title, url }).catch(() => {
        });
        return;
      }
      const done = () => this.showToast("Enlace copiado — listo para pegar en WhatsApp");
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(done).catch(() => this.fallbackCopy(url, done));
      } else {
        this.fallbackCopy(url, done);
      }
    },
    fallbackCopy(text, done) {
      const input = document.createElement("input");
      input.value = text;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {
      }
      document.body.removeChild(input);
    },
    showToast(message, icon = "link") {
      this.toast = message;
      this.toastIcon = icon;
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toast = "";
      }, 2200);
    },
    onAddedToCart() {
      this.showToast("Agregado a tu pedido", "shopping-bag");
    },
    // -------------------------------------------------------------
    // La puerta de contacto (plan de seguridad, B1–B3)
    // -------------------------------------------------------------
    contactProduct(product) {
      this.modalProduct = null;
      this.openGate({ type: "product", store: product.store.slug, item_id: product.id });
    },
    /** Del drawer: un grupo del pedido → puerta con ítems y cantidades. */
    contactCart(group) {
      this.openGate({
        type: "cart",
        store: group.store.slug,
        items: group.items.map((it) => ({ id: it.id, qty: it.qty }))
      });
    },
    /**
     * Todo camino a WhatsApp pasa por aquí. Si el uso registrado ya cruzó
     * la mitad del límite del servidor, primero el aviso a pantalla
     * completa; el destino queda en espera hasta el «Entiendo».
     */
    openGate(target) {
      if (usage.shouldWarn()) {
        this.pendingGate = target;
        this.throttleWarn = true;
        return;
      }
      this.gateTarget = target;
    },
    warnContinue() {
      usage.acknowledge();
      this.throttleWarn = false;
      this.gateTarget = this.pendingGate;
      this.pendingGate = null;
    },
    warnCancel() {
      this.throttleWarn = false;
      this.pendingGate = null;
    },
    /** El comprador abrió WhatsApp desde el paso final del gate. */
    onGateOpened() {
      const target = this.gateTarget;
      this.gateTarget = null;
      if (target && target.type === "cart") {
        cart.removeStore(target.store);
        if (cart.count() === 0)
          this.cartOpen = false;
        this.showToast("Pedido enviado — abriendo WhatsApp…", "whatsapp");
        return;
      }
      this.showToast("Abriendo WhatsApp…", "whatsapp");
    }
  }
};
var _sfc_render = function render14() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt" }, [_c("header", { staticClass: "mkt-header" }, [_c("div", { staticClass: "mkt-header__inner" }, [_c("button", { staticClass: "mkt-header__brand", attrs: { "type": "button" }, on: { "click": _vm.goHome } }, [_c("img", { attrs: { "src": _vm.logo, "alt": "Búho" } }), _c("span", { staticClass: "mkt-header__titles" }, [_c("span", { staticClass: "mkt-header__title" }, [_vm._v(_vm._s(_vm.settings.title || "Marketplace"))]), _c("span", { staticClass: "mkt-header__sub" }, [_vm._v("by Búho")])])]), _vm.settings.community_name ? _c("div", { staticClass: "mkt-header__community" }, [_c("mkt-icon", { attrs: { "name": "map-pin", "size": 16 } }), _c("span", [_vm._v(_vm._s(_vm.settings.community_name))])], 1) : _vm._e()])]), _vm.gone ? _c("main", { staticClass: "mkt-notice" }, [_c("div", { staticClass: "mkt-notice__box" }, [_c("img", { attrs: { "src": _vm.logo, "alt": "" } }), _c("h1", [_vm._v("Esta tienda ya no está disponible")]), _c("p", [_vm._v(" El enlace que abriste pertenece a una tienda que ya no forma parte del marketplace. Pero hay más vecinos publicando sus productos. ")]), _c("button", { staticClass: "btn btn--primary", on: { "click": _vm.goHome } }, [_vm._v(" Ver el marketplace "), _c("span", { staticClass: "mkt-mono" }, [_vm._v("→")])])])]) : _c("main", { staticClass: "mkt__main" }, [_vm.store ? _c("mkt-store-header", { attrs: { "store": _vm.store }, on: { "home": _vm.goHome, "share": _vm.share, "report": function($event) {
    return _vm.openReport(_vm.store);
  }, "contact": function($event) {
    return _vm.openGate({ type: "store", store: _vm.store.slug });
  } } }) : _vm._e(), _c("section", { staticClass: "mkt-search-band", class: { "is-compact": !!_vm.store } }, [_c("div", { staticClass: "mkt__wrap" }, [!_vm.store && _vm.heroVisible ? _c("h1", { staticClass: "mkt-hero__title" }, [_vm._v(" " + _vm._s(_vm.settings.hero_title) + " "), _vm.settings.hero_highlight ? _c("em", [_vm._v(_vm._s(_vm.settings.hero_highlight))]) : _vm._e()]) : _vm._e(), _c("mkt-search", { attrs: { "prefix": _vm.prefix }, on: { "pick-product": _vm.openProduct, "pick-store": _vm.goStore }, model: { value: _vm.q, callback: function($$v) {
    _vm.q = $$v;
  }, expression: "q" } })], 1)]), _c("div", { staticClass: "mkt__wrap" }, [!_vm.store ? _c("div", { staticClass: "mkt-toolbar" }, [_c("div", { staticClass: "tabs-line", attrs: { "role": "tablist" } }, [_c("button", { staticClass: "tab-line", class: { "tab-line--active": _vm.tab === "productos" }, attrs: { "role": "tab" }, on: { "click": function($event) {
    return _vm.setTab("productos");
  } } }, [_vm._v(" Productos "), _c("span", { staticClass: "mkt-mono mkt-count" }, [_vm._v(_vm._s(_vm.totals.products))])]), _c("button", { staticClass: "tab-line", class: { "tab-line--active": _vm.tab === "tiendas" }, attrs: { "role": "tab" }, on: { "click": function($event) {
    return _vm.setTab("tiendas");
  } } }, [_vm._v(" Tiendas "), _c("span", { staticClass: "mkt-mono mkt-count" }, [_vm._v(_vm._s(_vm.totals.stores))])])]), _c("button", { staticClass: "tag mkt-sort", class: { "tag--active": _vm.orden === "recomendados" }, attrs: { "type": "button", "aria-pressed": _vm.orden === "recomendados" ? "true" : "false" }, on: { "click": _vm.toggleOrden } }, [_c("mkt-icon", { attrs: { "name": "heart", "size": 14 } }), _vm._v(" Más recomendados ")], 1)]) : _vm._e(), _vm.showCategories ? _c("div", { staticClass: "mkt-pills" }, _vm._l(_vm.categories, function(c) {
    return _c("button", { key: c.slug, staticClass: "tag", class: { "tag--active": _vm.categoria === c.slug }, attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.toggleCategory(c.slug);
    } } }, [_vm._v(" " + _vm._s(c.name) + " "), _vm.categoria === c.slug ? _c("mkt-icon", { attrs: { "name": "x", "size": 14 } }) : _vm._e()], 1);
  }), 0) : _vm._e(), _vm.chips.length ? _c("div", { staticClass: "mkt-chips" }, [_vm._l(_vm.chips, function(chip) {
    return _c("span", { key: chip.key, staticClass: "mkt-chip" }, [_vm._v(" " + _vm._s(chip.label) + " "), _c("button", { attrs: { "type": "button", "aria-label": "Quitar filtro" }, on: { "click": function($event) {
      return chip.remove();
    } } }, [_c("mkt-icon", { attrs: { "name": "x", "size": 13 } })], 1)]);
  }), _c("button", { staticClass: "mkt-chips__clear", attrs: { "type": "button" }, on: { "click": _vm.clearFilters } }, [_vm._v("Limpiar todo")])], 2) : _vm._e(), _vm.loading ? _c("div", { staticClass: "mkt-grid" }, _vm._l(8, function(n) {
    return _c("div", { key: n, staticClass: "mkt-skeleton" }, [_c("div", { staticClass: "mkt-skeleton__media" }), _vm._m(0, true)]);
  }), 0) : [_vm.isEmptyMarket ? _c("div", { staticClass: "empty mkt-empty" }, [_c("mkt-icon", { attrs: { "name": "building-store", "size": 40 } }), _c("h2", [_vm._v("Las tiendas están en camino")]), _c("p", [_vm._v(" Los negocios"), _vm.settings.community_name ? [_vm._v(" de " + _vm._s(_vm.settings.community_name))] : _vm._e(), _vm._v(" ya están preparando sus catálogos. Vuelve pronto para descubrir lo que venden tus vecinos. ")], 2)], 1) : _vm.noResults ? _c("div", { staticClass: "empty mkt-empty" }, [_c("mkt-icon", { attrs: { "name": "zoom-question", "size": 40 } }), _vm.q ? _c("h2", [_vm._v("No encontramos nada para «" + _vm._s(_vm.q) + "»")]) : _c("h2", [_vm._v("No hay productos con estos filtros")]), _c("p", [_vm._v("Prueba con otra palabra o revisa las categorías.")]), _c("button", { staticClass: "btn btn--secondary btn--sm", on: { "click": _vm.clearFilters } }, [_vm._v("Limpiar búsqueda")])], 1) : [_vm.showProducts ? _c("div", { staticClass: "mkt-grid", attrs: { "role": "list" } }, _vm._l(_vm.products, function(p) {
    return _c("mkt-product-card", { key: p.id, attrs: { "product": p, "prefix": _vm.prefix, "currency": _vm.settings.currency_symbol }, on: { "open": _vm.openProduct, "open-store": _vm.goStore, "added": _vm.onAddedToCart, "contact": _vm.contactProduct } });
  }), 1) : _vm._e(), _vm.showProducts && _vm.lastPage > 1 ? _c("nav", { staticClass: "mkt-pager", attrs: { "aria-label": "Paginación" } }, [_c("button", { staticClass: "btn btn--secondary btn--sm", attrs: { "disabled": _vm.page === 1, "aria-label": "Página anterior" }, on: { "click": function($event) {
    return _vm.goPage(_vm.page - 1);
  } } }, [_c("mkt-icon", { attrs: { "name": "chevron-left", "size": 16 } })], 1), _vm._l(_vm.pageNumbers, function(n) {
    return _c("button", { key: n, staticClass: "tag", class: { "tag--active": n === _vm.page }, on: { "click": function($event) {
      return _vm.goPage(n);
    } } }, [_c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(n))])]);
  }), _c("button", { staticClass: "btn btn--secondary btn--sm", attrs: { "disabled": _vm.page === _vm.lastPage, "aria-label": "Página siguiente" }, on: { "click": function($event) {
    return _vm.goPage(_vm.page + 1);
  } } }, [_c("mkt-icon", { attrs: { "name": "chevron-right", "size": 16 } })], 1)], 2) : _vm._e(), _vm.showStores ? _c("div", { staticClass: "mkt-grid mkt-grid--stores", attrs: { "role": "list" } }, _vm._l(_vm.stores, function(s) {
    return _c("button", { key: s.slug, staticClass: "mkt-store-card", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.goStore(s);
    } } }, [_c("span", { staticClass: "mkt-store-card__logo" }, [s.logo_url ? _c("img", { attrs: { "src": s.logo_url, "alt": s.name } }) : _c("span", { staticClass: "avatar avatar--lg avatar--navy" }, [_vm._v(_vm._s(s.initials))])]), _c("span", { staticClass: "mkt-store-card__body" }, [_c("span", { staticClass: "mkt-store-card__head" }, [_c("span", { staticClass: "mkt-store-card__name" }, [_vm._v(_vm._s(s.name))]), s.is_new ? _c("span", { staticClass: "mkt-new" }, [_vm._v("Nuevo")]) : _vm._e()]), _c("span", { staticClass: "mkt-store-card__meta" }, [_c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(s.items_count))]), _vm._v(" productos "), s.main_category ? [_vm._v(" · " + _vm._s(s.main_category))] : _vm._e()], 2)]), s.recommendations_count ? _c("span", { staticClass: "mkt-store-card__reco", attrs: { "title": s.recommendations_count + " recomendaciones" } }, [_c("mkt-icon", { attrs: { "name": "heart", "size": 14 } }), _c("span", { staticClass: "mkt-mono" }, [_vm._v(_vm._s(_vm.compact(s.recommendations_count)))])], 1) : _vm._e(), _c("mkt-icon", { attrs: { "name": "chevron-right", "size": 18 } })], 1);
  }), 0) : _vm._e()]]], 2)], 1), _c("footer", { staticClass: "mkt-footer" }, [_c("div", { staticClass: "mkt-footer__inner" }, [_c("div", { staticClass: "mkt-footer__brand" }, [_c("img", { attrs: { "src": _vm.logo, "alt": "" } }), _c("span", [_vm._v(" " + _vm._s(_vm.settings.title || "Marketplace") + " · by Búho"), _vm.settings.community_name ? [_vm._v(" — " + _vm._s(_vm.settings.community_name))] : _vm._e()], 2)]), _c("div", { staticClass: "mkt-footer__links" }, [_vm.termsUrl ? _c("a", { staticClass: "link link--muted", attrs: { "href": _vm.termsUrl } }, [_vm._v("Términos y condiciones")]) : _vm._e()])])]), _vm.modalProduct ? _c("mkt-product-modal", { attrs: { "product": _vm.modalProduct, "prefix": _vm.prefix, "currency": _vm.settings.currency_symbol }, on: { "close": _vm.closeProduct, "open-store": _vm.goStore, "report": _vm.openReport, "added": _vm.onAddedToCart, "contact": _vm.contactProduct } }) : _vm._e(), _vm.reportTarget ? _c("mkt-report-modal", { attrs: { "target": _vm.reportTarget, "reasons": _vm.settings.report_reasons || [], "prefix": _vm.prefix }, on: { "close": function($event) {
    _vm.reportTarget = null;
  } } }) : _vm._e(), _vm.cartCount > 0 && !_vm.cartOpen ? _c("mkt-cart-fab", { on: { "open": function($event) {
    _vm.cartOpen = true;
  } } }) : _vm._e(), _vm.cartOpen ? _c("mkt-cart-drawer", { on: { "close": function($event) {
    _vm.cartOpen = false;
  }, "contact": _vm.contactCart } }) : _vm._e(), _vm.gateTarget ? _c("mkt-contact-gate", { attrs: { "target": _vm.gateTarget, "prefix": _vm.prefix }, on: { "close": function($event) {
    _vm.gateTarget = null;
  }, "opened": _vm.onGateOpened } }) : _vm._e(), _vm.throttleWarn ? _c("mkt-throttle-warn", { on: { "continue": _vm.warnContinue, "cancel": _vm.warnCancel } }) : _vm._e(), !_vm.gone ? _c("mkt-cookie-bar", { attrs: { "terms-url": _vm.termsUrl, "arco-email": _vm.settings.arco_email || "" } }) : _vm._e(), _vm.toast ? _c("div", { staticClass: "mkt-toast" }, [_c("mkt-icon", { attrs: { "name": _vm.toastIcon, "size": 16 } }), _vm._v(" " + _vm._s(_vm.toast) + " ")], 1) : _vm._e()], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-skeleton__body" }, [_c("span", { staticClass: "mkt-skeleton__line", staticStyle: { "width": "90%" } }), _c("span", { staticClass: "mkt-skeleton__line", staticStyle: { "width": "60%" } })]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "567a5a80",
  null,
  null
);
const Marketplace = __component__.exports;
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";
const token = document.head.querySelector('meta[name="csrf-token"]');
if (token) {
  axios.defaults.headers.common["X-CSRF-TOKEN"] = token.content;
}
Vue.prototype.$http = axios;
Vue.config.productionTip = false;
const el = document.getElementById("marketplace-app");
if (el) {
  new Vue({
    el,
    render: (h) => h(Marketplace)
  });
}
