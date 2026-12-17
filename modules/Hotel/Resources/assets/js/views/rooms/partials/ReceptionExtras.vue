<template>
    <div>
        <!-- Aviso de caja abierta hace más de N horas (Configuración → Hotel) -->
        <el-alert v-for="c in cashAlerts" :key="c.id"
                  :type="c.is_mine ? 'warning' : 'info'"
                  show-icon :closable="true" class="mb-2 rx-cash-alert">
            <template slot="title">
                <span v-if="c.is_mine">Su caja está abierta desde el <b>{{ c.opened_at }}</b> ({{ ageText(c) }}).</span>
                <span v-else>La caja de <b>{{ c.user }}</b> está abierta desde el <b>{{ c.opened_at }}</b> ({{ ageText(c) }}).</span>
                Ciérrela al terminar el turno para que los reportes de caja cuadren.
                <a href="/cash" class="ms-1">Ir a Caja</a>
            </template>
        </el-alert>

        <!-- Reporte de deudores -->
        <el-dialog title="Reporte de deudores" :visible.sync="debtors.visible" width="980px" custom-class="rx-dialog" append-to-body>
            <div class="rx-filters mb-2">
                <el-radio-group v-model="debtors.status" size="small" @change="loadDebtors">
                    <el-radio-button label="in_house">En curso</el-radio-button>
                    <el-radio-button label="finished">Finalizadas</el-radio-button>
                    <el-radio-button label="all">Todas</el-radio-button>
                </el-radio-group>
                <template v-if="debtors.status !== 'in_house'">
                    <el-date-picker v-model="debtors.date_start" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" size="small" :clearable="false" placeholder="Desde" @change="loadDebtors"></el-date-picker>
                    <el-date-picker v-model="debtors.date_end" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" size="small" :clearable="false" placeholder="Hasta" @change="loadDebtors"></el-date-picker>
                </template>
                <el-select v-if="establishments.length > 1" v-model="establishmentId" size="small" placeholder="Sucursal" @change="loadDebtors" style="width: 200px">
                    <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                </el-select>
            </div>
            <div v-loading="debtors.loading">
                <el-table :data="debtors.rows" size="mini" border max-height="420" empty-text="No hay estadías con deuda">
                    <el-table-column prop="room" label="Hab." width="65"></el-table-column>
                    <el-table-column label="Huésped" min-width="180">
                        <template slot-scope="{row}">{{ row.customer }}<div class="text-muted small">{{ row.number }}<span v-if="row.phone"> · {{ row.phone }}</span></div></template>
                    </el-table-column>
                    <el-table-column prop="input" label="Ingreso" width="130"></el-table-column>
                    <el-table-column label="Estado" width="90">
                        <template slot-scope="{row}"><el-tag size="mini" :type="row.in_house ? '' : 'info'">{{ row.in_house ? 'En curso' : 'Finalizada' }}</el-tag></template>
                    </el-table-column>
                    <el-table-column label="Importe" width="85" align="right"><template slot-scope="{row}">{{ row.total.toFixed(2) }}</template></el-table-column>
                    <el-table-column label="Pagado" width="85" align="right"><template slot-scope="{row}">{{ row.paid.toFixed(2) }}</template></el-table-column>
                    <el-table-column label="Debe" width="85" align="right"><template slot-scope="{row}"><b class="text-danger">{{ row.debt.toFixed(2) }}</b></template></el-table-column>
                </el-table>
                <div class="mt-2 text-end" v-if="debtors.totals">
                    {{ debtors.totals.count }} estadía(s) con deuda · Importe S/ {{ debtors.totals.total.toFixed(2) }} ·
                    Pagado S/ {{ debtors.totals.paid.toFixed(2) }} · <b class="text-danger">Deuda S/ {{ debtors.totals.debt.toFixed(2) }}</b>
                </div>
            </div>
            <span slot="footer">
                <el-button size="small" @click="debtors.visible = false">Cerrar</el-button>
                <el-button size="small" icon="el-icon-document" @click="openDebtorsFile('xlsx')">Excel</el-button>
                <el-button size="small" type="primary" icon="el-icon-printer" @click="openDebtorsFile('pdf')">Previsualizar PDF</el-button>
            </span>
        </el-dialog>

        <!-- Libro de huéspedes -->
        <el-dialog title="Libro de huéspedes" :visible.sync="guestBook.visible" width="440px" custom-class="rx-dialog" append-to-body>
            <p class="text-muted">Todos los huéspedes (titulares y acompañantes) que ingresaron en el mes, con su documento, procedencia, motivo de viaje, habitación y salida.</p>
            <label class="d-block">Mes</label>
            <el-date-picker v-model="guestBook.month" type="month" value-format="yyyy-MM" format="MMMM yyyy" :clearable="false" style="width: 100%" class="mb-2"></el-date-picker>
            <template v-if="establishments.length > 1">
                <label class="d-block">Sucursal</label>
                <el-select v-model="establishmentId" style="width: 100%">
                    <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                </el-select>
            </template>
            <span slot="footer">
                <el-button size="small" @click="guestBook.visible = false">Cerrar</el-button>
                <el-button size="small" icon="el-icon-document" @click="openGuestBook('xlsx')">Excel</el-button>
                <el-button size="small" type="primary" icon="el-icon-printer" @click="openGuestBook('pdf')">Previsualizar PDF</el-button>
            </span>
        </el-dialog>

        <!-- Estadística de ocupación por día (según boletas y facturas del día) -->
        <el-dialog title="Estadística de ocupación" :visible.sync="occupancy.visible" width="900px" custom-class="rx-dialog" append-to-body>
            <div class="rx-filters mb-2">
                <el-date-picker v-model="occupancy.date_start" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" size="small" :clearable="false" placeholder="Desde" @change="loadOccupancy"></el-date-picker>
                <el-date-picker v-model="occupancy.date_end" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" size="small" :clearable="false" placeholder="Hasta" @change="loadOccupancy"></el-date-picker>
                <el-select v-if="establishments.length > 1" v-model="establishmentId" size="small" placeholder="Sucursal" @change="loadOccupancy" style="width: 200px">
                    <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                </el-select>
            </div>
            <div v-loading="occupancy.loading">
                <div class="rx-kpis mb-2" v-if="occupancy.data">
                    <div><small>Ocupación promedio</small><b>{{ occupancy.data.totals.percent }}%</b></div>
                    <div><small>Hab. ocupadas por día</small><b>{{ occupancy.data.totals.avg_rooms }} de {{ occupancy.data.total_rooms }}</b></div>
                    <div><small>Mejor día</small><b>{{ occupancy.data.totals.best }}</b></div>
                    <div><small>Boletas / Facturas</small><b>{{ occupancy.data.totals.boletas }} / {{ occupancy.data.totals.facturas }}</b></div>
                    <div><small>Monto</small><b>S/ {{ occupancy.data.totals.amount.toFixed(2) }}</b></div>
                </div>
                <el-table :data="occupancy.data ? occupancy.data.rows : []" size="mini" border max-height="380" empty-text="Sin datos">
                    <el-table-column label="Fecha" width="120"><template slot-scope="{row}">{{ row.weekday }} {{ row.date }}</template></el-table-column>
                    <el-table-column prop="occupied" label="Ocupadas" width="85" align="center"></el-table-column>
                    <el-table-column prop="free" label="Libres" width="70" align="center"></el-table-column>
                    <el-table-column label="Ocupación" min-width="200">
                        <template slot-scope="{row}">
                            <div class="rx-bar"><span :style="{width: row.percent + '%', background: row.percent >= 70 ? '#16a34a' : (row.percent >= 40 ? '#2563eb' : '#f59e0b')}"></span></div>
                            <small>{{ row.percent }}%</small>
                        </template>
                    </el-table-column>
                    <el-table-column prop="boletas" label="Boletas" width="75" align="center"></el-table-column>
                    <el-table-column prop="facturas" label="Facturas" width="75" align="center"></el-table-column>
                    <el-table-column label="Monto S/" width="95" align="right"><template slot-scope="{row}">{{ row.amount.toFixed(2) }}</template></el-table-column>
                </el-table>
                <small class="text-muted d-block mt-1">Cuenta las habitaciones con boleta o factura emitida ese día (incluye las emitidas desde una nota de venta del hotel). Anuladas no cuentan.</small>
            </div>
            <span slot="footer">
                <el-button size="small" @click="occupancy.visible = false">Cerrar</el-button>
                <el-button size="small" icon="el-icon-document" @click="openOccupancyFile('xlsx')">Excel</el-button>
                <el-button size="small" type="primary" icon="el-icon-printer" @click="openOccupancyFile('pdf')">Previsualizar PDF</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import moment from 'moment'

export default {
    name: 'ReceptionExtras',
    data() {
        return {
            cashAlerts: [],
            establishments: [],
            establishmentId: null,
            debtors: {
                visible: false, loading: false, status: 'in_house',
                date_start: moment().startOf('year').format('YYYY-MM-DD'),
                date_end: moment().format('YYYY-MM-DD'),
                rows: [], totals: null,
            },
            guestBook: {visible: false, month: moment().format('YYYY-MM')},
            occupancy: {
                visible: false, loading: false, data: null,
                date_start: moment().startOf('month').format('YYYY-MM-DD'),
                date_end: moment().format('YYYY-MM-DD'),
            },
        }
    },
    created() {
        this.$http.get('/hotels/reception/cash-alert').then(({data}) => {
            this.cashAlerts = (data && data.items) || []
        }).catch(() => {})
    },
    methods: {
        ageText(c) {
            if (c.days >= 1) return `${c.days} día${c.days === 1 ? '' : 's'}`
            return `${c.hours} horas`
        },
        loadEstablishments() {
            if (this.establishments.length) return Promise.resolve()
            return this.$http.get('/hotels/settings/general').then(({data}) => {
                // Solo el administrador puede elegir la sucursal
                this.establishments = data.is_admin ? (data.establishments || []) : []
            }).catch(() => {})
        },
        params(extra = {}) {
            const p = {...extra}
            if (this.establishmentId) p.establishment_id = this.establishmentId
            return p
        },
        openDebtors() {
            this.debtors.visible = true
            this.loadEstablishments().then(() => this.loadDebtors())
        },
        debtorsParams() {
            return this.params({status: this.debtors.status, date_start: this.debtors.date_start, date_end: this.debtors.date_end})
        },
        loadDebtors() {
            this.debtors.loading = true
            this.$http.get('/hotels/reception/debtors', {params: this.debtorsParams()}).then(({data}) => {
                this.debtors.rows = data.rows || []
                this.debtors.totals = data.totals || null
            }).catch(() => {
                this.$message.error('No se pudo cargar el reporte de deudores')
            }).finally(() => {
                this.debtors.loading = false
            })
        },
        openDebtorsFile(format) {
            const q = new URLSearchParams(this.debtorsParams({}))
            q.set('format', format)
            window.open(`/hotels/reception/debtors?${q.toString()}`, '_blank')
        },
        openOccupancy() {
            this.occupancy.visible = true
            this.loadEstablishments().then(() => this.loadOccupancy())
        },
        occupancyParams(extra = {}) {
            return this.params({date_start: this.occupancy.date_start, date_end: this.occupancy.date_end, ...extra})
        },
        loadOccupancy() {
            this.occupancy.loading = true
            this.$http.get('/hotels/reception/occupancy', {params: this.occupancyParams()}).then(({data}) => {
                this.occupancy.data = data
            }).catch(() => {
                this.$message.error('No se pudo cargar la estadística de ocupación')
            }).finally(() => {
                this.occupancy.loading = false
            })
        },
        openOccupancyFile(format) {
            const q = new URLSearchParams(this.occupancyParams({format}))
            window.open(`/hotels/reception/occupancy?${q.toString()}`, '_blank')
        },
        openGuestBookDialog() {
            this.guestBook.visible = true
            this.loadEstablishments()
        },
        openGuestBook(format) {
            const q = new URLSearchParams(this.params({month: this.guestBook.month, format}))
            window.open(`/hotels/reception/guest-book?${q.toString()}`, '_blank')
        },
    },
}
</script>

<style>
.rx-dialog { max-width: 96vw; }
.rx-filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.rx-filters .el-date-editor.el-input { width: 145px; }
.rx-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.rx-kpis > div { border: 1px solid #e5e7eb; border-radius: 6px; padding: 6px 10px; }
.rx-kpis small { display: block; color: #6b7280; }
.rx-kpis b { font-size: 15px; }
.rx-bar { display: inline-block; width: calc(100% - 50px); height: 10px; background: #e5e7eb; border-radius: 5px; overflow: hidden; vertical-align: middle; margin-right: 6px; }
.rx-bar span { display: block; height: 100%; }
.rx-cash-alert .el-alert__title { font-size: 13px; line-height: 1.4; }
</style>
