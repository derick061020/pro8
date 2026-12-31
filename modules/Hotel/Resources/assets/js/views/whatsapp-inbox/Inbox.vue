<template>
    <div class="wa-inbox">
        <div class="page-header pr-0">
            <h2><a href="/hotels/reception"><i class="fas fa-hotel"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Mensajes de WhatsApp</span></li>
            </ol>
        </div>

        <div class="card mb-2">
            <div class="card-body py-2 d-flex flex-wrap align-items-center" style="gap: 8px 24px">
                <template v-if="settings.is_admin">
                    <div class="d-flex align-items-center" style="gap: 8px">
                        <el-switch v-model="settings.inbox_enabled" @change="saveSettings"></el-switch>
                        <b>{{ settings.inbox_enabled ? 'Bandeja activada' : 'Bandeja desactivada' }}</b>
                    </div>
                    <el-checkbox v-model="settings.inbox_only_customers" :disabled="!settings.inbox_enabled" @change="saveSettings">
                        Solo clientes registrados (con su celular en la ficha)
                    </el-checkbox>
                </template>
                <div v-if="settings.multi" class="d-flex align-items-center" style="gap: 6px">
                    <span class="text-muted">Ver chats de:</span>
                    <el-select v-model="branch" size="small" style="width: 230px" @change="onBranch">
                        <el-option label="Todas las sucursales" value="all"></el-option>
                        <el-option v-for="b in settings.branches" :key="b.id" :label="b.name + ' (y número principal)'" :value="String(b.id)"></el-option>
                    </el-select>
                </div>
                <span v-else-if="!settings.inbox_enabled" class="text-muted">La bandeja está desactivada. Pídale al administrador que la active.</span>
                <span v-if="settings.loaded && !settings.whatsapp_ready" class="text-danger">
                    El WhatsApp del sistema no está conectado (Configuración → WhatsApp): no se podrá responder.
                </span>
            </div>
        </div>

        <div class="wa-box card" :class="{'has-chat': !!current}">
            <div class="wa-list">
                <div class="p-2">
                    <el-input v-model="search" size="small" placeholder="Buscar nombre o número" clearable prefix-icon="el-icon-search" @input="debouncedLoad"></el-input>
                </div>
                <div class="wa-list-items" v-loading="loadingChats">
                    <div v-for="c in chats" :key="c.id" class="wa-chat" :class="{active: current && current.id === c.id}" @click="openChat(c)">
                        <div class="d-flex justify-content-between align-items-start">
                            <b class="wa-chat-name">{{ c.customer || c.name || ('+' + c.phone) }}</b>
                            <small class="text-muted text-nowrap ml-1">{{ shortDate(c.last_at) }}</small>
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted wa-chat-last">{{ c.last_text }}</small>
                            <span v-if="c.unread" class="wa-unread">{{ c.unread }}</span>
                        </div>
                        <span v-if="c.branch && branch === 'all'" class="wa-branch">{{ c.branch }}</span>
                        <span v-if="c.room" class="wa-room"><i class="fas fa-bed"></i> Hab. {{ c.room }} · sale {{ c.output }}</span>
                    </div>
                    <p v-if="!loadingChats && !chats.length" class="text-muted small p-3">
                        {{ settings.inbox_enabled ? 'Todavía no hay mensajes. Aquí aparecerá lo que escriban los clientes.' : 'Active la bandeja para empezar a recibir los mensajes de los clientes.' }}
                    </p>
                </div>
            </div>

            <div class="wa-chat-view">
                <template v-if="current">
                    <div class="wa-head">
                        <el-button class="wa-back" size="mini" icon="el-icon-arrow-left" @click="current = null"></el-button>
                        <div class="flex-grow-1">
                            <b>{{ current.customer || current.name || ('+' + current.phone) }}</b>
                            <small class="d-block text-muted">+{{ current.phone }}<template v-if="current.branch"> · escribió a: {{ current.branch }}</template></small>
                        </div>
                        <div v-if="current.room" class="wa-room-big">
                            <i class="fas fa-bed"></i> Habitación <b>{{ current.room }}</b>
                            <small class="d-block">sale {{ current.output }}</small>
                        </div>
                        <el-button size="mini" type="danger" plain icon="el-icon-delete" @click="removeChat">Eliminar chat</el-button>
                    </div>
                    <div ref="messages" class="wa-messages" v-loading="loadingMessages">
                        <div v-for="m in messages" :key="m.id" class="wa-msg" :class="m.direction === 'in' ? 'in' : 'out'">
                            <small v-if="m.direction !== 'in'" class="wa-who">{{ whoLabel(m.direction) }}</small>
                            <div class="wa-text">{{ m.body || '(sin texto)' }}</div>
                            <small class="wa-time">{{ m.at.substr(11, 5) }} · {{ m.at.substr(8, 2) }}/{{ m.at.substr(5, 2) }}</small>
                        </div>
                    </div>
                    <div class="wa-compose">
                        <el-input
                            v-model="text"
                            type="textarea"
                            :autosize="{minRows: 1, maxRows: 5}"
                            placeholder="Escriba un mensaje (Enter envía, Shift+Enter salto de línea)"
                            @keydown.native="onKey"
                        ></el-input>
                        <el-button type="success" icon="el-icon-s-promotion" :loading="sending" :disabled="!text.trim()" @click="send">Enviar</el-button>
                    </div>
                </template>
                <div v-else class="wa-empty text-muted">
                    <i class="fab fa-whatsapp" style="font-size: 48px; color: #25d366"></i>
                    <p class="mt-2">Elija un chat para ver los mensajes y responder.</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'HotelWhatsappInbox',
    data() {
        return {
            settings: {loaded: false, is_admin: false, inbox_enabled: false, inbox_only_customers: true, whatsapp_ready: true},
            chats: [],
            search: '',
            current: null,
            messages: [],
            text: '',
            sending: false,
            loadingChats: false,
            loadingMessages: false,
            timer: null,
            searchTimer: null,
            branch: '',
        };
    },
    async mounted() {
        await this.loadSettings();
        await this.loadChats();
        const params = new URLSearchParams(window.location.search);
        const chatId = Number(params.get('chat'));
        if (chatId) this.openChat({id: chatId});
        this.timer = setInterval(this.refresh, 8000);
    },
    beforeDestroy() {
        clearInterval(this.timer);
    },
    methods: {
        async loadSettings() {
            try {
                const {data} = await this.$http.get('/hotels/whatsapp-inbox/settings');
                this.settings = Object.assign({}, this.settings, data, {loaded: true});
                if (!this.branch) {
                    const saved = localStorage.getItem('wa-inbox-branch');
                    this.branch = saved || (data.user_branch ? String(data.user_branch) : 'all');
                }
            } catch (e) {
                this.settings.loaded = true;
            }
        },
        async saveSettings() {
            try {
                const {data} = await this.$http.post('/hotels/whatsapp-inbox/settings', {
                    inbox_enabled: this.settings.inbox_enabled,
                    inbox_only_customers: this.settings.inbox_only_customers,
                });
                data.success ? this.$message.success(data.message || 'Guardado') : this.$message.error(data.message || 'No se pudo guardar');
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo guardar');
                this.loadSettings();
            }
        },
        onBranch() {
            localStorage.setItem('wa-inbox-branch', this.branch);
            this.current = null;
            this.loadChats();
        },
        debouncedLoad() {
            clearTimeout(this.searchTimer);
            this.searchTimer = setTimeout(() => this.loadChats(), 350);
        },
        async loadChats(silent = false) {
            if (!silent) this.loadingChats = true;
            try {
                const {data} = await this.$http.get('/hotels/whatsapp-inbox/chats', {params: {search: this.search, branch: this.settings.multi ? this.branch : undefined}});
                this.chats = data.records || [];
            } catch (e) {
                // sin conexión: se reintenta en el siguiente ciclo
            } finally {
                this.loadingChats = false;
            }
        },
        async openChat(c) {
            this.current = Object.assign({}, c);
            this.messages = [];
            this.text = '';
            await this.loadMessages();
            const row = this.chats.find(x => x.id === c.id);
            if (row) row.unread = 0;
        },
        async loadMessages(silent = false) {
            if (!this.current) return;
            const id = this.current.id;
            if (!silent) this.loadingMessages = true;
            try {
                const {data} = await this.$http.get(`/hotels/whatsapp-inbox/${id}/messages`);
                if (!this.current || this.current.id !== id) return;
                const before = this.messages.length ? this.messages[this.messages.length - 1].id : 0;
                this.messages = data.messages || [];
                this.current = Object.assign({}, this.current, data.chat || {});
                const after = this.messages.length ? this.messages[this.messages.length - 1].id : 0;
                if (after !== before) this.scrollDown();
            } catch (e) {
                if (!silent) this.$message.error('No se pudieron cargar los mensajes');
            } finally {
                this.loadingMessages = false;
            }
        },
        refresh() {
            if (document.hidden) return;
            this.loadChats(true);
            this.loadMessages(true);
        },
        onKey(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.send();
            }
        },
        async send() {
            const text = this.text.trim();
            if (!text || !this.current || this.sending) return;
            this.sending = true;
            try {
                const {data} = await this.$http.post(`/hotels/whatsapp-inbox/${this.current.id}/send`, {text});
                if (data.success) {
                    this.text = '';
                    await this.loadMessages(true);
                    this.loadChats(true);
                } else {
                    this.$message.error(data.message || 'No se pudo enviar');
                }
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo enviar');
            } finally {
                this.sending = false;
            }
        },
        scrollDown() {
            this.$nextTick(() => {
                const el = this.$refs.messages;
                if (el) el.scrollTop = el.scrollHeight;
            });
        },
        async removeChat() {
            if (!this.current) return;
            try {
                await this.$confirm('Se borra el chat solo de esta bandeja (en el WhatsApp del celular sigue). ¿Eliminar?', 'Eliminar chat', {
                    confirmButtonText: 'Sí, eliminar', cancelButtonText: 'Cancelar', type: 'warning',
                });
            } catch (e) {
                return;
            }
            try {
                const {data} = await this.$http.delete(`/hotels/whatsapp-inbox/${this.current.id}`);
                if (data && data.success) {
                    this.$message.success(data.message || 'Eliminado');
                    this.current = null;
                    this.messages = [];
                    this.loadChats();
                } else {
                    this.$message.error((data && data.message) || 'No se pudo eliminar');
                }
            } catch (e) {
                // la clave de eliminación la pide el interceptor; si se cancela no se borra
                if (e && e.response && e.response.data && e.response.data.message) this.$message.error(e.response.data.message);
            }
        },
        whoLabel(direction) {
            return {staff: 'Recepción', system: 'Aviso automático', out: 'Asistente', human: 'Desde el celular'}[direction] || '';
        },
        shortDate(value) {
            if (!value) return '';
            const today = new Date().toISOString().substr(0, 10);
            return value.substr(0, 10) === today ? value.substr(11, 5) : `${value.substr(8, 2)}/${value.substr(5, 2)}`;
        },
    },
};
</script>

<style scoped>
/* .card del tema pone flex-direction: column; sin esto el chat caía debajo de la lista
   y el cuadro para escribir quedaba fuera de la pantalla (Junior 31/12) */
.wa-box { display: flex; flex-direction: row !important; height: calc(100vh - 230px); min-height: 420px; overflow: hidden; }
.wa-list { width: 320px; flex-shrink: 0; min-height: 0; border-right: 1px solid #e5e7eb; display: flex; flex-direction: column; }
.wa-list-items { flex: 1; min-height: 0; overflow-y: auto; }
.wa-chat { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; cursor: pointer; }
.wa-chat:hover { background: #f8fafc; }
.wa-chat.active { background: #e7f8ee; }
.wa-chat-name { font-size: 14px; color: #111827; }
.wa-chat-last { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; max-width: 230px; }
.wa-unread { background: #25d366; color: #fff; border-radius: 10px; font-size: 11px; font-weight: 700; padding: 1px 7px; }
.wa-room { display: inline-block; margin-top: 3px; background: #fff3cd; border: 1px solid #f0ad4e; color: #8a4b00; font-weight: 700; font-size: 12px; border-radius: 5px; padding: 0 7px; }
.wa-branch { display: inline-block; margin: 3px 4px 0 0; background: #e0f2fe; color: #075985; font-size: 11px; font-weight: 600; border-radius: 5px; padding: 0 6px; }
.wa-room-big { background: #fff3cd; border: 1px solid #f0ad4e; color: #8a4b00; border-radius: 6px; padding: 4px 12px; font-size: 15px; text-align: center; line-height: 1.2; }
.wa-chat-view { flex: 1; display: flex; flex-direction: column; background: #efeae2; min-width: 0; }
.wa-head { background: #f0f2f5; padding: 8px 14px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #e5e7eb; }
.wa-back { display: none; }
.wa-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 18px; }
.wa-msg { max-width: 70%; margin-bottom: 8px; padding: 6px 10px 4px; border-radius: 8px; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
.wa-msg.in { background: #fff; margin-right: auto; }
.wa-msg.out { background: #d9fdd3; margin-left: auto; }
.wa-who { display: block; font-weight: 700; color: #0f766e; font-size: 11px; }
.wa-text { white-space: pre-wrap; word-break: break-word; font-size: 14px; color: #111827; }
.wa-time { display: block; text-align: right; color: #6b7280; font-size: 10px; }
.wa-compose { flex-shrink: 0; display: flex; gap: 8px; align-items: flex-end; padding: 10px 12px; background: #f0f2f5; border-top: 1px solid #d1d5db; }
.wa-compose ::v-deep .el-textarea__inner { border: 2px solid #25d366; border-radius: 8px; font-size: 14px; background: #fff; min-height: 42px !important; }
.wa-compose .el-button { height: 42px; }
.wa-head { flex-shrink: 0; }
.wa-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
@media (max-width: 767px) {
    .wa-box { height: calc(100vh - 190px); }
    .wa-list { width: 100%; border-right: 0; }
    .wa-chat-view { display: none; }
    .wa-box.has-chat .wa-list { display: none; }
    .wa-box.has-chat .wa-chat-view { display: flex; }
    .wa-back { display: inline-block; }
    .wa-msg { max-width: 88%; }
}
</style>
