// Aplica "Cantidad de decimales para los precios" (configurations.decimal_quantity) a los montos de los listados
import { sharedGet } from '../helpers/shared-request'

export const decimalQuantity = {
    data() {
        return {
            decimal_quantity: 2,
        }
    },
    created() {
        this.loadDecimalQuantity()
    },
    methods: {
        loadDecimalQuantity() {
            // Primero la configuración que ya tiene la vista (prop del blade o
            // Vuex); solo si no está se pide el record completo.
            const local = this.getLocalDecimalQuantity()
            if (local) {
                this.decimal_quantity = local
                return
            }
            const http = this.$http || window.axios
            if (!http) return
            // El layout (configurations/visual.vue) pide el mismo record al cargar.
            sharedGet(http, '/configurations/record').then(response => {
                if (response.data && response.data.data && response.data.data.decimal_quantity) {
                    this.decimal_quantity = response.data.data.decimal_quantity
                }
            }).catch(() => {})
        },
        getLocalDecimalQuantity() {
            const sources = [
                this.configuration,
                this.$store && this.$store.state ? this.$store.state.config : null,
            ]
            for (const source of sources) {
                if (source && typeof source === 'object' && source.decimal_quantity) {
                    return source.decimal_quantity
                }
            }
            return null
        },
        formatDecimal(value) {
            if (value === undefined || value === null || value === '') return ''
            let cleanValue = value
            if (typeof cleanValue === 'string') {
                cleanValue = cleanValue.replace(/,/g, '').trim()
            }
            if (isNaN(Number(cleanValue))) return value
            return Number(cleanValue).toLocaleString('en-US', { minimumFractionDigits: this.decimal_quantity, maximumFractionDigits: this.decimal_quantity })
        },
        // Para montos que el backend ya envía con símbolo, ej. "S/ 10.500000"
        formatDecimalText(value) {
            if (value === undefined || value === null || value === '') return ''
            const match = String(value).match(/^(.*?)(-?[\d,]*\.?\d+)\s*$/)
            if (!match) return value
            return `${match[1]}${this.formatDecimal(match[2])}`
        },
    },
}
