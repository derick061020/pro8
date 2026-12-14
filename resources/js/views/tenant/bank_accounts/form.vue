<template>
    <el-dialog :title="titleDialog" :visible="showDialog" @close="close" @open="create">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group" :class="{'has-danger': errors.type}">
                            <label class="control-label">Tipo de cuenta</label>
                            <el-select v-model="form.type" @change="onTypeChange">
                                <el-option v-for="option in account_types" :key="option.id" :value="option.id" :label="option.description"></el-option>
                            </el-select>
                            <small class="form-control-feedback" v-if="errors.type" v-text="errors.type[0]"></small>
                        </div>
                    </div>

                    <div v-if="form.type === 'bank'" class="col-md-4">
                        <div class="form-group" :class="{'has-danger': errors.bank_id}">
                            <label class="control-label">Banco</label>
                            <el-select v-model="form.bank_id">
                                <el-option v-for="option in banks" :key="option.id" :value="option.id" :label="option.description"></el-option>
                            </el-select>
                            <small class="form-control-feedback" v-if="errors.bank_id" v-text="errors.bank_id[0]"></small>
                        </div>
                    </div>
                    <div class="col-md-8">
                        <div class="form-group" :class="{'has-danger': errors.description}">
                            <label class="control-label">Descripción</label>
                            <el-input v-model="form.description"></el-input>
                            <small class="form-control-feedback" v-if="errors.description" v-text="errors.description[0]"></small>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-8">
                        <div class="form-group" :class="{'has-danger': errors.number}">
                            <label class="control-label">Número</label>
                            <el-input v-model="form.number"></el-input>
                            <small class="form-control-feedback" v-if="errors.number" v-text="errors.number[0]"></small>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="form-group" :class="{'has-danger': errors.currency_type_id}">
                            <label class="control-label">Moneda</label>
                            <el-select v-model="form.currency_type_id">
                                <el-option v-for="option in currency_types" :key="option.id" :value="option.id" :label="option.description"></el-option>
                            </el-select>
                            <small class="form-control-feedback" v-if="errors.currency_type_id" v-text="errors.currency_type_id[0]"></small>
                        </div>
                    </div>
                    <div class="col-md-8">
                        <div class="form-group" :class="{'has-danger': errors.cci}">
                            <label class="control-label">CCI</label>
                            <el-input v-model="form.cci"></el-input>
                            <small class="form-control-feedback" v-if="errors.cci" v-text="errors.cci[0]"></small>
                        </div>
                    </div>
                    <div class="col-md-4" v-if="hasBalance">
                        <div class="form-group" :class="{'has-danger': errors.initial_balance}">
                            <label class="control-label">Saldo inicial</label>
                            <el-input v-model="form.initial_balance"></el-input>
                            <small class="form-control-feedback" v-if="errors.initial_balance" v-text="errors.initial_balance[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-12">
                        <div class="form-group">
                            <label class="control-label">¿Para qué se usa?</label>
                            <div class="d-flex gap-4">
                                <el-checkbox v-model="form.receives_income">Recibe cobros</el-checkbox>
                                <el-checkbox v-model="form.allows_payments">Permite pagos</el-checkbox>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-8 form-group mt-3" v-if="form.type === 'bank' || form.type === 'wallet'">
                        <el-switch v-model="form.show_in_documents"></el-switch>
                        <label class="ms-2">Visualizar en el pdf al generar comprobantes</label>
                    </div>

                    <div class="col-md-4" v-if="establishments.length > 1">
                        <div class="form-group" :class="{'has-danger': errors.establishment_id}">
                            <label class="control-label">Sucursal</label>
                            <el-select v-model="form.establishment_id" clearable placeholder="Todas las sucursales">
                                <el-option v-for="option in establishments" :key="option.id" :value="option.id" :label="option.description"></el-option>
                            </el-select>
                            <small class="form-control-feedback" v-if="errors.establishment_id" v-text="errors.establishment_id[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-12" v-if="recordId">
                        <div class="form-group">
                            <label class="control-label">Logotipo</label>
                            <div class="d-flex align-items-center gap-3">
                                <img v-if="form.logo_url" :src="form.logo_url" alt="" class="destination-logo">
                                <span v-else class="destination-monogram">{{ initials }}</span>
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
.destination-logo { width: 44px; height: 44px; object-fit: contain; }
.destination-monogram {
    width: 44px; height: 44px; border-radius: 8px; background: #6b7780; color: #fff;
    font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
}
</style>

<script>

    import {EventBus} from '../../../helpers/bus'

    export default {
        props: ['showDialog', 'recordId'],
        data() {
            return {
                account_types: [],
                headers: headers_token,
                loading_submit: false,
                titleDialog: null,
                resource: 'bank_accounts',
                errors: {},
                form: {},
                banks: [],
                currency_types: [],
                establishments: [],
                select_establishment_bank_account: false,
            }
        },
        async created() {
            this.initForm()
            await this.$http.get(`/${this.resource}/tables`)
                            .then(response => {
                                this.banks = response.data.banks
                                this.account_types = response.data.account_types
                                this.currency_types = response.data.currency_types
                                this.establishments = response.data.establishments
                                this.select_establishment_bank_account = response.data.select_establishment_bank_account
                            })
        },
        computed: {
            selectedType() {
                return this.account_types.find(type => type.id === this.form.type)
            },
            // La tarjeta de la empresa no guarda dinero propio: lo que hay ahi
            // es lo consumido pendiente de liquidar, y se cuadra contra el
            // estado de cuenta.
            hasBalance() {
                const type = this.selectedType

                return type ? type.has_balance !== false : true
            },
            initials() {
                const words = (this.form.description || '').trim().split(/\s+/)

                return words.length > 1
                    ? (words[0][0] + words[1][0]).toUpperCase()
                    : (this.form.description || '').substring(0, 2).toUpperCase()
            },

        },
        methods: {
            onLogoUploaded(response) {
                if (response.success) {
                    this.$set(this.form, 'logo_url', response.logo_url)
                    this.$message.success(response.message)
                    this.$eventHub.$emit('reloadData')
                } else {
                    this.$message.error('No se pudo subir el logotipo')
                }
            },
            onTypeChange() {
                // Una pasarela o una billetera no pertenecen a ningún banco.
                if (this.form.type !== 'bank') this.form.bank_id = null

                if (this.form.type !== 'bank' && this.form.type !== 'wallet') {
                    this.form.show_in_documents = false
                }

                if (!this.hasBalance) this.form.initial_balance = 0

                // Se precargan segun el tipo y quedan editables: hay negocios
                // que si pagan desde el saldo de su billetera.
                const type = this.selectedType

                if (type) {
                    this.form.receives_income = type.receives_income
                    this.form.allows_payments = type.allows_payments
                }
            },
            initForm() {
                this.errors = {}
                this.form = {
                    type: 'bank',
                    id: null,
                    bank_id: null,
                    description: null,
                    number: null,
                    currency_type_id: null,
                    cci: null,
                    initial_balance: 0,
                    show_in_documents: false,
                    establishment_id: null,
                    select_establishment_bank_account: false,
                    receives_income: true,
                    allows_payments: true,
                }
            },
            async create() 
            {
                this.titleDialog = (this.recordId)? 'Editar Cuenta Bancaria':'Nueva Cuenta Bancaria'

                if (this.recordId) {
                    await this.$http.get(`/${this.resource}/record/${this.recordId}`)
                        .then(response => {
                            this.form = response.data.data
                        })
                } else {
                    this.setDefaultCurrency()
                }

                this.setData()
            },
            setDefaultCurrency() {
                const soles = this.currency_types.find(c => c.id === 'PEN')
                if (soles) {
                    this.form.currency_type_id = 'PEN'
                } else if (this.currency_types.length) {
                    this.form.currency_type_id = this.currency_types[0].id
                }
            },
            setData()
            {
                this.form.select_establishment_bank_account = this.select_establishment_bank_account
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
