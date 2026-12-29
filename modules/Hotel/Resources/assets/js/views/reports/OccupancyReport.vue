<template>
    <div class="occ">
        <div class="page-header pe-0">
            <h2>
                <a href="/hotels/reception">
                    <svg xmlns="http://www.w3.org/2000/svg" style="margin-top:-5px" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 3v18h18"/><path d="M7 16v-4"/><path d="M11 16v-8"/><path d="M15 16v-6"/><path d="M19 16v-10"/></svg>
                </a>
                Reporte de ocupación
            </h2>
            <ol class="breadcrumbs">
                <li><span><a href="/hotels/reception">Hoteles</a></span></li>
                <li class="active"><span>Reporte de ocupación</span></li>
            </ol>
        </div>

        <div class="occ-filters">
            <div class="occ-filter-group">
                <label class="occ-field">
                    <span>Mes</span>
                    <el-date-picker v-model="month" type="month" size="small" format="MMMM yyyy" value-format="yyyy-MM"
                        :clearable="false" placeholder="Mes" style="width:160px" @change="onMonth"></el-date-picker>
                </label>
                <label class="occ-field">
                    <span>o entre fechas</span>
                    <el-date-picker v-model="range" type="daterange" size="small" format="dd/MM/yyyy" value-format="yyyy-MM-dd"
                        range-separator="–" start-placeholder="Desde" end-placeholder="Hasta" style="width:250px" @change="load"></el-date-picker>
                </label>
                <label class="occ-field" v-if="isAdmin && establishments.length > 1">
                    <span>Sucursal</span>
                    <el-select v-model="establishmentId" size="small" style="width:220px" @change="load">
                        <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                    </el-select>
                </label>
                <span v-else-if="establishmentName" class="occ-branch">{{ establishmentName }}</span>
            </div>
            <div class="occ-filter-group">
                <button class="occ-btn occ-btn-pdf" :disabled="loading" @click="download('pdf')">Exportar PDF</button>
                <button class="occ-btn occ-btn-xls" :disabled="loading" @click="download('xlsx')">Exportar Excel</button>
            </div>
        </div>

        <p class="occ-note">
            Cuenta las estadías (no las reservas pendientes). Una habitación ocupa la noche de cada día desde su ingreso hasta el día
            anterior a su salida; los alquileres por horas cuentan una vez el día de ingreso. El ingreso de habitaciones de cada estadía
            se reparte en partes iguales por noche, así una estadía entre dos meses se divide entre ambos. Los adelantos no se suman.
        </p>

        <div v-loading="loading">
            <div class="occ-cards">
                <div class="occ-card occ-card-main">
                    <span class="occ-card-label">% Ocupación del periodo</span>
                    <span class="occ-card-value">{{ fmtPct(totals.percent) }}</span>
                    <span class="occ-card-sub">{{ totals.nights || 0 }} de {{ totals.available || 0 }} noches · {{ totalRooms }} hab.</span>
                </div>
                <div class="occ-card">
                    <span class="occ-card-label">Noches vendidas</span>
                    <span class="occ-card-value">{{ totals.nights || 0 }}</span>
                    <span class="occ-card-sub">{{ totals.avg_rooms || 0 }} hab. por día · {{ totals.stays || 0 }} ingresos</span>
                </div>
                <div class="occ-card">
                    <span class="occ-card-label">Tarifa promedio (ADR)</span>
                    <span class="occ-card-value">S/ {{ money(totals.adr) }}</span>
                    <span class="occ-card-sub">Ingreso hab. / noches vendidas</span>
                </div>
                <div class="occ-card">
                    <span class="occ-card-label">RevPAR</span>
                    <span class="occ-card-value">S/ {{ money(totals.revpar) }}</span>
                    <span class="occ-card-sub">Ingreso hab. / noches disponibles</span>
                </div>
                <div class="occ-card">
                    <span class="occ-card-label">Ingreso habitaciones</span>
                    <span class="occ-card-value">S/ {{ money(totals.room_revenue) }}</span>
                    <span class="occ-card-sub">Mejor día: {{ totals.best || '-' }}</span>
                </div>
                <div class="occ-card">
                    <span class="occ-card-label">Ingreso productos</span>
                    <span class="occ-card-value">S/ {{ money(totals.product_revenue) }}</span>
                    <span class="occ-card-sub">Consumos cargados en el periodo</span>
                </div>
            </div>

            <div class="card occ-block">
                <div class="card-body">
                    <h5 class="occ-title">Ocupación por día · {{ monthText }}</h5>
                    <div class="occ-chart" v-if="days.length">
                        <div class="occ-chart-axis">
                            <span>100%</span><span>50%</span><span>0%</span>
                        </div>
                        <div class="occ-chart-bars">
                            <div v-for="d in days" :key="d.date" class="occ-bar-col"
                                :title="`${d.weekday} ${d.label}: ${d.occupied} de ${totalRooms} hab. (${fmtPct(d.percent)}) · S/ ${money(d.revenue)}`">
                                <div class="occ-bar-track">
                                    <div class="occ-bar" :class="barClass(d.percent)" :style="{ height: d.percent + '%' }"></div>
                                </div>
                                <span class="occ-bar-label" :class="{ weekend: d.weekday === 'Sáb' || d.weekday === 'Dom' }">{{ d.day }}</span>
                            </div>
                        </div>
                    </div>
                    <div class="occ-legend">
                        <span><i class="occ-dot high"></i> 70% o más</span>
                        <span><i class="occ-dot mid"></i> 40% a 69%</span>
                        <span><i class="occ-dot low"></i> menos de 40%</span>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-lg-5 occ-block">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="occ-title">Por categoría</h5>
                            <div class="table-responsive">
                                <table class="table table-sm table-bordered occ-table mb-0">
                                    <thead>
                                    <tr>
                                        <th>Categoría</th><th class="text-center">Hab.</th><th class="text-center">Noches</th>
                                        <th class="text-center">% Ocup.</th><th class="text-end">Ingreso</th><th class="text-end">ADR</th><th class="text-end">RevPAR</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr v-for="c in categories" :key="c.category">
                                        <td>{{ c.category }}</td>
                                        <td class="text-center">{{ c.rooms }}</td>
                                        <td class="text-center">{{ c.nights }}</td>
                                        <td class="text-center">{{ fmtPct(c.percent) }}</td>
                                        <td class="text-end">{{ money(c.revenue) }}</td>
                                        <td class="text-end">{{ money(c.adr) }}</td>
                                        <td class="text-end">{{ money(c.revpar) }}</td>
                                    </tr>
                                    <tr v-if="!categories.length"><td colspan="7" class="text-center text-muted">Sin habitaciones</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-7 occ-block">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="occ-title">Ranking por habitación</h5>
                            <div class="table-responsive occ-scroll">
                                <table class="table table-sm table-bordered occ-table mb-0">
                                    <thead>
                                    <tr>
                                        <th class="text-center">#</th><th>Habitación</th><th>Categoría</th><th class="text-center">Estadías</th>
                                        <th class="text-center">Noches</th><th>% Ocup.</th><th class="text-end">Ingreso</th><th class="text-end">ADR</th><th class="text-end">Productos</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr v-for="(r, i) in rooms" :key="r.id">
                                        <td class="text-center">{{ i + 1 }}</td>
                                        <td><b>{{ r.name }}</b></td>
                                        <td>{{ r.category }}</td>
                                        <td class="text-center">{{ r.stays }}</td>
                                        <td class="text-center">{{ r.nights }}</td>
                                        <td>
                                            <div class="occ-mini">
                                                <div class="occ-mini-fill" :class="barClass(r.percent)" :style="{ width: r.percent + '%' }"></div>
                                            </div>
                                            <small>{{ fmtPct(r.percent) }}</small>
                                        </td>
                                        <td class="text-end">{{ money(r.revenue) }}</td>
                                        <td class="text-end">{{ money(r.adr) }}</td>
                                        <td class="text-end">{{ money(r.products) }}</td>
                                    </tr>
                                    <tr v-if="!rooms.length"><td colspan="9" class="text-center text-muted">Sin habitaciones</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card occ-block">
                <div class="card-body">
                    <h5 class="occ-title">Detalle por día</h5>
                    <div class="table-responsive occ-scroll">
                        <table class="table table-sm table-bordered occ-table mb-0">
                            <thead>
                            <tr>
                                <th>Día</th><th class="text-center">Ocupadas</th><th class="text-center">Libres</th>
                                <th class="text-center">% Ocup.</th><th class="text-end">Ingreso hab. S/</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr v-for="d in days" :key="d.date">
                                <td>{{ d.weekday }} {{ d.label }}</td>
                                <td class="text-center"><b>{{ d.occupied }}</b></td>
                                <td class="text-center">{{ d.free }}</td>
                                <td class="text-center">{{ fmtPct(d.percent) }}</td>
                                <td class="text-end">{{ money(d.revenue) }}</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        const now = new Date();
        return {
            loading: false,
            month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
            monthText: '',
            range: null,
            isAdmin: false,
            establishments: [],
            establishmentId: null,
            totalRooms: 0,
            totals: {},
            days: [],
            rooms: [],
            categories: [],
        };
    },
    computed: {
        establishmentName() {
            const e = this.establishments.find(x => x.id === this.establishmentId);
            return e ? e.description : '';
        },
    },
    mounted() {
        this.load();
    },
    methods: {
        params() {
            const p = { month: this.month };
            if (Array.isArray(this.range) && this.range.length === 2) {
                p.date_start = this.range[0];
                p.date_end = this.range[1];
            }
            if (this.establishmentId) p.establishment_id = this.establishmentId;
            return p;
        },
        onMonth() {
            this.range = null;
            this.load();
        },
        async load() {
            this.loading = true;
            try {
                const { data } = await this.$http.get('/hotels/occupancy-report/data', { params: this.params() });
                this.monthText = data.monthText;
                this.isAdmin = !!data.is_admin;
                this.establishments = data.establishments || [];
                this.establishmentId = data.establishment_id;
                this.totalRooms = data.total_rooms || 0;
                this.totals = data.totals || {};
                this.days = data.days || [];
                this.rooms = data.rooms || [];
                this.categories = data.categories || [];
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo cargar el reporte');
            } finally {
                this.loading = false;
            }
        },
        download(format) {
            const q = new URLSearchParams(Object.assign({ format }, this.params()));
            window.open(`/hotels/occupancy-report/export?${q.toString()}`, '_blank');
        },
        money(v) {
            return Number(v || 0).toFixed(2);
        },
        fmtPct(v) {
            return `${Number(v || 0).toFixed(1)}%`;
        },
        barClass(p) {
            return p >= 70 ? 'high' : (p >= 40 ? 'mid' : 'low');
        },
    },
};
</script>

<style scoped>
.occ-filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.occ-filter-group { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.occ-field { display: inline-flex; align-items: center; gap: 6px; margin: 0; font-size: 12.5px; color: #555; }
.occ-branch { font-weight: 600; font-size: 13.5px; }
.occ-btn { display: inline-flex; align-items: center; gap: 6px; background: #fff; border-radius: 6px; padding: 5px 12px; font-size: 13px; cursor: pointer; }
.occ-btn:disabled { opacity: .5; cursor: default; }
.occ-btn-pdf { border: 1px solid #b91c1c; color: #b91c1c; }
.occ-btn-xls { border: 1px solid #1d7a3e; color: #1d7a3e; }
.occ-note { color: #6c757d; font-size: 12.5px; margin: 4px 0 14px; }
.occ-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; margin-bottom: 16px; }
.occ-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px 14px; display: flex; flex-direction: column; }
.occ-card-main { border-color: #1f6feb; }
.occ-card-label { font-size: 12px; color: #6c757d; }
.occ-card-value { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
.occ-card-sub { font-size: 11.5px; color: #8a929a; }
.occ-block { margin-bottom: 16px; }
.occ-title { font-size: 14px; font-weight: 700; margin-bottom: 10px; }
.occ-chart { display: flex; gap: 6px; height: 180px; }
.occ-chart-axis { display: flex; flex-direction: column; justify-content: space-between; font-size: 10.5px; color: #8a929a; padding-bottom: 18px; }
.occ-chart-bars { flex: 1; display: flex; gap: 3px; align-items: stretch; min-width: 0; }
.occ-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; min-width: 0; cursor: default; }
.occ-bar-track { flex: 1; width: 100%; background: #f1f3f5; border-radius: 3px 3px 0 0; display: flex; align-items: flex-end; overflow: hidden; }
.occ-bar { width: 100%; border-radius: 3px 3px 0 0; transition: height .2s; }
.occ-bar-label { font-size: 10px; color: #6c757d; height: 18px; line-height: 18px; }
.occ-bar-label.weekend { font-weight: 700; color: #1f2937; }
.high { background: #16a34a; }
.mid { background: #2563eb; }
.low { background: #f59e0b; }
.occ-legend { display: flex; gap: 14px; font-size: 11.5px; color: #6c757d; margin-top: 6px; }
.occ-dot { display: inline-block; width: 10px; height: 10px; border-radius: 2px; vertical-align: middle; }
.occ-table td, .occ-table th { font-variant-numeric: tabular-nums; vertical-align: middle; font-size: 12.5px; }
.occ-table th { white-space: nowrap; }
.occ-scroll { max-height: 460px; overflow-y: auto; }
.occ-mini { display: inline-block; width: 60px; height: 6px; background: #f1f3f5; border-radius: 3px; overflow: hidden; vertical-align: middle; margin-right: 4px; }
.occ-mini-fill { height: 100%; }
</style>
