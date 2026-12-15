<template>
    <div class="card-body">
        <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">Ingreso de madrugada</span></h5>
        <p class="text-muted mb-3">
            Si el huésped ingresa dentro de este horario, su salida se calcula para <b>ese mismo día</b>
            a la hora indicada (se cobra 1 noche). Fuera de este horario la salida es al día siguiente como siempre.
        </p>
        <template v-if="loaded">
            <div class="row" v-if="isAdmin">
                <div class="col-12 mb-3">
                    <el-switch v-model="form.enabled" active-text="Activado"></el-switch>
                </div>
                <div class="col-md-3 mb-2">
                    <label>Ingreso desde</label>
                    <el-time-select v-model="form.from" :picker-options="{start: '00:00', step: '00:30', end: '23:30'}" :disabled="!form.enabled" style="width:100%"></el-time-select>
                </div>
                <div class="col-md-3 mb-2">
                    <label>Ingreso hasta</label>
                    <el-input v-model="form.to" placeholder="04:59" :disabled="!form.enabled"></el-input>
                </div>
                <div class="col-md-3 mb-2">
                    <label>Hora de salida (mismo día)</label>
                    <el-time-select v-model="form.checkout" :picker-options="{start: '06:00', step: '00:30', end: '18:00'}" :disabled="!form.enabled" style="width:100%"></el-time-select>
                </div>
                <div class="col-12 mt-2">
                    <p class="mb-2" v-if="form.enabled">
                        Ejemplo: entra a las <b>{{ form.from }}</b>–<b>{{ form.to }}</b> → sale hoy a las <b>{{ form.checkout }}</b>.
                    </p>
                    <el-button type="primary" :loading="saving" @click="save">Guardar</el-button>
                    <el-button @click="restore">Valores por defecto</el-button>
                </div>
            </div>
            <p v-else class="text-muted">
                Ingreso de {{ form.from }} a {{ form.to }} → salida el mismo día a las {{ form.checkout }}
                ({{ form.enabled ? 'activado' : 'desactivado' }}). Solo un administrador puede cambiarlo.
            </p>
        </template>
    </div>
</template>

<script>
export default {
    name: 'HotelCheckinConfig',
    data() {
        return {
            loaded: false,
            isAdmin: false,
            saving: false,
            defaults: {enabled: true, from: '00:00', to: '04:59', checkout: '11:00'},
            form: {enabled: true, from: '00:00', to: '04:59', checkout: '11:00'},
        }
    },
    created() {
        this.$http.get('/hotels/settings/dawn-checkin').then(({data}) => {
            this.form = {...data.settings}
            this.defaults = {...data.defaults}
            this.isAdmin = data.is_admin
        }).catch(() => {}).finally(() => {
            this.loaded = true
        })
    },
    methods: {
        restore() {
            this.form = {...this.defaults}
        },
        save() {
            this.saving = true
            this.$http.post('/hotels/settings/dawn-checkin', this.form).then(({data}) => {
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
