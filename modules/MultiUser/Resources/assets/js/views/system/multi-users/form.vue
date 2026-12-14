<template>
    <el-dialog :title="titleDialog"
               :visible="showDialog"
               :append-to-body="true"
               @close="close"
               @open="create">
        <p class="text-muted">
            Vincula otra empresa a la cuenta del usuario: ingresará a todas sus empresas con el mismo correo y contraseña.
        </p>

        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-md-12">
                        <div :class="{'has-danger': errors.composed_id}"
                                class="form-group">
                            <label class="control-label">1. Usuario (dueño de la cuenta)</label>
                            <el-select
                                v-model="form.composed_id"
                                filterable
                                :loading="loading_tables"
                                placeholder="Busca por nombre o correo"
                                popper-class="mu-select-dropdown"
                                @change="changeUser">

                                <el-option
                                    v-for="option in users"
                                    :key="option.composed_id"
                                    :label="option.full_name"
                                    :value="option.composed_id">
                                    <div class="mu-option">
                                        <span class="mu-option-name">{{ option.name }}</span>
                                        <span class="mu-option-caption">{{ option.email }} · {{ option.client_full_name }}</span>
                                    </div>
                                </el-option>

                            </el-select>
                            <div v-if="form.user && form.user.client_full_name" class="mu-origin-hint">
                                Su empresa principal: <b>{{ form.user.client_full_name }}</b>
                            </div>
                            <small v-if="errors.composed_id" class="form-control-feedback" v-text="errors.composed_id[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-12">
                        <div :class="{'has-danger': errors.destination_client_ids}"
                                class="form-group">
                            <label class="control-label">2. Empresas a vincular con su cuenta</label>
                            <el-select v-model="picker_id"
                                        filterable
                                        :disabled="!form.composed_id"
                                        :loading="loading_tables"
                                        :placeholder="companiesPlaceholder"
                                        popper-class="mu-select-dropdown"
                                        @change="addCompany">
                                <el-option v-for="option in remainingClients"
                                            :key="'ok-' + option.id"
                                            :label="option.full_name"
                                            :value="option.id">
                                    <div class="mu-option">
                                        <span class="mu-option-name">{{ option.full_name }}</span>
                                    </div>
                                </el-option>
                                <el-option v-for="option in unavailableClients"
                                            :key="'no-' + option.id"
                                            :label="option.full_name"
                                            :value="'unavailable-' + option.id"
                                            disabled>
                                    <div class="mu-option mu-option--unavailable">
                                        <span class="mu-option-name">{{ option.full_name }}</span>
                                        <span class="mu-option-caption">{{ option.reason }}</span>
                                    </div>
                                </el-option>
                            </el-select>
                            <button v-if="form.composed_id && remainingClients.length > 1"
                                    type="button"
                                    class="mu-add-rest"
                                    @click="addAll">
                                Agregar las {{ remainingClients.length }} restantes
                            </button>
                            <div v-if="selectedClients.length" class="mu-picked">
                                <div v-for="client in selectedClients" :key="client.id" class="mu-picked-row">
                                    <span>{{ client.full_name }}</span>
                                    <button type="button" @click="removeCompany(client.id)">Quitar</button>
                                </div>
                            </div>
                            <div v-if="form.composed_id" class="mu-origin-hint">
                                <template v-if="!availableClients.length">
                                    Este correo ya está en todas las empresas disponibles: no hay nada nuevo que vincular.
                                </template>
                                <template v-else>
                                    Si no encuentras una empresa, casi seguro ese correo <b>ya está registrado</b> ahí (o ya está vinculada). Aparece en gris con el motivo.
                                </template>
                            </div>
                            <small v-if="errors.destination_client_ids" class="form-control-feedback" v-text="errors.destination_client_ids[0]"></small>
                        </div>
                    </div>
                </div>

            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button :loading="loading_submit"
                       :disabled="!canSubmit"
                       native-type="submit"
                       :form="'dialog-form-' + _uid"
                       type="primary">{{ submitLabel }}
            </el-button>
        </span>
    </el-dialog>
</template>

<script>

export default {
    props: {
        showDialog: Boolean,
        recordId: null,
        composedId: {
            type: String,
            default: null,
        },
    },
    data() {
        return {
            loading_submit: false,
            loading_tables: false,
            titleDialog: null,
            resource: 'multi-users',
            errors: {},
            form: {},
            picker_id: null,
            clients: [],
            users: [],
        }
    },
    async created()
    {
        await this.initForm()
        await this.getTables()
    },
    computed:
    {
        originClientId()
        {
            return this.form.user ? this.form.user.client_id : null
        },
        linkedClientIds()
        {
            return this.form.user ? (this.form.user.linked_client_ids || []) : []
        },
        registeredClientIds()
        {
            if (!this.form.user || !this.form.user.email) return []

            return this.users
                .filter(user => user.email === this.form.user.email)
                .map(user => user.client_id)
        },
        availableClients()
        {
            if (!this.form.user || !this.form.user.email) return []

            const linked = this.linkedClientIds
            const registered = this.registeredClientIds

            return this.clients.filter(client => !linked.includes(client.id) && !registered.includes(client.id))
        },
        /**
         * Empresas que el filtro oculta a propósito: para que al buscarlas
         * el usuario vea por qué no se pueden vincular (no parece un error).
         */
        unavailableClients()
        {
            if (!this.form.user || !this.form.user.email) return []

            const selected = this.form.destination_client_ids || []
            const linked = this.linkedClientIds
            const registered = this.registeredClientIds
            const originId = this.originClientId

            return this.clients
                .filter(client => client.id !== originId)
                .filter(client => !selected.includes(client.id))
                .filter(client => linked.includes(client.id) || registered.includes(client.id))
                .map(client => ({
                    ...client,
                    reason: linked.includes(client.id)
                        ? 'Ya está vinculada a esta cuenta'
                        : 'Este correo ya está registrado en esa empresa',
                }))
        },
        selectedClients()
        {
            const ids = this.form.destination_client_ids || []
            return this.clients.filter(client => ids.includes(client.id))
        },
        remainingClients()
        {
            const ids = this.form.destination_client_ids || []
            return this.availableClients.filter(client => !ids.includes(client.id))
        },
        companiesPlaceholder()
        {
            if (!this.form.composed_id) return 'Primero elige el usuario'
            if (!this.remainingClients.length) return 'No hay empresas nuevas para vincular'
            return 'Busca por RUC o razón social'
        },
        canSubmit()
        {
            return !!(this.form.composed_id && this.selectedClients.length)
        },
        submitLabel()
        {
            const count = this.selectedClients.length
            if (count > 1) return `Vincular ${count} empresas`
            return 'Vincular empresa'
        },
    },
    methods:
    {
        changeUser()
        {
            this.form.user = { ..._.find(this.users, {composed_id : this.form.composed_id}) }

            this.form.destination_client_ids = (this.form.destination_client_ids || [])
                .filter(id => _.find(this.availableClients, {id}))
            this.picker_id = null
        },
        addCompany(id)
        {
            if (!id || (typeof id === 'string' && id.indexOf('unavailable-') === 0)) {
                this.picker_id = null
                return
            }
            if (!this.form.destination_client_ids.includes(id)) {
                this.form.destination_client_ids.push(id)
            }
            this.$nextTick(() => {
                this.picker_id = null
            })
        },
        addAll()
        {
            this.remainingClients.forEach(client => {
                if (!this.form.destination_client_ids.includes(client.id)) {
                    this.form.destination_client_ids.push(client.id)
                }
            })
            this.picker_id = null
        },
        removeCompany(id)
        {
            this.form.destination_client_ids = this.form.destination_client_ids.filter(row => row !== id)
        },
        async getTables()
        {
            this.loading_tables = true
            await this.$http.get(`/${this.resource}/tables`)
                        .then(response => {
                            this.clients = response.data.clients
                            this.users = response.data.users
                        })
                        .finally(() => {
                            this.loading_tables = false
                        })
        },
        initForm() {
            this.errors = {}
            this.picker_id = null
            this.form = {
                destination_client_ids: [],
                composed_id: null,
                user: {}
            }

        },
        async create()
        {
            this.titleDialog = 'Vincular otra empresa al usuario'

            if (!this.composedId) return

            if (!this.users.length) await this.getTables()

            if (!_.find(this.users, {composed_id: this.composedId})) return

            this.form.composed_id = this.composedId
            this.changeUser()

            this.titleDialog = `Vincular otra empresa a ${this.form.user.name}`
        },
        async submit()
        {
            this.loading_submit = true

            await this.$http.post(`/${this.resource}`, this.form)
                .then(response => {

                    if (response.data.success)
                    {
                        this.$message.success(response.data.message)
                        this.$eventHub.$emit('reloadData')
                        this.getTables()
                        this.close()
                    }
                    else
                    {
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
                .finally(() => {
                    this.loading_submit = false
                })
        },
        close()
        {
            this.$emit('update:showDialog', false)
            this.initForm()
        },
    }
}
</script>

<style>
.mu-add-rest{
    display: inline-block;
    margin-top: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--primary-color);
    font-size: 12px;
    cursor: pointer;
}
.mu-picked{
    margin-top: 8px;
    border: 1px solid var(--accent-color);
    border-radius: 8px;
    overflow: hidden;
}
.mu-picked-row{
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 7px 10px;
    background: #fff;
    font-size: 13px;
    color: var(--dark-color);
}
.mu-picked-row + .mu-picked-row{
    border-top: 1px solid var(--accent-color);
}
.mu-picked-row span{
    min-width: 0;
}
.mu-picked-row button{
    flex: 0 0 auto;
    padding: 0;
    border: 0;
    background: none;
    color: #c45656;
    font-size: 12px;
    cursor: pointer;
}
.mu-option--unavailable .mu-option-name{
    color: #8a94a6;
}
.mu-option--unavailable .mu-option-caption{
    color: #c45656;
}
</style>
