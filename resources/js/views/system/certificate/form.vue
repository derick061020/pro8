<template>
    <el-dialog :title="titleDialog" :visible="showDialog" @close="close" @open="create" class="certificate-form">
        <div class="form-body">
            <div class="certificate-fields">
                <div class="certificate-field certificate-file">
                    <div class="form-group" :class="{'has-danger': errors.certificate}">
                        <label class="control-label">Certificado digital (.pfx)</label>
                        <el-upload
                                   ref="upload"
                                   :headers="headers"
                                   :data="{'password': form.password}"
                                   action="/certificates/uploads"
                                   :show-file-list="false"
                                   :auto-upload="false"
                                   :multiple="false"
                                   accept=".pfx"
                                   :on-error="errorUpload"
                                   :on-change="onFileChange"
                                   :on-success="successUpload">
                            <el-button slot="trigger" type="primary">Seleccionar un archivo (.pfx)</el-button>
                        </el-upload>
                        <small v-if="selectedFileName" class="selected-certificate" role="status">
                            <i class="el-icon-circle-check"></i>{{ selectedFileName }}
                        </small>
                        <small class="form-control-feedback" v-if="errors.certificate" v-text="errors.certificate[0]"></small>
                    </div>
                </div>
                <div class="certificate-field certificate-password">
                    <div class="form-group certificate-password" :class="{'has-danger': errors.password}">
                        <label class="control-label">Contraseña</label>
                        <el-input v-model="form.password" :type="showPassword ? 'text' : 'password'">
                            <i slot="suffix" class="el-input__icon el-icon-view password-toggle"
                               :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                               role="button" tabindex="0"
                               @click="showPassword = !showPassword"
                               @keydown.enter.prevent="showPassword = !showPassword"
                               @keydown.space.prevent="showPassword = !showPassword"></i>
                        </el-input>
                        <small class="form-control-feedback" v-if="errors.password" v-text="errors.password[0]"></small>
                    </div>
                </div>
            </div>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button @click.prevent="close()">Cancelar</el-button>
            <el-button type="primary" @click.prevent="clickUpload" :loading="loading_submit">Aceptar</el-button>
        </span>
    </el-dialog>
</template>

<script>

    import {EventBus} from '../../../helpers/bus'

    export default {
        props: ['showDialog', 'recordId'],
        data() {
            return {
                loading_submit: false,
                headers: headers_token,
                titleDialog: null,
                resource: 'items',
                errors: {},
                form: {},
                selectedFileName: null,
                showPassword: false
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
                    certificate: null,
                    password: null,
                }
                this.selectedFileName = null
                this.showPassword = false
            },
            create() {
                this.titleDialog = 'Subir certificado'
            },
            onFileChange(file) {
                this.selectedFileName = file.name
            },
//            submit() {
//                this.loading_submit = true
//                this.$http.post(`/${this.resource}`, this.form)
//                    .then(response => {
//                        if (response.data.success) {
//                            this.$message.success(response.data.message)
//                            this.$eventHub.$emit('reloadData')
//                            this.close()
//                        } else {
//                            this.$message.error(response.data.message)
//                        }
//                    })
//                    .catch(error => {
//                        if (error.response.status === 422) {
//                            this.errors = error.response.data.errors
//                        } else {
//                            console.log(error)
//                        }
//                    })
//                    .then(() => {
//                        this.loading_submit = false
//                    })
//            },
            clickUpload() {
                this.$refs.upload.submit();
            },
            close() {
                this.$emit('update:showDialog', false)
                if (this.$refs.upload) this.$refs.upload.clearFiles()
                this.initForm()
            },
            successUpload(response, file, fileList) {
                if (response.success) {
                    this.$message.success(response.message)
                    this.$eventHub.$emit('reloadData')
                    this.close()
                } else {
                    this.$message({message:response.message, type: 'error'})
                }
            },
            errorUpload(response) {
                console.log(response)
            }
        }
    }
</script>

<style scoped>
.form-group.certificate-file > label.control-label,
.certificate-file > .form-group > label.control-label {
    display: block !important;
    position: static !important;
    transform: none !important;
    margin: 0 0 8px !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    font-size: 12px;
    z-index: auto !important;
}
.selected-certificate {
    display: inline-block;
    margin-top: 0.5rem;
    color: #28a745;
}

.selected-certificate i {
    margin-right: 0.25rem;
}

.password-toggle {
    cursor: pointer;
}

.certificate-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
}

.certificate-field {
    min-width: 0;
}

::v-deep .el-dialog__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.75rem;
}

::v-deep .el-dialog__footer .el-button + .el-button {
    margin-left: 0;
}

@media (max-width: 767px) {
    .certificate-fields {
        grid-template-columns: 1fr;
    }
}
</style>
