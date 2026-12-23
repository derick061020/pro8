<template>
    <div v-if="enabled" class="points-discount">
        <p v-if="showBalance" class="points-discount__row">
            Puntos disponibles: <b>{{ balanceLabel }}</b>
        </p>

        <template v-if="canRedeem">
            <!-- un solo total de puntos que se reparte entre los productos habilitados -->
            <div class="points-discount__row">
                <span>
                    Canjear puntos
                    <small class="text-muted">(máx. {{ maxPoints }})</small>
                </span>
                <el-input-number v-model="global_points"
                                 :disabled="maxPoints <= 0"
                                 :max="maxPoints"
                                 :min="0"
                                 :precision="0"
                                 :step="1"
                                 controls-position="right"
                                 style="width: 150px"
                                 @change="changeGlobal"></el-input-number>
            </div>

            <small v-if="!hasEligibleRows" class="text-muted d-block">
                Ningún producto de la venta permite descuento por puntos
            </small>

            <p v-if="discount > 0" class="points-discount__row text-success">
                Descuento por puntos: <b>{{ currencySymbol }} {{ discount.toFixed(2) }}</b>
            </p>
            <small v-if="warning" class="text-danger d-block">{{ warning }}</small>
        </template>

        <small v-else-if="!allowRedeem" class="text-muted d-block">
            Seleccione un cliente identificado para canjear puntos
        </small>

        <!-- con S/ 0 en la conversión el canje queda apagado: se avisa en vez de no mostrar nada -->
        <small v-else class="text-muted d-block">
            Canje de puntos deshabilitado: configure cuántos soles equivalen los puntos en
            Configuración → Sistema por puntos → Descuento por puntos
        </small>

        <p v-if="showEarned" class="points-discount__row">
            Puntos que ganará: <b>{{ earned }}</b>
        </p>
    </div>
</template>

<script>
import {
    earnedPoints,
    isPointsEligibleRow,
    pointsDiscountEnabled,
    pointsDiscountFunctions,
    rowPointsDiscount,
    totalRedeemedPoints,
} from '../../mixins/points-discount'

/**
 * Panel de descuento por puntos para POS, nota de venta y generar comprobante.
 *
 * No modifica la venta: emite `change` con los puntos por índice de fila y la vista los aplica
 * con applyPointsToRows (mixin points-discount) y recalcula sus totales.
 */
export default {
    name: 'PointsDiscountPanel',
    mixins: [pointsDiscountFunctions],
    props: {
        form: { type: Object, required: true },
        configuration: { type: Object, default: () => ({}) },
        balance: { type: Number, default: 0 },
        allowRedeem: { type: Boolean, default: true },
        currencySymbol: { type: String, default: 'S/' },
        showBalance: { type: Boolean, default: true },
        showEarned: { type: Boolean, default: true },
    },
    data() {
        return {
            global_points: 0,
        }
    },
    computed: {
        enabled() {
            return !!(this.configuration && this.configuration.enabled_point_system)
        },
        canRedeem() {
            return this.allowRedeem && pointsDiscountEnabled(this.configuration)
        },
        redeemed() {
            return totalRedeemedPoints(this.form.items)
        },
        balanceLabel() {
            return _.round(Number(this.balance || 0), 2)
        },
        hasEligibleRows() {
            return (this.form.items || []).some(isPointsEligibleRow)
        },
        maxPoints() {
            return this.maxRedeemablePoints(this.balance, this.configuration)
        },
        discount() {
            return _.round(_.sumBy(this.form.items || [], rowPointsDiscount), 2)
        },
        earned() {
            const rate = this.form.currency_type_id === 'PEN' ? 1 : (Number(this.form.exchange_rate_sale) || 1)

            return earnedPoints(Number(this.form.total || 0) * rate, this.configuration)
        },
        warning() {
            if (this.redeemed <= 0) return null

            const result = this.validatePointsDiscount(this.balance, this.configuration)

            return result.success ? null : result.message
        },
    },
    watch: {
        // si la venta cambia por fuera (fila eliminada, cliente nuevo) el panel refleja las filas
        redeemed: {
            immediate: true,
            handler() {
                this.syncFromRows()
            },
        },
    },
    methods: {
        syncFromRows() {
            this.global_points = this.redeemed
        },
        changeGlobal(value) {
            const points = Math.max(0, Math.min(Math.floor(Number(value || 0)), this.maxPoints))
            this.$emit('change', this.distributeGlobalPoints(points, this.configuration))
        },
    },
}
</script>

<style scoped>
.points-discount__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 0 0 6px;
}
</style>
