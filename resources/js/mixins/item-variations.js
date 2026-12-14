export const itemVariations = {
    data() {
        return {
            expanded_parent_ids: [],
        }
    },
    methods: {
        toggleExpandVariations(option) {
            const index = this.expanded_parent_ids.indexOf(option.id)
            if (index === -1) {
                this.expanded_parent_ids.push(option.id)
            } else {
                this.expanded_parent_ids.splice(index, 1)
            }
        },
        variationsTotalStock(option) {
            return (option.variations || []).reduce((total, variation) => total + parseFloat(variation.stock || 0), 0)
        },
        variationGroups(option) {
            const groups = []
            const index = {}

            ;(option.variations || []).forEach(variation => {
                const attributes = variation.variation_attributes || []
                const color_attribute = attributes.find(attribute => attribute.color)
                const key = color_attribute ? `color-${color_attribute.value}` : 'sin-color'

                if (!index[key]) {
                    index[key] = {
                        key,
                        name: color_attribute ? color_attribute.value : null,
                        color: color_attribute ? color_attribute.color : null,
                        stock: 0,
                        variations: [],
                    }
                    groups.push(index[key])
                }

                index[key].stock += parseFloat(variation.stock || 0)
                index[key].variations.push({
                    ...variation,
                    rest_attributes: attributes.filter(attribute => attribute !== color_attribute),
                })
            })

            return groups
        },
        formatVariationStock(stock) {
            const value = parseFloat(stock || 0)
            return Number.isInteger(value) ? `${value}` : `${parseFloat(value.toFixed(2))}`
        },
        variationStockClass(variation) {
            const stock = parseFloat(variation.stock || 0)
            if (stock <= 0) return 'text-danger'
            const stock_min = parseFloat(variation.stock_min || 0)
            return stock <= stock_min ? 'text-warning' : 'text-success'
        },
        async selectVariation(variation) {
            this.loading_search = true
            try {
                const response = await this.$http.get(`/${this.resource}/search/item/${variation.id}`)
                const full_item = (response.data.items || [])[0]
                if (!full_item) {
                    return this.$message.error('No se pudo cargar la variación seleccionada')
                }
                if (!this.items.find(row => row.id === full_item.id)) {
                    this.items.push(full_item)
                }
                this.form.item_id = full_item.id
                if (this.$refs.selectSearchNormal) {
                    this.$refs.selectSearchNormal.blur()
                }
                await this.changeItem()
            } finally {
                this.loading_search = false
            }
        },
        expandParentItem(item) {
            if (!item || !(item.variations_count > 0)) {
                return false
            }

            this.form.item_id = null
            if (this.showDialog && !this.search_item_by_barcode) {
                if (!this.expanded_parent_ids.includes(item.id)) {
                    this.expanded_parent_ids.push(item.id)
                }
                this.$nextTick(() => {
                    if (this.$refs.selectSearchNormal) {
                        this.$refs.selectSearchNormal.visible = true
                    }
                })
            } else {
                this.$message.warning('Este producto tiene variaciones: selecciona una variación específica')
            }

            return true
        },
    },
}
