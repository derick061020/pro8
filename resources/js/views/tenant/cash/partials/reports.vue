<template>
    <el-dialog
        title="Reportes de caja"
        :visible="showDialog"
        @open="onOpen"
        @close="clickClose"
        width="880px"
        :close-on-click-modal="true"
        append-to-body
    >
        <p class="text-muted small mb-3" v-if="cashLabel">{{ cashLabel }}</p>

        <div class="cash-reports-tabs d-inline-flex rounded-3 p-1 mb-3" v-if="catalog.length > 1">
            <button
                v-for="category in catalog"
                :key="category.key"
                type="button"
                class="btn btn-sm border-0 px-4 rounded-3"
                :class="selectedCategory && selectedCategory.key === category.key ? 'bg-white fw-bold shadow-sm' : 'text-muted'"
                @click="selectCategory(category)"
            >
                {{ category.label }}
            </button>
        </div>

        <div v-if="loadingCatalog" class="text-center py-4">
            <i class="el-icon-loading"></i> Cargando reportes...
        </div>

        <template v-else-if="selectedCategory">
            <div class="row g-2 mb-3" v-if="selectedCategory.reports.length > 1">
                <div class="col-md-4" v-for="report in selectedCategory.reports" :key="report.type">
                    <div
                        class="cash-reports-card border rounded-3 p-3 h-100"
                        :class="{ 'is-selected': selectedReport && selectedReport.type === report.type }"
                        @click="selectReport(report)"
                    >
                        <div class="d-flex align-items-start justify-content-between gap-2">
                            <strong class="small">{{ report.label }}</strong>
                            <span class="cash-reports-audience text-muted" v-if="report.audience && report.audience.length">{{ report.audience.join(' · ') }}</span>
                        </div>
                        <div class="text-muted" style="font-size: 11.5px;">{{ report.question || report.description }}</div>
                    </div>
                </div>
            </div>

            <template v-if="selectedReport">
                <div class="d-flex align-items-baseline gap-2 mb-2" v-if="selectedCategory.reports.length === 1">
                    <strong>{{ selectedReport.label }}</strong>
                    <span class="text-muted small">{{ selectedReport.question || selectedReport.description }}</span>
                </div>

                <template v-if="visibleSections.length">
                    <div class="text-muted small mb-2">Contenido del reporte</div>
                    <div class="row g-2 mb-3">
                        <div class="col-md-6" v-for="section in visibleSections" :key="section.key">
                            <div
                                class="cash-reports-card border rounded-3 px-3 py-2 h-100"
                                :class="{ 'is-selected': isSectionOn(section), 'is-locked': section.locked }"
                                @click="toggleSection(section)"
                            >
                                <div class="d-flex align-items-center gap-2">
                                    <el-checkbox
                                        :value="isSectionOn(section)"
                                        :disabled="!!section.locked"
                                        @click.native.stop
                                        @change="toggleSection(section)"
                                    ></el-checkbox>
                                    <strong class="small">{{ section.label }}</strong>
                                    <span v-if="section.locked" class="badge bg-secondary ms-auto">Fijo</span>
                                </div>
                                <div class="text-muted ps-4" style="font-size: 11px;">{{ section.description }}</div>
                            </div>
                        </div>
                    </div>
                </template>

                <div class="border-top pt-3 d-flex flex-wrap align-items-end gap-4">
                    <div>
                        <div class="text-muted small mb-1">Formato</div>
                        <el-radio-group v-model="form.format" size="mini">
                            <el-radio-button
                                v-for="format in selectedReport.formats"
                                :key="format"
                                :label="format"
                            >{{ format === 'pdf' ? 'PDF' : 'Excel' }}</el-radio-button>
                        </el-radio-group>
                    </div>

                    <div v-if="form.format === 'pdf' && selectedReport.papers.length > 1">
                        <div class="text-muted small mb-1">Papel</div>
                        <el-radio-group v-model="form.paper" size="mini">
                            <el-radio-button
                                v-for="paper in selectedReport.papers"
                                :key="paper"
                                :label="paper"
                            >{{ paperLabels[paper] || paper }}</el-radio-button>
                        </el-radio-group>
                    </div>

                    <div class="d-flex flex-wrap align-items-center gap-3" v-if="visibleOptions.length">
                        <template v-for="option in visibleOptions">
                            <el-checkbox
                                v-if="option.type !== 'select'"
                                :key="option.key"
                                v-model="form.options[option.key]"
                            >{{ option.label }}</el-checkbox>
                            <div v-else :key="option.key" class="d-flex align-items-center gap-2">
                                <span class="text-muted small">{{ option.label }}</span>
                                <el-select v-model="form.options[option.key]" size="mini" style="width: 190px;">
                                    <el-option
                                        v-for="value in option.values"
                                        :key="value.value"
                                        :label="value.label"
                                        :value="value.value"
                                    ></el-option>
                                </el-select>
                            </div>
                        </template>
                    </div>
                </div>

                <p class="text-muted small mt-2 mb-0" v-if="isTicket && selectedReport.type === 'cash_credit'">
                    En formato ticket se imprimen únicamente los totales.
                </p>
            </template>
        </template>

        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click="clickClose">Cancelar</el-button>
            <el-button
                v-if="form.format === 'pdf'"
                @click="generate('download')"
                :disabled="!selectedReport"
            >Descargar</el-button>
            <el-button
                type="primary"
                @click="generate(form.format === 'pdf' ? 'preview' : 'download')"
                :disabled="!selectedReport"
            >{{ form.format === 'pdf' ? 'Previsualizar' : 'Descargar Excel' }}</el-button>
        </span>
    </el-dialog>
</template>

<style scoped>
.cash-reports-tabs { background: #f1f1f3; }
.cash-reports-tabs .btn:focus { box-shadow: none; }
.cash-reports-tabs .btn.shadow-sm { color: #111; }
.cash-reports-card { cursor: pointer; }
.cash-reports-card:hover { border-color: #bbb !important; }
.cash-reports-card.is-selected { border-color: #111 !important; box-shadow: 0 0 0 1px #111 inset; }
.cash-reports-card.is-locked { cursor: default; opacity: .85; }
.cash-reports-audience { font-size: 10px; white-space: nowrap; text-transform: uppercase; letter-spacing: .03em; }
</style>
<script>
export default {
    props: ['showDialog', 'recordId', 'cashLabel'],
    data() {
        return {
            resource: 'cash-reports',
            catalog: [],
            loadingCatalog: false,
            selectedCategory: null,
            selectedReport: null,
            paperLabels: {
                a4: 'A4',
                ticket80: 'Ticket 80mm',
                ticket58: 'Ticket 58mm',
            },
            form: {
                format: 'pdf',
                paper: 'a4',
                options: {},
                sections: [],
            },
        };
    },
    computed: {
        isTicket() {
            return this.form.format === 'pdf' && this.form.paper !== 'a4';
        },
        visibleSections() {
            if (!this.selectedReport) return [];

            return (this.selectedReport.sections || []).filter(section => this.appliesNow(section));
        },
        visibleOptions() {
            if (!this.selectedReport) return [];

            return (this.selectedReport.options || []).filter(option => this.appliesNow(option));
        },
    },
    methods: {
        async onOpen() {
            if (!this.catalog.length) {
                await this.loadCatalog();
            }
            if (this.catalog.length && !this.selectedCategory) {
                this.selectCategory(this.catalog[0]);
            }
        },
        async loadCatalog() {
            this.loadingCatalog = true;
            await this.$http.get(`/${this.resource}/catalog`)
                .then(response => {
                    this.catalog = response.data.filter(category => category.reports.length);
                })
                .catch(() => {
                    this.$message.error('No fue posible cargar los reportes de caja.');
                })
                .then(() => {
                    this.loadingCatalog = false;
                });
        },
        selectCategory(category) {
            this.selectedCategory = category;
            this.selectReport(category.reports[0] || null);
        },
        selectReport(report) {
            this.selectedReport = report;
            if (!report) return;

            this.form.format = report.formats[0];
            this.form.paper = report.papers[0];

            const options = {};
            (report.options || []).forEach(option => {
                options[option.key] = option.type === 'select'
                    ? (option.default || (option.values && option.values[0] ? option.values[0].value : null))
                    : !!option.default;
            });
            this.form.options = options;

            this.form.sections = (report.sections || [])
                .filter(section => section.locked || section.default)
                .map(section => section.key);
        },
        // Una sección u opción puede estar limitada a ciertos papeles o formatos.
        appliesNow(item) {
            if (item.formats && !item.formats.includes(this.form.format)) return false;
            if (item.papers && this.form.format === 'pdf' && !item.papers.includes(this.form.paper)) return false;
            return true;
        },
        isSectionOn(section) {
            return !!section.locked || this.form.sections.includes(section.key);
        },
        toggleSection(section) {
            // Las secciones bloqueadas son las que hacen del reporte lo que es.
            if (section.locked) return;

            const index = this.form.sections.indexOf(section.key);

            if (index === -1) {
                this.form.sections.push(section.key);
            } else {
                this.form.sections.splice(index, 1);
            }
        },
        buildUrl(action) {
            const params = new URLSearchParams();
            params.set('format', this.form.format);
            params.set('action', action);

            if (this.form.format === 'pdf') {
                params.set('paper', this.form.paper);
            }

            this.visibleOptions.forEach(option => {
                const value = this.form.options[option.key];
                if (option.type === 'select') {
                    if (value) params.set(option.key, value);
                } else if (value) {
                    params.set(option.key, 1);
                }
            });

            const sections = this.visibleSections
                .filter(section => this.isSectionOn(section))
                .map(section => section.key);

            if (sections.length) {
                params.set('sections', sections.join(','));
            }

            return `/${this.resource}/generate/${this.selectedReport.type}/${this.recordId}?${params.toString()}`;
        },
        generate(action) {
            if (!this.selectedReport) return;
            window.open(this.buildUrl(action), '_blank');
        },
        clickClose() {
            this.$emit('update:showDialog', false);
        },
    },
};
</script>
