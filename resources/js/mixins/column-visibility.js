// Columnas visibles por usuario en /column-visibility/{module}; sin preferencia propia el servidor
// devuelve el valor por defecto del panel system (configuration/visibleColumns.vue).
// legacyKey: la clave de localStorage donde el listado guardaba antes, se migra una sola vez.
export const columnVisibility = (module, { prop = 'columns', legacyKey = null } = {}) => ({
    computed: {
        orderedColumns() {
            return Object.entries(this[prop])
                .map(([key, col], index) => ({ key, ...col, order: typeof col.order === 'number' ? col.order : index }))
                .sort((a, b) => a.order - b.order)
        },
    },
    methods: {
        saveColumnVisibility() {
            return this.$http.post(`/column-visibility/${module}`, { columns: this[prop] }).catch(() => {})
        },
        loadColumnVisibility() {
            const legacy = readLegacyColumns(legacyKey)
            if (legacy) {
                applyColumnVisibility(this[prop], legacy)
                return this.saveColumnVisibility().then(() => removeLegacyColumns(legacyKey))
            }
            return this.$http.get(`/column-visibility/${module}`).then(response => {
                const saved = response.data.success ? response.data.data : null
                if (saved) applyColumnVisibility(this[prop], saved)
            }).catch(() => {})
        },
    },
})

function applyColumnVisibility(columns, saved) {
    Object.keys(columns).forEach(key => {
        if (!saved[key]) return
        if (typeof saved[key].visible === 'boolean') columns[key].visible = saved[key].visible
        if (typeof saved[key].order === 'number') columns[key].order = saved[key].order
    })
}

function readLegacyColumns(key) {
    if (!key) return null
    try {
        const saved = JSON.parse(localStorage.getItem(key))
        return saved && typeof saved === 'object' ? saved : null
    } catch (e) {
        return null
    }
}

function removeLegacyColumns(key) {
    try {
        localStorage.removeItem(key)
    } catch (e) { /* */ }
}
