// "Asignar moneda global a los items" en ventas y preventa: el producto entra en la
// moneda del documento con sus precios de catálogo convertidos por el tipo de cambio.
export const itemDocumentCurrency = {
    methods: {
        currencySymbol(currencyTypeId) {
            const currency = _.find(this.currencyTypes || [], {id: currencyTypeId})
            if (currency) return currency.symbol
            return currencyTypeId === 'PEN' ? 'S/' : (currencyTypeId === 'USD' ? '$' : (currencyTypeId || ''))
        },
        lastSalePriceText(price, currencyTypeId) {
            const amount = parseFloat(price)
            if (isNaN(amount)) return ''
            const from = currencyTypeId || this.currencyTypeIdActive
            const to = this.currencyTypeIdActive
            let text = `${this.currencySymbol(from)} ${amount.toFixed(2)}`.trim()
            const rate = parseFloat(this.exchangeRateSale) || 0
            if (from && to && from !== to && rate > 0) {
                const converted = from === 'PEN' ? amount / rate : amount * rate
                text += ` (≈ ${this.currencySymbol(to)} ${converted.toFixed(2)})`
            }
            return text
        },
        itemInDocumentCurrency(item) {
            const from = item ? item.currency_type_id : null
            const to = this.currencyTypeIdActive
            const rate = parseFloat(this.exchangeRateSale) || 0
            if (!from || !to || from === to || rate <= 0) return item

            const factor = from === 'PEN' ? 1 / rate : rate
            const convert = value => {
                const number = parseFloat(value)
                return isNaN(number) ? value : _.round(number * factor, 4)
            }
            const currency = _.find(this.currencyTypes || [], {id: to})

            return {
                ...item,
                currency_type_id: to,
                currency_type_symbol: currency ? currency.symbol : (to === 'PEN' ? 'S/' : '$'),
                sale_unit_price: convert(item.sale_unit_price),
                purchase_unit_price: convert(item.purchase_unit_price),
                item_unit_types: (item.item_unit_types || []).map(unit => ({
                    ...unit,
                    price1: convert(unit.price1),
                    price2: convert(unit.price2),
                    price3: convert(unit.price3),
                    prices: (unit.prices || []).map(price => ({...price, price: convert(price.price)})),
                })),
            }
        },
    },
}
