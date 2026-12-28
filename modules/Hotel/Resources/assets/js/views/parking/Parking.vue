<template>
    <div class="parking-page">
        <div class="page-header pr-0">
            <h2><a href="/hotels/reception"><i class="fas fa-car"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Control de Cochera</span></li>
            </ol>
        </div>

        <div class="card mb-0">
            <div class="card-body">
                <div class="d-flex flex-wrap align-items-center justify-content-between mb-3" style="gap: 10px">
                    <div class="d-flex flex-wrap align-items-center" style="gap: 10px">
                        <span class="pk-chip pk-chip--free"><b>{{ freeCount }}</b> disponibles</span>
                        <span class="pk-chip pk-chip--busy"><b>{{ busyCount }}</b> ocupados</span>
                        <el-tag v-if="shared" type="info" size="small">{{ sharedLabel }}</el-tag>
                        <el-select v-if="isAdmin && establishments.length > 1" v-model="establishmentId" size="small" style="width: 220px" @change="load">
                            <el-option v-for="e in establishments" :key="e.id" :value="e.id" :label="e.description"></el-option>
                        </el-select>
                    </div>
                    <div class="d-flex" style="gap: 8px">
                        <el-button size="small" icon="el-icon-refresh" :loading="loading" @click="load">Actualizar</el-button>
                        <el-button v-if="isAdmin" size="small" type="primary" icon="el-icon-setting" @click="openConfig">Configurar espacios</el-button>
                    </div>
                </div>

                <p v-if="error" class="text-danger">{{ error }}</p>

                <div v-else-if="loaded && !spots.length" class="text-center text-muted py-5">
                    <i class="fas fa-parking fa-3x mb-2"></i>
                    <p class="mb-2">Todavía no hay espacios de cochera en esta sucursal.</p>
                    <el-button v-if="isAdmin" type="primary" @click="openConfig">Configurar espacios</el-button>
                    <p v-else class="small">Pida al administrador que los configure.</p>
                </div>

                <!-- Plano de la cochera -->
                <div v-else class="pk-lot" v-loading="loading">
                    <template v-for="(row, rowIndex) in rows">
                        <div class="pk-row" :key="'row' + rowIndex" :style="{gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`}">
                            <button v-for="spot in row" :key="spot.id" type="button"
                                    class="pk-spot" :class="spot.hotel_rent_id ? 'pk-spot--busy' : 'pk-spot--free'"
                                    @click="onSpot(spot)">
                                <span class="pk-spot__name">{{ spot.name }}</span>
                                <template v-if="spot.hotel_rent_id">
                                    <svg class="pk-car" viewBox="0 0 40 72" aria-hidden="true">
                                        <rect x="4" y="3" width="32" height="66" rx="11" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.5"/>
                                        <rect x="8" y="16" width="24" height="13" rx="4" fill="#4b5563"/>
                                        <rect x="8" y="46" width="24" height="10" rx="4" fill="#4b5563"/>
                                        <rect x="9" y="31" width="22" height="13" rx="3" fill="#d1d5db"/>
                                        <rect x="1" y="20" width="4" height="9" rx="2" fill="#374151"/>
                                        <rect x="35" y="20" width="4" height="9" rx="2" fill="#374151"/>
                                        <rect x="1" y="47" width="4" height="9" rx="2" fill="#374151"/>
                                        <rect x="35" y="47" width="4" height="9" rx="2" fill="#374151"/>
                                    </svg>
                                    <span class="pk-spot__tag">Hab. {{ spot.room_name }}</span>
                                    <span class="pk-spot__branch" v-if="shared && spot.establishment_name">{{ spot.establishment_name }}</span>
                                    <span class="pk-spot__plate" v-if="spot.license_plate">{{ spot.license_plate }}</span>
                                </template>
                                <template v-else>
                                    <span class="pk-p">P</span>
                                    <span class="pk-spot__tag">Disponible</span>
                                </template>
                            </button>
                        </div>
                        <div v-if="rowIndex % 2 === 0 && rowIndex < rows.length - 1" class="pk-lane" :key="'lane' + rowIndex">
                            <span>&#8594;</span><span>&#8594;</span><span>&#8594;</span>
                        </div>
                    </template>
                </div>
            </div>
        </div>

        <!-- Asignar -->
        <el-dialog :visible.sync="assignDialog" :title="'Asignar cochera ' + (current ? current.name : '')" width="440px" append-to-body>
            <div v-if="current">
                <label class="small">Habitación</label>
                <el-select v-model="assignForm.hotel_rent_id" filterable placeholder="Elija la habitación ocupada o reservada" style="width: 100%" @change="onRentChange">
                    <el-option v-for="r in rents" :key="r.id" :value="r.id" :label="'Hab. ' + r.room + ' — ' + r.customer + (r.has_spot ? ' (ya tiene cochera)' : '')"></el-option>
                </el-select>
                <small v-if="!rents.length" class="text-muted d-block mt-1">No hay habitaciones ocupadas ni reservadas en esta sucursal.</small>
                <div class="row mt-3">
                    <div class="col-6">
                        <label class="small">Placa</label>
                        <el-input v-model="assignForm.license_plate" maxlength="20" placeholder="ABC-123" @input="v => assignForm.license_plate = (v || '').toUpperCase()"></el-input>
                    </div>
                    <div class="col-6">
                        <label class="small">Vehículo (opcional)</label>
                        <el-input v-model="assignForm.vehicle" maxlength="60" placeholder="Auto rojo, moto…"></el-input>
                    </div>
                </div>
                <small class="text-muted d-block mt-2">Al dar salida a la habitación el espacio se libera solo.</small>
            </div>
            <span slot="footer">
                <el-button @click="assignDialog = false">Cancelar</el-button>
                <el-button type="success" :loading="saving" :disabled="!assignForm.hotel_rent_id" @click="assign">Confirmar</el-button>
            </span>
        </el-dialog>

        <!-- Detalle de un espacio ocupado -->
        <el-dialog :visible.sync="detailDialog" :title="'Cochera ' + (current ? current.name : '')" width="420px" append-to-body>
            <div v-if="current">
                <p class="mb-1"><b>Habitación:</b> {{ current.room_name }}<span v-if="current.establishment_name"> · {{ current.establishment_name }}</span></p>
                <p class="mb-1" v-if="current.customer_name"><b>Huésped:</b> {{ current.customer_name }}</p>
                <p class="mb-1"><b>Placa:</b> {{ current.license_plate || '—' }}<span v-if="current.vehicle"> · {{ current.vehicle }}</span></p>
                <p class="mb-1" v-if="current.output"><b>Salida prevista:</b> {{ current.output }}</p>
                <p class="mb-0 text-muted small" v-if="current.assigned_at">Asignado {{ formatDate(current.assigned_at) }}<span v-if="current.assigned_by_name"> por {{ current.assigned_by_name }}</span></p>
            </div>
            <span slot="footer">
                <el-button @click="openAssign(current, true)">Cambiar datos</el-button>
                <el-button type="danger" :loading="saving" @click="release">Liberar espacio</el-button>
            </span>
        </el-dialog>

        <!-- Configuración -->
        <el-dialog :visible.sync="configDialog" title="Configurar cochera" width="420px" append-to-body>
            <label class="small">¿Cuántos espacios tiene la cochera?</label>
            <el-input-number v-model="configForm.quantity" :min="0" :max="200" controls-position="right" style="width: 100%"></el-input-number>
            <label class="small mt-3">Letra o prefijo de los espacios (opcional)</label>
            <el-input v-model="configForm.prefix" maxlength="10" placeholder="Ej.: E → E1, E2, E3…"></el-input>
            <small class="text-muted d-block mt-2">Si quita espacios, se quitan los últimos (deben estar libres).</small>
            <el-switch v-if="establishments.length > 1" v-model="configForm.shared" class="mt-3"
                       active-text="Cochera compartida entre sucursales"></el-switch>
            <small class="text-muted d-block mt-1" v-if="establishments.length > 1">
                {{ configForm.shared
                    ? 'Una sola cochera: las sucursales marcadas asignan sus habitaciones a estos espacios. Las demás tienen su propia cochera.'
                    : 'Cada sucursal tiene su propia cochera.' }}
            </small>
            <div v-if="establishments.length > 1 && configForm.shared" class="mt-2">
                <label class="small d-block">¿Qué sucursales comparten la cochera?</label>
                <el-checkbox-group v-model="configForm.shared_establishments">
                    <el-checkbox v-for="e in establishments" :key="'pk' + e.id" :label="e.id" class="d-block mb-1">{{ e.description }}</el-checkbox>
                </el-checkbox-group>
                <small v-if="!configForm.shared_establishments.length" class="text-danger d-block">Marque al menos una sucursal.</small>
                <small v-else-if="viewingChanges" class="text-warning d-block">
                    Esta sucursal {{ configForm.shared_establishments.includes(establishmentId) ? 'pasará a usar la cochera compartida' : 'dejará la cochera compartida y verá solo sus propios espacios' }}:
                    se guardarán solo las sucursales; luego revise la cantidad de espacios.
                </small>
            </div>
            <span slot="footer">
                <el-button @click="configDialog = false">Cancelar</el-button>
                <el-button type="primary" :loading="saving" @click="saveConfig">Guardar</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import moment from 'moment'

export default {
    name: 'HotelParking',
    data() {
        return {
            loading: false,
            loaded: false,
            saving: false,
            error: '',
            spots: [],
            rents: [],
            establishments: [],
            establishmentId: null,
            isAdmin: false,
            shared: false,
            sharedExists: false,
            sharedEstablishments: [],
            sharedNames: [],
            sharedAll: true,
            current: null,
            assignDialog: false,
            detailDialog: false,
            configDialog: false,
            assignForm: {hotel_rent_id: null, license_plate: '', vehicle: ''},
            configForm: {quantity: 10, prefix: '', shared: false, shared_establishments: []},
            perRow: 8,
        }
    },
    computed: {
        sharedLabel() {
            return this.sharedAll || !this.sharedNames.length ? 'Compartida por todas las sucursales' : 'Compartida por: ' + this.sharedNames.join(', ')
        },
        // ¿la sucursal que se ve entra o sale de la cochera compartida con este cambio?
        viewingChanges() {
            if (!this.sharedExists || !this.configForm.shared) return false
            return this.configForm.shared_establishments.includes(this.establishmentId) !== this.shared
        },
        freeCount() {
            return this.spots.filter(s => !s.hotel_rent_id).length
        },
        busyCount() {
            return this.spots.filter(s => s.hotel_rent_id).length
        },
        rows() {
            const rows = []
            for (let i = 0; i < this.spots.length; i += this.perRow) {
                rows.push(this.spots.slice(i, i + this.perRow))
            }
            return rows
        },
    },
    created() {
        this.onResize()
        window.addEventListener('resize', this.onResize)
        this.load()
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.onResize)
    },
    methods: {
        onResize() {
            const w = window.innerWidth
            this.perRow = w < 576 ? 3 : (w < 992 ? 5 : 8)
        },
        formatDate(value) {
            return value ? moment(value).format('DD/MM/YYYY HH:mm') : ''
        },
        load() {
            this.loading = true
            this.$http.get('/hotels/parking/data', {params: {establishment_id: this.establishmentId}}).then(({data}) => {
                if (!data.success) {
                    this.error = data.message
                    return
                }
                this.error = ''
                this.spots = data.spots
                this.rents = data.rents
                this.establishments = data.establishments || []
                this.establishmentId = data.establishment_id
                this.isAdmin = data.is_admin
                this.shared = !!data.shared
                this.sharedExists = !!data.shared_exists
                this.sharedEstablishments = (data.shared_establishments || []).map(Number)
                this.sharedNames = data.shared_names || []
                this.sharedAll = data.shared_all !== false
            }).catch(() => {
                this.error = 'No se pudo cargar la cochera.'
            }).finally(() => {
                this.loading = false
                this.loaded = true
            })
        },
        onSpot(spot) {
            this.current = spot
            if (spot.hotel_rent_id) {
                this.detailDialog = true
            } else {
                this.openAssign(spot)
            }
        },
        openAssign(spot, editing = false) {
            this.current = spot
            this.assignForm = {
                hotel_rent_id: editing ? spot.hotel_rent_id : null,
                license_plate: editing ? (spot.license_plate || '') : '',
                vehicle: editing ? (spot.vehicle || '') : '',
            }
            this.detailDialog = false
            this.assignDialog = true
        },
        onRentChange(id) {
            const rent = this.rents.find(r => r.id === id)
            if (rent && rent.license_plate && !this.assignForm.license_plate) {
                this.assignForm.license_plate = rent.license_plate
            }
        },
        assign() {
            this.saving = true
            this.$http.post(`/hotels/parking/${this.current.id}/assign`, this.assignForm).then(({data}) => {
                if (!data.success) {
                    this.$message.error(data.message)
                    return
                }
                this.$message.success(data.message)
                this.assignDialog = false
                this.load()
            }).catch(error => {
                const errors = error.response && error.response.data && error.response.data.errors
                this.$message.error(errors ? Object.values(errors)[0][0] : 'No se pudo asignar.')
            }).finally(() => {
                this.saving = false
            })
        },
        release() {
            this.$confirm(`¿Liberar la cochera ${this.current.name}?`, 'Liberar espacio', {
                confirmButtonText: 'Sí, liberar',
                cancelButtonText: 'No',
                type: 'warning',
            }).then(() => {
                this.saving = true
                return this.$http.post(`/hotels/parking/${this.current.id}/release`).then(({data}) => {
                    this.$message.success(data.message)
                    this.detailDialog = false
                    this.load()
                }).finally(() => {
                    this.saving = false
                })
            }).catch(() => {})
        },
        openConfig() {
            const first = this.spots[0]
            const prefix = first ? String(first.name).replace(/\d+$/, '') : ''
            // el interruptor es de toda la cochera compartida, aunque esta sucursal no la use
            const quantity = this.spots.length || (this.sharedExists && !this.shared ? 0 : 10)
            const branches = this.sharedExists && this.sharedEstablishments.length
                ? [...this.sharedEstablishments]
                : this.establishments.map(e => e.id)
            this.configForm = {quantity, prefix, shared: this.sharedExists, shared_establishments: branches}
            this.configDialog = true
        },
        saveConfig() {
            if (this.configForm.shared && this.establishments.length > 1 && !this.configForm.shared_establishments.length) {
                this.$message.warning('Marque al menos una sucursal que comparta la cochera.')
                return
            }
            this.saving = true
            this.$http.post('/hotels/parking/configure', {...this.configForm, establishment_id: this.establishmentId, viewing_shared: this.shared}).then(({data}) => {
                if (!data.success) {
                    this.$message.error(data.message)
                    return
                }
                this.$message.success(data.message)
                this.configDialog = false
                this.load()
            }).catch(() => {
                this.$message.error('No se pudo guardar.')
            }).finally(() => {
                this.saving = false
            })
        },
    },
}
</script>

<style scoped>
.pk-chip {
    border-radius: 999px;
    padding: 4px 12px;
    font-size: 13px;
}
.pk-chip--free { background: #dcfce7; color: #166534; }
.pk-chip--busy { background: #e5e7eb; color: #374151; }

.pk-lot {
    background: #374151;
    border-radius: 12px;
    padding: 16px;
    overflow: hidden;
}
.pk-row {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 0;
    border-top: 3px solid #f9fafb;
}
.pk-row:last-child { border-bottom: 3px solid #f9fafb; }
.pk-lane {
    display: flex;
    justify-content: space-around;
    color: #f9fafb;
    font-size: 26px;
    padding: 14px 0;
    opacity: .85;
    border-top: 2px dashed #fbbf24;
    border-bottom: 2px dashed #fbbf24;
    margin: 12px 0;
}
.pk-spot {
    position: relative;
    min-height: 140px;
    border: none;
    border-left: 3px solid #f9fafb;
    padding: 22px 6px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
    transition: transform .12s ease, filter .12s ease;
    color: #fff;
}
.pk-spot:last-child { border-right: 3px solid #f9fafb; }
.pk-spot:hover { filter: brightness(1.08); transform: translateY(-1px); }
.pk-spot:focus-visible { outline: 3px solid #fbbf24; outline-offset: -3px; }
.pk-spot--free { background: #16a34a; }
.pk-spot--busy { background: #4b5563; }
.pk-spot__name {
    position: absolute;
    top: 4px;
    left: 6px;
    font-size: 12px;
    font-weight: 700;
    opacity: .9;
}
.pk-p {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 3px solid #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 800;
}
.pk-car { width: 34px; height: 62px; }
.pk-spot__tag {
    background: rgba(255, 255, 255, .92);
    color: #111827;
    border-radius: 4px;
    padding: 1px 6px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
}
.pk-spot--free .pk-spot__tag { background: transparent; color: #fff; }
.pk-spot__branch {
    font-size: 10px;
    opacity: .9;
    text-align: center;
    line-height: 1.1;
}
.pk-spot__plate {
    font-family: monospace;
    font-size: 12px;
    background: #fde68a;
    color: #111827;
    border-radius: 3px;
    padding: 0 4px;
}
</style>
