<template>
    <el-dialog :title="titleDialog" :visible="showDialog" @close="close" @open="create" class="dialog-import">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-12 form-group" :class="{'has-danger': errors.file}">
                        <el-upload
                                ref="upload"
                                :headers="headers"
                                action="/restaurant/item-supplies/import"
                                :show-file-list="true"
                                :auto-upload="false"
                                :multiple="false"
                                :on-error="errorUpload"
                                :before-upload="onBeforeUpload"
                                :limit="1"
                                :data="form"
                                :on-success="successUpload">
                            <el-button slot="trigger" type="primary">Seleccione un archivo (xlsx)</el-button>
                        </el-upload>
                        <small class="form-control-feedback" v-if="errors.file" v-text="errors.file[0]"></small>
                    </div>
                    <div class="col-12 mt-4 mb-2">
                        <a class="text-dark mr-auto" href="#" @click.prevent="downloadTemplate">
                            <span class="mr-2">Descargar formato de ejemplo para asignar insumos</span>
                            <i class="fa fa-download"></i>
                        </a>
                    </div>
                    <div class="col-12 mt-2">
                        <div class="table-responsive">
                            <table class="table table-bordered table-sm text-center">
                                <thead class="bg-gray-100">
                                    <tr>
                                        <th>Codigo Interno Producto</th>
                                        <th>Nombre Insumo</th>
                                        <th>Cantidad</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>COD001 (Producto)</td>
                                        <td>Arroz (Insumo)</td>
                                        <td>0.250</td>
                                    </tr>
                                    <tr>
                                        <td>COD002 (Producto)</td>
                                        <td>Pollo (Insumo)</td>
                                        <td>1.5</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button type="primary" native-type="submit" :form="'dialog-form-' + _uid" :loading="loading_submit">Procesar</el-button>
        </span>
    </el-dialog>
</template>

<script>
    export default {
        props: ['showDialog'],
        data() {
            return {
                loading_submit: false,
                headers: headers_token,
                titleDialog: 'Importar Asignación de Insumos',
                errors: {},
                form: {}
            }
        },
        methods: {
            onBeforeUpload(file) {},
            create() {
                this.errors = {}
            },
            async submit() {
                this.loading_submit = true
                await this.$refs.upload.submit()
                this.loading_submit = false
            },
            close() {
                this.$emit('update:showDialog', false)
            },
            successUpload(response, file, fileList) {
                if (response.success) {
                    this.$message.success(response.message)
                    this.$eventHub.$emit('reloadData')
                    this.$refs.upload.clearFiles()
                    this.close()
                } else {
                    this.$message({message:response.message, type: 'error'})
                }
            },
            errorUpload(error) {
                console.log(error)
            },
            downloadTemplate() {
                window.location.href = '/restaurant/item-supplies/download-template';
            }
        }
    }
</script>
