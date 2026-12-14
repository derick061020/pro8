/**
 * Items de una nota de credito/debito sobre un comprobante con descuentos o cargos.
 *
 * SUNAT no define cac:AllowanceCharge en CreditNote ni DebitNote (Anexo I de la RS 245-2017 y
 * guias XML UBL 2.1 de notas): en el XML de la nota no se pueden informar descuentos ni cargos
 * por linea, ni descuentos globales. Solo existen los totales AllowanceTotalAmount y
 * ChargeTotalAmount en LegalMonetaryTotal.
 *
 * Regla general: los importes de cada linea se copian del comprobante sin recalcular. Valor de
 * venta, base imponible, IGV e importe por item son los mismos de la factura, y el IGV de la
 * nota es el mismo IGV que declaro la factura.
 *
 * - Descuentos que afectan la base (00 por item, 02 global, anticipos 04/05/06): la linea ya
 *   los tiene deducidos en su valor de venta e IGV. Como la linea no puede declarar el
 *   descuento, sale con valor unitario = valor de venta / cantidad.
 * - Descuentos que NO afectan la base (01 por item, 03 global): se reparten en las lineas de la
 *   nota bajando su valor de venta e IGV (distributeNoBaseDiscount). En la nota SUNAT calcula
 *   el importe total como valor de venta + tributos de las lineas (rechaza con 3280 si se resta
 *   AllowanceTotalAmount o se baja solo TaxInclusiveAmount), y los PSE/OSE exigen que la nota
 *   no supere el total del comprobante (4028). Repartido, la nota que toma todas las lineas
 *   suma exactamente el total cobrado; su IGV es el proporcional a ese total.
 * - Cargos por item: la linea se copia con su cargo incluido en el valor de venta.
 * - Cargos globales (document.charges): la nota los suma a su total y los informa en
 *   ChargeTotalAmount (ver applyGlobalCharges en note.vue).
 *
 * Reparticiones: un descuento global que afecta la base guardado a nivel de documento sin
 * repartir en las lineas (comprobantes antiguos, POS o API): el 02 y los anticipos se reparten
 * bajando valor de venta e IGV de cada linea, con ajuste del centimo para que los totales por
 * afectacion e IGV coincidan con los del comprobante. Y los que no afectan la base (01, 03),
 * en proporcion al importe de cada linea, con ajuste del centimo contra el total cobrado.
 *
 * El precio original del item (unit_price_before_discount) y el detalle de descuentos y
 * cargos se conservan en la linea solo para mostrarlos en la vista y el PDF.
 */

// afectaciones onerosas y el total del comprobante que las agrupa
const PAID_AFFECTATIONS = {
    '10': 'total_taxed',
    '20': 'total_exonerated',
    '30': 'total_unaffected',
    '40': 'total_exportation',
}

const DISCOUNT_TYPES_PREPAYMENT = ['04', '05', '06']
// globales que el comprobante ya resto de sus totales por afectacion
const DISCOUNT_TYPES_GLOBAL_BASE = ['02', ...DISCOUNT_TYPES_PREPAYMENT]
// global que el comprobante resto solo del total
const DISCOUNT_TYPE_GLOBAL_NO_BASE = '03'
// descuento por item que no afecta la base
const DISCOUNT_TYPE_ITEM_NO_BASE = '01'

// diferencia maxima entre lo repartido y el total del comprobante que se atribuye a redondeos
const ROUNDING_TOLERANCE = 0.05

// monto minimo de descuento que no afecta la base para repartirlo (por debajo es redondeo)
const NO_BASE_MIN = 0.005

// descuentos, cargos y anticipos llegan como objeto indexado (json_decode a object) o arreglo
const toList = (value) => (value ? Object.values(value) : [])

const toNumber = (value) => parseFloat(value) || 0

const round = (value, decimals = 2) => _.round(value, decimals)

const itemDiscounts = (row) => toList(row.discounts)

const itemCharges = (row) => toList(row.charges)

const isPaid = (row) => !!PAID_AFFECTATIONS[row.affectation_igv_type_id]

// solo el gravado paga IGV; se usa la tasa de la linea (18% o 10.5% segun el caso)
const igvRate = (row, default_rate) => {
    return row.affectation_igv_type_id === '10'
        ? (toNumber(row.percentage_igv) / 100 || default_rate)
        : 0
}

/**
 * Descuentos globales guardados a nivel de documento que no fueron repartidos en las lineas.
 * Si las lineas ya traen from_global_distribution, el documento no guarda el global aparte.
 */
const pendingGlobalDiscounts = (document, types) => {
    const distributed = toList(document.items).some(row => {
        return itemDiscounts(row).some(discount => discount.from_global_distribution)
    })

    if (distributed) return []

    return toList(document.discounts).filter(discount => types.includes(discount.discount_type_id))
}

const pendingBaseGlobals = (document) => pendingGlobalDiscounts(document, DISCOUNT_TYPES_GLOBAL_BASE)

const pendingNoBaseGlobals = (document) => pendingGlobalDiscounts(document, [DISCOUNT_TYPE_GLOBAL_NO_BASE])

/**
 * Si las lineas se deben armar con este helper: el comprobante tiene algun descuento
 * (por item, repartido, global o anticipo) o algun cargo por item.
 */
const hasDocumentDiscounts = (document) => {
    return toNumber(document.total_discount) > 0
        || toList(document.items).some(row => itemDiscounts(row).length > 0 || itemCharges(row).length > 0)
        || pendingBaseGlobals(document).length > 0
        || pendingNoBaseGlobals(document).length > 0
}

/**
 * Si el anticipo del comprobante queda deducido en las lineas de la nota
 */
const absorbsPrepayment = (document) => {
    return pendingBaseGlobals(document).some(discount => DISCOUNT_TYPES_PREPAYMENT.includes(discount.discount_type_id))
}

/**
 * Descuentos de la linea que no afectan la base (01). No bajan valor de venta ni IGV:
 * se restan solo del total del comprobante.
 */
const lineDiscountNoBase = (row) => {
    return itemDiscounts(row)
        .filter(discount => discount.discount_type_id === DISCOUNT_TYPE_ITEM_NO_BASE)
        .reduce((sum, discount) => sum + toNumber(discount.amount), 0)
}

/**
 * Monto que el comprobante resto de su total por descuentos que no afectan la base:
 * (bases + tributos + cargos) - total.
 */
const deductedNoBase = (document) => {
    const before = [
        'total_taxed', 'total_exonerated', 'total_unaffected', 'total_exportation',
        'total_igv', 'total_isc', 'total_other_taxes', 'total_plastic_bag_taxes', 'total_charge',
    ].reduce((sum, key) => sum + toNumber(document[key]), 0)

    return round(before - toNumber(document.total), 2)
}

/**
 * Precio unitario original de la linea (antes de descuentos y cargos), solo para mostrar.
 * El comprobante guarda unit_value original y unit_price ya con descuento.
 */
const originalUnitPrice = (row, default_rate) => {
    if (row.unit_price_before_discount !== undefined && row.unit_price_before_discount !== null) {
        return toNumber(row.unit_price_before_discount)
    }

    if (!isPaid(row) || (itemDiscounts(row).length === 0 && itemCharges(row).length === 0)) {
        return toNumber(row.unit_price)
    }

    return toNumber(row.unit_value) * (1 + igvRate(row, default_rate))
}

/**
 * Valor unitario original de la linea (sin IGV, antes de descuentos y cargos), solo para mostrar.
 */
const originalUnitValue = (row, default_rate) => {
    if (row.unit_price_before_discount !== undefined && row.unit_price_before_discount !== null) {
        return toNumber(row.unit_price_before_discount) / (1 + igvRate(row, default_rate))
    }

    return toNumber(row.unit_value)
}

/**
 * Descuento de la linea con IGV, solo para mostrar.
 * Los descuentos 00 se guardan sin IGV; los 01 ya vienen con IGV.
 */
const lineDiscountWithIgv = (row, default_rate) => {
    const factor = 1 + igvRate(row, default_rate)

    return itemDiscounts(row).reduce((sum, discount) => {
        const affects_base = discount.discount_type
            ? !!discount.discount_type.base
            : discount.discount_type_id === '00'

        const amount = toNumber(discount.amount_without_rounded) || toNumber(discount.amount)

        return sum + (affects_base ? amount * factor : amount)
    }, 0)
}

/**
 * Motivo por el que los items no se pueden cargar automaticamente, o null si se puede.
 * Solo quedan los casos en que repartir un descuento global de documento que afecta la base
 * no es confiable. Sin ese reparto las lineas se copian tal cual y nunca se bloquea.
 */
const getNoteItemsBlocker = (document) => {
    const items = toList(document.items)
    const globals = pendingBaseGlobals(document)

    // el reparto del 01/03 recalcula valor e IGV desde el importe de la linea: con ISC u otros
    // tributos la base del IGV no se puede recalcular asi
    if (deductedNoBase(document) > NO_BASE_MIN
        && (toNumber(document.total_isc) > 0 || toNumber(document.total_other_taxes) > 0)) {
        return 'tiene un descuento que no afecta la base junto con ISC u otros tributos'
    }

    if (globals.length === 0) return null

    // el cargo por item no entra en la base del IGV de la linea: el reparto no lo puede recalcular
    if (items.some(row => itemCharges(row).length > 0)) {
        return 'tiene un descuento global junto con cargos por producto'
    }

    if (toNumber(document.total_isc) > 0 || toNumber(document.total_other_taxes) > 0) {
        return 'tiene un descuento global junto con ISC u otros tributos'
    }

    const paid_items = items.filter(isPaid)

    if (paid_items.length === 0) {
        return 'no tiene productos con valor de venta'
    }

    // un item oneroso sin valor (descuento del 100%) no se puede emitir con precio 0
    if (paid_items.some(row => toNumber(row.total_value) <= 0 || toNumber(row.quantity) <= 0)) {
        return 'tiene productos con valor de venta cero'
    }

    // el global ya esta restado de los totales por afectacion: esa diferencia debe ser el monto declarado
    const amount = _.sumBy(globals, global => toNumber(global.amount))

    if (Math.abs(amount - _.sumBy(affectationGroups(document), 'discount')) > ROUNDING_TOLERANCE) {
        return 'sus totales no cuadran con sus productos'
    }

    return null
}

/**
 * Lineas onerosas con valor, agrupadas por afectacion, con el descuento que esa afectacion
 * recibio en el comprobante: suma de sus lineas - total declarado.
 */
function affectationGroups(document) {
    const paid_items = toList(document.items).filter(row => isPaid(row) && toNumber(row.total_value) > 0)

    return Object.keys(PAID_AFFECTATIONS)
        .map(affectation => {
            const rows = paid_items.filter(row => row.affectation_igv_type_id === affectation)
            const weight = _.sumBy(rows, row => toNumber(row.total_value))
            const diff = weight - toNumber(document[PAID_AFFECTATIONS[affectation]])

            return { affectation, rows, weight, discount: diff > 0.005 ? diff : 0 }
        })
        .filter(group => group.rows.length > 0)
}

/**
 * Reparte entre las lineas onerosas los descuentos globales del documento que afectan la base
 * (02 y anticipos 04/05/06), en proporcion a su valor de venta.
 *
 * El comprobante ya los resto de sus totales por afectacion, pero no siempre de la misma forma
 * (solo de la gravada en el flujo antiguo, proporcional en el actual). Por eso se toma, por
 * afectacion, la diferencia entre la suma de sus lineas y el total declarado, y se reparte
 * entre las lineas de esa afectacion.
 *
 * @return {Array<{row: Object, affectation: string, rate: number, discounts: Array,
 *          total_value: number, other_taxes: number}>} importes sin redondear
 */
function distributeBaseGlobals(document, globals, default_rate) {
    const groups = affectationGroups(document)

    // las diferencias pueden traer el centimo de redondeo del comprobante: se reparte el monto
    // declarado con esas diferencias como peso, y el centimo lo ajusta roundDistributedRows
    const amount = _.sumBy(globals, global => toNumber(global.amount))
    const diff_total = _.sumBy(groups, 'discount')
    const scale = (amount > 0 && diff_total > 0) ? amount / diff_total : 0

    const description = globals.map(global => global.description).filter(Boolean).join(' / ') || null

    return _.flatMap(groups, group => group.rows.map(row => {
        const rate = igvRate(row, default_rate)
        const value = toNumber(row.total_value)
        const net = (value / group.weight) * group.discount * scale
        const discounts = []

        if (net > 0) {
            // se guarda como 00: importe sin IGV que baja la base de la linea
            discounts.push({
                discount_type_id: '00',
                description,
                factor: round(net / value, 5),
                percentage: round((net / value) * 100, 5),
                amount: round(net, 2),
                base: round(value, 2),
                is_amount: true,
                amount_without_rounded: net,
                from_global_distribution: true,
            })
        }

        return {
            row,
            affectation: group.affectation,
            rate,
            discounts,
            total_value: value - net,
            // ICBPER: importe fijo por unidad, no depende del valor de la linea
            other_taxes: toNumber(row.total_plastic_bag_taxes),
        }
    }))
}

/**
 * Redondea las lineas repartidas a 2 decimales y lleva el centimo de diferencia a la linea
 * mayor, para que los totales por afectacion y el IGV coincidan con los del comprobante.
 */
function roundDistributedRows(rows, document) {
    const largest = (list) => _.maxBy(list, row => row.total_value)

    rows.forEach(row => {
        row.total_value = round(row.total_value, 2)
        row.total_igv = round(row.total_value * row.rate, 2)
    })

    Object.keys(PAID_AFFECTATIONS).forEach(affectation => {
        const group = rows.filter(row => row.affectation === affectation)

        if (group.length === 0) return

        const diff = round(toNumber(document[PAID_AFFECTATIONS[affectation]]) - _.sumBy(group, 'total_value'), 2)

        if (diff !== 0 && Math.abs(diff) <= ROUNDING_TOLERANCE) {
            const row = largest(group)
            row.total_value = round(row.total_value + diff, 2)
            row.total_igv = round(row.total_value * row.rate, 2)
        }
    })

    const taxed = rows.filter(row => row.rate > 0)

    if (taxed.length > 0) {
        const diff = round(toNumber(document.total_igv) - _.sumBy(taxed, 'total_igv'), 2)

        if (diff !== 0 && Math.abs(diff) <= ROUNDING_TOLERANCE) {
            const row = largest(taxed)
            row.total_igv = round(row.total_igv + diff, 2)
        }
    }

    rows.forEach(row => {
        row.total = round(row.total_value + row.total_igv + row.other_taxes, 2)
    })
}

/**
 * Descuentos que no afectan la base (01 por item): se retiran de las lineas. Su monto, junto
 * con el 03 global, lo reparte distributeNoBaseDiscount.
 */
function removeNoBaseDiscounts(copies) {
    copies.forEach(copy => {
        const removed = lineDiscountNoBase(copy)

        if (removed <= 0) return

        copy.discounts = copy.discounts.filter(discount => discount.discount_type_id !== DISCOUNT_TYPE_ITEM_NO_BASE)
        copy.total_discount = round(Math.max(toNumber(copy.total_discount) - removed, 0), 2)
    })
}

/**
 * Reparte en las lineas onerosas el monto que el comprobante resto de su total por descuentos
 * que no afectan la base (01 + 03), en proporcion al importe de cada linea (sin ICBPER, que es
 * fijo por unidad). Baja valor de venta, base e IGV de la linea y agrega un descuento 00
 * (from_global_distribution) para la vista y el PDF. El centimo de diferencia contra el total
 * cobrado se lleva a la linea mayor: la suma de las lineas es exactamente ese total.
 *
 * @param {Array<Object>} copies lineas de la nota (se modifican)
 * @param {Object} document comprobante afectado
 * @param {number} default_rate tasa de IGV si la linea no la trae
 */
function distributeNoBaseDiscount(copies, document, default_rate) {
    const deducted = deductedNoBase(document)

    if (deducted <= NO_BASE_MIN) return

    const rows = copies.filter(copy => isPaid(copy) && toNumber(copy.total) > 0)
    const amount_of = (copy) => toNumber(copy.total) - toNumber(copy.total_plastic_bag_taxes)
    const lines_total = _.sumBy(rows, amount_of)

    if (rows.length === 0 || lines_total <= 0) return

    // total cobrado por las lineas: el del comprobante sin cargos globales (la nota los suma aparte)
    const target = round(toNumber(document.total) - toNumber(document.total_charge), 2)

    const description = toList(document.discounts)
        .filter(discount => discount.discount_type_id === DISCOUNT_TYPE_GLOBAL_NO_BASE)
        .map(discount => discount.description)
        .filter(Boolean)
        .join(' / ') || 'Descuento que no afecta la base'

    // importes de la linea antes del reparto: el ajuste del centimo vuelve a partir de ellos
    const original = new Map(rows.map(copy => [copy, {
        value: toNumber(copy.total_value),
        total_discount: toNumber(copy.total_discount),
    }]))

    const apply = (copy, line_total) => {
        const rate = igvRate(copy, default_rate)
        const bag = toNumber(copy.total_plastic_bag_taxes)
        const value = round((line_total - bag) / (1 + rate), 2)
        const igv = round(line_total - bag - value, 2)
        const before = original.get(copy)
        const net = before.value - value

        copy.discounts = copy.discounts
            .filter(discount => !discount.from_no_base_distribution)
            .concat(net > 0 ? [{
                discount_type_id: '00',
                description,
                factor: round(net / before.value, 5),
                percentage: round((net / before.value) * 100, 5),
                amount: round(net, 2),
                base: round(before.value, 2),
                is_amount: true,
                amount_without_rounded: net,
                from_global_distribution: true,
                from_no_base_distribution: true,
            }] : [])

        copy.total_discount = round(before.total_discount + net, 2)
        copy.total_value = value
        copy.total_base_igv = value
        copy.total_igv = igv
        copy.total_taxes = round(igv + bag, 2)
        copy.total = round(value + igv + bag, 2)
    }

    const factor = deducted / lines_total

    rows.forEach(copy => {
        apply(copy, round(amount_of(copy) * (1 - factor) + toNumber(copy.total_plastic_bag_taxes), 2))
    })

    // centimo de redondeo contra el total cobrado: a la linea mayor
    const diff = round(target - _.sumBy(rows, copy => copy.total), 2)

    if (diff !== 0) {
        const largest = _.maxBy(rows, copy => copy.total)
        apply(largest, round(largest.total + diff, 2))
    }
}

/**
 * Total del comprobante sin restar los descuentos que no afectan la base.
 */
const totalBeforeNoBaseDiscounts = (document) => {
    return round(toNumber(document.total) + Math.max(deductedNoBase(document), 0), 2)
}

/**
 * Items del comprobante listos para la nota. Copias: el comprobante no se modifica.
 *
 * Cada linea conserva sus importes (o los recibe repartidos si un global que afecta la base
 * estaba a nivel de documento), el precio original en unit_price_before_discount (solo vista)
 * y los descuentos y cargos para la vista, el PDF y el total de la nota.
 *
 * @param {Object} document comprobante afectado (items, totales, descuentos)
 * @param {number} default_rate tasa de IGV (0.18) si la linea no la trae
 * @return {Array<Object>}
 */
const buildNoteItems = (document, default_rate) => {
    const globals = pendingBaseGlobals(document)
    const distributed = globals.length > 0 ? distributeBaseGlobals(document, globals, default_rate) : []

    if (distributed.length > 0) roundDistributedRows(distributed, document)

    const copies = toList(document.items).map(row => {
        const copy = JSON.parse(JSON.stringify(row))

        copy.discounts = toList(copy.discounts)
        copy.charges = toList(copy.charges)
        // el json item del comprobante no trae id y calculateRowItem toma item_id de item.id
        copy.item.id = copy.item_id
        copy.item.currency_type_id = copy.item.currency_type_id || document.currency_type_id
        copy.additional_information = null
        copy.IdLoteSelected = copy.item.IdLoteSelected

        // precio original antes de descuentos y cargos: se calcula sobre la linea del comprobante
        copy.unit_price_before_discount = originalUnitPrice(row, default_rate)

        const computed = distributed.find(item => item.row === row)

        if (computed && computed.discounts.length > 0) {
            copy.discounts = copy.discounts.concat(computed.discounts)
            copy.total_value = computed.total_value
            copy.total_base_igv = computed.total_value
            copy.total_igv = computed.total_igv
            copy.total_taxes = round(computed.total_igv + computed.other_taxes, 2)
            copy.total = computed.total
            copy.total_discount = round(toNumber(copy.total_discount) + _.sumBy(computed.discounts, 'amount_without_rounded'), 2)
        }

        return copy
    })

    const had_no_base = copies.map(lineDiscountNoBase)

    removeNoBaseDiscounts(copies)
    distributeNoBaseDiscount(copies, document, default_rate)

    copies.forEach((copy, index) => {
        if (isPaid(copy)) {
            const quantity = toNumber(copy.quantity) || 1

            // sin AllowanceCharge en la linea, el XML exige cantidad x valor unitario = valor de venta.
            // Tambien cubre comprobantes antiguos con total_discount pero sin detalle en discounts.
            const base_changed = copy.charges.length > 0
                || copy.discounts.some(discount => discount.discount_type_id !== DISCOUNT_TYPE_ITEM_NO_BASE)
                || Math.abs(quantity * toNumber(copy.unit_value) - toNumber(copy.total_value)) > 0.01

            if (base_changed) {
                copy.unit_value = round(toNumber(copy.total_value) / quantity, 6)
            }

            // precio de venta unitario: importe / cantidad = valor unitario x (1 + IGV) (+ ISC),
            // sin descontar lo que no afecta la base
            if (base_changed || copy.discounts.length > 0 || had_no_base[index] > 0) {
                copy.unit_price = round(toNumber(copy.total) / quantity, 6)
            }
        }

        // el modal de edicion recalcula desde este precio y vuelve a aplicar descuentos y cargos
        copy.input_unit_price_value = copy.unit_price_before_discount
    })

    return copies
}

export {
    buildNoteItems,
    getNoteItemsBlocker,
    hasDocumentDiscounts,
    absorbsPrepayment,
    originalUnitPrice,
    originalUnitValue,
    lineDiscountWithIgv,
    lineDiscountNoBase,
    totalBeforeNoBaseDiscounts,
}
