import { b as debounce } from "./vue-clipboard-4d1accef.js";
const SEARCH_DEBOUNCE_MS = 400;
const searchDebounce = {
  beforeDestroy() {
    Object.values(this.$_searchDebouncers || {}).forEach((fn) => fn.cancel());
  },
  methods: {
    searchDebounced(method, ...args) {
      if (!this.$_searchDebouncers) {
        this.$_searchDebouncers = {};
      }
      if (!this.$_searchDebouncers[method]) {
        this.$_searchDebouncers[method] = debounce(
          (...call_args) => this[method](...call_args),
          SEARCH_DEBOUNCE_MS
        );
      }
      this.$_searchDebouncers[method](...args);
    },
    /**
     * Ejecuta ya la búsqueda pendiente y devuelve su resultado (la promesa si
     * el método es async). Para Enter con lector de códigos: el lector escribe
     * y manda Enter enseguida, antes de que se cumpla la espera.
     */
    flushSearch(method) {
      const fn = (this.$_searchDebouncers || {})[method];
      return fn ? fn.flush() : void 0;
    }
  }
};
export {
  searchDebounce as s
};
