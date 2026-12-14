/**
 * Búsqueda remota de productos en los modales de item (el-select remote).
 *
 * Llama a GET /{resource}/search-items, que en el backend resuelve ItemSearchService
 * (palabras en cualquier orden, código de barras, serie, ocultos, límite). Reemplaza las copias
 * de searchRemoteItems/filterItems que tenía cada modal.
 *
 * El componente debe tener: resource, items, all_items, loading_search y, si usa lector,
 * search_item_by_barcode. Puede sobrescribir:
 *  - itemSearchParams(input): parámetros extra de su pantalla
 *  - afterItemSearch(input): qué hacer con el resultado (por defecto, los métodos
 *    enabledSearchItemsBarcode / enabledSearchItemBySeries del propio componente)
 */
export const itemRemoteSearch = {
    data() {
        return {
            // descarta respuestas viejas si el usuario sigue escribiendo
            item_search_request_id: 0,
        }
    },
    methods: {
        itemSearchMinLength() {
            return 3
        },
        itemSearchParams(input) {
            return {
                input: input,
                search_by_barcode: this.search_item_by_barcode ? 1 : 0,
            }
        },
        afterItemSearch(input) {
            if (typeof this.enabledSearchItemsBarcode === 'function') this.enabledSearchItemsBarcode(input)
            if (typeof this.enabledSearchItemBySeries === 'function') this.enabledSearchItemBySeries(input)
        },
        async searchRemoteItems(input) {
            input = input || ''
            if (Object.prototype.hasOwnProperty.call(this.$data, 'itemSearchTerm')) {
                this.itemSearchTerm = input
            }

            if (input.length < this.itemSearchMinLength()) {
                await this.filterItems()
                return
            }

            const request_id = ++this.item_search_request_id
            this.loading_search = true

            try {
                const response = await this.$http.get(`/${this.resource}/search-items/`, {
                    params: this.itemSearchParams(input),
                })
                if (request_id !== this.item_search_request_id) return

                this.items = response.data.items
                this.afterItemSearch(input)
                if (this.items.length == 0) {
                    this.filterItems()
                }
            } finally {
                if (request_id === this.item_search_request_id) {
                    this.loading_search = false
                }
            }
        },
        filterItems() {
            this.items = this.all_items
        },
    },
}
