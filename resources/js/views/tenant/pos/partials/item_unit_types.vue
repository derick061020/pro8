<template>
    <el-dialog
        :visible="showDialog"
        :close-on-click-modal="true"
        @close="close"
        @open="create"
        @opened="initFocus"
        append-to-body
        top="10vh"
        width="520px"
        custom-class="pos-price-dialog"
    >
        <div slot="title" class="pos-price-dialog__header">
            <span class="pos-price-dialog__title">Seleccionar precio</span>
            <span v-if="itemDescription" class="pos-price-dialog__subtitle">{{ itemDescription }}</span>
        </div>

        <div
            ref="list"
            class="pos-price-dialog__list"
            tabindex="0"
            role="listbox"
            aria-label="Precios disponibles"
            @keydown="onKeydown"
            @keyup.enter.prevent="choose(active_index)"
        >
            <button
                v-for="(option, index) in options"
                :key="option.key"
                :ref="`option_${index}`"
                type="button"
                role="option"
                tabindex="-1"
                class="pos-price-dialog__option"
                :class="{ 'is-active': index === active_index }"
                :aria-selected="index === active_index"
                @mouseenter="active_index = index"
                @click="choose(index)"
            >
                <span class="pos-price-dialog__key">{{ index < 9 ? index + 1 : '' }}</span>

                <span class="pos-price-dialog__info">
                    <span class="pos-price-dialog__label">
                        {{ option.price_label || 'Precio' }}
                        <span v-if="option.is_default" class="pos-price-dialog__badge">Por defecto</span>
                    </span>
                    <span class="pos-price-dialog__meta">
                        {{ option.unit }}
                        <template v-if="option.quantity_unit > 1"> · {{ option.quantity_unit }} und.</template>
                        <template v-if="option.description"> · {{ option.description }}</template>
                    </span>
                </span>

                <span class="pos-price-dialog__amount" :class="{ 'is-empty': option.amount === null }">
                    <template v-if="option.amount !== null">
                        <small>{{ currencySymbol || 'S/' }}</small>{{ option.amount.toFixed(2) }}
                    </template>
                    <template v-else>Sin precio</template>
                </span>
            </button>

            <div v-if="options.length === 0" class="pos-price-dialog__empty">
                El producto no tiene precios registrados
            </div>
        </div>

        <div slot="footer" class="pos-price-dialog__footer">
            <span class="pos-price-dialog__hint">
                <kbd>↑</kbd><kbd>↓</kbd> moverse
                <kbd>Enter</kbd> elegir
                <kbd>1-9</kbd> directo
            </span>
            <el-button @click.prevent="close()">Cerrar</el-button>
        </div>
    </el-dialog>
</template>
<script>
    import { resolvePresentationPrice } from "../presentation_price";

    export default {
        // baseItem: producto del POS; si llega, se ofrece también su precio por unidad.
        // preferredUnitTypeId: presentación escaneada, se preselecciona su precio.
        // priceLabelId: lista de precios elegida en el POS; si llega, solo los precios de esa lista.
        props: ['showDialog', 'itemUnitTypes', 'itemDescription', 'currencySymbol', 'baseItem', 'preferredUnitTypeId', 'priceLabelId'],
        data() {
            return {
                active_index: 0,
            }
        },
        computed: {
            /**
             * Una opción por cada precio de cada presentación (como el popover
             * "Precios"). Si la presentación no trae lista de precios, una sola
             * opción con su precio por defecto.
             */
            options() {
                const options = []

                const label_id = this.priceLabelId ? parseInt(this.priceLabelId) : null

                if (this.baseItem && !label_id) {
                    const amount = resolvePresentationPrice({
                        price: this.baseItem.base_sale_unit_price ?? this.baseItem.original_sale_unit_price ?? this.baseItem.sale_unit_price,
                    })
                    if (amount !== null) {
                        options.push({
                            key: 'base',
                            unit: this.baseItem.base_unit_type_label || this.baseItem.base_unit_type_id
                                || this.baseItem.unit_type_label || this.baseItem.unit_type_id,
                            description: 'Unidad',
                            quantity_unit: 1,
                            value: {is_base: true},
                            amount,
                            price_label: 'Precio unidad',
                            is_default: false,
                            unit_type_ref: null,
                        })
                    }
                }

                ;(this.itemUnitTypes || []).forEach(unit_type => {
                    const base = {
                        unit: unit_type.unit_type_label || unit_type.unit_type_id,
                        description: unit_type.description,
                        quantity_unit: parseFloat(unit_type.quantity_unit) || 0,
                    }
                    const prices = (Array.isArray(unit_type.prices) ? unit_type.prices : [])
                        .filter(p => resolvePresentationPrice({price: p.price}) !== null)
                        .filter(p => !label_id || parseInt(p.price_label_id) === label_id)

                    if (prices.length === 0) {
                        if (label_id) return
                        options.push({
                            ...base,
                            key: `${unit_type.id}`,
                            value: unit_type,
                            amount: resolvePresentationPrice(unit_type),
                            price_label: null,
                            is_default: false,
                            unit_type_ref: unit_type.id,
                        })
                        return
                    }

                    const default_position = parseInt(unit_type.price_default)

                    prices.forEach((price, index) => {
                        const position = parseInt(price.position ?? (price.price_label || {}).position)
                        options.push({
                            ...base,
                            key: `${unit_type.id}-${price.id || index}`,
                            // Misma forma que el precio del popover: setPriceItem usa
                            // price, unit_type_id, quantity_unit y description
                            value: {
                                ...price,
                                unit_type_id: unit_type.unit_type_id,
                                unit_type_label: unit_type.unit_type_label,
                                description: unit_type.description,
                                quantity_unit: unit_type.quantity_unit,
                            },
                            amount: resolvePresentationPrice({price: price.price}),
                            price_label: price.label || (price.price_label || {}).label || null,
                            is_default: !isNaN(default_position) && position === default_position,
                            unit_type_ref: unit_type.id,
                        })
                    })
                })
                return options
            },
        },
        methods: {
            create() {
                // Arranca en el precio por defecto de la presentación escaneada; si no,
                // en el primer precio por defecto, y si no hay, en la primera opción
                const preferred = this.preferredUnitTypeId
                const preferred_index = preferred
                    ? this.options.findIndex(o => o.unit_type_ref === preferred && o.is_default)
                    : -1
                const preferred_any = preferred && preferred_index < 0
                    ? this.options.findIndex(o => o.unit_type_ref === preferred)
                    : -1
                const default_index = this.options.findIndex(o => o.is_default)
                this.active_index = [preferred_index, preferred_any, default_index]
                    .find(i => i >= 0) ?? 0
            },
            initFocus() {
                if (this.$refs.list) this.$refs.list.focus()
                this.scrollToActive()
            },
            onKeydown(e) {
                const total = this.options.length
                if (!total) return

                if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
                    e.preventDefault()
                    this.active_index = (this.active_index + 1) % total
                    this.scrollToActive()
                } else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
                    e.preventDefault()
                    this.active_index = (this.active_index - 1 + total) % total
                    this.scrollToActive()
                } else if (e.key === 'Enter') {
                    // Se elige en el keyup: si no, el foco vuelve al buscador y su
                    // keyup del mismo Enter dispara el Enter normal del POS
                    e.preventDefault()
                } else if (/^[1-9]$/.test(e.key) && parseInt(e.key) <= total) {
                    e.preventDefault()
                    this.choose(parseInt(e.key) - 1)
                }
            },
            scrollToActive() {
                this.$nextTick(() => {
                    const el = (this.$refs[`option_${this.active_index}`] || [])[0]
                    if (el && el.scrollIntoView) el.scrollIntoView({block: 'nearest'})
                })
            },
            choose(index) {
                const option = this.options[index]
                if (!option) {
                    this.$message.warning('No ha seleccionado un precio')
                    return
                }
                // El POS principal escucha @select; las demás pantallas, el eventHub
                if (this.$listeners.select) {
                    this.$emit('select', option.value)
                } else {
                    this.$eventHub.$emit("enterSelectItemUnitType", option.value)
                }
                this.close()
            },
            close() {
                this.$emit('update:showDialog', false)
            },
        }
    }
</script>
<style>
    .pos-price-dialog {
        --ppd-accent: #4b6bea;
        --ppd-accent-soft: rgba(75, 107, 234, 0.08);
        --ppd-border: #e4e7ef;
        --ppd-text: #1f2533;
        --ppd-muted: #6b7385;
        --ppd-surface: #ffffff;
        --ppd-key-bg: #f2f4f8;
        max-width: calc(100vw - 32px);
        border-radius: 14px;
        overflow: hidden;
    }
    html.dark .pos-price-dialog {
        --ppd-accent: #7d95f5;
        --ppd-accent-soft: rgba(125, 149, 245, 0.14);
        --ppd-border: #333a48;
        --ppd-text: #e6e9f0;
        --ppd-muted: #9aa3b5;
        --ppd-surface: #1f2430;
        --ppd-key-bg: #2a3040;
    }
    .pos-price-dialog .el-dialog__header {
        padding: 20px 24px 8px;
    }
    .pos-price-dialog .el-dialog__body {
        padding: 8px 24px 4px;
    }
    .pos-price-dialog .el-dialog__footer {
        padding: 12px 24px 20px;
    }
    .pos-price-dialog__header {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding-right: 24px;
    }
    .pos-price-dialog__title {
        font-size: 18px;
        font-weight: 600;
        color: var(--ppd-text);
    }
    .pos-price-dialog__subtitle {
        font-size: 13px;
        color: var(--ppd-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .pos-price-dialog__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 55vh;
        overflow-y: auto;
        outline: none;
        padding: 2px;
    }
    .pos-price-dialog__option {
        display: flex;
        align-items: center;
        gap: 14px;
        width: 100%;
        padding: 12px 16px;
        border: 1.5px solid var(--ppd-border);
        border-radius: 10px;
        background: var(--ppd-surface);
        color: var(--ppd-text);
        text-align: left;
        cursor: pointer;
        transition: border-color .12s ease, background-color .12s ease, box-shadow .12s ease;
    }
    .pos-price-dialog__option.is-active {
        border-color: var(--ppd-accent);
        background: var(--ppd-accent-soft);
        box-shadow: 0 0 0 3px var(--ppd-accent-soft);
    }
    .pos-price-dialog__key {
        flex: 0 0 28px;
        height: 28px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 600;
        background: var(--ppd-key-bg);
        color: var(--ppd-muted);
    }
    .pos-price-dialog__option.is-active .pos-price-dialog__key {
        background: var(--ppd-accent);
        color: #fff;
    }
    .pos-price-dialog__info {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }
    .pos-price-dialog__label {
        font-size: 14px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .pos-price-dialog__badge {
        font-size: 11px;
        font-weight: 600;
        padding: 1px 8px;
        border-radius: 999px;
        color: var(--ppd-accent);
        background: var(--ppd-accent-soft);
    }
    .pos-price-dialog__meta {
        font-size: 12.5px;
        color: var(--ppd-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .pos-price-dialog__amount {
        flex: 0 0 auto;
        font-size: 20px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--ppd-text);
    }
    .pos-price-dialog__amount small {
        font-size: 12px;
        font-weight: 600;
        color: var(--ppd-muted);
        margin-right: 3px;
    }
    .pos-price-dialog__amount.is-empty {
        font-size: 13px;
        font-weight: 500;
        color: var(--ppd-muted);
    }
    .pos-price-dialog__empty {
        padding: 24px 0;
        text-align: center;
        color: var(--ppd-muted);
    }
    .pos-price-dialog__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }
    .pos-price-dialog__hint {
        font-size: 12px;
        color: var(--ppd-muted);
        text-align: left;
    }
    .pos-price-dialog__hint kbd {
        display: inline-block;
        min-width: 20px;
        padding: 1px 5px;
        margin: 0 2px;
        border: 1px solid var(--ppd-border);
        border-bottom-width: 2px;
        border-radius: 5px;
        background: var(--ppd-key-bg);
        color: var(--ppd-text);
        font-family: inherit;
        font-size: 11px;
        text-align: center;
        box-shadow: none;
    }
    @media (max-width: 575.98px) {
        .pos-price-dialog__hint {
            display: none;
        }
        .pos-price-dialog__footer {
            justify-content: flex-end;
        }
    }
</style>
