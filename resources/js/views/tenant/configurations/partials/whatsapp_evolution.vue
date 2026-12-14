<template>
    <div class="card-body">
        <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">WhatsApp</span></h5>
        <p class="text-muted mb-3">
            Conecte el WhatsApp de la empresa escaneando el código QR. Después, desde las opciones de cada factura,
            boleta, nota de venta o cotización, el botón <b>Enviar</b> manda el PDF como archivo adjunto al cliente,
            sin enlaces y sin abrir WhatsApp Web.
        </p>

        <p class="mb-3">
            Estado:
            <el-tag v-if="state === 'open'" type="success">Conectado</el-tag>
            <el-tag v-else-if="state === 'connecting'" type="warning">Esperando escaneo del QR</el-tag>
            <el-tag v-else-if="state === 'loading'" type="info">Consultando…</el-tag>
            <el-tag v-else-if="state === 'unconfigured'" type="info">Falta configurar el servidor</el-tag>
            <el-tag v-else-if="state === 'error'" type="danger">Sin conexión con el servidor</el-tag>
            <el-tag v-else type="info">Desconectado</el-tag>
            <span v-if="state === 'open' && (phone || name)" class="ms-2">
                <i class="fab fa-whatsapp text-success"></i> {{ phone }} <span v-if="name" class="text-muted">({{ name }})</span>
            </span>
            <el-tag v-if="state === 'open'" class="ms-2" :type="form.enabled ? 'success' : 'info'" effect="plain">
                Envío {{ form.enabled ? 'activado' : 'desactivado' }}
            </el-tag>
        </p>

        <template v-if="isAdmin">
            <p v-if="defaultServer && !showServer" class="mb-2">
                <i class="fas fa-check-circle text-success"></i> El servidor de WhatsApp ya está configurado, solo falta conectar con el QR.
                <a href="#" class="small ms-2" @click.prevent="showServer = true">Usar otro servidor</a>
            </p>
            <div class="row">
                <div class="col-md-5 mb-2" v-if="!defaultServer || showServer">
                    <label>URL del servidor Evolution</label>
                    <el-input v-model="form.url" autocomplete="off" name="evolution_server_url" :placeholder="defaultServer ? 'Servidor por defecto' : 'https://evolution.midominio.com'"></el-input>
                    <small v-if="errors.url" class="text-danger d-block">{{ errors.url[0] }}</small>
                </div>
                <div class="col-md-4 mb-2" v-if="!defaultServer || showServer">
                    <label>API key</label>
                    <el-input v-model="form.api_key" type="password" show-password autocomplete="new-password" name="evolution_api_key"
                              :placeholder="hasKey ? '•••••••• (guardada)' : (defaultServer ? 'Servidor por defecto' : 'API key del servidor')"></el-input>
                    <small v-if="errors.api_key" class="text-danger d-block">{{ errors.api_key[0] }}</small>
                </div>
                <div class="col-md-3 mb-2">
                    <label>Nombre de la instancia</label>
                    <el-input v-model="form.instance" autocomplete="off" name="evolution_instance"></el-input>
                    <small v-if="errors.instance" class="text-danger d-block">{{ errors.instance[0] }}</small>
                </div>
                <div class="col-12 mb-2">
                    <label>Mensaje que acompaña al PDF</label>
                    <el-input v-model="form.message" type="textarea" :rows="3" maxlength="1000" show-word-limit></el-input>
                    <small class="text-muted d-block mt-1">
                        <b>{numero}</b> se reemplaza por el número del comprobante (ej. B002-3731) y <b>{empresa}</b> por el nombre de la empresa.
                        <a href="#" class="ms-2" @click.prevent="form.message = defaultMessage">Restaurar mensaje predeterminado</a>
                    </small>
                    <small class="d-block mt-1">
                        <span class="text-muted">Vista previa:</span> {{ previewMessage }}
                    </small>
                </div>
                <div class="col-12 mb-2">
                    <el-switch v-model="form.enabled" active-text="Enviar comprobantes por este WhatsApp"></el-switch>
                </div>
            </div>
            <div class="mt-2">
                <el-button type="primary" :loading="saving" @click="save">Guardar</el-button>
                <el-button type="success" :loading="connecting" @click="connect" :disabled="state === 'open'">
                    <i class="fab fa-whatsapp"></i> Conectar con QR
                </el-button>
                <el-button @click="refreshState" :loading="state === 'loading'">Actualizar estado</el-button>
                <el-button v-if="state === 'open'" type="danger" plain :loading="loggingOut" @click="logout">Desconectar</el-button>
            </div>

            <div v-if="qr && state !== 'open'" class="mt-4 text-center">
                <p class="mb-2">
                    En el celular abra <b>WhatsApp → Dispositivos vinculados → Vincular un dispositivo</b> y escanee este código.
                </p>
                <img :src="qr" alt="QR de WhatsApp" style="width: 260px; height: 260px; border: 1px solid #ddd; padding: 6px; background: #fff;">
                <p class="text-muted small mt-2">El código se renueva solo cada 30 segundos.</p>
            </div>
        </template>
        <p v-else class="text-muted">Solo un administrador puede conectar o cambiar el WhatsApp.</p>
    </div>
</template>

<script>
import {evolutionState} from '@helpers/whatsappEvolution'

export default {
    name: 'WhatsappEvolutionConfig',
    data() {
        return {
            form: {url: '', api_key: '', instance: '', enabled: false, message: ''},
            defaultMessage: '',
            errors: {},
            hasKey: false,
            defaultServer: false,
            isAdmin: false,
            state: 'loading',
            phone: null,
            name: null,
            qr: null,
            saving: false,
            connecting: false,
            loggingOut: false,
            showServer: false,
            pollTimer: null,
            qrTimer: null,
        }
    },
    computed: {
        previewMessage() {
            return String(this.form.message || this.defaultMessage || '')
                .split('{numero}').join('B002-3731')
                .split('{empresa}').join('su empresa')
        },
    },
    created() {
        this.load()
    },
    beforeDestroy() {
        this.stopPolling()
    },
    methods: {
        load() {
            this.$http.get('/configurations/whatsapp-evolution').then(({data}) => {
                this.form = {url: data.url || '', api_key: '', instance: data.instance, enabled: !!data.enabled, message: data.message || ''}
                this.defaultMessage = data.default_message || ''
                this.hasKey = data.has_key
                this.defaultServer = data.default_server
                this.isAdmin = data.is_admin
                this.refreshState()
            })
        },
        refreshState() {
            this.state = 'loading'
            return this.$http.get('/configurations/whatsapp-evolution/state').then(({data}) => {
                this.applyState(data)
            }).catch(() => {
                this.state = 'error'
            })
        },
        applyState(data) {
            this.state = data.state || 'close'
            this.phone = data.phone || null
            this.name = data.name || null
            if (this.state === 'open') {
                this.qr = null
                this.stopPolling()
            }
        },
        save() {
            this.saving = true
            this.errors = {}
            const payload = {...this.form}
            if (this.defaultServer && !this.showServer) {
                payload.url = ''
                payload.api_key = ''
            }
            return this.$http.post('/configurations/whatsapp-evolution', payload).then(({data}) => {
                if (data.success) {
                    this.$message.success(data.message)
                    if (this.form.api_key) this.hasKey = true
                    this.form.api_key = ''
                    evolutionState.enabled = !!this.form.enabled
                    this.refreshState()
                } else {
                    this.$message.error(data.message)
                }
            }).catch(error => {
                if (error.response && error.response.status === 422) {
                    this.errors = error.response.data.errors || error.response.data
                } else {
                    this.$message.error('No se pudo guardar.')
                }
            }).finally(() => {
                this.saving = false
            })
        },
        async connect() {
            // Guardar primero por si cambiaron el servidor o la instancia
            await this.save()
            if (Object.keys(this.errors).length) return
            this.connecting = true
            this.$http.post('/configurations/whatsapp-evolution/connect').then(({data}) => {
                if (!data.success) {
                    this.$message.error(data.message)
                    return
                }
                this.applyState(data)
                if (data.state !== 'open') {
                    this.qr = data.qr || null
                    if (!this.qr) this.$message.warning('El servidor no devolvió el QR, intente de nuevo en unos segundos.')
                    this.startPolling()
                } else {
                    this.$message.success('WhatsApp ya está conectado.')
                }
            }).catch(() => {
                this.$message.error('No se pudo conectar con el servidor de WhatsApp.')
            }).finally(() => {
                this.connecting = false
            })
        },
        startPolling() {
            this.stopPolling()
            this.pollTimer = setInterval(() => {
                this.$http.get('/configurations/whatsapp-evolution/state').then(({data}) => {
                    if (data.state === 'open') {
                        this.applyState(data)
                        this.$message.success('WhatsApp conectado.')
                    }
                })
            }, 3000)
            // El QR de WhatsApp vence: pedir uno nuevo cada 30 s mientras no se escanee
            this.qrTimer = setInterval(() => {
                this.$http.post('/configurations/whatsapp-evolution/connect').then(({data}) => {
                    if (data.success && data.state !== 'open' && data.qr) this.qr = data.qr
                    if (data.success && data.state === 'open') this.applyState(data)
                })
            }, 30000)
            // No dejar consultas para siempre si nadie escanea
            setTimeout(() => this.stopPolling(), 5 * 60 * 1000)
        },
        stopPolling() {
            if (this.pollTimer) clearInterval(this.pollTimer)
            if (this.qrTimer) clearInterval(this.qrTimer)
            this.pollTimer = this.qrTimer = null
        },
        logout() {
            this.$confirm('¿Desconectar el WhatsApp? Dejarán de enviarse los comprobantes hasta que se vuelva a escanear el QR.', 'Desconectar', {
                type: 'warning', confirmButtonText: 'Desconectar', cancelButtonText: 'Cancelar',
            }).then(() => {
                this.loggingOut = true
                this.$http.post('/configurations/whatsapp-evolution/logout').then(({data}) => {
                    data.success ? this.$message.success(data.message) : this.$message.error(data.message)
                    this.refreshState()
                }).finally(() => {
                    this.loggingOut = false
                })
            }).catch(() => {})
        },
    },
}
</script>
