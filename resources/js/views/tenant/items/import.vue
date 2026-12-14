<template>
    <import-dialog
        :show-dialog="showDialog"
        title="Importar productos"
        format="products"
        action="/items/import/products"
        accept-zip
        series-template
        all-option-label="Sin establecimiento"
        destination-hint="Es obligatorio si importas stock, precio por establecimiento o stock de variaciones."
        @update:showDialog="$emit('update:showDialog', $event)"
    >
        <template slot="notes">
            <div class="imp-rules">
                <div class="imp-rules__lead">
                    <i class="el-icon-info"></i>
                    <span>El <strong>código interno</strong> decide si el producto se crea o se actualiza.</span>
                    <button type="button" class="imp-rules__toggle" @click="showRules = !showRules">
                        {{ showRules ? 'Ocultar' : 'Ver reglas' }}
                        <i :class="showRules ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
                    </button>
                </div>
                <ul v-show="showRules" class="imp-rules__list">
                    <li>Las celdas vacías no borran lo guardado.</li>
                    <li>Para cambiar precios basta el código interno y las columnas de precio.</li>
                    <li>El stock queda igual al del Excel; la diferencia pasa al kardex.</li>
                    <li>Las variaciones se crean o actualizan, nunca se eliminan.</li>
                    <li>Series: una fila por serie en la hoja «Series»; el stock es el total final.</li>
                    <li>Un .zip de la exportación asigna las fotos por código interno.</li>
                </ul>
            </div>
        </template>

        <template slot="extra">
            <el-collapse v-model="legacyPanel" class="imp-legacy">
                <el-collapse-item name="legacy">
                    <template slot="title">
                        Otro formato: un precio por almacén en columnas
                    </template>

                    <div class="imp-legacy__row">
                        <el-upload
                            ref="upload_establishment"
                            :headers="headers"
                            action="/items/import/items-update-prices-establishment"
                            :show-file-list="true"
                            :auto-upload="false"
                            :multiple="false"
                            :limit="1"
                            :on-error="errorUpload"
                            :on-success="successUploadEstablishment"
                        >
                            <el-button slot="trigger" size="small" icon="el-icon-document">Elegir archivo (xlsx)</el-button>
                        </el-upload>
                        <a href="#" @click.prevent="downloadFormat">
                            <i class="el-icon-download"></i>
                            Descargar formato
                        </a>
                        <el-button
                            class="imp-legacy__submit"
                            type="primary"
                            size="small"
                            :loading="loading_submit_price"
                            @click.prevent="submitPriceEstablishment()"
                        >
                            Procesar
                        </el-button>
                    </div>
                </el-collapse-item>
            </el-collapse>
        </template>
    </import-dialog>
</template>

<script>
import ImportDialog from './partials/import/import_dialog.vue'

export default {
    components: {ImportDialog},
    props: ['showDialog'],
    data() {
        return {
            headers: headers_token,
            legacyPanel: [],
            loading_submit_price: false,
            showRules: false,
        }
    },
    methods: {
        async submitPriceEstablishment() {
            this.loading_submit_price = true
            await this.$refs.upload_establishment.submit()
            this.loading_submit_price = false
        },
        successUploadEstablishment(response) {
            this.loading_submit_price = false

            if (response.success) {
                this.$message.success(response.message)
                this.$eventHub.$emit('reloadData')
                this.$refs.upload_establishment.clearFiles()
            } else {
                this.$message({message: response.message, type: 'error'})
            }
        },
        errorUpload() {
            this.loading_submit_price = false
            this.$message.error('No se pudo importar el archivo por almacén')
        },
        downloadFormat() {
            window.open('/items/prices-establishment-format/export', '_blank')
        },
    },
}
</script>

<style scoped>
.imp-rules {
    margin-bottom: 20px;
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--info, #5bc0de) 45%, transparent);
    background: color-mix(in srgb, var(--info, #5bc0de) 10%, transparent);
    font-size: 0.82rem;
}
.imp-rules__lead {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
}
.imp-rules__lead > i { color: var(--info, #5bc0de); }
.imp-rules__toggle {
    margin-left: auto;
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
    font: inherit;
    font-weight: 600;
    color: color-mix(in srgb, var(--primary, #3d6bf5) 55%, currentColor);
    white-space: nowrap;
}
.imp-rules__list {
    margin: 8px 0 0;
    padding-left: 22px;
    line-height: 1.6;
}
.imp-legacy { margin-top: 22px; }
.imp-legacy__row {
    display: flex;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 10px 16px;
    font-size: 0.82rem;
}
.imp-legacy__row > a { line-height: 32px; }
.imp-legacy__submit.el-button { margin-left: auto; }
</style>
