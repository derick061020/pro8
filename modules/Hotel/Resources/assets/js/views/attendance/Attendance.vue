<template>
    <div class="att-admin">
        <div class="page-header pr-0">
            <h2><a href="/hotels/reception"><i class="fas fa-hotel"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Asistencia del personal</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <a href="/hotels/attendance/kiosk" class="btn btn-custom btn-sm mt-2 mr-2"><i class="fas fa-fingerprint"></i> Pantalla para marcar</a>
            </div>
        </div>

        <div v-if="!ready" class="card"><div class="card-body text-muted">Falta actualizar la base de datos de esta empresa para usar la asistencia.</div></div>

        <div v-else class="card">
            <div class="card-body">
                <el-tabs v-model="tab">
                    <!-- ====================== REPORTE ====================== -->
                    <el-tab-pane label="Reporte" name="report">
                        <div class="d-flex flex-wrap align-items-center mb-3" style="gap: 10px">
                            <el-date-picker v-model="range" type="daterange" value-format="yyyy-MM-dd" format="dd/MM/yyyy" range-separator="al"
                                            start-placeholder="Desde" end-placeholder="Hasta" :clearable="false" @change="loadReport" style="width: 280px"></el-date-picker>
                            <el-select v-if="branches.length > 1" v-model="filters.establishment_id" clearable placeholder="Todas las sucursales" @change="loadReport" style="width: 220px">
                                <el-option v-for="b in branches" :key="b.id" :label="b.name" :value="b.id"></el-option>
                            </el-select>
                            <el-select v-model="filters.staff_id" clearable placeholder="Todo el personal" @change="loadReport" style="width: 220px">
                                <el-option v-for="s in staff" :key="s.id" :label="s.name" :value="s.id"></el-option>
                            </el-select>
                            <el-button icon="el-icon-refresh" :loading="loadingReport" @click="loadReport">Actualizar</el-button>
                            <el-button type="success" icon="el-icon-download" @click="exportExcel">Excel</el-button>
                            <el-button icon="el-icon-plus" @click="openMark()">Agregar marca olvidada</el-button>
                        </div>

                        <div v-if="summary.length" class="att-summary">
                            <div v-for="s in summary" :key="s.staff_id" class="att-sum-card">
                                <b class="d-block mb-1">{{ s.name }}</b>
                                <div class="att-sum-grid">
                                    <span><small>Días trabajados</small><b>{{ s.days }}</b></span>
                                    <span><small>Horas</small><b>{{ s.worked }}</b></span>
                                    <span :class="{'text-warning': s.late_count}"><small>Tardanzas</small><b>{{ s.late_count }}<template v-if="s.late_minutes"> ({{ s.late_minutes }} min)</template></b></span>
                                    <span :class="{'text-danger': s.absences}"><small>Faltas</small><b>{{ s.absences }}</b></span>
                                    <span v-if="s.no_exit" class="text-danger"><small>Sin salida</small><b>{{ s.no_exit }}</b></span>
                                    <span v-if="s.rest_days"><small>Descansos</small><b>{{ s.rest_days }}</b></span>
                                </div>
                                <div v-if="s.weeks && s.weeks.length" class="att-weeks">
                                    <small class="text-muted d-block">Horas por semana<template v-if="s.break_minutes"> (ya sin {{ s.break_minutes }} min de refrigerio)</template></small>
                                    <div v-for="w in s.weeks" :key="w.start" class="att-week" :class="{'att-week--short': w.missing && !w.partial}">
                                        <span>{{ w.label }}<small v-if="w.partial" class="text-muted"> (parcial)</small></span>
                                        <b>{{ w.worked }} <small class="text-muted">de {{ w.expected }}</small></b>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <el-table :data="rows" v-loading="loadingReport" size="small" empty-text="No hay marcas en estas fechas" class="mt-2">
                            <el-table-column type="expand" width="36">
                                <template slot-scope="{row}">
                                    <div class="px-3">
                                        <div v-if="!row.marks.length" class="text-muted small">Sin marcas este día.</div>
                                        <div v-for="m in row.marks" :key="m.id" class="att-mark">
                                            <el-tag size="mini" :type="m.type === 'in' ? 'success' : 'danger'">{{ m.type === 'in' ? 'Entrada' : 'Salida' }}</el-tag>
                                            <b class="mx-2">{{ m.time }}</b>
                                            <span v-if="m.manual" class="text-muted small">(manual: {{ m.note }})</span>
                                            <el-button type="text" size="mini" class="text-danger ml-2" @click="deleteMark(m)">Eliminar</el-button>
                                        </div>
                                        <el-button size="mini" class="mt-1" icon="el-icon-plus" @click="openMark(row)">Agregar marca este día</el-button>
                                    </div>
                                </template>
                            </el-table-column>
                            <el-table-column label="Fecha" width="110">
                                <template slot-scope="{row}">{{ row.day }} {{ fmtDate(row.date) }}</template>
                            </el-table-column>
                            <el-table-column prop="name" label="Trabajador" min-width="160"></el-table-column>
                            <el-table-column v-if="branches.length > 1" prop="branch" label="Sucursal" min-width="140"></el-table-column>
                            <el-table-column prop="schedule" label="Horario" width="105"></el-table-column>
                            <el-table-column label="Entrada" width="80"><template slot-scope="{row}"><b>{{ row.in || '—' }}</b></template></el-table-column>
                            <el-table-column label="Salida" width="80"><template slot-scope="{row}"><b>{{ row.out || '—' }}</b></template></el-table-column>
                            <el-table-column label="Horas" width="95"><template slot-scope="{row}">{{ row.worked || '—' }}</template></el-table-column>
                            <el-table-column label="Tardanza" width="90">
                                <template slot-scope="{row}"><span v-if="row.late" class="text-warning font-weight-bold">{{ row.late }} min</span><span v-else class="text-muted">—</span></template>
                            </el-table-column>
                            <el-table-column label="Estado" min-width="150">
                                <template slot-scope="{row}">
                                    <el-tag size="small" :type="statusType(row.status)" effect="light">{{ row.status }}</el-tag>
                                    <small v-if="row.early" class="text-muted d-block">salió {{ row.early }} min antes</small>
                                </template>
                            </el-table-column>
                        </el-table>
                    </el-tab-pane>

                    <!-- ====================== PERSONAL ====================== -->
                    <el-tab-pane label="Personal" name="staff">
                        <div class="mb-2">
                            <el-button type="primary" icon="el-icon-plus" @click="openStaff()">Nuevo trabajador</el-button>
                        </div>
                        <el-table :data="staff" size="small" empty-text="Agregue a su personal con su PIN y horario">
                            <el-table-column prop="name" label="Nombre" min-width="170"></el-table-column>
                            <el-table-column v-if="branches.length > 1" label="Sucursal" min-width="150">
                                <template slot-scope="{row}">{{ branchName(row.establishment_id) }}</template>
                            </el-table-column>
                            <el-table-column label="Horario" width="120"><template slot-scope="{row}">{{ row.start_time }} – {{ row.end_time }}</template></el-table-column>
                            <el-table-column label="Tolerancia" width="95"><template slot-scope="{row}">{{ row.tolerance_minutes }} min</template></el-table-column>
                            <el-table-column label="Refrigerio" width="95"><template slot-scope="{row}">{{ row.break_minutes ? row.break_minutes + ' min' : '—' }}</template></el-table-column>
                            <el-table-column label="Días" min-width="170"><template slot-scope="{row}">{{ daysText(row.work_days) }}</template></el-table-column>
                            <el-table-column label="Estado" width="95">
                                <template slot-scope="{row}"><el-tag size="mini" :type="row.active ? 'success' : 'info'">{{ row.active ? 'Activo' : 'Inactivo' }}</el-tag></template>
                            </el-table-column>
                            <el-table-column width="170" align="right">
                                <template slot-scope="{row}">
                                    <el-button size="mini" @click="openStaff(row)">Editar</el-button>
                                    <el-button size="mini" type="danger" plain @click="deleteStaff(row)">Eliminar</el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                        <p class="text-muted small mt-2 mb-0">Cada trabajador marca con su PIN de 4 dígitos en la pantalla "Marcar asistencia" de recepción. El PIN no se puede ver después de guardarlo; si lo olvida, póngale uno nuevo.</p>
                    </el-tab-pane>

                    <!-- ====================== PCs ====================== -->
                    <el-tab-pane label="PCs autorizadas" name="devices">
                        <p class="text-muted">
                            Solo se puede marcar desde estas PCs. Para autorizar una PC, entre con su usuario de administrador <b>en esa PC</b>,
                            abra <a href="/hotels/attendance/kiosk">Marcar asistencia</a> y dele a "Autorizar esta PC".
                        </p>
                        <el-table :data="devices" size="small" empty-text="Todavía no hay PCs autorizadas">
                            <el-table-column prop="label" label="PC" min-width="180"></el-table-column>
                            <el-table-column prop="branch" label="Sucursal" min-width="150"></el-table-column>
                            <el-table-column prop="created_at" label="Autorizada" width="140"></el-table-column>
                            <el-table-column label="Última marca" width="140"><template slot-scope="{row}">{{ row.last_used_at || '—' }}</template></el-table-column>
                            <el-table-column width="120" align="right">
                                <template slot-scope="{row}"><el-button size="mini" type="danger" plain @click="revokeDevice(row)">Quitar</el-button></template>
                            </el-table-column>
                        </el-table>
                    </el-tab-pane>
                </el-tabs>
            </div>
        </div>

        <!-- Trabajador -->
        <el-dialog :visible.sync="staffForm.visible" :title="staffForm.id ? 'Editar trabajador' : 'Nuevo trabajador'" width="520px" append-to-body>
            <el-form label-position="top" size="small">
                <el-form-item label="Nombre">
                    <el-input v-model="staffForm.name" maxlength="150"></el-input>
                </el-form-item>
                <div class="row">
                    <div class="col-6">
                        <el-form-item :label="staffForm.id ? 'Nuevo PIN (vacío = no cambia)' : 'PIN de 4 dígitos'">
                            <el-input v-model="staffForm.pin" maxlength="4" show-password autocomplete="new-password" @input="v => staffForm.pin = (v || '').replace(/\D/g, '').slice(0, 4)"></el-input>
                        </el-form-item>
                    </div>
                    <div class="col-6" v-if="branches.length > 1">
                        <el-form-item label="Sucursal">
                            <el-select v-model="staffForm.establishment_id" clearable placeholder="Cualquiera" style="width: 100%">
                                <el-option v-for="b in branches" :key="b.id" :label="b.name" :value="b.id"></el-option>
                            </el-select>
                        </el-form-item>
                    </div>
                </div>
                <div class="row">
                    <div class="col-4">
                        <el-form-item label="Entra">
                            <el-time-select v-model="staffForm.start_time" :picker-options="{start: '00:00', step: '00:15', end: '23:45'}" :clearable="false" style="width: 100%"></el-time-select>
                        </el-form-item>
                    </div>
                    <div class="col-4">
                        <el-form-item label="Sale">
                            <el-time-select v-model="staffForm.end_time" :picker-options="{start: '00:00', step: '00:15', end: '23:45'}" :clearable="false" style="width: 100%"></el-time-select>
                        </el-form-item>
                    </div>
                    <div class="col-4">
                        <el-form-item label="Tolerancia (min)">
                            <el-input-number v-model="staffForm.tolerance_minutes" :min="0" :max="120" controls-position="right" style="width: 100%"></el-input-number>
                        </el-form-item>
                    </div>
                </div>
                <el-form-item label="Refrigerio / almuerzo (min)">
                    <el-input-number v-model="staffForm.break_minutes" :min="0" :max="240" :step="15" controls-position="right" style="width: 180px"></el-input-number>
                    <small class="text-muted ml-2">Se descuenta de las horas del día cuando trabaja 5 h o más.</small>
                </el-form-item>
                <el-form-item label="Días que trabaja">
                    <el-checkbox-group v-model="staffForm.work_days">
                        <el-checkbox v-for="(d, i) in dayNames" :key="i" :label="i + 1">{{ d }}</el-checkbox>
                    </el-checkbox-group>
                </el-form-item>
                <el-checkbox v-model="staffForm.active">Activo (puede marcar)</el-checkbox>
            </el-form>
            <span slot="footer">
                <el-button @click="staffForm.visible = false">Cancelar</el-button>
                <el-button type="primary" :loading="staffForm.saving" @click="saveStaff">Guardar</el-button>
            </span>
        </el-dialog>

        <!-- Marca manual -->
        <el-dialog :visible.sync="markForm.visible" title="Agregar marca olvidada" width="420px" append-to-body>
            <el-form label-position="top" size="small">
                <el-form-item label="Trabajador">
                    <el-select v-model="markForm.staff_id" style="width: 100%">
                        <el-option v-for="s in staff" :key="s.id" :label="s.name" :value="s.id"></el-option>
                    </el-select>
                </el-form-item>
                <div class="row">
                    <div class="col-6">
                        <el-form-item label="Tipo">
                            <el-radio-group v-model="markForm.type">
                                <el-radio-button label="in">Entrada</el-radio-button>
                                <el-radio-button label="out">Salida</el-radio-button>
                            </el-radio-group>
                        </el-form-item>
                    </div>
                    <div class="col-6">
                        <el-form-item label="Hora">
                            <el-time-picker v-model="markForm.time" value-format="HH:mm" format="HH:mm" :clearable="false" style="width: 100%"></el-time-picker>
                        </el-form-item>
                    </div>
                </div>
                <el-form-item label="Fecha">
                    <el-date-picker v-model="markForm.date" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" :clearable="false" style="width: 100%"></el-date-picker>
                </el-form-item>
                <el-form-item label="Motivo">
                    <el-input v-model="markForm.note" maxlength="190" placeholder="Ej. se olvidó de marcar"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer">
                <el-button @click="markForm.visible = false">Cancelar</el-button>
                <el-button type="primary" :loading="markForm.saving" @click="saveMark">Agregar</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default {
    name: 'HotelAttendance',
    data() {
        const t = today();
        return {
            ready: true,
            tab: 'report',
            branches: [],
            staff: [],
            devices: [],
            range: [t.slice(0, 8) + '01', t],
            filters: {establishment_id: null, staff_id: null},
            rows: [],
            summary: [],
            loadingReport: false,
            dayNames: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
            staffForm: this.emptyStaff(),
            markForm: {visible: false, saving: false, staff_id: null, type: 'in', date: t, time: '08:00', note: ''},
        };
    },
    async mounted() {
        await this.loadStaff();
        if (this.ready) {
            this.loadReport();
            this.loadDevices();
            if (!this.staff.length) this.tab = 'staff';
        }
    },
    methods: {
        emptyStaff() {
            return {visible: false, saving: false, id: null, name: '', pin: '', establishment_id: null,
                start_time: '08:00', end_time: '17:00', tolerance_minutes: 10, break_minutes: 60, work_days: [1, 2, 3, 4, 5, 6, 7], active: true};
        },
        errorText(e, fallback) {
            const data = e && e.response && e.response.data;
            if (data && data.errors) return Object.values(data.errors)[0][0];
            return (data && data.message) || fallback;
        },
        fmtDate(d) {
            return d ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : '';
        },
        branchName(id) {
            const b = this.branches.find(x => x.id === id);
            return b ? b.name : 'Cualquiera';
        },
        daysText(days) {
            if (!days || days.length === 7) return 'Todos los días';
            return days.map(d => this.dayNames[d - 1]).join(', ');
        },
        statusType(status) {
            if (status === 'Puntual') return 'success';
            if (status === 'Falta' || /Sin salida/.test(status)) return 'danger';
            if (/Tardanza|antes/.test(status)) return 'warning';
            return 'info';
        },
        async loadStaff() {
            try {
                const {data} = await this.$http.get('/hotels/attendance/staff');
                this.ready = data.ready !== false;
                this.staff = data.records || [];
                this.branches = data.branches || [];
            } catch (e) {
                this.$message.error(this.errorText(e, 'No se pudo cargar el personal.'));
            }
        },
        async loadDevices() {
            try {
                const {data} = await this.$http.get('/hotels/attendance/devices');
                this.devices = data.records || [];
            } catch (e) {
                // sin permiso o sin conexión
            }
        },
        params() {
            return {from: this.range[0], to: this.range[1], establishment_id: this.filters.establishment_id || undefined, staff_id: this.filters.staff_id || undefined};
        },
        async loadReport() {
            this.loadingReport = true;
            try {
                const {data} = await this.$http.get('/hotels/attendance/report', {params: this.params()});
                this.rows = data.rows || [];
                this.summary = data.summary || [];
            } catch (e) {
                this.$message.error(this.errorText(e, 'No se pudo cargar el reporte.'));
            } finally {
                this.loadingReport = false;
            }
        },
        exportExcel() {
            const q = new URLSearchParams(Object.entries(this.params()).filter(([, v]) => v !== undefined && v !== null)).toString();
            window.open('/hotels/attendance/export?' + q, '_blank');
        },
        openStaff(row) {
            this.staffForm = Object.assign(this.emptyStaff(), row ? JSON.parse(JSON.stringify(row)) : {}, {visible: true, pin: ''});
        },
        async saveStaff() {
            this.staffForm.saving = true;
            try {
                const f = this.staffForm;
                const {data} = await this.$http.post('/hotels/attendance/staff', {
                    id: f.id, name: f.name, pin: f.pin, establishment_id: f.establishment_id, start_time: f.start_time,
                    end_time: f.end_time, tolerance_minutes: f.tolerance_minutes, break_minutes: f.break_minutes, work_days: f.work_days, active: f.active,
                });
                if (data.success) {
                    this.$message.success(data.message);
                    this.staffForm.visible = false;
                    await this.loadStaff();
                    this.loadReport();
                } else {
                    this.$message.error(data.message);
                }
            } catch (e) {
                this.$message.error(this.errorText(e, 'No se pudo guardar.'));
            } finally {
                this.staffForm.saving = false;
            }
        },
        async deleteStaff(row) {
            try {
                await this.$confirm(`¿Eliminar a ${row.name}? Si ya tiene marcas, solo se desactiva y su historial se conserva.`, 'Eliminar trabajador', {
                    type: 'warning', confirmButtonText: 'Eliminar', cancelButtonText: 'Cancelar',
                });
            } catch (e) {
                return;
            }
            try {
                const {data} = await this.$http.delete(`/hotels/attendance/staff/${row.id}`);
                data.success ? this.$message.success(data.message) : this.$message.error(data.message);
                await this.loadStaff();
                this.loadReport();
            } catch (e) {
                if (e && e.response) this.$message.error(this.errorText(e, 'No se pudo eliminar.'));
            }
        },
        async revokeDevice(row) {
            try {
                await this.$confirm(`¿Quitar la autorización de "${row.label}"? Desde esa PC ya no se podrá marcar.`, 'Quitar PC', {
                    type: 'warning', confirmButtonText: 'Quitar', cancelButtonText: 'Cancelar',
                });
            } catch (e) {
                return;
            }
            try {
                const {data} = await this.$http.delete(`/hotels/attendance/devices/${row.id}`);
                data.success ? this.$message.success(data.message) : this.$message.error(data.message);
                this.loadDevices();
            } catch (e) {
                if (e && e.response) this.$message.error(this.errorText(e, 'No se pudo quitar.'));
            }
        },
        openMark(row) {
            this.markForm = {
                visible: true, saving: false,
                staff_id: row ? row.staff_id : (this.staff[0] && this.staff[0].id) || null,
                type: row && row.in && !row.out ? 'out' : 'in',
                date: row ? row.date : today(),
                time: row && row.in && !row.out ? (this.staff.find(s => s.id === row.staff_id) || {}).end_time || '17:00'
                    : ((this.staff.find(s => s.id === (row ? row.staff_id : null)) || {}).start_time || '08:00'),
                note: '',
            };
        },
        async saveMark() {
            this.markForm.saving = true;
            try {
                const f = this.markForm;
                const {data} = await this.$http.post('/hotels/attendance/marks', {staff_id: f.staff_id, type: f.type, date: f.date, time: f.time, note: f.note});
                if (data.success) {
                    this.$message.success(data.message);
                    this.markForm.visible = false;
                    this.loadReport();
                } else {
                    this.$message.error(data.message);
                }
            } catch (e) {
                this.$message.error(this.errorText(e, 'No se pudo agregar.'));
            } finally {
                this.markForm.saving = false;
            }
        },
        async deleteMark(m) {
            try {
                await this.$confirm(`¿Eliminar la ${m.type === 'in' ? 'entrada' : 'salida'} de las ${m.time}?`, 'Eliminar marca', {
                    type: 'warning', confirmButtonText: 'Eliminar', cancelButtonText: 'Cancelar',
                });
            } catch (e) {
                return;
            }
            try {
                const {data} = await this.$http.delete(`/hotels/attendance/marks/${m.id}`);
                data.success ? this.$message.success(data.message) : this.$message.error(data.message);
                this.loadReport();
            } catch (e) {
                if (e && e.response) this.$message.error(this.errorText(e, 'No se pudo eliminar.'));
            }
        },
    },
};
</script>

<style scoped>
.att-summary { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 8px; }
.att-sum-card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px 14px; min-width: 260px; background: #f9fafb; }
.att-sum-grid { display: flex; flex-wrap: wrap; gap: 6px 18px; }
.att-sum-grid span { display: flex; flex-direction: column; }
.att-sum-grid small { color: #6b7280; font-size: 11px; }
.att-weeks { margin-top: 8px; border-top: 1px dashed #e5e7eb; padding-top: 6px; }
.att-week { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
.att-week--short b { color: #dc2626; }
.att-mark { display: flex; align-items: center; padding: 3px 0; }
</style>
