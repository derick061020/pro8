import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const TablerIconPicker_vue_vue_type_style_index_0_scoped_4b651afa_lang = "";
const CATALOG_URL = "/json/tabler-icons.json";
const MAX_RENDERED = 240;
const ES_EN = {
  agenda: "calendar",
  alerta: "alert",
  ambulancia: "ambulance",
  avion: "plane",
  aviso: "alert bell",
  ayuda: "help question",
  banco: "bank",
  bandera: "flag",
  bicicleta: "bike",
  bolsa: "bag shopping",
  boleta: "receipt",
  buscar: "search",
  caja: "box package",
  calendario: "calendar",
  calidad: "award certificate",
  camara: "camera",
  camion: "truck",
  campana: "bell",
  candado: "lock",
  carrito: "shopping-cart cart",
  casa: "home house",
  celular: "mobile phone",
  certificado: "certificate",
  chat: "message",
  cliente: "user",
  cohete: "rocket",
  comentario: "message",
  comprobante: "receipt",
  contacto: "address",
  corazon: "heart",
  correo: "mail",
  cupon: "ticket discount",
  delivery: "truck-delivery",
  descarga: "download",
  descuento: "discount percentage",
  devolucion: "return refresh rotate",
  direccion: "map-pin",
  dinero: "cash coin currency",
  efectivo: "cash",
  entrega: "truck-delivery package",
  envio: "truck package send",
  escudo: "shield",
  estrella: "star",
  etiqueta: "tag",
  factura: "invoice receipt",
  fuego: "flame",
  garantia: "shield certificate award",
  gratis: "gift",
  huella: "fingerprint",
  likes: "thumb-up",
  llave: "key",
  mapa: "map",
  medalla: "medal award",
  mensaje: "message",
  moneda: "coin currency",
  mundo: "world globe",
  musica: "music",
  oferta: "discount tag",
  pago: "credit-card cash payment",
  paquete: "package box",
  pedido: "shopping-cart order",
  precio: "tag price",
  premio: "award trophy",
  proteccion: "shield lock",
  rapido: "bolt rocket",
  recibo: "receipt",
  regalo: "gift",
  reloj: "clock",
  reembolso: "return cash refresh",
  seguridad: "shield lock security",
  seguro: "shield lock",
  soles: "currency-sol",
  soporte: "headset help",
  tarjeta: "credit-card",
  telefono: "phone",
  tienda: "store shop",
  tiempo: "clock",
  ubicacion: "map-pin",
  usuario: "user",
  verificado: "check verified",
  video: "video movie",
  whatsapp: "whatsapp"
};
const TOKEN_DECAY = 0.85;
const SCORE = {
  exactName: 100,
  nameSegment: 60,
  namePrefix: 40,
  nameIncludes: 25,
  exactTag: 15,
  tagIncludes: 6,
  category: 2
};
function scoreToken(icon, token, weight) {
  let base = 0;
  if (icon.n === token) {
    base = SCORE.exactName;
  } else if (icon.segments.indexOf(token) !== -1) {
    base = SCORE.nameSegment;
  } else if (icon.n.indexOf(token) === 0) {
    base = SCORE.namePrefix;
  } else if (icon.n.indexOf(token) !== -1) {
    base = SCORE.nameIncludes;
  } else if (icon.tagList.indexOf(token) !== -1) {
    base = SCORE.exactTag;
  } else if (icon.t.indexOf(token) !== -1) {
    base = SCORE.tagIncludes;
  } else if (icon.cl.indexOf(token) !== -1) {
    base = SCORE.category;
  }
  return base * weight;
}
function scoreWord(icon, tokens) {
  let best = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const value = scoreToken(icon, tokens[i], Math.pow(TOKEN_DECAY, i));
    if (value > best) {
      best = value;
    }
  }
  return best;
}
const LEGACY = {
  shield: '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/>',
  refresh: '<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>',
  truck: '<path d="M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5"/>',
  lock: '<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M8 11v-4a4 4 0 1 1 8 0v4"/>',
  check: '<path d="M5 12l5 5l10 -10"/>'
};
let catalogPromise = null;
function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(CATALOG_URL, { headers: { Accept: "application/json" } }).then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    }).then((payload) => (Array.isArray(payload.icons) ? payload.icons : []).map((icon) => ({
      ...icon,
      segments: icon.n.split("-"),
      tagList: icon.t ? icon.t.split(" ") : [],
      cl: (icon.c || "").toLowerCase()
    }))).catch((err) => {
      catalogPromise = null;
      throw err;
    });
  }
  return catalogPromise;
}
const stripAccents = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const _sfc_main = {
  name: "TablerIconPicker",
  props: {
    icon: {
      type: String,
      default: ""
    },
    svg: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      error: "",
      query: "",
      debouncedQuery: "",
      category: "",
      icons: [],
      debounceTimer: null
    };
  },
  computed: {
    previewSvg() {
      if (this.svg) {
        return this.svg;
      }
      const match = this.icons.find((item) => item.n === this.icon);
      return match ? match.s : LEGACY[this.icon] || "";
    },
    categories() {
      return [...new Set(this.icons.map((item) => item.c).filter(Boolean))].sort();
    },
    searchTerms() {
      const raw = stripAccents(this.debouncedQuery.toLowerCase()).trim();
      if (!raw) {
        return [];
      }
      return raw.split(/\s+/).filter(Boolean).map((word) => ES_EN[word] ? [word].concat(ES_EN[word].split(" ")) : [word]);
    },
    results() {
      let list = this.icons;
      if (this.category) {
        list = list.filter((item) => item.c === this.category);
      }
      const words = this.searchTerms;
      if (!words.length) {
        return list;
      }
      const scored = [];
      for (let i = 0; i < list.length; i += 1) {
        const icon = list[i];
        let total = 0;
        let matched = 0;
        for (let w = 0; w < words.length; w += 1) {
          const value = scoreWord(icon, words[w]);
          if (value > 0) {
            matched += 1;
            total += value;
          }
        }
        if (matched > 0) {
          scored.push({ icon, total, matched });
        }
      }
      scored.sort((a, b) => b.total - a.total || b.matched - a.matched || a.icon.n.length - b.icon.n.length || a.icon.n.localeCompare(b.icon.n));
      return scored.map((entry) => entry.icon);
    },
    visibleResults() {
      return this.results.slice(0, MAX_RENDERED);
    }
  },
  watch: {
    query(value) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.debouncedQuery = value || "";
      }, 150);
    }
  },
  beforeDestroy() {
    clearTimeout(this.debounceTimer);
  },
  methods: {
    open() {
      this.visible = true;
      this.fetchIcons();
    },
    onOpened() {
      const input = this.$refs.search;
      if (input && typeof input.focus === "function") {
        input.focus();
      }
    },
    fetchIcons() {
      if (this.icons.length || this.loading) {
        return;
      }
      this.loading = true;
      this.error = "";
      loadCatalog().then((icons) => {
        this.icons = icons;
      }).catch(() => {
        this.error = "No se pudo cargar el catálogo de íconos. Recarga la página e inténtalo de nuevo.";
      }).finally(() => {
        this.loading = false;
      });
    },
    wrap(inner) {
      if (!inner) {
        return "";
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
    },
    choose(item) {
      this.$emit("select", { icon: item.n, svg: item.s });
      this.visible = false;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "tabler-icon-picker el-input--small" }, [_c("button", { staticClass: "tip-trigger el-input__inner", class: { "is-empty": !_vm.icon }, attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.open.apply(null, arguments);
  } } }, [_c("span", { staticClass: "tip-trigger__icon", domProps: { "innerHTML": _vm._s(_vm.wrap(_vm.previewSvg)) } }), _c("span", { staticClass: "tip-trigger__label" }, [_vm._v(_vm._s(_vm.icon || "Elegir ícono"))]), _c("i", { staticClass: "el-icon-arrow-down tip-trigger__caret" })]), _c("el-dialog", { attrs: { "title": "Elegir ícono", "visible": _vm.visible, "width": "760px", "append-to-body": "", "custom-class": "tip-dialog" }, on: { "update:visible": function($event) {
    _vm.visible = $event;
  }, "opened": _vm.onOpened } }, [_c("div", { staticClass: "row mb-3 mt-2" }, [_c("div", { staticClass: "col-md-7" }, [_c("el-input", { ref: "search", attrs: { "clearable": "", "placeholder": "Buscar: escudo, envío, candado, pago, garantía…", "prefix-icon": "el-icon-search" }, model: { value: _vm.query, callback: function($$v) {
    _vm.query = $$v;
  }, expression: "query" } })], 1), _c("div", { staticClass: "col-md-5 mt-2 mt-md-0" }, [_c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Todas las categorías", "clearable": "" }, model: { value: _vm.category, callback: function($$v) {
    _vm.category = $$v;
  }, expression: "category" } }, _vm._l(_vm.categories, function(cat) {
    return _c("el-option", { key: cat, attrs: { "label": cat, "value": cat } });
  }), 1)], 1)]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "tip-body", attrs: { "element-loading-text": "Cargando íconos…" } }, [_vm.error ? _c("p", { staticClass: "text-danger mb-0 py-4 text-center" }, [_vm._v(" " + _vm._s(_vm.error) + " ")]) : !_vm.loading && !_vm.results.length ? _c("p", { staticClass: "text-muted mb-0 py-4 text-center" }, [_vm._v(" No se encontraron íconos para “" + _vm._s(_vm.query) + "”. ")]) : _c("div", { staticClass: "tip-grid" }, _vm._l(_vm.visibleResults, function(item) {
    return _c("button", { key: item.n, staticClass: "tip-cell", class: { "is-active": item.n === _vm.icon }, attrs: { "type": "button", "title": item.n }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.choose(item);
    } } }, [_c("span", { staticClass: "tip-cell__icon", domProps: { "innerHTML": _vm._s(_vm.wrap(item.s)) } }), _c("span", { staticClass: "tip-cell__name" }, [_vm._v(_vm._s(item.n))])]);
  }), 0)]), _c("div", { staticClass: "d-flex justify-content-between align-items-center", attrs: { "slot": "footer" }, slot: "footer" }, [_c("small", { staticClass: "text-muted" }, [!_vm.loading && !_vm.error ? [_vm._v(" Mostrando " + _vm._s(_vm.visibleResults.length) + " de " + _vm._s(_vm.results.length) + " íconos ")] : _vm._e()], 2), _c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visible = false;
  } } }, [_vm._v("Cerrar")])], 1)])], 1);
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "4b651afa",
  null,
  null
);
const TablerIconPicker = __component__.exports;
export {
  TablerIconPicker as T
};
