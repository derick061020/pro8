<template>
    <el-dialog title="Eliminar pago" :visible="visible" width="520px" append-to-body @close="$emit('close')" @open="init">
        <div v-if="preview" class="dialog-stack">
            <div>
                <div class="dialog-stack__title">Pago que se elimina</div>
                <div class="soft-panel">
                    <div class="summary-list summary-list--full">
                        <div class="summary-list__row">
                            <div>
                                <div>{{ payment.method || 'Pago' }}</div>
                                <small v-if="paymentDetail" class="text-soft">{{ paymentDetail }}</small>
                            </div>
                            <span class="summary-list__value font-weight-bold">{{ money(payment.amount) }}</span>
                        </div>
                        <div class="summary-list__row summary-list__row--divided">
                            <span class="summary-list__label">Saldo pendiente de {{ credit.number_full }}</span>
                            <span class="summary-list__value font-weight-bold">{{ money(credit.balance) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div>
                <div class="dialog-stack__title">¿Qué hacer con el saldo?</div>
                <div class="segmented-block" role="radiogroup">
                    <el-button v-for="option in options" :key="option.value"
                               :type="action === option.value ? 'primary' : 'default'"
                               role="radio" :aria-checked="String(action === option.value)"
                               @click="action = option.value">{{ option.label }}</el-button>
                </div>
            </div>

            <template v-if="action === 'credit'">
                <div class="form-group mb-0">
                    <label class="control-label">Método de pago (crédito)</label>
                    <el-select v-model="methodId" class="w-100">
                        <el-option v-for="m in credit.methods" :key="m.id" :value="m.id"
                                   :label="`${m.description} (${m.number_days} días)`"></el-option>
                    </el-select>
                </div>
                <ul class="change-list">
                    <li>Condición de pago: <b>Contado → Crédito</b></li>
                    <li>Una cuota de <b>{{ money(credit.balance) }}</b> que vence el <b>{{ method ? method.date_of_due : '-' }}</b></li>
                    <li v-if="credit.has_fees">Se reemplazan las cuotas que tenía registradas</li>
                    <li v-if="credit.target_cash">Se registra en créditos de la caja #{{ credit.target_cash.id }}</li>
                </ul>
                <div v-if="!credit.target_cash" class="inline-notice inline-notice--warning">
                    <i class="el-icon-warning"></i>
                    <span>No tienes una caja abierta: el crédito no aparecerá en los créditos de ninguna caja.</span>
                </div>
                <div v-if="credit.sale_cash && credit.sale_cash.closed" class="inline-notice inline-notice--warning">
                    <i class="el-icon-warning"></i>
                    <span>La caja #{{ credit.sale_cash.id }}, donde se emitió, ya está cerrada: su arqueo no cambia, pero su reporte de ventas al crédito mostrará este comprobante.</span>
                </div>
            </template>
            <div v-else class="text-soft">
                {{ credit.number_full }} sigue al contado con un saldo pendiente de {{ money(credit.balance) }} y no figura en los créditos de caja.
            </div>
        </div>

        <span slot="footer" class="dialog-footer">
            <el-button @click="$emit('close')">Cancelar</el-button>
            <el-button type="primary" :loading="loading" @click="$emit('submit', {action, method_id: methodId})">
                {{ action === 'credit' ? 'Eliminar y pasar a crédito' : 'Eliminar pago' }}
            </el-button>
        </span>
    </el-dialog>
</template>

<script>
    export default {
        props: ['visible', 'preview', 'loading'],
        data() {
            return {
                action: 'credit',
                methodId: null,
                options: [
                    {value: 'credit', label: 'Pasar a crédito'},
                    {value: 'delete', label: 'Mantener al contado'},
                ],
            }
        },
        computed: {
            credit() {
                return this.preview.credit
            },
            payment() {
                return this.preview.payment
            },
            method() {
                return this.credit.methods.find(m => String(m.id) === String(this.methodId))
            },
            paymentDetail() {
                return [
                    this.payment.date_of_payment,
                    this.payment.cash ? `Caja #${this.payment.cash.id}` : null,
                ].filter(Boolean).join(' · ')
            },
        },
        methods: {
            init() {
                this.action = 'credit'
                this.methodId = this.credit.methods[0].id
            },
            money(value) {
                const symbol = this.credit.currency_type_id === 'USD' ? '$' : 'S/'
                return `${symbol} ${parseFloat(value).toFixed(2)}`
            },
        },
    }
</script>
