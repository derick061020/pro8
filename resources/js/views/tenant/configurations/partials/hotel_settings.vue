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
                <el-switch v-model="form.wa_reservation_reminder" :disabled="!isAdmin" active-text="Recordatorio de reserva un día antes"></el-switch>
                <div class="row mt-2" v-if="form.wa_reservation_reminder">
                    <div class="col-md-3 mb-2">
                        <label class="small">Enviar desde las</label>
                        <el-time-select v-model="form.wa_reservation_hour" :picker-options="{start: '07:00', step: '00:30', end: '22:00'}" :disabled="!isAdmin" style="width:100%"></el-time-select>
                    </div>
                    <div class="col-md-9 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_reservation_message" type="textarea" :rows="2" maxlength="1000" :disabled="!isAdmin"></el-input>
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
                        <el-input v-model="form.wa_checkout_message" type="textarea" :rows="2" maxlength="1000" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{cliente} {empresa} {habitacion} {hora_salida} {fecha_salida}</small>
                    </div>
                </div>
            </div>

            <div class="hs-block">
                <el-switch v-model="form.wa_cleaning" :disabled="!isAdmin" active-text="Avisar a limpieza cuando una habitación pasa a LIMPIEZA"></el-switch>
                <div class="row mt-2" v-if="form.wa_cleaning">
                    <div class="col-md-6 mb-2" v-for="e in establishments" :key="e.id">
                        <label class="small">Celulares de limpieza — {{ e.description }}</label>
                        <el-input v-model="form.wa_cleaning_phones[e.id]" placeholder="999111222, 988777666" :disabled="!isAdmin"></el-input>
                    </div>
                    <div class="col-12 mb-2">
                        <label class="small">Mensaje</label>
                        <el-input v-model="form.wa_cleaning_message" maxlength="500" :disabled="!isAdmin"></el-input>
                        <small class="text-muted">{habitacion} {sucursal} {hora}</small>
                    </div>
                </div>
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
            loaded: false,
            saving: false,
            isAdmin: false,
            hasColumn: true,
            establishments: [],
            form: {wa_cleaning_phones: {}},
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
            // PHP manda [] cuando no hay celulares: se usa un objeto por sucursal
            const phones = Array.isArray(settings.wa_cleaning_phones) ? {} : {...settings.wa_cleaning_phones}
            data.establishments.forEach(e => {
                if (phones[e.id] === undefined) phones[e.id] = ''
            })
            settings.wa_cleaning_phones = phones
            this.form = settings
            this.establishments = data.establishments
            this.isAdmin = data.is_admin
            this.hasColumn = data.has_column
        }).catch(() => {}).finally(() => {
            this.loaded = true
        })
    },
    methods: {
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
