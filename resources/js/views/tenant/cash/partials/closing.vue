<template>
    <el-dialog
        title="Arqueo y cierre de caja"
        :visible="showDialog"
        @open="onOpen"
        @close="clickClose"
        :width="data && data.has_usd ? '760px' : '620px'"
        :close-on-click-modal="false"
        append-to-body
    >
        <div v-if="loading" class="text-center py-4">
            <i class="el-icon-loading"></i> Calculando el efectivo teórico...
        </div>

        <template v-else-if="blocker">
            <el-alert :title="blocker" type="warning" :closable="false" show-icon></el-alert>
        </template>

        <template v-else-if="data">
            <p class="text-muted small mb-3">
                {{ data.user }} · Apertura {{ data.opening }}
                <span v-if="data.reference_number"> · {{ data.reference_number }}</span>
                · {{ data.movements }} movimientos
            </p>

            <div class="row">
                <div :class="data.has_usd ? 'col-md-6' : 'col-md-12'">
                    <div class="arqueo-box mb-3">
                        <div class="arqueo-title">
                            {{ data.has_usd ? 'Soles' : 'Efectivo' }} &mdash; lo que debe haber en la caja
                        </div>
                        <div class="arqueo-line">
                            <span>Saldo inicial</span><span class="v">{{ money(data.beginning_balance) }}</span>
                        </div>
                        <div class="arqueo-line">
                            <span>Ingresos en efectivo</span><span class="v">{{ money(data.cash_income) }}</span>
                        </div>
                        <div class="arqueo-line">
                            <span>Egresos en efectivo</span><span class="v">&minus;{{ money(data.cash_egress) }}</span>
                        </div>
                        <div class="arqueo-line total">
                            <span>Efectivo teórico</span><span class="v">{{ money(data.expected_cash) }}</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-6" v-if="data.has_usd">
                    <div class="arqueo-box mb-3">
                        <div class="arqueo-title">Dólares &mdash; se cuentan en dólares</div>
                        <div class="arqueo-line">
                            <span>Saldo inicial</span><span class="v">{{ usd(data.beginning_balance_usd) }}</span>
                        </div>
                        <div class="arqueo-line">
                            <span>Ingresos en efectivo</span><span class="v">{{ usd(data.cash_income_usd) }}</span>
                        </div>
                        <div class="arqueo-line">
                            <span>Egresos en efectivo</span><span class="v">&minus;{{ usd(data.cash_egress_usd) }}</span>
                        </div>
                        <div class="arqueo-line total">
                            <span>Efectivo teórico</span><span class="v">{{ usd(data.expected_cash_usd) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <p class="text-muted small mb-3" v-if="data.other_means != 0">
                Además se cobraron <strong>{{ money(data.other_means) }}</strong> por tarjeta, transferencia o
                billetera. Ese dinero no está en la caja y no entra en el arqueo.
            </p>

            <div class="row">
                <div class="col-md-6">
                    <div class="form-group" :class="{'has-danger': errors.counted_amount}">
                        <label class="control-label">
                            {{ data.has_usd ? 'Soles contados' : 'Efectivo contado' }} <span class="text-danger">*</span>
                        </label>
                        <el-input :value="form.counted_amount" placeholder="0.00" inputmode="decimal" @input="setAmount('counted_amount', $event)">
                            <template slot="prepend">S/</template>
                        </el-input>
                        <small class="form-control-feedback" v-if="errors.counted_amount" v-text="errors.counted_amount"></small>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label class="control-label">Diferencia{{ data.has_usd ? ' en soles' : '' }}</label>
                        <div class="difference-box" :class="differenceClass(hasCount, difference)">
                            <span class="difference-value">{{ hasCount ? money(difference) : '—' }}</span>
                            <span class="difference-label">{{ differenceLabel(hasCount, difference) }}</span>
                        </div>
                    </div>
                </div>

                <template v-if="data.has_usd">
                    <div class="col-md-6">
                        <div class="form-group" :class="{'has-danger': errors.counted_amount_usd}">
                            <label class="control-label">
                                Dólares contados <span class="text-danger" v-if="usdRequired">*</span>
                            </label>
                            <el-input :value="form.counted_amount_usd" placeholder="0.00" inputmode="decimal" @input="setAmount('counted_amount_usd', $event)">
                                <template slot="prepend">$</template>
                            </el-input>
                            <small class="form-control-feedback" v-if="errors.counted_amount_usd" v-text="errors.counted_amount_usd"></small>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="control-label">Diferencia en dólares</label>
                            <div class="difference-box" :class="differenceClass(hasCountUsd, differenceUsd)">
                                <span class="difference-value">{{ hasCountUsd ? usd(differenceUsd) : '—' }}</span>
                                <span class="difference-label">{{ differenceLabel(hasCountUsd, differenceUsd) }}</span>
                            </div>
                        </div>
                    </div>
                </template>

                <div class="col-md-12">
                    <div class="form-group">
                        <label class="control-label">Observaciones</label>
                        <el-input
                            v-model="form.closing_notes"
                            type="textarea"
                            :rows="2"
                            :maxlength="255"
                            placeholder="Opcional. Obligatorio si hay diferencia."
                        ></el-input>
                        <small class="form-control-feedback" v-if="errors.closing_notes" v-text="errors.closing_notes"></small>
                    </div>
                </div>
            </div>
        </template>

        <span slot="footer" class="dialog-footer">
            <el-button @click="clickClose">Cancelar</el-button>
            <el-button
                type="primary"
                :loading="loading_submit"
                :disabled="!!blocker || loading"
                @click="submit"
            >Cerrar caja</el-button>
        </span>
    </el-dialog>
</template>

<style scoped>
.arqueo-box { border: 1px solid #dcdfe6; border-radius: 4px; padding: 14px 16px; }
.arqueo-title { font-size: 12px; font-weight: 600; color: #606266; margin-bottom: 8px; }
.arqueo-line { display: flex; justify-content: space-between; padding: 4px 0; font-size: 14px; }
.arqueo-line .v { font-variant-numeric: tabular-nums; font-weight: 500; }
.arqueo-line.total { border-top: 1px solid #303133; margin-top: 6px; padding-top: 8px; font-weight: 700; }
.difference-box {
    border: 1px solid #dcdfe6; border-radius: 4px; height: 40px;
    display: flex; align-items: center; justify-content: space-between; padding: 0 12px;
}
.difference-value { font-variant-numeric: tabular-nums; font-weight: 700; }
.difference-label { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; }
.difference-box.is-ok { border-color: #67c23a; color: #529b2e; background: #f0f9eb; }
.difference-box.is-short { border-color: #f56c6c; color: #c45656; background: #fef0f0; }
.difference-box.is-over { border-color: #e6a23c; color: #b88230; background: #fdf6ec; }
</style>

<script>
const isNumber = value => value !== '' && value !== null && value !== undefined && !isNaN(parseFloat(value));

export default {
    props: ['showDialog', 'recordId'],
    data() {
        return {
            resource: 'cash',
            loading: false,
            loading_submit: false,
            blocker: null,
            data: null,
            form: {},
            errors: {},
        };
    },
    computed: {
        hasCount() {
            return isNumber(this.form.counted_amount);
        },
        difference() {
            if (!this.hasCount || !this.data) return 0;
            return parseFloat((parseFloat(this.form.counted_amount) - this.data.expected_cash).toFixed(2));
        },
        hasCountUsd() {
            return !!(this.data && this.data.has_usd) && isNumber(this.form.counted_amount_usd);
        },
        differenceUsd() {
            if (!this.hasCountUsd) return 0;
            return parseFloat((parseFloat(this.form.counted_amount_usd) - this.data.expected_cash_usd).toFixed(2));
        },
        // Si en la caja debería haber dólares, contarlos es obligatorio; si no,
        // queda opcional para no pedir un cero a quien no los maneja.
        usdRequired() {
            return !!this.data && this.data.has_usd
                && (parseFloat(this.data.expected_cash_usd) !== 0 || parseFloat(this.data.beginning_balance_usd) !== 0);
        },
        hasAnyDifference() {
            return (this.hasCount && this.difference !== 0) || (this.hasCountUsd && this.differenceUsd !== 0);
        },
    },
    methods: {
        money(value) {
            return `S/ ${parseFloat(value || 0).toFixed(2)}`;
        },
        usd(value) {
            return `$ ${parseFloat(value || 0).toFixed(2)}`;
        },
        differenceClass(has_count, difference) {
            if (!has_count) return '';
            if (difference === 0) return 'is-ok';
            return difference < 0 ? 'is-short' : 'is-over';
        },
        differenceLabel(has_count, difference) {
            if (!has_count) return 'Ingresa el conteo';
            if (difference === 0) return 'Cuadra';
            return difference < 0 ? 'Faltante' : 'Sobrante';
        },
        initForm() {
            this.form = { counted_amount: '', counted_amount_usd: '', closing_notes: '' };
            this.errors = {};
            this.blocker = null;
            this.data = null;
        },
        async onOpen() {
            this.initForm();
            this.loading = true;

            try {
                const { data } = await this.$http.get(`/${this.resource}/closing-summary/${this.recordId}`);

                if (!data.success) {
                    this.blocker = data.message;
                } else {
                    this.blocker = data.blocker;
                    this.data = data.data;
                }
            } catch (error) {
                this.blocker = 'No se pudo calcular el efectivo teórico.';
            }

            this.loading = false;
        },
        clearError(field) {
            this.$delete(this.errors, field);
        },
        // Con el teclado numérico en español el separador sale como coma, y
        // parseFloat('2793,9') se queda en 2793: la diferencia salía mal.
        setAmount(field, value) {
            let amount = String(value || '').replace(/,/g, '.').replace(/[^0-9.]/g, '');
            const dot = amount.indexOf('.');
            if (dot !== -1) {
                amount = amount.slice(0, dot + 1) + amount.slice(dot + 1).replace(/\./g, '').slice(0, 2);
            }
            this.form[field] = amount;
            this.clearError(field);
        },
        validate() {
            this.errors = {};

            if (!this.hasCount) {
                this.$set(this.errors, 'counted_amount', 'Declara cuánto efectivo hay en la caja.');
            } else if (parseFloat(this.form.counted_amount) < 0) {
                this.$set(this.errors, 'counted_amount', 'El efectivo contado no puede ser negativo.');
            }

            if (this.usdRequired && !this.hasCountUsd) {
                this.$set(this.errors, 'counted_amount_usd', 'Declara cuántos dólares hay en la caja.');
            } else if (this.hasCountUsd && parseFloat(this.form.counted_amount_usd) < 0) {
                this.$set(this.errors, 'counted_amount_usd', 'Los dólares contados no pueden ser negativos.');
            }

            // Una diferencia sin explicación es justo lo que después nadie sabe justificar.
            if (this.hasAnyDifference && !this.form.closing_notes) {
                this.$set(this.errors, 'closing_notes', 'Explica la diferencia antes de cerrar.');
            }

            return Object.keys(this.errors).length === 0;
        },
        async submit() {
            if (!this.validate()) return;

            const confirmed = await this.confirmDifference();
            if (!confirmed) return;

            this.loading_submit = true;

            const params = {
                counted_amount: this.form.counted_amount,
                closing_notes: this.form.closing_notes,
            };

            if (this.hasCountUsd) {
                params.counted_amount_usd = this.form.counted_amount_usd;
            }

            try {
                const { data } = await this.$http.get(`/${this.resource}/close/${this.recordId}`, { params });

                if (data.success) {
                    this.$message({
                        message: data.message,
                        type: this.hasAnyDifference ? 'warning' : 'success',
                        duration: 6000,
                    });
                    this.$eventHub.$emit('reloadData');
                    this.$emit('closed');
                    this.clickClose();
                } else {
                    this.$message.error(data.message);
                }
            } catch (error) {
                this.$message.error('No se pudo cerrar la caja.');
            }

            this.loading_submit = false;
        },
        async confirmDifference() {
            if (!this.hasAnyDifference) return true;

            const parts = [];

            if (this.hasCount && this.difference !== 0) {
                parts.push(`${this.difference < 0 ? 'faltante' : 'sobrante'} de ${this.money(Math.abs(this.difference))}`);
            }

            if (this.hasCountUsd && this.differenceUsd !== 0) {
                parts.push(`${this.differenceUsd < 0 ? 'faltante' : 'sobrante'} de ${this.usd(Math.abs(this.differenceUsd))}`);
            }

            try {
                await this.$confirm(
                    `El conteo declara un ${parts.join(' y un ')}. ` +
                    'Quedará registrado en el cierre y no se puede modificar después.',
                    'Confirmar diferencia',
                    { confirmButtonText: 'Cerrar igual', cancelButtonText: 'Volver a contar', type: 'warning' }
                );
                return true;
            } catch (e) {
                return false;
            }
        },
        clickClose() {
            this.$emit('update:showDialog', false);
        },
    },
};
</script>
