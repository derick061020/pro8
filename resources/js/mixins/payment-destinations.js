import {
    collectableMethods,
    destinationsFor,
    defaultDestinationFor,
    destinationAfterMethodChange,
    destinationIsLocked,
    payableMethods,
    originsFor,
    defaultOriginFor,
    originAfterMethodChange,
    originIsLocked,
} from '../helpers/payment-destinations'

/**
 * Moneda del cobro: la del formulario o la del comprobante que se está pagando.
 *
 * Un componente que la tenga en otro sitio define su propio
 * `payment_currency_type_id` y este queda sin efecto.
 */
function currencyOf(vm) {
    if (vm.form && vm.form.currency_type_id) return vm.form.currency_type_id
    if (vm.document && vm.document.currency_type_id) return vm.document.currency_type_id

    return null
}

/**
 * Filas de pago editables del componente: las del formulario, o las nuevas de un
 * diálogo de pagos (las guardadas ya tienen id y no se tocan).
 */
function editableRowsOf(vm) {
    if (vm.form && Array.isArray(vm.form.payments)) return vm.form.payments
    if (Array.isArray(vm.records)) return vm.records.filter(row => !row.id)

    return []
}

/**
 * Crea el mixin de un lado (cobros o pagos). La lógica es la misma; cambia qué
 * columnas del método y de la cuenta se leen.
 */
function sideMixin({methods_key, list_fn, rows_fn, locked_fn, after_fn, default_fn, list_name, locked_name, init_name}) {
    return {
        computed: {
            payment_currency_type_id() {
                return currencyOf(this)
            },
            [methods_key]() {
                return list_fn(this.payment_method_types, this.payment_destinations, this.payment_currency_type_id)
            },
        },
        watch: {
            // Cada cuenta recibe solo su moneda: al cambiar la moneda, un
            // destino en soles deja de valer para un cobro en dólares.
            payment_currency_type_id() {
                this.refreshPaymentAccounts(editableRowsOf(this))
            },
        },
        methods: {
            paymentMethodOf(row) {
                return (this.payment_method_types || [])
                    .find(method => method.id === row.payment_method_type_id)
            },

            [list_name](row) {
                return rows_fn(this.payment_destinations, this.paymentMethodOf(row), this.payment_currency_type_id)
            },

            /**
             * Con cuenta fija no se ofrece elegir otra: ver una lista de cuentas
             * que no corresponden solo genera dudas.
             */
            [locked_name](row) {
                return locked_fn(this.paymentMethodOf(row))
            },

            /** La cuenta sigue al método, no al revés. */
            onPaymentMethodChange(row) {
                const next = after_fn(
                    row.payment_destination_id,
                    this.payment_destinations,
                    this.paymentMethodOf(row),
                    row.payment_destination_chosen === true,
                    this.payment_currency_type_id
                )

                this.$set(row, 'payment_destination_id', next)
                // Lo que puso el sistema se puede volver a recalcular; lo que
                // eligió el usuario, no.
                this.$set(row, 'payment_destination_chosen', false)
            },

            /** El usuario eligió a mano: a partir de aquí su elección se respeta. */
            onPaymentDestinationChange(row) {
                this.$set(row, 'payment_destination_chosen', true)
            },

            refreshPaymentAccounts(rows) {
                (rows || []).forEach(row => {
                    const previous = row.payment_destination_id
                    const chosen = row.payment_destination_chosen === true
                    const next = after_fn(
                        previous,
                        this.payment_destinations,
                        this.paymentMethodOf(row),
                        chosen,
                        this.payment_currency_type_id
                    )

                    this.$set(row, 'payment_destination_id', next)

                    if (!(chosen && next === previous)) {
                        this.$set(row, 'payment_destination_chosen', false)
                    }
                })
            },

            /** Cuenta de arranque de una fila recién creada. */
            [init_name](row) {
                this.$set(
                    row,
                    'payment_destination_id',
                    default_fn(this.payment_destinations, this.paymentMethodOf(row), this.payment_currency_type_id)
                )
                this.$set(row, 'payment_destination_chosen', false)

                return row
            },
        },
    }
}

/**
 * Coherencia entre método de pago y destino del dinero, para cualquier
 * formulario donde entre plata.
 *
 * Espera `payment_method_types` y `payment_destinations` en el componente, y
 * filas con `payment_method_type_id` y `payment_destination_id`.
 */
export const paymentDestinations = sideMixin({
    methods_key: 'collectable_payment_methods',
    list_fn: collectableMethods,
    rows_fn: destinationsFor,
    locked_fn: destinationIsLocked,
    after_fn: destinationAfterMethodChange,
    default_fn: defaultDestinationFor,
    list_name: 'destinationsForRow',
    locked_name: 'destinationLockedForRow',
    init_name: 'initPaymentDestination',
})

/**
 * El mismo mecanismo para el lado de los pagos.
 *
 * Usa la misma cuenta del método que al cobrar, pero solo entre las que
 * permiten pagos.
 */
export const paymentOrigins = sideMixin({
    methods_key: 'payable_payment_methods',
    list_fn: payableMethods,
    rows_fn: originsFor,
    locked_fn: originIsLocked,
    after_fn: originAfterMethodChange,
    default_fn: defaultOriginFor,
    list_name: 'originsForRow',
    locked_name: 'originLockedForRow',
    init_name: 'initPaymentOrigin',
})
