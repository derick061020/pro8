/**
 * Destino que corresponde a un método de pago (reglas de destino de pro9):
 * el efectivo va a la caja; Yape, Plin, tarjeta o transferencia van a la cuenta
 * fija del método o, si no tiene, a la primera cuenta disponible.
 *
 * @param {Object|null} method   fila de payment_method_types (con goes_to_cash_drawer / default_destination_id)
 * @param {Array} destinations   lista de destinos [{id: 'cash'|number, ...}]
 * @param {*} current            destino elegido ahora (se respeta si es válido)
 * @returns {*} id del destino o el actual si no se puede decidir
 */
export function destinationForMethod(method, destinations, current = null) {
    const list = Array.isArray(destinations) ? destinations : []
    if (!method || !list.length) return current
    const find = id => list.find(d => String(d.id) === String(id))

    // Métodos antiguos sin la información de destino: no se toca nada.
    if (method.goes_to_cash_drawer === undefined) return current

    if (method.goes_to_cash_drawer) {
        return find('cash') ? 'cash' : current
    }
    if (method.default_destination_id && find(method.default_destination_id)) {
        return find(method.default_destination_id).id
    }
    if (current && current !== 'cash' && find(current)) return current
    const bank = list.find(d => d.id !== 'cash')
    return bank ? bank.id : current
}

export function findMethod(methods, id) {
    return (Array.isArray(methods) ? methods : []).find(m => String(m.id) === String(id)) || null
}
