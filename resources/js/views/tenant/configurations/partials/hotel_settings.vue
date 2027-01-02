<template>
    <div class="card-body pt-0">
        <template v-if="loaded">
            <p v-if="!hasColumn" class="text-danger">Falta actualizar la base de datos de esta empresa para guardar estas opciones.</p>

            <!-- Hora de salida normal -->
            <h5 class="fw-semibold mb-1 mt-2"><span class="text-primary text-uppercase">Hora de salida</span></h5>
            <p class="text-muted mb-2">Hora de salida que se pone sola al alquilar una habitación por día (y en las reservas de la web).</p>
            <div class="row mb-3">
                <div class="col-md-3">
                    <el-time-select v-model="form.checkout_time" :picker-options="{start: '05:00', step: '00:30', end: '20:00'}" :disabled="!isAdmin" style="width:100%"></el-time-select>
                </div>
            </div>

            <!-- Caja abierta -->
            <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">Aviso de caja abierta</span></h5>
            <p class="text-muted mb-2">En Recepción sale un aviso cuando una caja lleva abierta más tiempo del indicado (el administrador ve las de todos los usuarios).</p>
            <div class="row mb-3 align-items-center">
                <div class="col-md-3 mb-2"><el-switch v-model="form.cash_alert_enabled" active-text="Activado" :disabled="!isAdmin"></el-switch></div>
                <div class="col-md-4 mb-2">
                    <el-input-number v-model="form.cash_alert_hours" :min="1" :max="720" :disabled="!isAdmin || !form.cash_alert_enabled" controls-position="right"></el-input-number>
                    <span class="ms-2">horas abierta</span>
                </div>
            </div>

            <!-- WhatsApp -->
            <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">Mensajes automáticos por WhatsApp</span></h5>
            <p class="text-muted mb-2">
                Se envían desde el WhatsApp conectado en la pestaña <b>WhatsApp</b>, al celular registrado del cliente.
                <el-tag v-if="!waEnabled" size="mini" type="warning">El WhatsApp no está conectado/activado: estos mensajes no saldrán.</el-tag>
            </p>

            <div class="hs-block">
                <el-switch v-model="form.wa_checkout_document" :disabled="!isAdmin" active-text="Enviar el comprobante (boleta / factura / nota de venta) al dar salida"></el-switch>
                <small class="d-block text-muted mt-1">Al generar el comprobante en la salida, el PDF se envía solo al celular del huésped con el mensaje de la pestaña WhatsApp.</small>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_welcome" :disabled="!isAdmin" active-text="Mensaje de bienvenida al registrar el ingreso (WiFi y hora de salida)"></el-switch>
                <div class="row mt-2" v-if="form.wa_welcome">
                    <div class="col-md-3 mb-2">
                        <label class="small">Usuario del WiFi{{ establishments.length > 1 ? ' (general)' : '' }}</label>
                        <el-input v-model="form.wifi_user" type="textarea" :autosize="{minRows: 1, maxRows: 8}" maxlength="800" :disabled="!isAdmin"></el-input>
                    </div>
                    <div class="col-md-3 mb-2">
                        <label class="small">Clave del WiFi{{ establishments.length > 1 ? ' (general)' : '' }}</label>
                        <el-input v-model="form.wifi_password" type="textarea" :autosize="{minRows: 1, maxRows: 8}" maxlength="800" :disabled="!isAdmin"></el-input>
                    </div>
                    <div class="col-md-6 mb-2">
                        <small class="text-muted d-block mt-md-4">Si cambia la clave del WiFi, cámbiela solo aquí: el mensaje la toma sola. Para varios pisos ponga una red por línea (Enter), p. ej. "Piso 1: Buendia1".</small>
                    </div>
                    <!-- WiFi de cada sucursal: al huésped le llega el de la sucursal de su habitación -->
                    <template v-if="establishments.length > 1">
                        <div class="col-12 mb-1">
                            <small class="text-muted">WiFi de cada sucursal: al huésped le llega el de la sucursal de su habitación. Lo que deje vacío usa el WiFi general.</small>
                        </div>
                        <template v-for="e in establishments">
                            <div class="col-md-3 mb-2" :key="'wu' + e.id">
                                <label class="small">Usuario WiFi — {{ e.description }}</label>
                                <el-input v-model="form.wifi_by_establishment[e.id].user" type="textarea" :autosize="{minRows: 1, maxRows: 8}" maxlength="800" :placeholder="form.wifi_user || 'Usa el general'" :disabled="!isAdmin"></el-input>
                            </div>
                            <div class="col-md-3 mb-2" :key="'wp' + e.id">
                                <label class="small">Clave WiFi — {{ e.description }}</label>
                                <el-input v-model="form.wifi_by_establishment[e.id].password" type="textarea" :autosize="{minRows: 1, maxRows: 8}" maxlength="800" :placeholder="form.wifi_password || 'Usa la general'" :disabled="!isAdmin"></el-input>
                            </div>
                        </template>
                    </template>
                    <div class="col-12 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_welcome_message" type="textarea" :rows="6" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{cliente_completo} {cliente} {empresa} {habitacion} {wifi_usuario} {wifi_clave} {fecha} {hora_ingreso} {fecha_salida} {hora_salida}</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_goodbye" :disabled="!isAdmin" active-text="Mensaje de agradecimiento al dar salida (con sus puntos acumulados)"></el-switch>
                <div class="row mt-2" v-if="form.wa_goodbye">
                    <div class="col-12 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_goodbye_message" type="textarea" :rows="5" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted d-block">{cliente} {cliente_completo} {empresa} {habitacion} {puntos} (puntos acumulados) {puntos_ganados} (ganados en esta estadía) {puntos_soles} (lo que valen en soles)</small>
                        <small class="text-muted d-block">Si el sistema por puntos está apagado o el cliente no tiene puntos, las líneas con {puntos} no se envían.</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_reservation_reminder" :disabled="!isAdmin" active-text="Recordatorio de reserva un día antes"></el-switch>
                <div class="row mt-2" v-if="form.wa_reservation_reminder">
                    <div class="col-md-3 mb-2">
                        <label class="small">Enviar desde las</label>
                        <el-time-select v-model="form.wa_reservation_hour" :picker-options="{start: '07:00', step: '00:30', end: '22:00'}" :disabled="!isAdmin" style="width:100%"></el-time-select>
                    </div>
                    <div class="col-md-9 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_reservation_message" type="textarea" :rows="4" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{cliente} {empresa} {fecha} {hora_ingreso} {habitacion}</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_checkout_reminder" :disabled="!isAdmin" active-text="Aviso de hora de salida al huésped"></el-switch>
                <div class="row mt-2" v-if="form.wa_checkout_reminder">
                    <div class="col-md-3 mb-2">
                        <label class="small">Minutos antes de la salida</label>
                        <el-input-number v-model="form.wa_checkout_minutes" :min="10" :max="720" :step="10" controls-position="right" :disabled="!isAdmin" style="width:100%"></el-input-number>
                    </div>
                    <div class="col-md-9 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_checkout_message" type="textarea" :rows="4" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{cliente} {empresa} {habitacion} {hora_salida} {fecha_salida}</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_cleaning" :disabled="!isAdmin" active-text="Avisar a limpieza cuando una habitación pasa a LIMPIEZA"></el-switch>
                <div class="row mt-2" v-if="form.wa_cleaning">
                    <div class="col-12 mb-1">
                        <small class="text-muted">Puede enviar a un <b>grupo de WhatsApp</b> (el WhatsApp de la empresa debe estar dentro del grupo), a celulares sueltos, o a ambos.</small>
                        <el-button size="mini" class="ms-2" :loading="loadingGroups" @click="loadGroups">Cargar mis grupos</el-button>
                        <small v-if="groupsError" class="text-danger ms-2">{{ groupsError }}</small>
                    </div>
                    <template v-for="e in establishments">
                        <div class="col-md-6 mb-2" :key="'g' + e.id">
                            <label class="small">Grupo de limpieza — {{ e.description }}</label>
                            <el-select v-model="form.wa_cleaning_groups[e.id]" clearable filterable :disabled="!isAdmin"
                                       placeholder="Sin grupo (pulse Cargar mis grupos)" style="width:100%">
                                <el-option v-for="g in groupOptions(e.id)" :key="g.id" :value="g.id" :label="g.name"></el-option>
                            </el-select>
                        </div>
                        <div class="col-md-6 mb-2" :key="'p' + e.id">
                            <label class="small">Celulares de limpieza — {{ e.description }}</label>
                            <el-input v-model="form.wa_cleaning_phones[e.id]" placeholder="999111222, 988777666" :disabled="!isAdmin"></el-input>
                        </div>
                    </template>
                    <div class="col-12 mb-2">
                        <el-switch v-model="form.wa_cleaning_hours" :disabled="!isAdmin" active-text="Solo en el horario del personal de limpieza"></el-switch>
                        <div class="d-flex flex-wrap align-items-center mt-1" style="gap: 8px" v-if="form.wa_cleaning_hours">
                            <span class="small">De</span>
                            <el-time-select v-model="form.wa_cleaning_from" :picker-options="{start: '00:00', step: '00:30', end: '23:30'}" :disabled="!isAdmin" size="small" style="width: 120px"></el-time-select>
                            <span class="small">a</span>
                            <el-time-select v-model="form.wa_cleaning_to" :picker-options="{start: '00:30', step: '00:30', end: '23:30'}" :disabled="!isAdmin" size="small" style="width: 120px"></el-time-select>
                        </div>
                        <small class="text-muted d-block" v-if="form.wa_cleaning_hours">
                            Fuera de ese horario (p. ej. salidas de madrugada) no se envía nada en el momento: al empezar el horario llega un solo mensaje con todas las habitaciones que quedaron pendientes de limpieza (o antes, si se asigna la limpieza).
                        </small>
                    </div>
                    <div class="col-12 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_cleaning_message" type="textarea" :rows="4" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <el-switch v-model="form.wa_cleaning_assign" :disabled="!isAdmin" active-text="Avisar también quién hará la limpieza cuando se asigna" class="d-block mb-1"></el-switch>
                        <small class="text-muted d-block">{habitacion} {sucursal} {hora} {limpiador}</small>
                        <small class="text-muted d-block">Al dar salida el aviso espera unos minutos: si en ese tiempo se asigna la limpieza, llega un solo mensaje con el nombre de quien limpia. Si el huésped sigue alojado (limpieza sin salida) el mensaje lo indica con su fecha de salida.</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_occupied" :disabled="!isAdmin" active-text="Avisarme cuando se ocupa una habitación"></el-switch>
                <div class="row mt-2" v-if="form.wa_occupied">
                    <div class="col-md-6 mb-2">
                        <label class="small">Todas las sucursales (dueño)</label>
                        <el-input v-model="form.wa_occupied_phones['0']" placeholder="999111222" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">Recibe el aviso de cualquier sucursal.</small>
                    </div>
                    <div class="col-md-6 mb-2" v-for="e in establishments" :key="'occ' + e.id">
                        <label class="small">Encargado de {{ e.description }}</label>
                        <el-input v-model="form.wa_occupied_phones[e.id]" placeholder="999111222, 988777666" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">Solo las habitaciones de esta sucursal. Varios números con comas.</small>
                    </div>
                    <div class="col-12 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input type="textarea" :rows="5" v-model="form.wa_occupied_message" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{habitacion} {sucursal} {hora} {cliente} {duracion} {fecha_salida} {hora_salida} {total} {pagado} {metodo} {falta} {usuario}</small>
                    </div>
                </div>
            </div>

            <!-- Botón de emitir desde el registro de ingreso -->
            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Registro de ingreso</span></h5>
            <div class="hs-block">
                <el-switch v-model="form.rent_emit_button" :disabled="!isAdmin" active-text="Mostrar el botón &quot;Guardar y emitir comprobante&quot; al registrar el ingreso"></el-switch>
                <small class="text-muted d-block mt-1">Apáguelo si prefiere que el comprobante se emita solo desde el Checkout, después de cobrar.</small>
            </div>

            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">IGV para hospedaje (Ley 31556)</span></h5>
            <div class="hs-block">
                <div v-if="igvInfo" class="small mb-2">
                    Sucursales acogidas: <b>{{ (igvInfo.establishments || []).length ? igvInfo.establishments.join(', ') : 'ninguna' }}</b>
                    <span class="text-muted">(se marca en Sucursales → editar → "Sujeto al IGV - Ley 31556")</span>.
                    Hoy se aplica <b>{{ (Number(igvInfo.today) * 100).toFixed(1) }}%</b>.
                    <div class="text-muted">Tabla automática por fecha:
                        <span v-for="(r, i) in igvInfo.rates" :key="'igv' + i">{{ r.start.slice(0, 4) }}: {{ (r.rate * 100).toFixed(1) }}%<span v-if="i < igvInfo.rates.length - 1"> · </span></span>
                    </div>
                </div>
                <el-switch v-model="form.igv_31556_auto" :disabled="!isAdmin" active-text="Cambiar la tasa sola según la tabla de la ley (por fecha)"></el-switch>
                <div v-if="!form.igv_31556_auto" class="d-flex flex-wrap align-items-center mt-2" style="gap: 8px">
                    <span>Tasa actual:</span>
                    <el-input-number v-model="form.igv_31556_base_rate" :min="0" :max="18" :step="0.5" :precision="2" size="small" controls-position="right" :disabled="!isAdmin" style="width: 130px"></el-input-number>
                    <span>%</span>
                    <small class="text-muted">Se mantiene hasta que usted la cambie (cuando SUNAT disponga la nueva tasa).</small>
                </div>
                <div class="d-flex flex-wrap align-items-center mt-2" style="gap: 8px">
                    <span>Nueva tasa programada:</span>
                    <el-input-number v-model="form.igv_31556_manual_rate" :min="0" :max="18" :step="0.5" :precision="2" size="small" controls-position="right" :disabled="!isAdmin" style="width: 130px"></el-input-number>
                    <span>% desde</span>
                    <el-date-picker v-model="form.igv_31556_manual_from" type="date" value-format="yyyy-MM-dd" size="small" :disabled="!isAdmin" placeholder="Fecha" style="width: 150px"></el-date-picker>
                    <el-button v-if="isAdmin && (form.igv_31556_manual_rate || form.igv_31556_manual_from)" size="mini" type="text" @click="form.igv_31556_manual_rate = undefined; form.igv_31556_manual_from = ''">Quitar (volver a automático)</el-button>
                </div>
                <small class="text-muted d-block mt-1">Opcional: desde esa fecha los comprobantes de las sucursales acogidas usan la nueva tasa. Así puede dejarla lista antes del día.</small>
            </div>

            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Caja cerrada</span></h5>
            <div class="hs-block">
                <el-switch v-model="form.cash_block" :disabled="!isAdmin" active-text="Bloquear la pantalla si el usuario no tiene la caja abierta"></el-switch>
                <small class="text-muted d-block mt-1">Sale un aviso a pantalla completa con el botón "Abrir caja". Evita registrar cobros o productos sin caja (no aparecerían en ningún cierre). No bloquea Caja ni Configuración.</small>
            </div>

            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Avisos de Yape</span></h5>
            <div class="hs-block">
                <el-switch v-model="form.yape_alerts" :disabled="!isAdmin" active-text="Mostrar aviso con sonido cuando llega un Yape o Plin"></el-switch>
                <small class="text-muted d-block mt-1">El celular que recibe los Yape manda cada notificación al sistema. La lista y los pasos para configurar el celular están en Hoteles → Avisos de Yape.</small>
            </div>

            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Puntos</span></h5>
            <div class="hs-block">
                <el-switch v-model="form.points_only_checkin" :disabled="!isAdmin" active-text="Los puntos se ganan solo por la estadía (check-in)"></el-switch>
                <small class="text-muted d-block mt-1">Encendido: las ventas (boletas, notas de venta, POS) no acumulan puntos; la estadía acumula solo con DNI y nunca si se facturó con factura. El canje sigue en el check-in y en las ventas.</small>
            </div>

            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Momentáneo</span></h5>
            <div class="hs-block">
                <div class="d-flex flex-wrap align-items-center" style="gap: 8px">
                    <span>Horas de estadía del ingreso momentáneo:</span>
                    <el-input-number v-model="form.momentary_hours" :min="0" :max="24" :step="1" :precision="0" size="small" controls-position="right" :disabled="!isAdmin" style="width: 120px"></el-input-number>
                    <span>horas</span>
                </div>
                <small class="text-muted d-block mt-1">Al registrar el ingreso aparece la opción "Momentáneo": la salida se pone sola a estas horas y el precio lo escribe recepción (40, 50, 60…). Con 0 no aparece la opción.</small>
            </div>

            <!-- Descripción en la boleta / factura -->
            <h5 class="fw-semibold mb-1 mt-3"><span class="text-primary text-uppercase">Descripción de la habitación en el comprobante</span></h5>
            <p class="text-muted mb-2">Opciones que aparecen en el Checkout al generar la boleta o factura, para elegir cómo sale la línea de la habitación.</p>
            <div class="hs-block">
                <div class="d-flex mb-2" style="gap: 8px" v-for="(text, index) in form.invoice_descriptions" :key="'desc' + index">
                    <el-input v-model="form.invoice_descriptions[index]" maxlength="250" :disabled="!isAdmin"></el-input>
                    <el-button v-if="isAdmin" icon="el-icon-delete" type="danger" plain @click="form.invoice_descriptions.splice(index, 1)"></el-button>
                </div>
                <el-button v-if="isAdmin" size="small" icon="el-icon-plus" @click="form.invoice_descriptions.push('')">Agregar opción</el-button>
                <small class="text-muted d-block mt-2">{categoria} (Matrimonial, Doble…) {habitacion} (número) {noches} (2 noches) {fechas} (19/12/2026 al 21/12/2026) {fecha_ingreso} {fecha_salida} {huesped} {dni}</small>
            </div>

            <div class="mt-3" v-if="isAdmin">
                <el-button type="primary" :loading="saving" :disabled="!hasColumn" @click="save">Guardar opciones del hotel</el-button>
            </div>
            <p v-else class="text-muted mt-2">Solo un administrador puede cambiar estas opciones.</p>
        </template>
    </div>
</template>

<script>
import {evolutionState, loadEvolutionState} from '@helpers/whatsappEvolution'

export default {
    name: 'HotelSettingsConfig',
    data() {
        return {
            igvInfo: null,
            loaded: false,
            saving: false,
            isAdmin: false,
            hasColumn: true,
            establishments: [],
            form: {wa_cleaning_phones: {}, wa_cleaning_groups: {}, wifi_by_establishment: {}},
            groups: [],
            loadingGroups: false,
            groupsError: '',
        }
    },
    computed: {
        waEnabled() {
            return evolutionState.enabled
        },
    },
    created() {
        loadEvolutionState(this.$http)
        this.$http.get('/hotels/settings/general').then(({data}) => {
            const settings = {...data.settings}
            this.igvInfo = data.igv_31556 || null
            // PHP manda [] cuando no hay celulares: se usa un objeto por sucursal
            const phones = Array.isArray(settings.wa_cleaning_phones) ? {} : {...settings.wa_cleaning_phones}
            data.establishments.forEach(e => {
                if (phones[e.id] === undefined) phones[e.id] = ''
            })
            settings.wa_cleaning_phones = phones
            const groups = Array.isArray(settings.wa_cleaning_groups) ? {} : {...(settings.wa_cleaning_groups || {})}
            data.establishments.forEach(e => {
                if (groups[e.id] === undefined) groups[e.id] = null
            })
            settings.wa_cleaning_groups = groups
            // Aviso de habitación ocupada: "0" = todas las sucursales (antes era un solo texto)
            let occ = settings.wa_occupied_phones
            occ = typeof occ === 'string' ? {'0': occ} : (Array.isArray(occ) || !occ ? {} : {...occ})
            if (occ['0'] === undefined) occ['0'] = ''
            data.establishments.forEach(e => {
                if (occ[e.id] === undefined) occ[e.id] = ''
            })
            settings.wa_occupied_phones = occ
            // WiFi por sucursal: {id: {user, password}} con una fila para cada sucursal
            const wifi = Array.isArray(settings.wifi_by_establishment) || !settings.wifi_by_establishment ? {} : {...settings.wifi_by_establishment}
            data.establishments.forEach(e => {
                const row = wifi[e.id] || {}
                wifi[e.id] = {user: row.user || '', password: row.password || ''}
            })
            settings.wifi_by_establishment = wifi
            settings.invoice_descriptions = Array.isArray(settings.invoice_descriptions) ? [...settings.invoice_descriptions] : []
            this.form = settings
            this.establishments = data.establishments
            this.isAdmin = data.is_admin
            this.hasColumn = data.has_column
        }).catch(() => {}).finally(() => {
            this.loaded = true
        })
    },
    methods: {
        loadGroups() {
            this.loadingGroups = true
            this.groupsError = ''
            this.$http.get('/hotels/settings/whatsapp-groups').then(({data}) => {
                if (!data.success) {
                    this.groupsError = data.message || 'No se pudieron cargar los grupos.'
                    return
                }
                this.groups = data.groups || []
                if (!this.groups.length) this.groupsError = 'El WhatsApp conectado no está en ningún grupo.'
            }).catch(() => {
                this.groupsError = 'No se pudieron cargar los grupos.'
            }).finally(() => {
                this.loadingGroups = false
            })
        },
        groupOptions(establishmentId) {
            // Muestra el grupo ya guardado aunque todavía no se hayan cargado los grupos
            const current = this.form.wa_cleaning_groups && this.form.wa_cleaning_groups[establishmentId]
            if (current && !this.groups.find(g => g.id === current)) {
                return [{id: current, name: 'Grupo guardado'}, ...this.groups]
            }
            return this.groups
        },
        save() {
            this.saving = true
            this.$http.post('/hotels/settings/general', this.form).then(({data}) => {
                data.success ? this.$message.success(data.message) : this.$message.error(data.message)
            }).catch(error => {
                const errors = error.response && error.response.data && error.response.data.errors
                this.$message.error(errors ? Object.values(errors)[0][0] : 'No se pudo guardar.')
            }).finally(() => {
                this.saving = false
            })
        },
    },
}
</script>

<style scoped>
.hs-block {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 10px;
}
</style>
