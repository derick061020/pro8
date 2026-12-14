<template>
    <el-dialog :title="titleDialog" :visible="showDialog" @close="close" @open="create">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-md-4">
                        <div class="form-group" :class="{'has-danger': errors.type}">
                            <label class="control-label">Tipo</label>
                            <el-select v-model="form.type" :disabled="!!recordId">
                                <el-option v-for="option in types" :key="option.id" :value="option.id" :label="option.description"></el-option>
                            </el-select>
                            <small class="form-control-feedback" v-if="errors.type" v-text="errors.type[0]"></small>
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
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button type="primary" native-type="submit" :form="'dialog-form-' + _uid" :loading="loading_submit">Guardar</el-button>
        </span>
    </el-dialog>
</template>

<script>

    import {reasonTypes} from './types'

    export default {
        props: ['showDialog', 'recordId', 'recordType'],
        data() {
            return {
                loading_submit: false,
                titleDialog: null,
                types: reasonTypes,
                errors: {},
                form: {},
            }
        },
        created() {
            this.initForm()
        },
        methods: {
            initForm() {
                this.errors = {}
                this.form = {
                    id: null,
                    type: null,
                    description: null,
                }
            },
            getResource(type) {
                return reasonTypes.find(row => row.id === type).resource
            },
            create() {
                this.titleDialog = (this.recordId)? 'Editar motivo':'Nuevo motivo'
                if (this.recordId) {
                    this.form.type = this.recordType
                    this.$http.get(`/${this.getResource(this.recordType)}/record/${this.recordId}`)
                        .then(response => {
                            this.form = {...response.data, type: this.recordType}
                        })
                }
            },
            submit() {
                if (!this.form.type) {
                    this.errors = {type: ['El campo tipo es obligatorio.']}
                    return
                }

                this.loading_submit = true
                this.$http.post(`/${this.getResource(this.form.type)}`, {
                        id: this.form.id,
                        description: this.form.description,
                    })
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
