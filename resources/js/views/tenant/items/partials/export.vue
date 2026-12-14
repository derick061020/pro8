<template>
    <el-dialog
        title="Exportar Productos"
        :visible="showDialog"
        width="900px"
        class="dialog-import"
        @close="close"
        @open="onOpen"
    >
        <div v-loading="loading_columns" class="exp-body">
            <!-- Paso: formato -->
            <section class="exp-section">
                <header class="exp-section__head">
                    <span class="exp-section__num">1</span>
                    <span class="exp-section__title">Formato</span>
                    <el-tooltip content="Cada formato recuerda su propia selección de columnas" placement="top">
                        <i class="el-icon-question exp-help"></i>
                    </el-tooltip>
                </header>

                <div class="exp-formats">
                    <el-tooltip
                        v-for="option in formatOptions"
                        :key="option.key"
                        :content="option.hint"
                        placement="top"
                    >
                        <span class="exp-format-wrap">
                            <el-button
                                class="exp-format"
                                size="small"
                                :type="format === option.key ? 'primary' : ''"
                                :disabled="loading_submit"
                                @click="changeFormat(option.key)"
                            >
                                <i :class="format === option.key ? 'el-icon-check' : 'el-icon-document'"></i>
                                {{ option.label }}
                            </el-button>
                        </span>
                    </el-tooltip>
                </div>
            </section>

            <!-- Paso: columnas -->
            <section class="exp-section">
                <header class="exp-section__head">
                    <span class="exp-section__num">2</span>
                    <span class="exp-section__title">Columnas del archivo</span>
                    <el-tooltip :content="currentFormat.columnsHint" placement="top">
                        <i class="el-icon-question exp-help"></i>
                    </el-tooltip>
                    <el-button type="text" class="exp-section__action btn btn-sm" @click="resetColumns">
                        Restablecer
                    </el-button>
                </header>

                <import-column-picker
                    v-model="activeKeys"
                    :columns="columns"
                    :groups="groups"
                    available-hint="Haz clic en una columna para agregarla al archivo"
                    active-hint="El archivo tendrá estas columnas en este orden. Arrastra para reordenar."
                ></import-column-picker>

                <div v-if="format === 'woocommerce'" class="exp-callout exp-callout--info">
                    <i class="el-icon-info"></i>
                    <div>Solo se exportan productos simples (sin variaciones).</div>
                </div>
            </section>

            <!-- Paso: opciones -->
            <section class="exp-section">
                <header class="exp-section__head">
                    <span class="exp-section__num">3</span>
                    <span class="exp-section__title">Opciones</span>
                    <span v-if="establishmentRequired" class="exp-section__tag">Establecimiento obligatorio</span>
                </header>

                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group mb-md-0">
                            <label class="control-label">
                                Establecimiento
                                <el-tooltip :content="establishmentTooltip" placement="top">
                                    <i class="el-icon-question exp-help"></i>
                                </el-tooltip>
                            </label>
                            <el-select
                                v-model="form.establishment_id"
                                :disabled="!usesEstablishment"
                                :clearable="establishments.length > 1 && !establishmentRequired"
                                :placeholder="allOptionLabel"
                            >
                                <el-option
                                    v-for="option in establishments"
                                    :key="option.id"
                                    :label="option.description"
                                    :value="option.id"
                                ></el-option>
                            </el-select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group mb-md-0">
                            <label class="control-label">Estado</label>
                            <el-select v-model="form.active">
                                <el-option label="Todos" value="all"></el-option>
                                <el-option label="Solo activos" value="active"></el-option>
                                <el-option label="Solo inactivos" value="inactive"></el-option>
                            </el-select>
                        </div>
                    </div>
                </div>

                <div v-if="format === 'excel'" class="exp-checks">
                    <el-checkbox v-model="form.include_variations">
                        Incluir variaciones como filas
                    </el-checkbox>
                    <el-checkbox v-model="form.with_images">
                        Incluir imágenes
                    </el-checkbox>
                </div>

                <div v-if="format === 'excel' && form.with_images" class="exp-callout exp-callout--info">
                    <i class="el-icon-info"></i>
                    <div>Se descargará un .zip con el Excel y las fotos. Cada foto lleva el código interno del producto.</div>
                </div>

                <div v-if="selectionError" class="exp-callout exp-callout--warning">
                    <i class="el-icon-warning"></i>
                    <div>{{ selectionError }}</div>
                </div>
            </section>
        </div>

        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button
                type="primary"
                :loading="loading_submit"
                :disabled="loading_columns || !!selectionError"
                @click.prevent="submit()"
            >
                Exportar{{ activeKeys.length ? ' ' + activeKeys.length + ' columnas' : '' }}
            </el-button>
        </span>
    </el-dialog>
</template>

<script>
import queryString from 'query-string'
import ImportColumnPicker from './import/column_picker.vue'

const STORAGE_KEY = 'items_export_columns'

const FORMAT_OPTIONS = [
    {
        key: 'excel',
        label: 'Excel (.xlsx)',
        hint: 'Reporte de productos; también sirve para volver a importar.',
        columnsHint: 'Elige qué datos exportar y en qué orden. Con las mismas columnas y orden, ' +
            'el archivo se puede volver a importar para actualizar los productos.',
    },
    {
        key: 'woocommerce',
        label: 'WooCommerce (.csv)',
        hint: 'CSV listo para el importador de productos de WooCommerce.',
        columnsHint: 'Los encabezados usan los nombres de WooCommerce, así se asignan solos al importar.',
    },
]

export default {
    components: {ImportColumnPicker},
    props: [
        'showDialog',
        'pharmacy',
    ],
    data() {
        return {
            loading_submit: false,
            loading_columns: false,
            resource: 'items',
            formatOptions: FORMAT_OPTIONS,
            format: 'excel',
            formats: {},
            columns: [],
            groups: [],
            defaults: [],
            establishmentColumns: [],
            establishments: [],
            activeKeys: [],
            form: {},
        }
    },
    computed: {
        currentFormat() {
            return this.formatOptions.find(option => option.key === this.format) || this.formatOptions[0]
        },
        storageKey() {
            // La clave histórica se conserva para el formato Excel
            return this.format === 'excel' ? STORAGE_KEY : `${STORAGE_KEY}_${this.format}`
        },
        fromPharmacy() {
            return this.pharmacy === true
        },
        requiredKeys() {
            return this.columns.filter(col => col.required).map(col => col.key)
        },
        usesEstablishment() {
            return this.establishmentColumns.some(key => this.activeKeys.indexOf(key) !== -1)
        },
        allOptionLabel() {
            return this.usesEstablishment ? 'Todos los almacenes (stock total)' : 'No aplica'
        },
        establishmentRequired() {
            return this.activeKeys.indexOf('warehouse_price') !== -1
        },
        establishmentTooltip() {
            return this.usesEstablishment
                ? 'Define el stock y el precio en el establecimiento que se exportan'
                : 'Se activa al elegir columnas de stock o precio por establecimiento'
        },
        selectionError() {
            if (this.loading_columns) return null
            if (!this.activeKeys.length) return 'Elige al menos una columna para exportar.'
            if (this.activeKeys.indexOf('warehouse_price') !== -1 && !this.form.establishment_id) {
                return 'Elige un establecimiento para exportar el precio en el establecimiento.'
            }
            return null
        },
    },
    created() {
        this.initForm()
    },
    methods: {
        initForm() {
            this.form = {
                establishment_id: null,
                active: 'all',
                include_variations: false,
                with_images: false,
            }
        },
        async onOpen() {
            this.initForm()
            this.loading_columns = true
            try {
                const response = await this.$http.get(`/${this.resource}/export/columns`)
                this.formats = response.data.formats || {}
                this.establishments = response.data.establishments || []

                if (this.establishments.length === 1) {
                    this.form.establishment_id = this.establishments[0].id
                }

                this.loadFormat()
            } catch (e) {
                this.$message.error('No se pudo obtener la configuración de columnas')
            } finally {
                this.loading_columns = false
            }
        },
        changeFormat(format) {
            if (this.format === format) return
            this.saveSelection()
            this.format = format
            this.loadFormat()
        },
        loadFormat() {
            const config = this.formats[this.format] || {}
            this.columns = config.columns || []
            this.groups = config.groups || []
            this.defaults = config.defaults || []
            this.establishmentColumns = config.establishment_columns || []
            this.restoreSelection()
        },
        saveSelection() {
            if (!this.activeKeys.length) return
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.activeKeys))
            } catch (e) {
                // Sin almacenamiento local solo se pierde la selección recordada
            }
        },
        /**
         * Recupera la última selección del usuario descartando columnas que
         * ya no existen (listas de precios desactivadas, etc.).
         */
        restoreSelection() {
            let stored = null

            try {
                stored = JSON.parse(localStorage.getItem(this.storageKey))
            } catch (e) {
                stored = null
            }

            const available = this.columns.map(col => col.key)
            const keys = Array.isArray(stored)
                ? stored.filter(key => available.indexOf(key) !== -1)
                : []

            this.activeKeys = this.withRequired(keys.length ? keys : this.defaults)
        },
        withRequired(keys) {
            const missing = this.requiredKeys.filter(key => keys.indexOf(key) === -1)
            return missing.concat(keys)
        },
        resetColumns() {
            this.activeKeys = this.withRequired(this.defaults.slice())
        },
        close() {
            this.$emit('update:showDialog', false)
        },
        submit() {
            if (this.selectionError) {
                this.$message.warning(this.selectionError)
                return
            }

            this.saveSelection()

            this.loading_submit = true

            const query = queryString.stringify({
                isPharmacy: this.fromPharmacy,
                period: 'all',
                format: this.format,
                columns: this.activeKeys.join(','),
                establishment_id: this.usesEstablishment ? this.form.establishment_id : null,
                active: this.form.active,
                include_variations: this.format === 'excel' ? this.form.include_variations : null,
                with_images: this.format === 'excel' && this.form.with_images ? 1 : null,
            }, {skipNull: true})

            if (!(this.format === 'excel' && this.form.with_images)) {
                window.open(`/${this.resource}/export/?${query}`, '_blank')
                this.loading_submit = false
                this.close()
                return
            }

            // El comprimido se descarga como blob para poder mostrar el error si falla
            this.$http.get(`/${this.resource}/export/?${query}`, {responseType: 'blob'})
                .then(async (response) => {
                    const type = response.headers['content-type'] || ''
                    if (type.includes('application/json')) {
                        const body = JSON.parse(await response.data.text())
                        this.$message.error(body.message || 'No se pudo exportar los productos.')
                        return
                    }
                    const disposition = response.headers['content-disposition'] || ''
                    const match = /filename="?([^";]+)"?/i.exec(disposition)
                    const filename = match ? match[1] : 'Productos.zip'
                    const url = window.URL.createObjectURL(response.data)
                    const link = document.createElement('a')
                    link.href = url
                    link.setAttribute('download', filename)
                    document.body.appendChild(link)
                    link.click()
                    link.remove()
                    window.URL.revokeObjectURL(url)
                    this.close()
                })
                .catch(async (error) => {
                    let message = 'No se pudo exportar los productos.'
                    const data = error.response && error.response.data
                    if (data && typeof data.text === 'function') {
                        try {
                            const body = JSON.parse(await data.text())
                            if (body.message) {
                                message = body.message
                            }
                        } catch (e) {}
                    }
                    this.$message.error(message)
                })
                .finally(() => {
                    this.loading_submit = false
                })
        },
    },
}
</script>

<style scoped>
.exp-body {
    --exp-accent: color-mix(in srgb, var(--primary, #3d6bf5) 55%, currentColor);
    word-break: normal;
}
.exp-section + .exp-section { margin-top: 22px; }
.exp-section__head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
}
.exp-section__num {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1.5px solid var(--exp-accent);
    color: var(--exp-accent);
    font-size: 0.72rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.exp-section__title {
    font-weight: 600;
    font-size: 0.92rem;
}
.exp-help {
    opacity: 0.45;
    cursor: help;
}
.exp-help:hover { opacity: 0.8; }
.exp-section__action.el-button {
    margin-left: auto;
    min-height: 0;
    font-size: 0.78rem !important;
}
.exp-section__tag {
    margin-left: auto;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--warning, #f0ad4e) 45%, transparent);
    background: color-mix(in srgb, var(--warning, #f0ad4e) 10%, transparent);
}

.exp-formats {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.exp-format-wrap { display: inline-block; }
.exp-formats .exp-format.el-button { margin: 0; }
.exp-formats .exp-format.el-button i { margin-right: 4px; }

.exp-checks {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
    margin-top: 12px;
}
.exp-checks .el-checkbox { margin: 0; }

.exp-callout {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 10px;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.8rem;
    line-height: 1.4;
}
.exp-callout > i { margin-top: 2px; }
.exp-callout--warning {
    border: 1px solid color-mix(in srgb, var(--warning, #f0ad4e) 45%, transparent);
    background: color-mix(in srgb, var(--warning, #f0ad4e) 10%, transparent);
}
.exp-callout--warning > i { color: var(--warning, #f0ad4e); }
.exp-callout--info {
    border: 1px solid color-mix(in srgb, var(--info, #5bc0de) 45%, transparent);
    background: color-mix(in srgb, var(--info, #5bc0de) 10%, transparent);
}
.exp-callout--info > i { color: var(--info, #5bc0de); }
</style>
