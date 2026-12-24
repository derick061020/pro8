import { calculateRowItem } from '../helpers/functions'

// Descuento por puntos
// Usado en:
// pos/partials/payment.vue
// sale_notes/form.vue
// documents/invoice_generate.vue
//
// El descuento viaja en cada fila como un descuento "00" (afecta la base imponible) marcado con
// from_points, y los puntos de la fila en item.points_redeemed. Los puntos se canjean sobre el
// total y se reparten entre las filas onerosas (todos los productos) con una sola conversión,
// la de configuración. El backend (PointSystemService) recalcula y valida todo.

// afectaciones onerosas: las gratuitas no admiten descuento
const DISCOUNTABLE_AFFECTATIONS = ['10', '20', '30', '40']

export function pointsDiscountEnabled(configuration) {
    return !!(configuration
        && configuration.enabled_point_system
        && Number(configuration.points_discount_points) > 0
        && Number(configuration.points_discount_amount) > 0)
}

/**
 * Puntos ganados por un total en soles: siempre hacia abajo.
 */
export function earnedPoints(total_pen, configuration) {
    if (!configuration || !configuration.enabled_point_system) return 0
    // hotel: los puntos se ganan solo por la estadía (check-in), no en ventas
    if (configuration.points_only_checkin) return 0

    const sale_amount = Number(configuration.point_system_sale_amount)
    const quantity = Number(configuration.quantity_of_points)
    if (sale_amount <= 0 || quantity <= 0 || total_pen <= 0) return 0

    return Math.floor(_.round((total_pen / sale_amount) * quantity, 6))
}

/**
 * Soles que vale un punto según la configuración.
 */
export function pointValue(configuration) {
    const points = Number(configuration.points_discount_points)

    return points > 0 ? Number(configuration.points_discount_amount) / points : 0
}

export function isVariousCustomer(customer) {
    return !customer
        || (String(customer.identity_document_type_id) === '0' && String(customer.number) === '99999999')
}

export function isPointsEligibleRow(row) {
    return !!(row && row.item
        && !row.item.exchanged_for_points
        && DISCOUNTABLE_AFFECTATIONS.includes(row.affectation_igv_type_id))
}

/**
 * Descuento por puntos de una fila, con IGV, en la moneda del documento.
 */
export function rowPointsDiscount(row) {
    if (!row || !row.discounts) return 0

    const factor = row.affectation_igv_type_id === '10' ? 1 + Number(row.percentage_igv || 18) / 100 : 1

    return _.round(_.sumBy(row.discounts.filter(d => d.from_points), d => {
        return Number(d.amount_without_rounded || d.amount || 0) * factor
    }), 2)
}

/**
 * Total de la fila sin el descuento por puntos (con IGV, moneda del documento).
 */
export function rowGrossWithoutPoints(row) {
    const total = Number(row.total_without_rounding || row.total || 0)

    return _.round(total + rowPointsDiscount(row), 2)
}

// lo mínimo que queda por cobrar en cada fila: una línea onerosa en 0 no se puede emitir
export const MIN_ROW_TOTAL = 0.01

/**
 * Descuento por puntos máximo de una fila: nunca el 100% de su valor.
 */
export function rowMaxPointsDiscount(row) {
    return Math.max(0, _.round(rowGrossWithoutPoints(row) - MIN_ROW_TOTAL, 2))
}

export function rowRedeemedPoints(row) {
    return row && row.item ? Number(row.item.points_redeemed || 0) : 0
}

export function totalRedeemedPoints(items) {
    return _.sumBy(items || [], row => rowRedeemedPoints(row))
}

export const pointsDiscountFunctions = {
    methods: {
        /**
         * Lleva un monto en soles a la moneda del documento.
         */
        pointsAmountInCurrency(amount_pen) {
            if (this.form.currency_type_id === 'PEN') return _.round(amount_pen, 2)

            const rate = Number(this.form.exchange_rate_sale) || 1

            return _.round(amount_pen / rate, 2)
        },
        /**
         * Deja en las filas el descuento que corresponde a `points_by_index` (puntos enteros por
         * índice de fila). Quita el descuento por puntos anterior de todas las filas.
         */
        applyPointsToRows(points_by_index, configuration, percentage_igv) {
            this.form.items = this.form.items.map((row, index) => {
                const points = isPointsEligibleRow(row) ? Math.floor(Number(points_by_index[index] || 0)) : 0
                const had_points = rowRedeemedPoints(row) > 0 || (row.discounts || []).some(d => d.from_points)

                if (!points && !had_points) return row

                const discounts = (row.discounts || []).filter(d => !d.from_points)
                const item = Object.assign({}, row.item, { points_redeemed: null, points_discount: null })

                if (points > 0) {
                    const amount_pen = _.round(points * pointValue(configuration), 2)
                    const amount = this.pointsAmountInCurrency(amount_pen)
                    // se guarda neto, igual que los demás descuentos que afectan la base
                    const net = row.affectation_igv_type_id === '10' ? amount / (1 + percentage_igv) : amount

                    discounts.push({
                        discount_type_id: '00',
                        discount_type: { id: '00', base: true, active: true, description: 'Descuentos que afectan la base imponible del IGV/IVAP' },
                        description: 'Descuento por puntos',
                        percentage: 0,
                        factor: 0,
                        amount: _.round(net, 2),
                        amount_without_rounded: net,
                        base: 0,
                        is_amount: true,
                        use_input_amount: true,
                        from_points: true,
                    })
                    item.points_redeemed = points
                    item.points_discount = amount_pen
                }

                const new_row = calculateRowItem(
                    Object.assign({}, row, { item, discounts }),
                    this.form.currency_type_id,
                    this.form.exchange_rate_sale,
                    percentage_igv
                )

                // conserva los campos propios de la fila que calculateRowItem no reconstruye
                return Object.assign({}, row, new_row)
            })
        },
        /**
         * Reparte `points` entre las filas habilitadas en proporción a su valor, sin pasar del
         * valor de cada fila. Devuelve los puntos por índice.
         */
        distributeGlobalPoints(points, configuration) {
            const by_index = this.form.items.map(() => 0)
            const rows = this.form.items
                .map((row, index) => ({ index, row, gross: rowGrossWithoutPoints(row) }))
                .filter(r => isPointsEligibleRow(r.row) && rowMaxPointsDiscount(r.row) > 0)

            if (!rows.length || points <= 0) return by_index

            const value = pointValue(configuration)
            const total_gross = _.sumBy(rows, 'gross')
            const max_of = r => Math.floor(_.round(rowMaxPointsDiscount(r.row) / this.pointsAmountInCurrency(value), 6))

            let assigned = 0
            rows.forEach(r => {
                const share = Math.min(Math.floor(points * r.gross / total_gross), max_of(r))
                by_index[r.index] = share
                assigned += share
            })

            // lo que sobra del redondeo va a las filas que aún tienen espacio
            let left = points - assigned
            for (const r of rows) {
                if (left <= 0) break
                const room = max_of(r) - by_index[r.index]
                const add = Math.min(room, left)
                by_index[r.index] += add
                left -= add
            }

            return by_index
        },
        /**
         * Máximo de puntos canjeables: saldo, valor de las filas habilitadas y tope % de la venta.
         */
        maxRedeemablePoints(balance, configuration) {
            const value = this.pointsAmountInCurrency(pointValue(configuration))
            if (value <= 0) return 0

            const eligible_gross = _.sumBy(this.form.items.filter(isPointsEligibleRow), rowMaxPointsDiscount)
            const sale_gross = Number(this.form.total || 0) + _.sumBy(this.form.items, rowPointsDiscount)
            const max_percent = Number(configuration.points_discount_max_percent || 100)
            const max_amount = Math.min(eligible_gross, sale_gross * max_percent / 100)

            return Math.max(0, Math.min(Math.floor(Number(balance || 0)), Math.floor(_.round(max_amount / value, 6))))
        },
        /**
         * Validación antes de guardar (el backend vuelve a validar).
         */
        validatePointsDiscount(balance, configuration) {
            const points = totalRedeemedPoints(this.form.items)
            if (points <= 0) return { success: true }

            if (!pointsDiscountEnabled(configuration)) {
                return { success: false, message: 'El descuento por puntos no está habilitado' }
            }

            if (points > Number(balance || 0)) {
                return { success: false, message: `El cliente solo tiene ${balance} puntos disponibles` }
            }

            if (points < Number(configuration.points_discount_minimum || 0)) {
                return { success: false, message: `Se necesitan al menos ${configuration.points_discount_minimum} puntos para canjear` }
            }

            const sale_gross = Number(this.form.total || 0) + _.sumBy(this.form.items, rowPointsDiscount)
            const max_percent = Number(configuration.points_discount_max_percent || 100)
            if (max_percent < 100 && _.sumBy(this.form.items, rowPointsDiscount) > _.round(sale_gross * max_percent / 100, 2) + 0.01) {
                return { success: false, message: `El descuento por puntos no puede superar el ${max_percent}% del total` }
            }

            return { success: true }
        },
    }
}
