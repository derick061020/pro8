<template>
    <span style="display: none"></span>
</template>

<script>
// Aviso en cualquier pantalla cuando un cliente escribe al WhatsApp del hotel (Junior 31/12).
// Igual que el aviso de Yape: consulta cada pocos segundos y se apaga solo si la bandeja
// está desactivada.
const POLL_MS = 15000;

export default {
    name: 'HotelWhatsappInboxNotifier',
    data() {
        return {lastId: 0, timer: null, busy: false, stopped: false};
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
            const url = `/hotels/whatsapp-inbox?chat=${r.chat_id}`;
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
                onClick: () => { window.location.href = url; },
            });
            try {
                if ('Notification' in window && Notification.permission === 'granted') {
                    const n = new Notification(title, {body: r.text || 'Nuevo mensaje', tag: 'wa-' + r.chat_id});
                    n.onclick = () => { window.focus(); window.location.href = url; };
                }
            } catch (e) { /* sin notificaciones del sistema */ }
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
</style>
