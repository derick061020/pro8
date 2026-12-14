<template>
    <el-dialog 
        :title="title" 
        :visible.sync="dialogVisible" 
        width="550px" 
        @close="handleClose"
        :close-on-click-modal="false">
        
        <div class="import-content">
            <!-- Instrucciones -->
            <div class="info-section">
                <div class="info-header">
                    <i class="el-icon-info"></i>
                    <span>Instrucciones</span>
                </div>
                <p class="info-text">
                    Descarga la plantilla, llénala con tus datos y súbela para importar masivamente.
                </p>
            </div>

            <!-- Botón de descarga -->
            <div class="download-section">
                <a href="#" @click.prevent="downloadTemplate" class="download-link">
                    Descargar formato de ejemplo para importar
                    <i class="el-icon-download"></i>
                </a>
            </div>

            <!-- Selector de archivo -->
            <div class="upload-section">
                <el-upload
                    ref="upload"
                    :action="uploadUrl"
                    :headers="headers"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :before-upload="beforeUpload"
                    :auto-upload="false"
                    :limit="1"
                    :show-file-list="true"
                    accept=".xlsx,.xls">
                    <el-button type="primary" icon="el-icon-folder-opened">
                        Seleccione un archivo (.xlsx)
                    </el-button>
                    <div slot="tip" class="el-upload__tip">
                        Solo archivos Excel (.xlsx, .xls)
                    </div>
                </el-upload>
            </div>
        </div>

        <span slot="footer" class="dialog-footer">
            <el-button @click="handleClose">Cancelar</el-button>
            <el-button type="primary" @click="submitUpload" :loading="uploading">
                Importar
            </el-button>
        </span>
    </el-dialog>
</template>

<script>
export default {
    name: 'ImportModal',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: 'Importar desde Excel'
        },
        uploadUrl: {
            type: String,
            required: true
        },
        downloadUrl: {
            type: String,
            required: true
        }
    },
    data() {
        return {
            uploading: false,
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
            }
        }
    },
    computed: {
        dialogVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        }
    },
    methods: {
        downloadTemplate() {
            window.location.href = this.downloadUrl
        },
        beforeUpload(file) {
            const hasValidExt = /\.(xlsx|xls)$/i.test(file.name)
            const validMimes = [
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-excel',
                'application/wps-office.xlsx',
                'application/octet-stream',
                'application/zip',
                'application/x-zip-compressed'
            ]
            const isExcel = hasValidExt || validMimes.includes(file.type)
            const isLt5M = file.size / 1024 / 1024 < 5

            if (!isExcel) {
                this.$message.error('El archivo debe ser un Excel (.xlsx o .xls)')
                return false
            }
            if (!isLt5M) {
                this.$message.error('El archivo no debe pesar más de 5MB')
                return false
            }
            return true
        },
        submitUpload() {
            this.uploading = true
            this.$refs.upload.submit()
        },
        handleSuccess(response) {
            this.uploading = false
            if (response.success) {
                this.$message.success(response.message)
                this.$emit('imported')
                this.handleClose()
            } else {
                this.$message.error(response.message || 'Error al importar')
            }
        },
        handleError(err) {
            this.uploading = false
            this.$message.error('Error al subir el archivo')
            console.error(err)
        },
        handleClose() {
            this.$refs.upload.clearFiles()
            this.uploading = false
            this.$emit('update:visible', false)
        }
    }
}
</script>

<style scoped>
.import-content {
    padding: 10px 0;
}

.info-section {
    background-color: #f4f4f5;
    border-left: 4px solid #909399;
    padding: 12px 16px;
    margin-bottom: 20px;
    border-radius: 4px;
}

.info-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
}

.info-header i {
    font-size: 16px;
    color: #909399;
}

.info-text {
    margin: 0;
    color: #606266;
    font-size: 14px;
    line-height: 1.5;
}

.download-section {
    margin-bottom: 24px;
    text-align: center;
}

.download-link {
    color: #5850EC;
    text-decoration: none;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 0;
    transition: all 0.3s;
}

.download-link:hover {
    color: #4338CA;
    text-decoration: underline;
}

.download-link i {
    font-size: 16px;
}

.upload-section {
    text-align: center;
    padding: 20px 0;
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

::v-deep .el-upload__tip {
    margin-top: 8px;
    font-size: 12px;
    color: #909399;
}
</style>
