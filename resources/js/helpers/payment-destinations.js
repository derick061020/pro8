/**
 * Reglas de coherencia entre el método de pago y la cuenta que mueve el dinero.
 *
 * El servidor las valida (FinanceTrait); esto evita que el usuario llegue a
 * elegir una combinación imposible.
 *
 * Sin esto se podía registrar "Transferencia -> CAJA GENERAL": ese dinero llega
 * a una cuenta, nunca a la caja, y el arqueo lo esperaba dentro.
 *
 * Un método usa una sola cuenta para cobrar y para pagar: el dinero entra y
 * sale del mismo lugar. Lo que cambia entre los dos lados es qué cuentas
 * sirven: una pasarela recibe cobros pero no paga, y la tarjeta de la empresa
 * paga pero no cobra.
 *
 * La lista de cuentas ya llega filtrada por sucursal desde el servidor: aquí
 * solo se decide qué admite cada método y cada moneda.
 */

/** El destino "caja" viene del backend con este id fijo. */
export const CASH_DESTINATION_ID = 'cash';

const SIDES = {
    income: {
        method_use: 'use_for_income',
        allowed_type: 'allowed_destination_type',
        fixed_account: 'default_destination_id',
        account_use: 'receives_income',
    },
    expense: {
        method_use: 'use_for_expense',
        // La misma cuenta que al cobrar.
        allowed_type: 'allowed_destination_type',
        fixed_account: 'default_destination_id',
        account_use: 'allows_payments',
    },
}

/**
 * Cuentas posibles para un método en un lado y una moneda.
 */
function accountsFor(accounts, method, side, currency) {
    const {allowed_type, account_use} = SIDES[side]
    const list = accounts || []

    if (!method) return list

    if (method.goes_to_cash_drawer) {
        return list.filter(account => account.id === CASH_DESTINATION_ID)
    }

    const options = list.filter(account => {
        if (account.id === CASH_DESTINATION_ID) return false
        if (account[account_use] === false) return false

        // Cada cuenta recibe solo su moneda: un cobro en dólares no puede caer
        // en la cuenta en soles. La caja acepta todas.
        if (currency && account.currency_type_id && account.currency_type_id !== currency) return false

        return true
    })

    // Una transferencia siempre llega a una cuenta bancaria; una tarjeta puede
    // liquidarse por varias pasarelas y ahí no se restringe.
    return method[allowed_type]
        ? options.filter(account => account.type === method[allowed_type])
        : options
}

/**
 * Métodos utilizables en un lado.
 *
 * El catálogo mezcla medios de pago ("Efectivo", "Yape": por dónde entró el
 * dinero) con condiciones de pago ("Contado", "A 30 días": cuándo se cobra).
 * Solo los primeros son una forma de mover dinero; ofrecer los otros es lo que
 * permitía registrar un "pago" con método "Crédito".
 *
 * Si se pasa la lista de cuentas, un método que en esta sucursal (o en esta
 * moneda) no tiene ninguna cuenta donde caer no se ofrece: elegirlo solo
 * llevaba a un destino vacío. El efectivo no depende de cuentas y se muestra
 * siempre; si no hay caja abierta, lo avisa el servidor.
 */
function methodsFor(methods, side, accounts, currency) {
    const key = SIDES[side].method_use

    return (methods || []).filter(method => {
        if (method.is_payment_medium === false || method.is_credit) return false

        // Un catálogo anterior a las casillas no las trae: se asume que sirve
        // para cobrar, que es como funcionaba hasta ahora.
        const enabled = method[key] !== undefined ? method[key] !== false : side === 'income'

        if (!enabled) return false
        if (!Array.isArray(accounts) || method.goes_to_cash_drawer) return true

        return accountsFor(accounts, method, side, currency).length > 0
    })
}

function defaultAccountFor(accounts, method, side, currency) {
    const options = accountsFor(accounts, method, side, currency)
    const fixed = method && method[SIDES[side].fixed_account]

    if (fixed) {
        const preferred = options.find(account => account.id === fixed)

        if (preferred) return preferred.id
    }

    return options.length === 1 ? options[0].id : null
}

function isValid(account_id, accounts, method, side, currency) {
    if (!method || account_id === null || account_id === undefined || account_id === '') return true

    return accountsFor(accounts, method, side, currency).some(account => account.id === account_id)
}

/**
 * Cuando el método tiene cuenta fija no se ofrece elegir otra: ver una lista de
 * cuentas que no corresponden solo genera dudas. Para cambiarlo se quita la
 * cuenta fija del método.
 */
function isLocked(method, side) {
    return !!(method && method[SIDES[side].fixed_account])
}

/**
 * Cuenta que corresponde tras cambiar el método de pago o la moneda.
 *
 * La cuenta anterior se quedaba pegada: se comprobaba si "seguía siendo válida"
 * para el método nuevo, y un método sin restricción de tipo admite cualquier
 * cuenta, así que casi siempre lo era. Al pasar de Izipay a Plin, el cobro de
 * Plin seguía apuntando a Izipay.
 *
 * Ahora manda el método:
 *
 *   1. Si el método nuevo tiene cuenta fija, esa y ninguna otra.
 *   2. Si la que había la puso el sistema, no es una elección del usuario: se
 *      recalcula.
 *   3. Solo se respeta lo que el usuario eligió a mano, y solo si sigue valiendo.
 */
function afterMethodChange(current_id, accounts, method, chosen_by_user, side, currency) {
    if (isLocked(method, side)) {
        return defaultAccountFor(accounts, method, side, currency)
    }

    if (chosen_by_user && isValid(current_id, accounts, method, side, currency)) {
        return current_id
    }

    return defaultAccountFor(accounts, method, side, currency)
}

/* ------------------------------------------------------------------ cobros */

export const collectableMethods = (methods, accounts, currency) => methodsFor(methods, 'income', accounts, currency)
export const destinationsFor = (destinations, method, currency) => accountsFor(destinations, method, 'income', currency)
export const defaultDestinationFor = (destinations, method, currency) =>
    defaultAccountFor(destinations, method, 'income', currency)
export const destinationIsValid = (id, destinations, method, currency) =>
    isValid(id, destinations, method, 'income', currency)
export const destinationIsLocked = method => isLocked(method, 'income')
export const destinationAfterMethodChange = (id, destinations, method, chosen, currency) =>
    afterMethodChange(id, destinations, method, chosen, 'income', currency)

/* ------------------------------------------------------------------- pagos */

export const payableMethods = (methods, accounts, currency) => methodsFor(methods, 'expense', accounts, currency)
export const originsFor = (origins, method, currency) => accountsFor(origins, method, 'expense', currency)
export const defaultOriginFor = (origins, method, currency) => defaultAccountFor(origins, method, 'expense', currency)
export const originIsValid = (id, origins, method, currency) => isValid(id, origins, method, 'expense', currency)
export const originIsLocked = method => isLocked(method, 'expense')
export const originAfterMethodChange = (id, origins, method, chosen, currency) =>
    afterMethodChange(id, origins, method, chosen, 'expense', currency)

/**
 * Condiciones de pago: plazo, no forma de cobro.
 */
export function paymentConditions(methods) {
    return (methods || []).filter(method => method.is_payment_medium === false)
}
