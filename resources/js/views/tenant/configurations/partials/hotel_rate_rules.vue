<template>
    <div class="card-body pt-0">
        <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">Tarifas automáticas</span></h5>
        <p class="text-muted mb-2">
            El precio por noche sube o baja solo según la fecha: por <b>días de la semana</b> (p. ej. viernes y sábado +20%)
            o por <b>temporada</b> (p. ej. del 24/12 al 02/01 precio fijo S/ 90). Se aplica al alquilar por día, noche por noche,
            sobre la tarifa de la habitación. Si escribe un precio a mano o un precio personalizado, manda ese.
        </p>
        <p v-if="loaded && !hasTable" class="text-danger">Falta actualizar la base de datos de esta empresa.</p>

        <el-table v-if="loaded" :data="rules" size="mini" border empty-text="Sin tarifas automáticas" class="mb-2">
            <el-table-column prop="name" label="Nombre" min-width="140"></el-table-column>
            <el-table-column label="Cuándo" min-width="170">
                <template slot-scope="{row}">{{ whenText(row) }}</template>
            </el-table-column>
            <el-table-column label="Precio" min-width="120">
                <template slot-scope="{row}">{{ priceText(row) }}</template>
            </el-table-column>
            <el-table-column label="Aplica a" min-width="130">
                <template slot-scope="{row}">{{ appliesText(row) }}</template>
            </el-table-column>
            <el-table-column label="Estado" width="85" align="center">
                <template slot-scope="{row}"><el-tag size="mini" :type="row.active ? 'success' : 'info'">{{ row.active ? 'Activa' : 'Pausada' }}</el-tag></template>
            </el-table-column>
            <el-table-column v-if="isAdmin" label="" width="120" align="center">
                <template slot-scope="{row}">
                    <el-button size="mini" type="text" @click="edit(row)">Editar</el-button>
                    <el-button size="mini" type="text" class="text-danger" @click="remove(row)">Eliminar</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-button v-if="isAdmin && hasTable" size="small" type="primary" icon="el-icon-plus" @click="create">Nueva tarifa automática</el-button>

        <el-dialog :visible.sync="dialog" :title="form.id ? 'Editar tarifa automática' : 'Nueva tarifa automática'" width="560px" append-to-body custom-class="hrr-dialog">
            <div class="row">
                <div class="col-12 mb-2">
                    <label>Nombre</label>
                    <el-input v-model="form.name" placeholder="Fin de semana, Fiestas patrias…" maxlength="100"></el-input>
                </div>
                <div class="col-12 mb-2">
                    <el-radio-group v-model="form.type" size="small">
                        <el-radio-button label="weekdays">Días de la semana</el-radio-button>
                        <el-radio-button label="season">Temporada (fechas)</el-radio-button>
                    </el-radio-group>
                </div>
                <div class="col-12 mb-2" v-if="form.type === 'weekdays'">
                    <el-checkbox-group v-model="form.weekdays" size="small">
                        <el-checkbox-button v-for="d in weekDays" :key="d.value" :label="d.value">{{ d.label }}</el-checkbox-button>
                    </el-checkbox-group>
                    <small class="text-muted d-block">Es la noche que empieza ese día (viernes = la noche del viernes al sábado).</small>
                </div>
                <template v-else>
                    <div class="col-6 mb-2">
                        <label>Desde</label>
                        <el-date-picker v-model="form.date_from" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" style="width:100%"></el-date-picker>
                    </div>
                    <div class="col-6 mb-2">
                        <label>Hasta</label>
                        <el-date-picker v-model="form.date_to" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" style="width:100%"></el-date-picker>
                    </div>
                </template>
                <div class="col-6 mb-2">
                    <label>Cómo cambia el precio</label>
                    <el-select v-model="form.mode" style="width:100%">
                        <el-option value="percent" label="Porcentaje sobre la tarifa (%)"></el-option>
                        <el-option value="amount" label="Sumar / restar soles"></el-option>
                        <el-option value="fixed" label="Precio fijo por noche"></el-option>
                    </el-select>
                </div>
                <div class="col-6 mb-2">
                    <label>{{ form.mode === 'percent' ? 'Porcentaje (use - para descuento)' : (form.mode === 'amount' ? 'Soles (use - para restar)' : 'Precio por noche S/') }}</label>
                    <el-input-number v-model="form.value" :step="form.mode === 'percent' ? 5 : 5" :precision="2" controls-position="right" style="width:100%"></el-input-number>
                </div>
                <div class="col-6 mb-2">
                    <label>Categoría (opcional)</label>
                    <el-select v-model="form.hotel_category_id" clearable placeholder="Todas" style="width:100%">
                        <el-option v-for="c in categories" :key="c.id" :value="c.id" :label="c.description"></el-option>
                    </el-select>
                </div>
                <div class="col-6 mb-2">
                    <label>Tarifa (opcional)</label>
                    <el-select v-model="form.hotel_rate_id" clearable placeholder="Todas" style="width:100%">
                        <el-option v-for="r in rates" :key="r.id" :value="r.id" :label="r.description"></el-option>
                    </el-select>
                </div>
                <div class="col-6 mb-2">
                    <label>Prioridad</label>
                    <el-input-number v-model="form.priority" :min="0" :max="100" controls-position="right" style="width:100%"></el-input-number>
                    <small class="text-muted">Si dos reglas caen el mismo día, gana la de mayor prioridad.</small>
                </div>
                <div class="col-6 mb-2 d-flex align-items-center">
                    <el-switch v-model="form.active" active-text="Activa"></el-switch>
                </div>
                <div class="col-12">
                    <small class="text-success">Ejemplo con tarifa S/ 50: {{ exampleText }}</small>
                </div>
            </div>
            <span slot="footer">
                <el-button @click="dialog = false">Cancelar</el-button>
                <el-button type="primary" :loading="saving" @click="save">Guardar</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
const EMPTY = () => ({
    id: null, name: '', type: 'weekdays', weekdays: [5, 6], date_from: null, date_to: null,
    mode: 'percent', value: 20, hotel_category_id: null, hotel_rate_id: null, priority: 0, active: true,
})

export default {
    name: 'HotelRateRulesConfig',
    data() {
        return {
            loaded: false, hasTable: true, isAdmin: false, saving: false, dialog: false,
            rules: [], categories: [], rates: [],
            form: EMPTY(),
            weekDays: [
                {value: 1, label: 'Lun'}, {value: 2, label: 'Mar'}, {value: 3, label: 'Mié'}, {value: 4, label: 'Jue'},
                {value: 5, label: 'Vie'}, {value: 6, label: 'Sáb'}, {value: 0, label: 'Dom'},
            ],
        }
    },
    computed: {
        exampleText() {
            const v = Number(this.form.value) || 0
            let p = 50
            if (this.form.mode === 'fixed') p = v
            else if (this.form.mode === 'amount') p = 50 + v
            else p = 50 * (1 + v / 100)
            return `la noche sale a S/ ${Math.max(0, p).toFixed(2)}`
        },
    },
    created() {
        this.load()
    },
    methods: {
        load() {
            return this.$http.get('/hotels/settings/rate-rules').then(({data}) => {
                this.hasTable = data.has_table
                this.isAdmin = data.is_admin
                this.rules = data.rules || []
                this.categories = data.categories || []
                this.rates = data.rates || []
            }).catch(() => {}).finally(() => {
                this.loaded = true
            })
        },
        whenText(r) {
            if (r.type === 'season') {
                const f = d => (d || '').split('-').reverse().join('/')
                return `Del ${f(r.date_from)} al ${f(r.date_to)}`
            }
            const names = {0: 'Dom', 1: 'Lun', 2: 'Mar', 3: 'Mié', 4: 'Jue', 5: 'Vie', 6: 'Sáb'}
            return 'Noches de ' + (r.weekdays || []).map(d => names[d]).join(', ')
        },
        priceText(r) {
            const v = Number(r.value)
            if (r.mode === 'fixed') return `S/ ${v.toFixed(2)} por noche`
            if (r.mode === 'amount') return `${v >= 0 ? '+' : '−'} S/ ${Math.abs(v).toFixed(2)}`
            return `${v >= 0 ? '+' : '−'}${Math.abs(v)}%`
        },
        appliesText(r) {
            const c = this.categories.find(x => x.id === r.hotel_category_id)
            const t = this.rates.find(x => x.id === r.hotel_rate_id)
            return [c ? c.description : 'Todas las categorías', t ? t.description : null].filter(Boolean).join(' · ')
        },
        create() {
            this.form = EMPTY()
            this.dialog = true
        },
        edit(row) {
            this.form = {...EMPTY(), ...JSON.parse(JSON.stringify(row))}
            this.dialog = true
        },
        save() {
            this.saving = true
            const url = this.form.id ? `/hotels/settings/rate-rules/${this.form.id}` : '/hotels/settings/rate-rules'
            this.$http.post(url, this.form).then(({data}) => {
                if (data.success) {
                    this.$message.success(data.message)
                    this.dialog = false
                    this.load()
                } else {
                    this.$message.error(data.message)
                }
            }).catch(error => {
                const d = error.response && error.response.data
                const errors = d && d.errors
                this.$message.error(errors ? Object.values(errors)[0][0] : (d && d.message) || 'No se pudo guardar.')
            }).finally(() => {
                this.saving = false
            })
        },
        remove(row) {
            this.$confirm(`¿Eliminar la tarifa automática "${row.name}"?`, 'Eliminar', {type: 'warning', confirmButtonText: 'Eliminar', cancelButtonText: 'Cancelar'})
                .then(() => this.$http.delete(`/hotels/settings/rate-rules/${row.id}`))
                .then(({data}) => {
                    this.$message.success(data.message)
                    this.load()
                }).catch(() => {})
        },
    },
}
</script>

<style>
.hrr-dialog { max-width: 96vw; }
</style>
