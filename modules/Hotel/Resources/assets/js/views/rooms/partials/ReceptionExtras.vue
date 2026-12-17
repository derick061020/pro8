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
.rx-cash-alert .el-alert__title { font-size: 13px; line-height: 1.4; }
</style>
