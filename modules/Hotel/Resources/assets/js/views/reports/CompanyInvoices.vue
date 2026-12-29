<template>
    <div class="ci-page">
        <div class="page-header pr-0">
            <h2><i class="el-icon-office-building"></i> Facturas a empresas</h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Hoteles</span></li>
                <li><span class="text-muted">Facturas a empresas</span></li>
            </ol>
        </div>

        <div class="card mb-3">
            <div class="card-body">
                <div class="d-flex flex-wrap align-items-end" style="gap: 12px">
                    <div>
                        <small class="d-block text-muted">Ingresos entre</small>
                        <el-date-picker v-model="range" type="daterange" size="small" format="dd/MM/yyyy" value-format="yyyy-MM-dd"
                            range-separator="–" start-placeholder="Desde" end-placeholder="Hasta" :clearable="false"
                            style="width: 250px" @change="load"></el-date-picker>
                    </div>
                    <div v-if="isAdmin && establishments.length > 1">
                        <small class="d-block text-muted">Sucursal</small>
                        <el-select v-model="establishmentId" size="small" style="width: 220px" @change="load">
                            <el-option :value="0" label="Todas"></el-option>
                            <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                        </el-select>
                    </div>
                    <div>
                        <small class="d-block text-muted">Estado</small>
                        <el-radio-group v-model="status" size="small" @change="load">
                            <el-radio-button label="all">Todas</el-radio-button>
                            <el-radio-button label="pending">Pendientes</el-radio-button>
                            <el-radio-button label="invoiced">Facturadas</el-radio-button>
                        </el-radio-group>
                    </div>
                    <div class="ml-auto">
                        <el-button size="small" type="danger" plain icon="el-icon-document" @click="download('pdf')">PDF</el-button>
                        <el-button size="small" type="success" plain icon="el-icon-download" @click="download('xlsx')">Excel</el-button>
                    </div>
                </div>

                <div class="ci-cards">
                    <div class="ci-card"><span>Estadías</span><b>{{ totals.stays || 0 }}</b></div>
                    <div class="ci-card is-warn"><span>Pendientes de facturar</span><b>{{ totals.pending || 0 }}</b></div>
                    <div class="ci-card is-ok"><span>Facturadas</span><b>{{ totals.invoiced || 0 }}</b></div>
                    <div class="ci-card"><span>Monto acordado</span><b>S/ {{ money(totals.amount) }}</b></div>
                    <div class="ci-card"><span>Facturado</span><b>S/ {{ money(totals.invoiced_total) }}</b></div>
                </div>
            </div>
        </div>

        <div class="card mb-3" v-loading="loading">
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-sm mb-0 ci-table">
                        <thead>
                            <tr>
                                <th>#</th><th>Hab.</th><th>Ingreso / salida</th><th>Huésped</th><th>Empresa</th><th>RUC</th>
                                <th class="text-right">Monto S/</th><th>Celular</th><th>Observación</th><th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="r in rows" :key="r.rent_id">
                                <td>{{ r.n }}</td>
                                <td><b>{{ r.room }}</b><br><small class="text-muted">{{ r.branch }}</small></td>
                                <td>{{ r.input }}<br><small class="text-muted">{{ r.output }} · {{ r.stay }}</small></td>
                                <td>{{ r.guest }}</td>
                                <td>{{ r.company }}</td>
                                <td>{{ r.ruc }}</td>
                                <td class="text-right">{{ r.amount !== null ? money(r.amount) : '-' }}</td>
                                <td>{{ r.phone }}</td>
                                <td>{{ r.note }}</td>
                                <td>
                                    <el-tag v-if="r.invoiced" type="success" size="mini">Facturado</el-tag>
                                    <el-tag v-else type="warning" size="mini">Pendiente</el-tag>
                                    <div v-if="r.documents"><small class="text-muted">{{ r.documents }}</small></div>
                                </td>
                            </tr>
                            <tr v-if="!rows.length && !loading">
                                <td colspan="10" class="text-center text-muted py-4">No hay estadías con "Factura a empresa" en este periodo.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <div class="card" v-if="byCompany.length">
            <div class="card-body">
                <h5 class="mb-2">Resumen por empresa</h5>
                <table class="table table-sm mb-0 ci-table">
                    <thead>
                        <tr><th>Empresa</th><th>RUC</th><th class="text-right">Estadías</th><th class="text-right">Monto acordado S/</th><th class="text-right">Facturado S/</th><th class="text-right">Pendientes</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="c in byCompany" :key="c.ruc">
                            <td>{{ c.company }}</td><td>{{ c.ruc }}</td><td class="text-right">{{ c.stays }}</td>
                            <td class="text-right">{{ money(c.amount) }}</td><td class="text-right">{{ money(c.invoiced) }}</td>
                            <td class="text-right"><b :class="c.pending ? 'text-warning' : ''">{{ c.pending }}</b></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'CompanyInvoices',
    data() {
        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const first = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
        const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return {
            loading: false,
            range: [first, `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`],
            status: 'all',
            establishmentId: null,
            establishments: [],
            isAdmin: false,
            rows: [],
            byCompany: [],
            totals: {},
        };
    },
    mounted() {
        this.load();
    },
    methods: {
        params() {
            const p = {date_start: this.range[0], date_end: this.range[1], status: this.status};
            if (this.establishmentId !== null) p.establishment_id = this.establishmentId;
            return p;
        },
        async load() {
            this.loading = true;
            try {
                const {data} = await this.$http.get('/hotels/company-invoices/data', {params: this.params()});
                this.rows = data.rows || [];
                this.byCompany = data.by_company || [];
                this.totals = data.totals || {};
                this.isAdmin = !!data.is_admin;
                this.establishments = data.establishments || [];
                this.establishmentId = data.establishment_id;
            } catch (e) {
                this.$message.error('No se pudo cargar el reporte.');
            } finally {
                this.loading = false;
            }
        },
        download(format) {
            const q = new URLSearchParams(Object.assign({format}, this.params()));
            window.open(`/hotels/company-invoices/export?${q.toString()}`, '_blank');
        },
        money(v) {
            return Number(v || 0).toFixed(2);
        },
    },
};
</script>

<style scoped>
.ci-cards { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.ci-card { flex: 1 1 150px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 12px; background: #fff; }
.ci-card span { display: block; font-size: 12px; color: #6b7280; }
.ci-card b { font-size: 18px; }
.ci-card.is-warn b { color: #b45309; }
.ci-card.is-ok b { color: #15803d; }
.ci-table td, .ci-table th { vertical-align: top; font-size: 13px; }
</style>
