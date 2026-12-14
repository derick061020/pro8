<template>
    <el-dialog :title="titleDialog" :visible="showDialog" @close="close" @open="create">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-md-8">
                        <div class="form-group" :class="{'has-danger': errors.description}">
                            <label class="control-label">Descripción</label>
                            <el-input v-model="form.description"></el-input>
                            <small class="form-control-feedback" v-if="errors.description" v-text="errors.description[0]"></small>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="form-group" :class="{'has-danger': errors.is_credit}">
                            <label class="control-label">Tipo de pago</label>

                            <el-select
                                v-model="form.is_credit"
                                clearable
                                placeholder=""
                            >
                                <el-option
                                    v-for="of in is_credit_text"
                                    :key="of.id"
                                    :value="of.id"
                                    :label="of.name"
                                ></el-option>
                            </el-select>

                            <small
                                class="form-control-feedback"
                                v-if="errors.is_credit"
                                v-text="errors.is_credit[0]"
                            ></small>
                        </div>
                    </div>
                    <div class="col-md-12" v-show="!form.is_credit">
                        <div class="form-group">
                            <label class="control-label">¿Para qué se usa?</label>
                            <div class="d-flex gap-4">
                                <el-checkbox v-model="form.use_for_income">Para cobrar</el-checkbox>
                                <el-checkbox v-model="form.use_for_expense">Para pagar</el-checkbox>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6" v-show="!form.is_credit">
                        <div class="form-group">
                            <label class="control-label">¿Entra a la caja?</label>
                            <el-select v-model="form.goes_to_cash_drawer" @change="onDrawerChange">
                                <el-option :value="true" label="Sí, es efectivo"></el-option>
                                <el-option :value="false" label="No, llega a una cuenta"></el-option>
                            </el-select>
                        </div>
                    </div>

                    <!-- Una sola cuenta: si cobra y paga, el dinero entra y sale del mismo lugar. -->
                    <div class="col-md-6" v-show="!form.is_credit && !form.goes_to_cash_drawer && (form.use_for_income || form.use_for_expense)">
                        <div class="form-group">
                            <label class="control-label">{{ accountLabel }}</label>
                            <el-select v-model="form.destination_rule" filterable>
                                <el-option value="any" :label="askLabel"></el-option>

                                <el-option-group label="Cualquier cuenta de este tipo">
                                    <el-option
                                        v-for="type in accountTypes"
                                        :key="type.value"
                                        :value="type.value"
                                        :label="type.label"
                                    ></el-option>
                                </el-option-group>

                                <el-option-group label="Una cuenta concreta">
                                    <el-option
                                        v-for="account in accounts"
                                        :key="account.id"
                                        :value="`account:${account.id}`"
                                        :label="account.description"
                                    ></el-option>
                                </el-option-group>
                            </el-select>
                        </div>
                    </div>

                    <div class="col-md-3" v-show="form.is_credit">
                        <label class="control-label">Número de dias</label>
                        <el-input v-model="form.number_days" :maxlength="3"></el-input>
                    </div>

                    <div class="col-md-12" v-if="recordId">
                        <div class="form-group">
                            <label class="control-label">Logotipo</label>
                            <div class="d-flex align-items-center gap-3">
                                <img v-if="form.logo_url" :src="form.logo_url" alt="" class="method-logo">
                                <span v-else class="method-monogram" :style="{ backgroundColor: form.monogram_color }">{{ form.initials }}</span>
                                <el-upload
                                    :action="`/${resource}/logo/${recordId}`"
                                    :headers="headers"
                                    :show-file-list="false"
                                    :on-success="onLogoUploaded"
                                    accept="image/*"
                                >
                                    <el-button size="small">Subir logotipo</el-button>
                                </el-upload>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button type="primary" native-type="submit" :form="'dialog-form-' + _uid" :loading="loading_submit">Guardar</el-button>
        </span>
    </el-dialog>
</template>

<style scoped>
.method-logo { width: 44px; height: 44px; object-fit: contain; }
.method-monogram {
    width: 44px; height: 44px; border-radius: 8px; color: #fff;
    font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
}
</style>

<script>

    export default {
        props: ['showDialog', 'recordId'],
        data() {
            return {
                all_accounts: [],
                headers: headers_token,
                loading_submit: false,
                titleDialog: null,
                is_credit_text: [
                    {
                        'id': 0,
                        'name': 'Contado',
                    },
                    {
                        'id': 1,
                        'name': 'Crédito',
                    }
                ],
                resource: 'payment-method-types',
                errors: {},
                form: {},
                options: [],
            }
        },
        created() {
            this.initForm()
            this.$http.get('/bank_accounts/records')
                .then(response => {
                    // Una sola lista: cada cuenta dice si recibe cobros y si permite pagos.
                    this.all_accounts = response.data.data.map(row => ({
                        id: row.id,
                        type: row.type,
                        receives_income: row.receives_income !== false,
                        allows_payments: row.allows_payments !== false,
                        description: row.type === 'bank' ? `${row.bank_description} - ${row.description}` : row.description,
                    }))
                })
        },
        computed: {
            // Solo las cuentas que sirven para todo lo marcado.
            accounts() {
                return this.all_accounts.filter(account =>
                    (!this.form.use_for_income || account.receives_income) &&
                    (!this.form.use_for_expense || account.allows_payments))
            },
            accountTypes() {
                return [
                    {value: 'type:bank', label: 'Cualquier banco', income: true, expense: true},
                    {value: 'type:wallet', label: 'Cualquier billetera', income: true, expense: true},
                    {value: 'type:gateway', label: 'Cualquier pasarela', income: true, expense: false},
                    {value: 'type:card', label: 'Cualquier tarjeta de la empresa', income: false, expense: true},
                ].filter(type => (!this.form.use_for_income || type.income) && (!this.form.use_for_expense || type.expense))
            },
            accountLabel() {
                if (this.form.use_for_income && this.form.use_for_expense) return '¿Qué cuenta usa para cobrar y pagar?'
                return this.form.use_for_expense ? '¿De dónde sale este pago?' : '¿A dónde va este cobro?'
            },
            askLabel() {
                if (this.form.use_for_income && this.form.use_for_expense) return 'Preguntar al registrar'
                return this.form.use_for_expense ? 'Preguntar al pagar' : 'Preguntar al cobrar'
            },
        },
        watch: {
            // Si la cuenta elegida deja de servir para lo marcado, se vuelve a preguntar.
            'form.use_for_income'() { this.resetInvalidAccount() },
            'form.use_for_expense'() { this.resetInvalidAccount() },
        },
        methods: {
            resetInvalidAccount() {
                const rule = this.form.destination_rule || 'any'

                if (rule.startsWith('type:') && !this.accountTypes.some(type => type.value === rule)) {
                    this.form.destination_rule = 'any'
                }

                if (rule.startsWith('account:')) {
                    const id = Number(rule.split(':')[1])
                    const known = this.all_accounts.some(account => account.id === id)

                    // Solo si la cuenta existe y no sirve: mientras carga la lista no se toca.
                    if (known && !this.accounts.some(account => account.id === id)) {
                        this.form.destination_rule = 'any'
                    }
                }
            },
            onLogoUploaded(response) {
                if (response.success) {
                    this.$set(this.form, 'logo_url', response.logo_url)
                    this.$message.success(response.message)
                    this.$eventHub.$emit('reloadData')
                } else {
                    this.$message.error('No se pudo subir el logotipo')
                }
            },

            onDrawerChange() {
                // El efectivo entra y sale de la caja: no admite cuenta.
                if (this.form.goes_to_cash_drawer) {
                    this.form.destination_rule = 'any'
                }
            },

            initForm() {
                this.errors = {}
                this.form = {
                    id: null,
                    description: null,
                    is_credit: 0,
                    number_days: 0,
                    // Solo el efectivo entra a la caja; el resto se cuadra fuera.
                    goes_to_cash_drawer: true,
                    destination_rule: 'any',
                    // Lo habitual es cobrar; pagar se marca a proposito.
                    use_for_income: true,
                    use_for_expense: false,
                }
            },
            create() {
                this.titleDialog = (this.recordId)? 'Editar método de pago':'Nuevo método de pago'
                if (this.recordId) {
                    this.$http.get(`/${this.resource}/record/${this.recordId}`)
                        .then(response => {
                            this.form = response.data
                        })
                }
            },
            submit() {
                this.loading_submit = true
                this.$http.post(`/${this.resource}`, this.form)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message)
                            this.$eventHub.$emit('reloadData')
                            this.close()
                        } else {
                            this.$message.error(response.data.message)
                        }
                    })
                    .catch(error => {
                        if (error.response.status === 422) {
                            this.errors = error.response.data
                        } else {
                            console.log(error)
                        }
                    })
                    .then(() => {
                        this.loading_submit = false
                    })
            },
            close() {
                this.$emit('update:showDialog', false)
                this.initForm()
            },
        }
    }
</script>
