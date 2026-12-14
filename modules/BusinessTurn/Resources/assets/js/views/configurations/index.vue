<template>
    <div>
        <div class="page-header pr-0">
            <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>{{ title }}</span></li>
            </ol>
        </div>
        <div class="card tab-content-default row-new mb-0 mx-0 bg-transparent">
            <el-tabs v-model="activeName" type="border-card" class="rounded business-turns">
                <el-tab-pane
                    v-for="turn in turns"
                    :key="turn.id"
                    :name="'tab_' + turn.id">

                    <span slot="label" class="bt-tab">
                        <TablerIcon :name="turn.detail.icon" :size="16"></TablerIcon>
                        {{ turn.name }}
                    </span>

                    <div class="bt-turn">
                        <header class="bt-hero">
                            <span class="bt-hero__icon">
                                <TablerIcon :name="turn.detail.icon" :size="26"></TablerIcon>
                            </span>
                            <div class="bt-hero__body">
                                <h3 class="bt-hero__title m-0">{{ turn.name }}</h3>
                                <p class="bt-hero__text">{{ turn.detail.summary }}</p>
                            </div>
                            <span class="bt-badge">
                                <TablerIcon name="circle-check" :size="15"></TablerIcon>
                                Activo
                            </span>
                        </header>

                        <ul v-if="turn.detail.features.length" class="bt-features">
                            <li
                                v-for="(feature, i) in turn.detail.features"
                                :key="i"
                                class="bt-feature">
                                <span class="bt-feature__icon">
                                    <TablerIcon :name="feature.icon" :size="18"></TablerIcon>
                                </span>
                                <div class="bt-feature__body">
                                    <p class="bt-feature__title">{{ feature.title }}</p>
                                    <p class="bt-feature__text">{{ feature.text }}</p>
                                </div>
                            </li>
                        </ul>

                        <p class="bt-note">
                            <TablerIcon name="shield-check" :size="16"></TablerIcon>
                            <span>
                                Este giro llega con el módulo que tienes contratado: se activa solo
                                y no se puede desactivar.
                            </span>
                        </p>

                        <TapConfiguration v-if="turn.id === 4" :records="records"></TapConfiguration>
                        <PharmacyConfiguration v-if="turn.id === 5" :records="records"></PharmacyConfiguration>
                    </div>
                </el-tab-pane>
            </el-tabs>

        </div>
    </div>
</template>

<script>

    import TablerIcon from './partials/icon.vue'
    import TapConfiguration from './partials/tap.vue'
    import PharmacyConfiguration from './partials/pharmacy.vue'

    const TURN_DETAILS = {
        1: {
            icon: 'bed',
            summary: 'Vende estadías: la reserva y el huésped se registran en el propio comprobante.',
            features: [
                {
                    icon: 'receipt',
                    title: 'Botón «Datos de reserva»',
                    text: 'Aparece al emitir un comprobante para registrar la estadía.',
                },
                {
                    icon: 'user-check',
                    title: 'Ficha del huésped',
                    text: 'Tipo y número de documento, nombre, sexo, edad, estado civil, nacionalidad, procedencia y ocupación.',
                },
                {
                    icon: 'bed',
                    title: 'Habitación y fechas',
                    text: 'Número y tipo de habitación, con fecha y hora de ingreso y de salida.',
                },
                {
                    icon: 'report-analytics',
                    title: 'Dos reportes nuevos',
                    text: '«Giro negocio hoteles» y «Reporte de habitaciones».',
                },
                {
                    icon: 'layout-grid',
                    title: 'Menú Hoteles',
                    text: 'Recepción, tarifas, ubicaciones, categorías y habitaciones.',
                },
            ],
        },

        3: {
            icon: 'tools-kitchen-2',
            summary: 'Suma el recargo al consumo y las propinas al flujo de venta.',
            features: [
                {
                    icon: 'percentage',
                    title: 'Factor de recargo',
                    text: 'En Configuración se define el porcentaje, de 0 a 13 %.',
                },
                {
                    icon: 'receipt',
                    title: 'Casilla en el comprobante',
                    text: '«Recargo por consumo y/o propina» aplica ese porcentaje sobre el total.',
                },
                {
                    icon: 'tools-kitchen-2',
                    title: 'Menú Restaurante',
                    text: 'Carta, mesas, pedidos, insumos y el POS de restaurante.',
                },
            ],
        },

        4: {
            icon: 'gas-station',
            summary: 'Adapta el POS y la Venta rápida al despacho de combustible.',
            features: [
                {
                    icon: 'cash-register',
                    title: 'POS de despacho',
                    text: 'La grilla muestra solo los productos que se venden por cantidad calculada.',
                },
                {
                    icon: 'car',
                    title: 'Botón «Placa» al cobrar',
                    text: 'La placa es obligatoria para emitir una factura.',
                },
                {
                    icon: 'file-certificate',
                    title: 'Sustento ante SUNAT',
                    text: 'La placa se adjunta a cada ítem como atributo 7000 «Gastos Art. 37 Renta», con el que el cliente deduce el combustible.',
                },
                {
                    icon: 'eye-off',
                    title: 'Sin bloque de guías',
                    text: 'Se oculta del comprobante para que el cobro sea más directo.',
                },
            ],
        },

        5: {
            icon: 'pill',
            summary: 'Conecta tu catálogo de productos con DIGEMID.',
            features: [
                {
                    icon: 'pill',
                    title: 'Catálogo DIGEMID',
                    text: 'El menú Farmacia permite consultarlo desde el sistema.',
                },
                {
                    icon: 'package',
                    title: 'Datos en cada producto',
                    text: 'Nombre DISA, laboratorio y si es exportable a DIGEMID.',
                },
                {
                    icon: 'barcode',
                    title: 'Código del establecimiento',
                    text: 'El código DIGEMID se registra abajo y viaja en la exportación del catálogo.',
                },
            ],
        },
    }

    export default {
        data() {
            return {
                title: null,
                business_turns:[],
                resource: 'bussiness_turns',
                records: [],
                errors: {},
                activeName: 'tab_1',
                form: {
                    is_pharmacy: false,
                }
            }
        },
        components: {
            TablerIcon,
            TapConfiguration,
            PharmacyConfiguration
        },
        computed: {
            filteredRecords() {
                return this.records.filter(record => record.id !== 2);
            },
            turns() {
                return this.filteredRecords.map(record => {
                    return {
                        id: record.id,
                        name: record.name,
                        detail: TURN_DETAILS[record.id] || {
                            icon: 'building-store',
                            summary: `El giro ${record.name} está activo en tu sistema.`,
                            features: [],
                        },
                    }
                })
            },
        },
        async created() {

            this.title = 'Giros de negocio'
            this.initForm()
            await this.getRecords()
        },
        methods: {
            initForm() {
                this.errors = {}
                this.form = {
                    is_pharmacy: false,
                }
            },
            getRecords(activeTab = null){
                this.$http.get(`/${this.resource}/records`)
                    .then(response => {
                        this.records = response.data
                        // Verificar si farmacia está activa
                        const pharmacyRecord = this.records.find(r => r.name === 'Farmacia')
                        if (pharmacyRecord) {
                            this.form.is_pharmacy = pharmacyRecord.active
                        }
                        if (activeTab) {
                            this.activeName = activeTab
                            return
                        }

                        // Inicializar el tab activo con el primer registro filtrado
                        const firstRecord = this.records.find(record => record.id !== 2)
                        if (firstRecord) {
                            this.activeName = 'tab_' + firstRecord.id
                        }
                    })
            }
        }
    }
</script>

<style>

.business-turns {
    --bt-text: var(--dark-color, var(--black-dark, #3a4658));
    --bt-muted: var(--muted, var(--black-accent, #7a869a));
    --bt-surface: #fff;
    --bt-surface-2: var(--light-color, var(--black-highlight, #f6f8fb));
    --bt-border: var(--accent-color, #e6eaf2);
    --bt-radius: 10px;
}

html.dark .business-turns {
    --bt-text: #d1d2d6;
    --bt-muted: #8b93ab;
    --bt-surface: var(--contents-dark, var(--black-content-dark, #283046));
    --bt-surface-2: var(--background-dark, var(--black-bg-dark, #212c56));
    --bt-border: var(--borders-dark, var(--black-border-dark, #314267));
}
.business-turns .bt-tab {
    display: inline-flex;
    align-items: center;
    gap: 7px;
}
.business-turns .bt-hero {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 0 0 16px;
    border-bottom: 1px solid var(--bt-border);
}
.business-turns .bt-hero__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 46px;
    height: 46px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--primary) 12%, transparent);
    color: var(--primary);
}
.business-turns .bt-hero__body {
    flex: 1 1 auto;
    min-width: 0;
}
.business-turns .bt-hero__title {
    margin: 2px 0 4px;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.2;
    color: var(--bt-text);
}
.business-turns .bt-hero__text {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--bt-muted);
}
.business-turns .bt-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: 0 0 auto;
    height: 24px;
    padding: 0 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--success) 14%, transparent);
    color: var(--success);
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
}
.business-turns .bt-features {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 10px;
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
}
.business-turns .bt-feature {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--bt-border);
    border-radius: var(--bt-radius);
    background: var(--bt-surface-2);
    transition: border-color .15s ease, transform .15s ease;
}
.business-turns .bt-feature:hover {
    border-color: color-mix(in srgb, var(--primary) 45%, transparent);
}
.business-turns .bt-feature__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--bt-surface);
    border: 1px solid var(--bt-border);
    color: var(--primary);
}
.business-turns .bt-feature__body {
    min-width: 0;
}
.business-turns .bt-feature__title {
    margin: 1px 0 3px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--bt-text);
}
.business-turns .bt-feature__text {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--bt-muted);
}
.business-turns .bt-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 14px 0 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--bt-muted);
}
.business-turns .bt-note .bt-icon {
    margin-top: 1px;
    color: var(--primary);
}
.business-turns .bt-section {
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid var(--bt-border);
}
.business-turns .bt-section__head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    color: var(--bt-text);
}
.business-turns .bt-section__head .bt-icon {
    color: var(--primary);
}

.business-turns .bt-section__title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.2;
}
.business-turns .bt-section__text {
    margin: 0 0 12px;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--bt-muted);
}
.business-turns .bt-option {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--bt-border);
    border-radius: var(--bt-radius);
    background: var(--bt-surface-2);
}
.business-turns .bt-option__body {
    min-width: 0;
}
.business-turns .bt-option__label {
    display: block;
    margin: 0 0 2px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--bt-text);
    cursor: pointer;
}
.business-turns .bt-option__text {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--bt-muted);
}
.business-turns .el-input__prefix {
    display: flex;
    align-items: center;
}
.business-turns .bt-input-icon {
    color: var(--bt-muted);
}
@media (max-width: 575.98px) {
    .business-turns .bt-hero {
        flex-wrap: wrap;
    }

    .business-turns .bt-hero__body {
        flex-basis: calc(100% - 60px);
    }

    .business-turns .bt-badge {
        margin-left: 60px;
    }
}
</style>
