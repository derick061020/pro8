<template>
    <span>
        <!-- Responder desde el aviso sin salir de la pantalla (Junior 31/12) -->
        <el-dialog :visible.sync="quick.visible" width="460px" append-to-body custom-class="hotel-wa-quick" :title="quick.title">
            <div ref="quickMsgs" class="hwq-messages" v-loading="quick.loading">
                <div v-for="m in quick.messages" :key="m.id" class="hwq-msg" :class="m.direction === 'in' ? 'in' : 'out'">
                    <div class="hwq-text">{{ m.body || '(sin texto)' }}</div>
                    <small class="hwq-time">{{ (m.at || '').substr(11, 5) }}</small>
                </div>
            </div>
            <el-input v-model="quick.text" type="textarea" :autosize="{minRows: 2, maxRows: 5}" placeholder="Escriba su respuesta (Enter envía)" class="mt-2"
                      @keydown.native="onQuickKey"></el-input>
            <span slot="footer">
                <a :href="'/hotels/whatsapp-inbox?chat=' + quick.chatId" class="mr-3">Abrir bandeja</a>
                <el-button @click="quick.visible = false">Cerrar</el-button>
                <el-button type="success" :loading="quick.sending" :disabled="!quick.text.trim()" @click="sendQuick">Enviar</el-button>
            </span>
        </el-dialog>
    </span>
</template>

<script>
// Aviso en cualquier pantalla cuando un cliente escribe al WhatsApp del hotel (Junior 31/12).
// Igual que el aviso de Yape: consulta cada pocos segundos y se apaga solo si la bandeja
// está desactivada.
const POLL_MS = 15000;

export default {
    name: 'HotelWhatsappInboxNotifier',
    data() {
        return {
            lastId: 0, timer: null, busy: false, stopped: false,
            quick: {visible: false, chatId: null, title: '', messages: [], text: '', loading: false, sending: false},
        };
    },
    mounted() {
        if (window.location.pathname.indexOf('/hotels/whatsapp-inbox') === 0) {
            // en la propia bandeja no hace falta el aviso
            return;
        }
        this.poll();
        this.timer = setInterval(this.poll, POLL_MS);
    },
    beforeDestroy() {
        clearInterval(this.timer);
    },
    methods: {
        async poll() {
            if (this.busy || this.stopped) return;
            this.busy = true;
            try {
                const {data} = await this.$http.get('/hotels/whatsapp-inbox/unread', {params: {after: this.lastId}});
                if (!data || data.enabled === false) {
                    this.stopped = true;
                    clearInterval(this.timer);
                    return;
                }
                const records = data.records || [];
                if (this.lastId > 0 && records.length) {
                    // un aviso por chat (si escribió varias veces seguidas)
                    const byChat = {};
                    records.forEach(r => { byChat[r.chat_id] = r; });
                    Object.values(byChat).forEach(r => this.show(r));
                    this.beep();
                }
                this.lastId = Math.max(this.lastId, Number(data.last_id) || 0);
            } catch (e) {
                const status = e && e.response && e.response.status;
                if (status === 401 || status === 403 || status === 404) {
                    this.stopped = true;
                    clearInterval(this.timer);
                }
            } finally {
                this.busy = false;
            }
        },
        show(r) {
            const title = `WhatsApp de ${r.name || 'un cliente'}`;
            this.$notify({
                title,
                message: r.text || 'Nuevo mensaje',
                type: 'info',
                // se queda hasta que lo cierren o le den clic (Junior 31/12: "un popup por cliente")
                duration: 0,
                position: 'top-right',
                offset: 70,
                customClass: 'hotel-wa-notify',
                onClick: () => { this.openQuick(r); },
            });
            try {
                if ('Notification' in window && Notification.permission === 'granted') {
                    const n = new Notification(title, {body: r.text || 'Nuevo mensaje', tag: 'wa-' + r.chat_id});
                    n.onclick = () => { window.focus(); this.openQuick(r); };
                }
            } catch (e) { /* sin notificaciones del sistema */ }
        },
        async openQuick(r) {
            this.quick.chatId = r.chat_id;
            this.quick.title = `WhatsApp · ${r.name || 'Cliente'}`;
            this.quick.text = '';
            this.quick.messages = [];
            this.quick.visible = true;
            await this.loadQuick();
        },
        async loadQuick() {
            if (!this.quick.chatId) return;
            this.quick.loading = true;
            try {
                const {data} = await this.$http.get(`/hotels/whatsapp-inbox/${this.quick.chatId}/messages`);
                this.quick.messages = (data.messages || []).slice(-30);
                const chat = data.chat || {};
                if (chat.room) this.quick.title = `WhatsApp · ${chat.customer || chat.name || 'Cliente'} · Hab. ${chat.room}`;
                this.$nextTick(() => {
                    const el = this.$refs.quickMsgs;
                    if (el) el.scrollTop = el.scrollHeight;
                });
            } catch (e) {
                this.$message.error('No se pudieron cargar los mensajes');
            } finally {
                this.quick.loading = false;
            }
        },
        onQuickKey(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendQuick();
            }
        },
        async sendQuick() {
            const text = this.quick.text.trim();
            if (!text || this.quick.sending) return;
            this.quick.sending = true;
            try {
                const {data} = await this.$http.post(`/hotels/whatsapp-inbox/${this.quick.chatId}/send`, {text});
                if (data.success) {
                    this.quick.text = '';
                    this.$message.success('Enviado');
                    await this.loadQuick();
                } else {
                    this.$message.error(data.message || 'No se pudo enviar');
                }
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo enviar');
            } finally {
                this.quick.sending = false;
            }
        },
        beep() {
            try {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                const ctx = new Ctx();
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = 'sine';
                o.frequency.value = 990;
                g.gain.setValueAtTime(0.0001, ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
                o.connect(g);
                g.connect(ctx.destination);
                o.start();
                o.stop(ctx.currentTime + 0.26);
                setTimeout(() => ctx.close && ctx.close(), 600);
            } catch (e) { /* el navegador bloqueó el audio */ }
        },
    },
};
</script>

<style>
.el-notification.hotel-wa-notify {
    z-index: 100000 !important;
    width: 360px;
    border-left: 6px solid #25d366;
    box-shadow: 0 8px 30px rgba(0, 0, 0, .25);
    cursor: pointer;
}
.hotel-wa-quick .el-dialog__body { padding-top: 6px; }
.hwq-messages { max-height: 320px; overflow-y: auto; background: #efeae2; border-radius: 6px; padding: 10px; }
.hwq-msg { max-width: 85%; margin-bottom: 6px; padding: 5px 9px 3px; border-radius: 8px; box-shadow: 0 1px 1px rgba(0,0,0,.08); }
.hwq-msg.in { background: #fff; margin-right: auto; }
.hwq-msg.out { background: #d9fdd3; margin-left: auto; }
.hwq-text { white-space: pre-wrap; word-break: break-word; font-size: 13px; color: #111827; }
.hwq-time { display: block; text-align: right; color: #6b7280; font-size: 10px; }
</style>
