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

            <!-- Número propio por sucursal (Junior 31/12). Sin número propio, la sucursal usa el principal. -->
            <div v-if="branches.length > 1" class="wa-branches mt-4">
                <h6 class="fw-semibold mb-1">Número de WhatsApp por sucursal</h6>
                <p class="text-muted small mb-2">
                    Si una sucursal conecta su propio celular, los mensajes a sus huéspedes (bienvenida, avisos, comprobantes
                    y respuestas de la bandeja) salen por ese número, y en su bandeja ve los chats de su número.
                    Las sucursales sin número propio siguen usando el <b>número principal</b>{{ mainPhone ? ' (' + mainPhone + ')' : '' }}.
                </p>
                <table class="table table-sm mb-0">
                    <thead>
                    <tr><th>Sucursal</th><th>Número</th><th class="text-right">Acciones</th></tr>
                    </thead>
                    <tbody>
                    <tr v-for="b in branches" :key="b.id">
                        <td class="align-middle"><b>{{ b.name }}</b></td>
                        <td class="align-middle">
                            <template v-if="b.state === 'open'">
                                <el-tag type="success" size="small">Propio</el-tag>
                                <i class="fab fa-whatsapp text-success ml-1"></i> {{ b.phone }}
                            </template>
                            <template v-else-if="b.instance">
                                <el-tag type="warning" size="small">Sin conectar</el-tag>
                                <span class="text-muted small ml-1">mientras tanto usa el principal</span>
                            </template>
                            <span v-else class="text-muted">Usa el número principal</span>
                        </td>
                        <td class="align-middle text-right text-nowrap">
                            <el-button v-if="b.state !== 'open'" size="mini" type="success" :loading="branchBusy === b.id" @click="branchConnect(b)">
                                <i class="fab fa-whatsapp"></i> Conectar su número
                            </el-button>
                            <el-button v-if="b.instance" size="mini" type="danger" plain :loading="branchBusy === 'x' + b.id" @click="branchLogout(b)">
                                Quitar número propio
                            </el-button>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>

            <el-dialog :visible.sync="branchQr.visible" width="380px" append-to-body :title="'WhatsApp de ' + branchQr.name" @close="stopBranchPolling">
                <div class="text-center">
                    <p class="mb-2">
                        Con el celular de <b>esta sucursal</b> abra <b>WhatsApp → Dispositivos vinculados → Vincular un dispositivo</b> y escanee:
                    </p>
                    <img v-if="branchQr.qr" :src="branchQr.qr" alt="QR de WhatsApp" style="width: 260px; height: 260px; border: 1px solid #ddd; padding: 6px; background: #fff;">
                    <p v-else class="text-muted">Generando el código…</p>
                    <p class="text-muted small mt-2">El código se renueva solo cada 30 segundos.</p>
                </div>
            </el-dialog>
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
            branches: [],
            mainPhone: null,
            branchBusy: null,
            branchQr: {visible: false, id: null, name: '', qr: null},
            branchTimers: [],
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
        this.stopBranchPolling()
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
                if (this.isAdmin) this.loadBranches()
            })
        },
        loadBranches() {
            return this.$http.get('/configurations/whatsapp-evolution/branches').then(({data}) => {
                this.branches = data.records || []
                this.mainPhone = data.main_phone || null
            }).catch(() => {})
        },
        branchConnect(b) {
            this.branchBusy = b.id
            this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/connect`).then(({data}) => {
                if (!data.success) {
                    this.$message.error(data.message || 'No se pudo conectar.')
                    return
                }
                if (data.state === 'open') {
                    this.$message.success('Esta sucursal ya tiene su WhatsApp conectado.')
                    this.loadBranches()
                    return
                }
                this.branchQr = {visible: true, id: b.id, name: b.name, qr: data.qr || null}
                this.startBranchPolling(b)
            }).catch(() => {
                this.$message.error('No se pudo conectar con el servidor de WhatsApp.')
            }).finally(() => {
                this.branchBusy = null
            })
        },
        startBranchPolling(b) {
            this.stopBranchPolling()
            this.branchTimers.push(setInterval(() => {
                this.$http.get(`/configurations/whatsapp-evolution/branches/${b.id}/state`).then(({data}) => {
                    if (data.state === 'open') {
                        this.$message.success(`WhatsApp de ${b.name} conectado.`)
                        this.branchQr.visible = false
                        this.stopBranchPolling()
                        this.loadBranches()
                    }
                })
            }, 3000))
            this.branchTimers.push(setInterval(() => {
                this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/connect`).then(({data}) => {
                    if (data.success && data.state !== 'open' && data.qr) this.branchQr.qr = data.qr
                })
            }, 30000))
            this.branchTimers.push(setTimeout(() => this.stopBranchPolling(), 5 * 60 * 1000))
        },
        stopBranchPolling() {
            this.branchTimers.forEach(t => { clearInterval(t); clearTimeout(t) })
            this.branchTimers = []
        },
        branchLogout(b) {
            this.$confirm(`¿Quitar el número propio de ${b.name}? Desde ahí sus mensajes saldrán por el número principal.`, 'Quitar número', {
                type: 'warning', confirmButtonText: 'Quitar', cancelButtonText: 'Cancelar',
            }).then(() => {
                this.branchBusy = 'x' + b.id
                this.$http.post(`/configurations/whatsapp-evolution/branches/${b.id}/logout`).then(({data}) => {
                    data.success ? this.$message.success(data.message) : this.$message.error(data.message)
                    this.loadBranches()
                }).finally(() => {
                    this.branchBusy = null
                })
            }).catch(() => {})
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
