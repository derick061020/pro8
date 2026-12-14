<template>
    <div class="dp-wrap">
        <!-- Izquierda: todas las columnas disponibles -->
        <div class="dp-panel">
            <div class="dp-panel__head">
                <span class="dp-panel__label">Disponibles</span>
                <el-tooltip :content="availableHint" placement="top">
                    <i class="el-icon-question dp-panel__help"></i>
                </el-tooltip>
                <span class="dp-panel__count">{{ activeKeys.length }} / {{ columns.length }}</span>
            </div>
            <div class="dp-panel__search">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input v-model="searchAvailable" placeholder="Buscar..." class="dp-search-input"/>
            </div>
            <div class="dp-panel__list">
                <template v-for="section in availableSections">
                    <div v-if="section.label" :key="'g-' + section.key" class="dp-group">
                        <div class="dp-group__title">
                            <span>
                                {{ section.label }}
                                <el-tooltip v-if="section.hint" :content="section.hint" placement="top">
                                    <i class="el-icon-question dp-panel__help"></i>
                                </el-tooltip>
                            </span>
                            <button
                                type="button"
                                class="dp-group__toggle"
                                @click="toggleGroup(section)"
                            >
                                {{ allSelected(section) ? 'Quitar' : 'Todas' }}
                            </button>
                        </div>
                    </div>

                    <div
                        v-for="col in section.columns"
                        :key="col.key"
                        class="dp-item dp-item--toggle"
                        :class="{'dp-item--checked': isActive(col.key)}"
                        @click="toggle(col.key)"
                    >
                        <span class="dp-item__title">
                            {{ col.label }}
                            <el-tooltip v-if="col.hint" :content="col.hint" placement="top">
                                <span class="dp-item__info" @click.stop>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-top:-2px;"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                                </span>
                            </el-tooltip>
                            <el-tooltip v-if="col.required" content="Obligatoria" placement="top">
                                <i class="el-icon-lock dp-item__req"></i>
                            </el-tooltip>
                        </span>
                        <el-checkbox
                            class="dp-item__check"
                            :value="isActive(col.key)"
                            @click.native.prevent
                        ></el-checkbox>
                    </div>
                </template>
                <p v-if="filteredAvailable.length === 0" class="dp-panel__empty">Sin resultados</p>
            </div>
        </div>

        <!-- Derecha: columnas del archivo, en orden -->
        <div class="dp-panel">
            <div class="dp-panel__head">
                <span class="dp-panel__label">En tu Excel</span>
                <el-tooltip :content="activeHint" placement="top">
                    <i class="el-icon-question dp-panel__help"></i>
                </el-tooltip>
                <span class="dp-panel__count">{{ activeKeys.length }}</span>
            </div>
            <div class="dp-panel__search">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input v-model="searchActive" placeholder="Buscar..." class="dp-search-input"/>
            </div>
            <div class="dp-panel__list">
                <draggable
                    v-model="activeColumnsDraggable"
                    handle=".drag-handle"
                    animation="150"
                    ghost-class="dp-item--ghost"
                    :disabled="searchActive !== ''"
                >
                    <div
                        v-for="(col, index) in filteredActive"
                        :key="col.key"
                        class="dp-item dp-item--active"
                    >
                        <span class="drag-handle">
                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg>
                        </span>
                        <span class="dp-item__letter">{{ letterOf(col.key) }}</span>
                        <span class="dp-item__title">{{ col.label }}</span>
                        <button
                            v-if="!col.required"
                            type="button"
                            class="dp-item__remove"
                            @click.stop="remove(col.key)"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                        <el-tooltip v-else content="Obligatoria" placement="top">
                            <span class="dp-item__lock">
                                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                            </span>
                        </el-tooltip>
                    </div>
                </draggable>
                <p v-if="filteredActive.length === 0" class="dp-panel__empty">
                    Aún no has elegido columnas
                </p>
            </div>
        </div>
    </div>
</template>

<script>
import draggable from 'vuedraggable'

export default {
    name: 'ImportColumnPicker',
    components: {draggable},
    props: {
        columns: {type: Array, default: () => []},
        groups: {type: Array, default: () => []},
        value: {type: Array, default: () => []},
        availableHint: {type: String, default: 'Haz clic en una columna para agregarla al archivo'},
        activeHint: {type: String, default: 'El Excel debe traer estas columnas en este orden. Arrastra para reordenar.'},
    },
    data() {
        return {
            searchAvailable: '',
            searchActive: '',
        }
    },
    computed: {
        activeKeys() {
            return this.value || []
        },
        byKey() {
            const map = {}
            this.columns.forEach(col => {
                map[col.key] = col
            })
            return map
        },
        activeColumns() {
            return this.activeKeys.map(key => this.byKey[key]).filter(col => !!col)
        },
        activeColumnsDraggable: {
            get() {
                return this.activeColumns
            },
            set(columns) {
                this.$emit('input', columns.map(col => col.key))
            },
        },
        filteredAvailable() {
            const term = this.searchAvailable.trim().toLowerCase()
            if (!term) return this.columns
            return this.columns.filter(col => col.label.toLowerCase().includes(term))
        },
        /**
         * Columnas disponibles repartidas en bloques. Sin grupos definidos (o
         * mientras se busca) se devuelve un único bloque plano.
         */
        availableSections() {
            const columns = this.filteredAvailable

            if (!this.groups.length) {
                return [{key: 'all', label: '', hint: null, columns}]
            }

            const sections = this.groups.map(group => ({
                key: group.key,
                label: group.label,
                hint: group.hint,
                columns: columns.filter(col => col.group === group.key),
            })).filter(section => section.columns.length > 0)

            // Columnas cuyo grupo no está declarado no deben perderse
            const grouped = this.groups.map(group => group.key)
            const orphans = columns.filter(col => grouped.indexOf(col.group) === -1)

            if (orphans.length) {
                sections.push({key: 'other', label: 'Otros datos', hint: null, columns: orphans})
            }

            return sections
        },
        filteredActive() {
            const term = this.searchActive.trim().toLowerCase()
            if (!term) return this.activeColumns
            return this.activeColumns.filter(col => col.label.toLowerCase().includes(term))
        },
    },
    methods: {
        isActive(key) {
            return this.activeKeys.indexOf(key) !== -1
        },
        toggle(key) {
            const column = this.byKey[key]

            if (this.isActive(key)) {
                if (column && column.required) {
                    this.$message.warning(`"${column.label}" es obligatoria para este formato`)
                    return
                }
                this.remove(key)
                return
            }

            this.$emit('input', this.activeKeys.concat([key]))
        },
        remove(key) {
            const column = this.byKey[key]
            if (column && column.required) return
            this.$emit('input', this.activeKeys.filter(k => k !== key))
        },
        allSelected(section) {
            return section.columns.every(col => this.isActive(col.key))
        },
        toggleGroup(section) {
            if (this.allSelected(section)) {
                const removable = section.columns
                    .filter(col => !col.required)
                    .map(col => col.key)

                this.$emit('input', this.activeKeys.filter(key => removable.indexOf(key) === -1))
                return
            }

            const missing = section.columns
                .map(col => col.key)
                .filter(key => !this.isActive(key))

            this.$emit('input', this.activeKeys.concat(missing))
        },
        /** Letra de la columna en el Excel (A, B, C...) */
        letterOf(key) {
            let index = this.activeKeys.indexOf(key)
            if (index < 0) return '-'

            let letter = ''
            index += 1
            while (index > 0) {
                const remainder = (index - 1) % 26
                letter = String.fromCharCode(65 + remainder) + letter
                index = Math.floor((index - remainder - 1) / 26)
            }
            return letter
        },
    },
}
</script>

<style scoped>
.dp-wrap {
    --dp-line: color-mix(in srgb, currentColor 14%, transparent);
    --dp-fill: color-mix(in srgb, currentColor 4%, transparent);
    --dp-hover: color-mix(in srgb, currentColor 7%, transparent);
    --dp-accent: color-mix(in srgb, var(--primary, #3d6bf5) 55%, currentColor);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}
.dp-panel {
    border: 1px solid var(--dp-line);
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-width: 0;
}
.dp-panel__head {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: var(--dp-fill);
    border-bottom: 1px solid var(--dp-line);
}
.dp-panel__label {
    font-size: 0.8rem;
    font-weight: 600;
}
.dp-panel__help {
    opacity: 0.45;
    cursor: help;
    text-transform: none;
}
.dp-panel__help:hover { opacity: 0.8; }
.dp-panel__count {
    margin-left: auto;
    font-size: 0.72rem;
    font-weight: 600;
    border: 1px solid var(--dp-line);
    border-radius: 10px;
    padding: 0 8px;
}
.dp-panel__search {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-bottom: 1px solid var(--dp-line);
}
.dp-panel__search > svg { opacity: 0.5; flex-shrink: 0; }
.dp-search-input {
    border: none;
    outline: none;
    font-size: 0.8rem;
    width: 100%;
    background: transparent;
    color: inherit;
}
.dp-search-input::placeholder { color: inherit; opacity: 0.5; }
.dp-panel__list {
    flex: none;
    overflow-y: auto;
    height: 240px;
    padding: 4px 0;
}
.dp-panel__list::-webkit-scrollbar { width: 4px; }
.dp-panel__list::-webkit-scrollbar-thumb { background: var(--dp-line); border-radius: 4px; }
.dp-panel__empty {
    text-align: center;
    font-size: 0.78rem;
    padding: 16px;
    margin: 0;
    opacity: 0.6;
}
.dp-group { padding: 10px 12px 4px; }
.dp-group__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    opacity: 0.75;
}
.dp-group__toggle {
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
    font: inherit;
    color: var(--dp-accent);
}
.dp-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    font-size: 0.82rem;
    transition: background 0.1s;
}
.dp-item--toggle { cursor: pointer; }
.dp-item--toggle:hover,
.dp-item--active:hover { background: var(--dp-hover); }
.dp-item--ghost { opacity: 0.4; }
.dp-item__title {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 4px;
}
.dp-item__req,
.dp-item__info {
    opacity: 0.45;
    cursor: help;
    display: inline-flex;
}
.dp-item__info:hover { opacity: 0.8; }
.dp-item__letter {
    font-size: 0.68rem;
    font-weight: 700;
    border: 1px solid var(--dp-line);
    background: var(--dp-fill);
    border-radius: 4px;
    padding: 0 5px;
    min-width: 22px;
    text-align: center;
    flex-shrink: 0;
}
.dp-item__check { margin: 0; flex-shrink: 0; }
.drag-handle {
    cursor: grab;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 2px;
    border-radius: 4px;
    opacity: 0.45;
}
.drag-handle:hover { opacity: 0.9; background: var(--dp-hover); }
.drag-handle:active { cursor: grabbing; }
.dp-item__remove {
    border: none;
    background: none;
    padding: 2px;
    cursor: pointer;
    color: inherit;
    opacity: 0.45;
    display: flex;
    align-items: center;
    border-radius: 4px;
    flex-shrink: 0;
    line-height: 1;
}
.dp-item__remove:hover {
    opacity: 1;
    color: var(--danger, #d2322d);
    background: color-mix(in srgb, var(--danger, #d2322d) 10%, transparent);
}
.dp-item__lock {
    opacity: 0.35;
    display: flex;
    align-items: center;
    flex-shrink: 0;
}

@media (max-width: 767px) {
    .dp-wrap { grid-template-columns: 1fr; }
}
</style>
