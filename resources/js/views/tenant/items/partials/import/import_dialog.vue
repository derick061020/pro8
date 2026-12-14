<template>
    <el-dialog
        :title="title"
        :visible="showDialog"
        width="900px"
        class="dialog-import"
        custom-class="imp-dialog"
        @close="close"
        @open="onOpen"
    >
        <div v-loading="loading_tables" class="imp-body">
            <slot name="notes"></slot>

            <!-- Paso: ámbitos -->
            <section v-if="hasScopes" class="imp-section">
                <header class="imp-section__head">
                    <span class="imp-section__num">1</span>
                    <span class="imp-section__title">¿Qué vas a importar?</span>
                    <el-tooltip content="Cada opción agrega sus columnas obligatorias" placement="top">
                        <i class="el-icon-question imp-help"></i>
                    </el-tooltip>
                </header>

                <div class="imp-scopes">
                    <el-tooltip
                        v-for="scope in scopes"
                        :key="scope.key"
                        :content="scope.available ? scope.hint : scope.unavailable_reason"
                        :disabled="!(scope.available ? scope.hint : scope.unavailable_reason)"
                        placement="top"
                    >
                        <span class="imp-scope-wrap">
                            <el-button
                                class="imp-scope"
                                size="small"
                                :type="isScopeActive(scope.key) ? 'primary' : ''"
                                :disabled="processing || !scope.available"
                                @click="toggleScope(scope)"
                            >
                                <i :class="isScopeActive(scope.key) ? 'el-icon-check' : 'el-icon-plus'"></i>
                                {{ scope.label }}
                            </el-button>
                        </span>
                    </el-tooltip>
                </div>
            </section>

            <!-- Paso: columnas -->
            <section class="imp-section">
                <header class="imp-section__head">
                    <span class="imp-section__num">{{ hasScopes ? 2 : 1 }}</span>
                    <span class="imp-section__title">Columnas del Excel</span>
                    <el-tooltip content="Elige qué datos trae el archivo y en qué orden" placement="top">
                        <i class="el-icon-question imp-help"></i>
                    </el-tooltip>
                    <el-button type="text" class="imp-section__action btn btn-sm" @click="resetColumns">
                        Restablecer
                    </el-button>
                </header>

                <import-column-picker
                    :columns="pickerColumns"
                    :groups="pickerGroups"
                    :value="activeKeys"
                    @input="onColumnsChange"
                ></import-column-picker>

                <div v-if="selectionErrors.length" class="imp-callout imp-callout--warning">
                    <i class="el-icon-warning"></i>
                    <div>
                        <div v-for="(message, index) in selectionErrors" :key="index">{{ message }}</div>
                    </div>
                </div>

                <div v-if="selectionNotices.length" class="imp-callout imp-callout--info">
                    <i class="el-icon-info"></i>
                    <div>
                        <div v-for="(message, index) in selectionNotices" :key="index">{{ message }}</div>
                    </div>
                </div>

                <div class="imp-format">
                    <a href="#" @click.prevent="downloadFormat">
                        <i class="el-icon-download"></i>
                        Descargar formato ({{ activeKeys.length }} columnas)
                    </a>
                    <el-checkbox v-if="seriesTemplate" v-model="with_series">
                        Con hoja de series
                    </el-checkbox>
                </div>
            </section>

            <!-- Paso: archivos y destino -->
            <section class="imp-section">
                <header class="imp-section__head">
                    <span class="imp-section__num">{{ hasScopes ? 3 : 2 }}</span>
                    <span class="imp-section__title">Archivos</span>
                    <el-tooltip :content="destinationTooltip" placement="top">
                        <i class="el-icon-question imp-help"></i>
                    </el-tooltip>
                    <span v-if="destinationIsRequired" class="imp-section__tag">Establecimiento obligatorio</span>
                </header>

                <input
                    ref="fileInput"
                    type="file"
                    multiple
                    :accept="acceptZip ? '.xlsx,.zip' : '.xlsx'"
                    style="display:none"
                    @change="onFilesSelected"
                />

                <button
                    v-if="!files.length"
                    type="button"
                    class="imp-drop"
                    :class="{'imp-drop--over': dragging}"
                    @click="pickFiles"
                    @dragover.prevent="dragging = true"
                    @dragleave.prevent="dragging = false"
                    @drop.prevent="onDrop"
                >
                    <i class="el-icon-upload imp-drop__icon"></i>
                    <span class="imp-drop__title">Arrastra tus archivos o haz clic para elegirlos</span>
                    <small class="imp-drop__hint">{{ acceptZip ? '.xlsx o .zip' : '.xlsx' }} · puedes subir varios</small>
                </button>

                <template v-else>
                    <div
                        class="imp-files"
                        :class="{'imp-files--over': dragging}"
                        @dragover.prevent="dragging = true"
                        @dragleave.prevent="dragging = false"
                        @drop.prevent="onDrop"
                    >
                        <div class="imp-files__bar">
                            <el-button size="small" icon="el-icon-plus" :disabled="processing" @click="pickFiles">
                                Agregar
                            </el-button>
                            <div v-if="files.length > 1" class="imp-files__bulk">
                                <span>Todos a:</span>
                                <el-select
                                    v-model="bulk_establishment_id"
                                    size="small"
                                    placeholder="Establecimiento"
                                    @change="applyToAll"
                                >
                                    <el-option
                                        v-if="!destinationIsRequired"
                                        :label="allOptionLabel"
                                        :value="0"
                                    ></el-option>
                                    <el-option
                                        v-for="e in establishments"
                                        :key="e.id"
                                        :label="e.description"
                                        :value="e.id"
                                    ></el-option>
                                </el-select>
                            </div>
                        </div>

                        <div v-for="row in files" :key="row.uid" class="imp-file">
                            <i class="el-icon-document imp-file__icon"></i>
                            <div class="imp-file__info">
                                <span class="imp-file__name" :title="row.name">{{ row.name }}</span>
                                <small class="imp-file__meta">
                                    <span class="imp-status" :class="'imp-status--' + row.status">
                                        <i :class="statusIcon(row)"></i>
                                        {{ statusLabel(row) }}
                                    </span>
                                    · {{ humanSize(row.size) }}
                                </small>
                                <small v-if="row.message" class="imp-file__message" :title="row.message">{{ row.message }}</small>
                            </div>
                            <el-select
                                v-model="row.establishment_id"
                                class="imp-file__dest"
                                size="small"
                                placeholder="Establecimiento"
                                :disabled="processing || row.status === 'success'"
                            >
                                <el-option
                                    v-if="!destinationIsRequired"
                                    :label="allOptionLabel"
                                    :value="0"
                                ></el-option>
                                <el-option
                                    v-for="e in establishments"
                                    :key="e.id"
                                    :label="e.description"
                                    :value="e.id"
                                ></el-option>
                            </el-select>
                            <el-tooltip content="Quitar" placement="top">
                                <button
                                    type="button"
                                    class="imp-file__remove"
                                    :disabled="processing"
                                    @click="removeFile(row.uid)"
                                >
                                    <i class="el-icon-close"></i>
                                </button>
                            </el-tooltip>
                        </div>
                    </div>
                </template>
            </section>

            <slot name="extra"></slot>
        </div>

        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cerrar</el-button>
            <el-button
                type="primary"
                :loading="processing"
                :disabled="!pendingCount"
                @click.prevent="submit()"
            >
                Procesar{{ pendingCount > 1 ? ' ' + pendingCount + ' archivos' : '' }}
            </el-button>
        </span>
    </el-dialog>
</template>

<script>
import ImportColumnPicker from './column_picker.vue'

export default {
    name: 'ImportDialog',
    components: {ImportColumnPicker},
    props: {
        showDialog: {type: Boolean, default: false},
        title: {type: String, default: 'Importar'},
        /** Clave del formato en el catálogo del backend */
        format: {type: String, required: true},
        /** Endpoint POST que recibe file + columns (+ scopes) + establishment_id */
        action: {type: String, required: true},
        /** Exige elegir establecimiento en cada archivo, además de lo que pida el formato */
        destinationRequired: {type: Boolean, default: false},
        /** Etiqueta de la opción "sin establecimiento" */
        allOptionLabel: {type: String, default: 'Todos los establecimientos'},
        destinationHint: {type: String, default: ''},
        /**
         * Validación adicional propia del formato.
         * Recibe (claves activas, catálogo) y devuelve el mensaje de error o null.
         */
        selectionValidator: {type: Function, default: null},
        /** Acepta además el comprimido de la exportación (.zip con Excel y/o fotos) */
        acceptZip: {type: Boolean, default: false},
        /** Permite descargar la plantilla con la hoja "Series" */
        seriesTemplate: {type: Boolean, default: false},
    },
    data() {
        return {
            loading_tables: false,
            processing: false,
            columns: [],
            groups: [],
            formatRequired: [],
            scopes: [],
            activeScopes: [],
            establishmentColumns: [],
            activeKeys: [],
            establishments: [],
            files: [],
            bulk_establishment_id: null,
            uid: 0,
            with_series: false,
            dragging: false,
        }
    },
    computed: {
        storageKey() {
            return `import_columns:${this.format}`
        },
        hasScopes() {
            return this.scopes.length > 0
        },
        catalogOrder() {
            const order = {}
            this.columns.forEach((col, index) => {
                order[col.key] = index
            })
            return order
        },
        /** Obligatorias del formato más las de los ámbitos activos */
        requiredKeys() {
            let keys = this.formatRequired.slice()

            this.scopes.forEach(scope => {
                if (this.isScopeActive(scope.key)) {
                    keys = keys.concat(scope.required || [])
                }
            })

            return keys.filter((key, index) => keys.indexOf(key) === index)
        },
        /** Columnas permitidas con los ámbitos activos */
        allowedKeys() {
            if (!this.hasScopes) {
                return this.columns.map(col => col.key)
            }

            const groups = ['key'].concat(this.activeScopes)
            const keys = this.columns
                .filter(col => groups.indexOf(col.group) !== -1)
                .map(col => col.key)
                .concat(this.requiredKeys)

            return keys.filter((key, index) => keys.indexOf(key) === index)
        },
        pickerColumns() {
            if (!this.hasScopes) {
                return this.columns
            }

            return this.columns
                .filter(col => this.allowedKeys.indexOf(col.key) !== -1)
                .map(col => Object.assign({}, col, {
                    required: this.requiredKeys.indexOf(col.key) !== -1,
                }))
        },
        pickerGroups() {
            if (!this.hasScopes) {
                return this.groups
            }

            return this.groups.filter(group => group.key === 'key' || this.isScopeActive(group.key))
        },
        pendingCount() {
            return this.files.filter(row => row.status !== 'success').length
        },
        /** Reglas pendientes de los ámbitos (espejo de la validación del backend) */
        selectionErrors() {
            if (!this.columns.length) return []

            const errors = []
            const has = key => this.activeKeys.indexOf(key) !== -1

            if (this.hasScopes) {
                if (!this.activeScopes.length) {
                    errors.push('Elija al menos un ámbito a importar.')
                }

                this.scopes.forEach(scope => {
                    if (!this.isScopeActive(scope.key)) return

                    const missing = (scope.required || []).filter(key => !has(key))
                    if (missing.length) {
                        const labels = missing.map(key => this.labelOf(key)).join(', ')
                        errors.push(`${scope.label}: faltan columnas obligatorias: ${labels}.`)
                    }

                    ;(scope.at_least_one || []).forEach(rule => {
                        if (!rule.keys.some(has)) errors.push(rule.message)
                    })
                })
            }

            if (this.selectionValidator) {
                const error = this.selectionValidator(this.activeKeys, this.columns)
                if (error) errors.push(error)
            }

            return errors
        },
        /**
         * Avisos que no bloquean: columnas sin las cuales un ámbito solo puede
         * actualizar registros existentes.
         */
        selectionNotices() {
            if (!this.hasScopes || !this.columns.length) return []

            const notices = []

            this.scopes.forEach(scope => {
                if (!this.isScopeActive(scope.key)) return

                const missing = (scope.create_required || []).filter(key => this.activeKeys.indexOf(key) === -1)
                if (!missing.length) return

                const labels = missing.map(key => this.labelOf(key)).join(', ')
                notices.push(
                    `${scope.label}: sin ${labels} solo se actualizarán los existentes; ` +
                    'los códigos internos nuevos se reportarán como error.'
                )
            })

            return notices
        },
        selectionError() {
            return this.selectionErrors.length ? this.selectionErrors[0] : null
        },
        destinationIsRequired() {
            if (this.destinationRequired) return true
            return this.establishmentColumns.some(key => this.activeKeys.indexOf(key) !== -1)
        },
        destinationTooltip() {
            const base = 'Puedes subir varios archivos y enviar cada uno a un establecimiento.'
            return this.destinationHint ? `${base} ${this.destinationHint}` : base
        },
    },
    watch: {
        destinationIsRequired(required) {
            // La opción "sin establecimiento" desaparece: se limpia la elección
            if (!required) return

            const single = this.establishments.length === 1 ? this.establishments[0].id : null

            this.files.forEach(row => {
                if (!row.establishment_id && row.status !== 'success') row.establishment_id = single
            })

            if (this.bulk_establishment_id === 0) this.bulk_establishment_id = null
        },
    },
    methods: {
        async onOpen() {
            this.files = []
            this.bulk_establishment_id = null
            await this.onFetchColumns()
        },
        async onFetchColumns() {
            this.loading_tables = true
            try {
                const response = await this.$http.get('/items/import/columns')
                const config = (response.data.formats || {})[this.format] || {}

                this.columns = config.columns || []
                this.groups = config.groups || []
                this.formatRequired = config.required || []
                this.scopes = config.scopes || []
                this.establishmentColumns = config.establishment_columns || []
                this.establishments = response.data.establishments || []

                this.restoreSelection(config)
            } catch (e) {
                this.$message.error('No se pudo obtener la configuración de columnas')
            } finally {
                this.loading_tables = false
            }
        },
        /**
         * Recupera la última selección del usuario, descartando columnas y
         * ámbitos que ya no existen y forzando las obligatorias.
         */
        restoreSelection(config) {
            let stored = null

            try {
                stored = JSON.parse(localStorage.getItem(this.storageKey))
            } catch (e) {
                stored = null
            }

            // Compatibilidad: antes se guardaba solo el arreglo de columnas
            const storedKeys = Array.isArray(stored) ? stored : (stored && stored.keys) || []
            const storedScopes = stored && !Array.isArray(stored) ? stored.scopes || [] : []

            if (this.hasScopes) {
                const available = this.scopes.filter(scope => scope.available).map(scope => scope.key)
                const scopes = storedScopes.filter(key => available.indexOf(key) !== -1)
                this.activeScopes = scopes.length ? scopes : (config.default_scopes || [])
            } else {
                this.activeScopes = []
            }

            let keys = storedKeys.filter(key => this.allowedKeys.indexOf(key) !== -1)

            if (!keys.length) {
                keys = this.hasScopes
                    ? this.defaultKeysForScopes(this.activeScopes)
                    : (config.defaults || this.columns.map(col => col.key))
            }

            this.activeKeys = this.insertInCatalogOrder(keys, this.requiredKeys)
        },
        isScopeActive(key) {
            return this.activeScopes.indexOf(key) !== -1
        },
        labelOf(key) {
            const column = this.columns.find(col => col.key === key)
            return column ? column.label : key
        },
        defaultKeysForScope(scope) {
            const required = scope.required || []

            return this.columns
                .filter(col => required.indexOf(col.key) !== -1 || (col.group === scope.key && col.default))
                .map(col => col.key)
        },
        defaultKeysForScopes(scopeKeys) {
            let keys = this.formatRequired.slice()

            this.scopes
                .filter(scope => scopeKeys.indexOf(scope.key) !== -1)
                .forEach(scope => {
                    keys = this.insertInCatalogOrder(keys, this.defaultKeysForScope(scope))
                })

            return this.insertInCatalogOrder([], keys)
        },
        /**
         * Inserta columnas nuevas respetando el orden del catálogo sin mover las
         * que el usuario ya ordenó a mano.
         */
        insertInCatalogOrder(keys, newKeys) {
            const order = this.catalogOrder
            const result = keys.slice()

            newKeys.forEach(key => {
                if (result.indexOf(key) !== -1 || order[key] === undefined) return

                const position = result.findIndex(existing => {
                    const existingOrder = order[existing] === undefined ? Infinity : order[existing]
                    return existingOrder > order[key]
                })

                if (position === -1) {
                    result.push(key)
                } else {
                    result.splice(position, 0, key)
                }
            })

            return result
        },
        toggleScope(scope) {
            if (!scope.available || this.processing) return

            if (this.isScopeActive(scope.key)) {
                this.activeScopes = this.activeScopes.filter(key => key !== scope.key)
                // allowedKeys ya refleja el cambio: se quitan las columnas que sobran
                this.$nextTick(() => {
                    this.onColumnsChange(this.activeKeys.filter(key => this.allowedKeys.indexOf(key) !== -1))
                })
                return
            }

            this.activeScopes = this.scopes
                .map(item => item.key)
                .filter(key => key === scope.key || this.isScopeActive(key))

            this.onColumnsChange(this.insertInCatalogOrder(this.activeKeys, this.defaultKeysForScope(scope)))
        },
        onColumnsChange(keys) {
            this.activeKeys = this.insertInCatalogOrder(keys, this.requiredKeys)
            this.persistSelection()
        },
        persistSelection() {
            try {
                const value = this.hasScopes
                    ? {scopes: this.activeScopes, keys: this.activeKeys}
                    : this.activeKeys
                localStorage.setItem(this.storageKey, JSON.stringify(value))
            } catch (e) {
                // almacenamiento no disponible: la selección solo vive en la sesión
            }
        },
        resetColumns() {
            try {
                localStorage.removeItem(this.storageKey)
            } catch (e) {
                //
            }
            this.onFetchColumns()
        },
        downloadFormat() {
            if (!this.activeKeys.length) {
                this.$message.warning('Elija al menos una columna')
                return
            }

            if (this.selectionError) {
                this.$message.warning(this.selectionError)
                return
            }

            const params = [`columns=${encodeURIComponent(this.activeKeys.join(','))}`]
            if (this.hasScopes) {
                params.push(`scopes=${encodeURIComponent(this.activeScopes.join(','))}`)
            }
            if (this.seriesTemplate && this.with_series) {
                params.push('series=1')
            }

            window.open(`/items/import/format/${this.format}?${params.join('&')}`, '_blank')
        },
        pickFiles() {
            this.$refs.fileInput.click()
        },
        onFilesSelected(event) {
            this.addFiles(event.target.files)
            event.target.value = ''
        },
        onDrop(event) {
            this.dragging = false
            if (this.processing) return
            this.addFiles(event.dataTransfer ? event.dataTransfer.files : [])
        },
        addFiles(fileList) {
            const selected = Array.from(fileList || [])

            selected.forEach(file => {
                // El servidor solo lee .xlsx (y .zip si se permite): un .xls o .csv fallaría al subirlo
                const valid = this.acceptZip ? /\.(xlsx|zip)$/i : /\.xlsx$/i
                if (!valid.test(file.name)) {
                    this.$message.warning(`"${file.name}" no es un archivo .xlsx${this.acceptZip ? ' ni .zip' : ''}. Ábralo en Excel y guárdelo como "Libro de Excel (.xlsx)".`)
                    return
                }

                const duplicated = this.files.some(row => row.name === file.name && row.size === file.size)
                if (duplicated) return

                this.files.push({
                    uid: ++this.uid,
                    file,
                    name: file.name,
                    size: file.size,
                    establishment_id: this.defaultDestination(),
                    status: 'pending',
                    message: '',
                })
            })
        },
        /**
         * Destino sugerido para un archivo nuevo: lo último elegido en "aplicar
         * a todos", el único establecimiento disponible, o sin destino.
         */
        defaultDestination() {
            if (this.bulk_establishment_id !== null) return this.bulk_establishment_id
            if (this.establishments.length === 1) return this.establishments[0].id
            return this.destinationIsRequired ? null : 0
        },
        removeFile(uid) {
            this.files = this.files.filter(row => row.uid !== uid)
        },
        applyToAll(value) {
            this.files.forEach(row => {
                if (row.status !== 'success') row.establishment_id = value
            })
        },
        statusLabel(row) {
            const labels = {
                pending: 'Pendiente',
                uploading: 'Procesando...',
                success: 'Procesado',
                error: 'Error',
            }
            return labels[row.status] || row.status
        },
        statusIcon(row) {
            const icons = {
                uploading: 'el-icon-loading',
                success: 'el-icon-circle-check',
                error: 'el-icon-circle-close',
            }
            return icons[row.status] || 'el-icon-time'
        },
        humanSize(bytes) {
            if (!bytes) return ''
            const kb = bytes / 1024
            return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`
        },
        async submit() {
            if (!this.activeKeys.length) {
                this.$message.warning('Elija las columnas que trae el archivo')
                return
            }

            if (this.selectionError) {
                this.$message.warning(this.selectionError)
                return
            }

            if (!this.files.length) {
                this.$message.warning('Agregue al menos un archivo')
                return
            }

            const pending = this.files.filter(row => row.status !== 'success')

            if (!pending.length) {
                this.$message.info('Todos los archivos ya fueron procesados')
                return
            }

            if (this.destinationIsRequired && pending.some(row => !row.establishment_id)) {
                this.$message.warning('Seleccione el establecimiento de destino de cada archivo')
                return
            }

            this.processing = true
            let succeeded = 0

            for (const row of pending) {
                row.status = 'uploading'
                row.message = ''

                const formData = new FormData()
                formData.append('file', row.file)
                formData.append('columns', JSON.stringify(this.activeKeys))
                if (this.hasScopes) {
                    formData.append('scopes', JSON.stringify(this.activeScopes))
                }
                if (row.establishment_id) {
                    formData.append('establishment_id', row.establishment_id)
                }

                try {
                    const response = await this.$http.post(this.action, formData)
                    const data = response.data || {}

                    if (data.success) {
                        row.status = 'success'
                        row.message = this.summarize(data)
                        succeeded += 1
                    } else {
                        row.status = 'error'
                        row.message = data.message || 'No se pudo procesar el archivo'
                    }
                } catch (error) {
                    row.status = 'error'
                    row.message = this.requestErrorMessage(error)
                }
            }

            this.processing = false

            if (succeeded) {
                this.$eventHub.$emit('reloadData')
                this.$eventHub.$emit('reloadTables')
                this.$message.success(`${succeeded} archivo(s) procesado(s) correctamente`)
            }

            const failed = this.files.filter(row => row.status === 'error')
            if (failed.length) {
                this.$message({
                    message: `${failed.length} archivo(s) con error. Revise el detalle en la lista.`,
                    type: 'error',
                    duration: 8000,
                    showClose: true,
                })
            }
        },
        summarize(response) {
            const data = response.data || {}

            if (data.message) return data.message

            const parts = []
            if (data.registered !== undefined) parts.push(`${data.registered} fila(s) procesada(s)`)
            if (data.updated) parts.push(`${data.updated} actualizado(s)`)
            if (data.created) parts.push(`${data.created} creado(s)`)
            if (data.skipped) parts.push(`${data.skipped} omitido(s)`)
            if (data.not_found) parts.push(`${data.not_found} no encontrado(s)`)
            if (data.establishment) parts.push(data.establishment)

            return parts.length ? parts.join(' · ') : (response.message || 'Listo')
        },
        requestErrorMessage(error) {
            const response = error && error.response ? error.response : null

            if (response && response.data) {
                if (response.data.message) return response.data.message
                if (response.data.errors) {
                    const first = Object.values(response.data.errors)[0]
                    if (Array.isArray(first)) return first[0]
                }
            }

            if (response && response.status === 413) {
                return 'El archivo excede el tamaño máximo permitido por el servidor'
            }

            return 'No se pudo importar el archivo. Verifique el formato e intente nuevamente.'
        },
        close() {
            this.$emit('update:showDialog', false)
            this.files = []
            this.processing = false
        },
    },
}
</script>

<style scoped>
.imp-body {
    --imp-line: color-mix(in srgb, currentColor 14%, transparent);
    --imp-fill: color-mix(in srgb, currentColor 4%, transparent);
    --imp-accent: color-mix(in srgb, var(--primary, #3d6bf5) 55%, currentColor);
    word-break: normal;
}
.imp-section + .imp-section { margin-top: 22px; }
.imp-section__head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
}
.imp-section__num {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1.5px solid var(--imp-accent);
    color: var(--imp-accent);
    font-size: 0.72rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.imp-section__title {
    font-weight: 600;
    font-size: 0.92rem;
}
.imp-help {
    opacity: 0.45;
    cursor: help;
}
.imp-help:hover { opacity: 0.8; }
.imp-section__action.el-button {
    margin-left: auto;
    min-height: 0;
    font-size: 0.78rem !important;
}
.imp-section__tag {
    margin-left: auto;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--warning, #f0ad4e) 45%, transparent);
    background: color-mix(in srgb, var(--warning, #f0ad4e) 10%, transparent);
}

/* Ámbitos */
.imp-scopes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.imp-scope-wrap { display: inline-block; }
.imp-scopes .imp-scope.el-button { margin: 0; }
.imp-scopes .imp-scope.el-button i { margin-right: 4px; }
.imp-scopes .imp-scope.el-button.is-disabled { opacity: 0.5; }
.imp-scopes .imp-scope.el-button--primary {
    outline-offset: 2px;
}

/* Avisos */
.imp-callout {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 10px;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 0.8rem;
    line-height: 1.4;
}
.imp-callout > i { margin-top: 2px; }
.imp-callout--warning {
    border: 1px solid color-mix(in srgb, var(--warning, #f0ad4e) 45%, transparent);
    background: color-mix(in srgb, var(--warning, #f0ad4e) 10%, transparent);
}
.imp-callout--warning > i { color: var(--warning, #f0ad4e); }
.imp-callout--info {
    border: 1px solid color-mix(in srgb, var(--info, #5bc0de) 45%, transparent);
    background: color-mix(in srgb, var(--info, #5bc0de) 10%, transparent);
}
.imp-callout--info > i { color: var(--info, #5bc0de); }

.imp-format {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 20px;
    margin-top: 10px;
    font-size: 0.82rem;
}
.imp-format .el-checkbox { margin: 0; }

.imp-drop {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 22px 16px;
    border: 1.5px dashed var(--imp-line);
    border-radius: 10px;
    background: var(--imp-fill);
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: border-color 0.15s;
}
.imp-drop:hover,
.imp-drop--over { border-color: var(--imp-accent); }
.imp-drop__icon {
    font-size: 1.9rem;
    color: var(--imp-accent);
}
.imp-drop__title {
    font-size: 0.85rem;
    font-weight: 600;
}
.imp-drop__hint {
    font-size: 0.75rem;
    opacity: 0.7;
}
.imp-files {
    border: 1px solid var(--imp-line);
    border-radius: 10px;
    transition: border-color 0.15s;
}
.imp-files--over { border-color: var(--imp-accent); }
.imp-files__bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 12px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--imp-line);
    background: var(--imp-fill);
}
.imp-files__bar .el-button { margin: 0; }
.imp-files__bulk {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    font-size: 0.78rem;
}
.imp-files__bulk > span { opacity: 0.7; white-space: nowrap; }
.imp-file {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
}
.imp-file + .imp-file { border-top: 1px solid var(--imp-line); }
.imp-file__icon {
    font-size: 1.2rem;
    opacity: 0.6;
    flex-shrink: 0;
}
.imp-file__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.imp-file__name {
    font-size: 0.82rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.imp-file__meta {
    font-size: 0.74rem;
    opacity: 0.85;
}
.imp-file__message {
    font-size: 0.74rem;
    opacity: 0.75;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.imp-file__dest { width: 230px; flex-shrink: 0; }
.imp-file__remove {
    border: none;
    background: none;
    color: inherit;
    opacity: 0.5;
    cursor: pointer;
    padding: 4px 6px;
    border-radius: 6px;
    flex-shrink: 0;
    line-height: 1;
}
.imp-file__remove:hover {
    opacity: 1;
    color: var(--danger, #d2322d);
    background: color-mix(in srgb, var(--danger, #d2322d) 10%, transparent);
}
.imp-file__remove:disabled { opacity: 0.25; cursor: not-allowed; background: none; color: inherit; }
.imp-status { font-weight: 600; }
.imp-status--pending { opacity: 0.75; }
.imp-status--uploading { color: var(--info, #5bc0de); }
.imp-status--success { color: var(--success, #47a447); }
.imp-status--error { color: var(--danger, #d2322d); }

@media (max-width: 767px) {
    .imp-files__bulk { margin-left: 0; }
    .imp-file { flex-wrap: wrap; }
    .imp-file__info { flex-basis: calc(100% - 80px); }
    .imp-file__dest { width: 100%; order: 3; }
}
</style>
