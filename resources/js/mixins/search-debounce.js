import debounce from 'lodash/debounce'

/**
 * Buscadores que consultan al servidor: la consulta sale cuando se deja de
 * escribir, no en cada tecla. Una tecla trabada o un lector de códigos lanzaba
 * cientos de peticiones por segundo y saturaba PHP-FPM (dpd.agatafac.com,
 * 11/12/2026).
 *
 * Uso en la plantilla, en lugar de @input="getRecords":
 *   @input="searchDebounced('getRecords', $event)"
 * Los argumentos se pasan tal cual al método al cumplirse la espera.
 */
export const SEARCH_DEBOUNCE_MS = 400

export const searchDebounce = {
    beforeDestroy() {
        Object.values(this.$_searchDebouncers || {}).forEach(fn => fn.cancel())
    },
    methods: {
        searchDebounced(method, ...args) {
            if (!this.$_searchDebouncers) {
                this.$_searchDebouncers = {}
            }
            if (!this.$_searchDebouncers[method]) {
                this.$_searchDebouncers[method] = debounce(
                    (...call_args) => this[method](...call_args),
                    SEARCH_DEBOUNCE_MS
                )
            }
            this.$_searchDebouncers[method](...args)
        },
        /**
         * Ejecuta ya la búsqueda pendiente y devuelve su resultado (la promesa si
         * el método es async). Para Enter con lector de códigos: el lector escribe
         * y manda Enter enseguida, antes de que se cumpla la espera.
         */
        flushSearch(method) {
            const fn = (this.$_searchDebouncers || {})[method]
            return fn ? fn.flush() : undefined
        },
    },
}

export default searchDebounce
