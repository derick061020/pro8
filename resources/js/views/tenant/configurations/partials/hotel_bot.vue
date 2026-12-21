<template>
    <div class="card-body pt-0">
        <template v-if="loaded">
            <h5 class="fw-semibold mb-1 mt-2"><span class="text-primary text-uppercase">Asistente de WhatsApp (IA)</span></h5>
            <p class="text-muted mb-2">
                Responde solo, las 24 horas, en el WhatsApp del hotel (el de la pestaña <b>WhatsApp</b>): disponibilidad y precios, reservas con constancia,
                cambio de fechas, servicio a la habitación, pedidos a recepción y reenvío de boletas/facturas.
            </p>
            <p v-if="!hasColumn" class="text-danger">Falta actualizar la base de datos de esta empresa.</p>

            <div class="mb-2 d-flex flex-wrap" style="gap: 6px">
                <el-tag size="small" :type="record.whatsapp_ready ? 'success' : 'danger'">WhatsApp {{ record.whatsapp_ready ? 'conectado' : 'no activado' }}</el-tag>
                <el-tag size="small" :type="record.has_key ? 'success' : 'warning'">API key de OpenAI {{ record.has_key ? 'guardada' : 'pendiente' }}</el-tag>
                <el-tag size="small" :type="record.webhook_active ? 'success' : 'info'">{{ record.webhook_active ? 'Recibiendo mensajes' : 'Sin recibir mensajes' }}</el-tag>
                <el-tag size="small" type="info" v-if="record.stats">{{ record.stats.chats }} conversaciones · {{ record.stats.today }} mensajes hoy</el-tag>
            </div>

            <div class="hb-block">
                <el-switch v-model="form.enabled" :disabled="!isAdmin" active-text="Asistente activado"></el-switch>
                <div class="row mt-2">
                    <div class="col-md-6 mb-2">
                        <label class="small">API key de OpenAI</label>
                        <el-input v-model="apiKey" show-password autocomplete="new-password" :disabled="!isAdmin"
                                  :placeholder="record.has_key ? 'Guardada (escriba otra solo si quiere cambiarla)' : 'sk-...'"></el-input>
                        <small class="text-muted">Se crea en platform.openai.com → API keys. El consumo se paga a OpenAI (recargue saldo en Billing).</small>
                    </div>
                    <div class="col-md-3 mb-2">
                        <label class="small">Modelo</label>
                        <el-select v-model="form.model" :disabled="!isAdmin" style="width: 100%">
                            <el-option value="gpt-4o-mini" label="gpt-4o-mini (recomendado, económico)"></el-option>
                            <el-option value="gpt-4.1-mini" label="gpt-4.1-mini"></el-option>
                            <el-option value="gpt-4o" label="gpt-4o (mejor, más caro)"></el-option>
                        </el-select>
                    </div>
                    <div class="col-md-3 mb-2">
                        <label class="small">Nombre del asistente</label>
                        <el-input v-model="form.bot_name" maxlength="40" :disabled="!isAdmin"></el-input>
                    </div>
                    <div class="col-12 mb-1" v-if="isAdmin">
                        <el-button size="mini" :loading="testing" @click="testKey">Probar API key</el-button>
                        <el-button size="mini" type="text" v-if="record.has_key" @click="removeKey">Quitar la API key guardada</el-button>
                    </div>
                </div>
            </div>

            <div class="hb-block">
                <label class="fw-semibold">Lo que el asistente sabe del hotel</label>
                <el-input type="textarea" :rows="6" v-model="form.info" maxlength="4000" show-word-limit :disabled="!isAdmin"
                          placeholder="Horarios, cochera, wifi, desayuno, mascotas, cómo llegar, políticas de cancelación..."></el-input>
                <small class="text-muted d-block mb-2">Las direcciones, teléfonos, tipos de habitación y precios ya los toma del sistema.</small>
                <label class="fw-semibold">Cómo pagar el adelanto de una reserva</label>
                <el-input type="textarea" :rows="3" v-model="form.payment_info" maxlength="1500" :disabled="!isAdmin"
                          placeholder="Ej.: Yape o Plin al 999 111 222 a nombre de ...; adelanto del 50%. Envíe la captura por este chat."></el-input>
            </div>

            <div class="hb-block">
                <label class="fw-semibold d-block mb-1">Funciones</label>
                <div class="hb-switches">
                    <el-switch v-model="form.reservations" :disabled="!isAdmin" active-text="Registrar reservas (con constancia PDF)"></el-switch>
                    <el-switch v-model="form.change_dates" :disabled="!isAdmin" active-text="Cambiar fechas de una reserva"></el-switch>
                    <el-switch v-model="form.room_service" :disabled="!isAdmin" active-text="Servicio a la habitación (se carga a la cuenta)"></el-switch>
                    <el-switch v-model="form.guest_requests" :disabled="!isAdmin" active-text="Pedidos a recepción (toallas, limpieza, extender...)"></el-switch>
                    <el-switch v-model="form.documents" :disabled="!isAdmin" active-text="Reenviar boletas y facturas"></el-switch>
                    <el-switch v-model="form.read_payments" :disabled="!isAdmin" active-text="Leer capturas de Yape/Plin y reenviarlas a recepción"></el-switch>
                    <el-switch v-model="form.audio" :disabled="!isAdmin" active-text="Entender audios"></el-switch>
                </div>
                <div v-if="form.room_service" class="mt-2">
                    <label class="small">Productos para el servicio a la habitación (vacío = todos los productos)</label>
                    <el-select v-model="form.menu_item_ids" multiple filterable collapse-tags :disabled="!isAdmin" style="width: 100%" placeholder="Todos los productos">
                        <el-option v-for="i in record.items" :key="i.id" :value="i.id" :label="`${i.description} — S/ ${Number(i.sale_unit_price).toFixed(2)}`"></el-option>
                    </el-select>
                </div>
            </div>

            <div class="hb-block">
                <label class="fw-semibold d-block">Avisos a recepción</label>
                <small class="text-muted d-block mb-2">Reservas, pedidos, capturas de pago y clientes que piden hablar con una persona. Vacío = los números de "Avisarme cuando se ocupa una habitación".</small>
                <div class="row">
                    <div class="col-md-6 mb-2">
                        <label class="small">Todas las sucursales</label>
                        <el-input v-model="form.notify_phones['0']" placeholder="999111222" :disabled="!isAdmin"></el-input>
                    </div>
                    <div class="col-md-6 mb-2" v-for="e in record.establishments" :key="'n' + e.id">
                        <label class="small">{{ e.description }}</label>
                        <el-input v-model="form.notify_phones[e.id]" placeholder="999111222, 988777666" :disabled="!isAdmin"></el-input>
                    </div>
                </div>
            </div>

            <div class="hb-block">
                <label class="fw-semibold d-block">A quién NO responde</label>
                <ul class="small text-muted mb-2 ps-3">
                    <li>Grupos, el personal del hotel y los números de avisos (limpieza, recepción).</li>
                    <li>Si alguien de recepción escribe a mano en un chat desde el teléfono, el asistente se calla en ese chat por
                        <el-input-number v-model="form.pause_hours" :min="1" :max="168" size="mini" controls-position="right" :disabled="!isAdmin" style="width: 90px"></el-input-number> horas.</li>
                </ul>
                <el-switch v-model="form.skip_contacts" :disabled="!isAdmin" active-text="No responder a los contactos guardados en el teléfono del hotel"></el-switch>
                <div class="mt-1 small">
                    <b>{{ record.stats ? record.stats.contacts : 0 }}</b> contactos guardados.
                    <template v-if="isAdmin">
                        <label class="el-button el-button--mini ms-1 mb-0" style="cursor: pointer">
                            Subir contactos (.vcf)
                            <input type="file" accept=".vcf,text/vcard,text/x-vcard" style="display: none" @change="uploadContacts">
                        </label>
                        <el-button size="mini" type="text" @click="clearContacts" v-if="record.stats && record.stats.contacts">Vaciar lista</el-button>
                    </template>
                    <div class="text-muted">Los contactos del WhatsApp se agregan solos cuando el teléfono los sincroniza. Para cargarlos todos de una vez: en el celular, Contactos → Exportar → archivo .vcf, y súbalo aquí.</div>
                </div>
                <label class="small mt-2">Otros números a los que nunca responde</label>
                <el-input type="textarea" :rows="2" v-model="form.excluded_numbers" :disabled="!isAdmin" placeholder="999111222, 988777666"></el-input>
            </div>

            <div class="mt-3 d-flex flex-wrap" style="gap: 8px">
                <el-button v-if="isAdmin" type="primary" :loading="saving" :disabled="!hasColumn" @click="save">Guardar asistente</el-button>
                <el-button v-if="isAdmin" :loading="activating" @click="activate">Conectar WhatsApp con el asistente</el-button>
                <el-button icon="el-icon-chat-dot-round" @click="openChats">Ver conversaciones</el-button>
            </div>
            <p v-if="!isAdmin" class="text-muted mt-2">Solo un administrador puede cambiar el asistente.</p>
        </template>

        <el-dialog title="Conversaciones del asistente" :visible.sync="chats.visible" width="1000px" custom-class="hb-dialog" append-to-body>
            <div class="hb-chats">
                <div class="hb-list">
                    <el-input v-model="chats.search" size="small" placeholder="Buscar nombre o número" clearable @input="loadChats" class="mb-2"></el-input>
                    <div v-loading="chats.loading">
                        <div v-for="c in chats.items" :key="c.id" class="hb-chat" :class="{active: chats.current && chats.current.id === c.id}" @click="openChat(c)">
                            <div class="d-flex justify-content-between">
                                <b class="text-truncate">{{ c.name }}</b><small class="text-muted">{{ c.last_at }}</small>
                            </div>
                            <small class="text-muted d-block">{{ c.phone }}
                                <el-tag v-if="c.paused" size="mini" type="warning">pausado</el-tag>
                                <el-tag v-if="c.excluded" size="mini" type="info">excluido</el-tag>
                            </small>
                            <small class="d-block text-truncate">{{ c.last }}</small>
                        </div>
                        <p v-if="!chats.items.length" class="text-muted small">Todavía no hay conversaciones.</p>
                    </div>
                </div>
                <div class="hb-messages">
                    <template v-if="chats.current">
                        <div class="d-flex flex-wrap justify-content-between align-items-center mb-2" style="gap: 6px">
                            <div><b>{{ chats.current.name }}</b> <small class="text-muted">{{ chats.current.phone }}</small>
                                <small v-if="chats.current.paused" class="text-warning d-block">Pausado hasta {{ chats.current.paused_until }} · {{ chats.current.pause_reason }}</small>
                            </div>
                            <div>
                                <el-button v-if="!chats.current.paused" size="mini" @click="chatAction('pause')">Pausar asistente</el-button>
                                <el-button v-else size="mini" type="success" @click="chatAction('resume')">Reanudar asistente</el-button>
                                <el-button v-if="!chats.current.excluded" size="mini" @click="chatAction('exclude')">No responder nunca</el-button>
                                <el-button v-else size="mini" @click="chatAction('include')">Volver a responder</el-button>
                            </div>
                        </div>
                        <div class="hb-thread" ref="thread" v-loading="chats.loadingMessages">
                            <div v-for="(m, i) in chats.messages" :key="i" class="hb-msg" :class="m.direction">
                                <small class="hb-who">{{ {in: 'Cliente', out: 'Asistente', human: 'Recepción (teléfono)'}[m.direction] || m.direction }} · {{ m.at }}</small>
                                <div class="hb-body">{{ m.body }}</div>
                            </div>
                        </div>
                    </template>
                    <p v-else class="text-muted">Elija una conversación.</p>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<script>
export default {
    name: 'HotelBotConfig',
    data() {
        return {
            loaded: false, saving: false, testing: false, activating: false,
            hasColumn: true, isAdmin: false, apiKey: '',
            record: {establishments: [], items: [], stats: null},
            form: {notify_phones: {}, menu_item_ids: []},
            chats: {visible: false, loading: false, loadingMessages: false, search: '', items: [], current: null, messages: []},
        }
    },
    created() {
        this.load()
    },
    methods: {
        load() {
            return this.$http.get('/hotels/settings/bot').then(({data}) => {
                this.record = data
                this.hasColumn = data.has_column
                this.isAdmin = data.is_admin
                const settings = {...data.settings}
                let phones = settings.notify_phones
                phones = Array.isArray(phones) || !phones ? {} : {...phones}
                if (phones['0'] === undefined) phones['0'] = ''
                data.establishments.forEach(e => { if (phones[e.id] === undefined) phones[e.id] = '' })
                settings.notify_phones = phones
                settings.menu_item_ids = Array.isArray(settings.menu_item_ids) ? settings.menu_item_ids : []
                this.form = settings
            }).catch(() => {}).finally(() => { this.loaded = true })
        },
        save() {
            this.saving = true
            const payload = {...this.form}
            if (this.apiKey.trim()) payload.api_key = this.apiKey.trim()
            this.$http.post('/hotels/settings/bot', payload).then(({data}) => {
                if (data.success) {
                    this.$message.success(data.message)
                    this.apiKey = ''
                    this.load()
                } else {
                    this.$message.error(data.message)
                }
            }).catch(error => {
                const errors = (error.response && error.response.data && error.response.data.errors) || {}
                const first = Object.values(errors)[0]
                this.$message.error((first && first[0]) || 'No se pudo guardar.')
            }).finally(() => { this.saving = false })
        },
        testKey() {
            this.testing = true
            this.$http.post('/hotels/settings/bot/test-key', {api_key: this.apiKey, model: this.form.model}).then(({data}) => {
                this.$message({type: data.success ? 'success' : 'error', message: data.message, duration: 6000})
            }).finally(() => { this.testing = false })
        },
        removeKey() {
            this.$confirm('¿Quitar la API key? El asistente dejará de responder.', 'API key', {type: 'warning'}).then(() => {
                return this.$http.post('/hotels/settings/bot', {...this.form, enabled: false, api_key: '__remove__'})
            }).then(() => { this.$message.success('API key quitada'); this.load() }).catch(() => {})
        },
        activate() {
            this.activating = true
            this.$http.post('/hotels/settings/bot/activate').then(({data}) => {
                this.$message({type: data.success ? 'success' : 'error', message: data.message})
                this.load()
            }).finally(() => { this.activating = false })
        },
        uploadContacts(event) {
            const file = event.target.files[0]
            if (!file) return
            const body = new FormData()
            body.append('file', file)
            this.$http.post('/hotels/settings/bot/contacts', body).then(({data}) => {
                this.$message({type: data.success ? 'success' : 'error', message: data.message, duration: 6000})
                this.load()
            }).catch(() => this.$message.error('No se pudo leer el archivo.'))
            event.target.value = ''
        },
        clearContacts() {
            this.$confirm('¿Vaciar la lista de contactos? El asistente podría responderles.', 'Contactos', {type: 'warning'}).then(() => {
                return this.$http.post('/hotels/settings/bot/contacts/clear')
            }).then(() => this.load()).catch(() => {})
        },
        openChats() {
            this.chats.visible = true
            this.loadChats()
        },
        loadChats() {
            this.chats.loading = true
            this.$http.get('/hotels/settings/bot/chats', {params: {search: this.chats.search}}).then(({data}) => {
                this.chats.items = data.chats || []
                if (this.chats.current) {
                    this.chats.current = this.chats.items.find(c => c.id === this.chats.current.id) || this.chats.current
                }
            }).finally(() => { this.chats.loading = false })
        },
        openChat(chat) {
            this.chats.current = chat
            this.chats.loadingMessages = true
            this.$http.get(`/hotels/settings/bot/chats/${chat.id}`).then(({data}) => {
                this.chats.messages = data.messages || []
                this.$nextTick(() => {
                    const el = this.$refs.thread
                    if (el) el.scrollTop = el.scrollHeight
                })
            }).finally(() => { this.chats.loadingMessages = false })
        },
        chatAction(action) {
            this.$http.post(`/hotels/settings/bot/chats/${this.chats.current.id}`, {action}).then(() => this.loadChats())
        },
    },
}
</script>

<style scoped>
.hb-block { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px; }
.hb-switches { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px; }
</style>
<style>
.hb-dialog { max-width: 96vw; }
.hb-chats { display: flex; gap: 12px; min-height: 420px; }
.hb-list { width: 300px; flex-shrink: 0; max-height: 520px; overflow-y: auto; }
.hb-chat { padding: 8px; border-radius: 6px; cursor: pointer; border-bottom: 1px solid #f0f0f0; }
.hb-chat:hover, .hb-chat.active { background: #f0f7ff; }
.hb-messages { flex: 1; min-width: 0; }
.hb-thread { max-height: 470px; overflow-y: auto; background: #efeae2; border-radius: 8px; padding: 10px; }
.hb-msg { max-width: 80%; margin-bottom: 8px; padding: 6px 10px; border-radius: 8px; background: #fff; white-space: pre-wrap; }
.hb-msg.out { margin-left: auto; background: #d9fdd3; }
.hb-msg.human { margin-left: auto; background: #fff3c4; }
.hb-who { display: block; color: #6b7280; font-size: 11px; }
@media (max-width: 767px) {
    .hb-chats { flex-direction: column; }
    .hb-list { width: 100%; max-height: 220px; }
}
</style>
