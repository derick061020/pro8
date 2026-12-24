<template>
    <span style="display: none"></span>
</template>

<script>
// Aviso de Yape recibido en cualquier pantalla (Junior, 24/12). Consulta cada pocos segundos lo
// nuevo de Hoteles → Avisos de Yape y muestra una notificación con sonido.
const POLL_MS = 12000;

export default {
    name: 'HotelYapeNotifier',
    data() {
        return {
            lastId: 0,
            timer: null,
            busy: false,
            stopped: false,
        };
    },
    mounted() {
        // el permiso de notificaciones del navegador se pide al primer clic (los navegadores no
        // dejan pedirlo sin interacción)
        document.addEventListener('click', this.askPermission, {once: true});
        this.poll();
        this.timer = setInterval(this.poll, POLL_MS);
        document.addEventListener('visibilitychange', this.onVisible);
    },
    beforeDestroy() {
        clearInterval(this.timer);
        document.removeEventListener('visibilitychange', this.onVisible);
    },
    methods: {
        onVisible() {
            if (!document.hidden) this.poll();
        },
        async poll() {
            // también en segundo plano (el navegador lo espacia), así avisa aunque estén en otra pestaña
            if (this.busy || this.stopped) return;
            this.busy = true;
            try {
                const {data} = await this.$http.get('/hotels/yape/latest', {params: {after: this.lastId}});
                if (!data || data.enabled === false) {
                    // apagado en Configuración → Hotel: deja de consultar hasta recargar
                    this.stopped = true;
                    clearInterval(this.timer);
                    return;
                }
                const records = data.records || [];
                if (this.lastId > 0 && records.length) {
                    records.forEach(r => this.show(r));
                    this.beep();
                }
                this.lastId = Math.max(this.lastId, Number(data.last_id) || 0);
            } catch (e) {
                // sin permiso o sin sesión: no insistir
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
            const app = r.app === 'plin' ? 'Plin' : (r.app === 'prueba' ? 'Prueba' : 'Yape');
            const amount = 'S/ ' + Number(r.amount || 0).toFixed(2);
            const who = r.payer_name || 'Pago recibido';
            const code = r.code ? ` · Cód. ${r.code}` : '';
            const title = `${app} recibido: ${amount}`;
            // arriba a la derecha y por encima de todo: abajo la tapaban los botones flotantes
            this.$notify({
                title,
                message: `${who}${code}`,
                type: 'success',
                duration: 25000,
                position: 'top-right',
                offset: 70,
                customClass: 'hotel-yape-notify',
                onClick: () => {
                    window.location.href = '/hotels/yape';
                },
            });
            // notificación del sistema operativo (Windows/Android) si el navegador lo permite
            try {
                if ('Notification' in window && Notification.permission === 'granted') {
                    const n = new Notification(title, {body: `${who}${code}`, tag: 'yape-' + r.id});
                    n.onclick = () => { window.focus(); window.location.href = '/hotels/yape'; };
                }
            } catch (e) { /* sin notificaciones del sistema */ }
        },
        askPermission() {
            try {
                if ('Notification' in window && Notification.permission === 'default') {
                    Notification.requestPermission();
                }
            } catch (e) { /* nada */ }
        },
        beep() {
            try {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                const ctx = new Ctx();
                [0, 0.18].forEach((t, i) => {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.value = i ? 1320 : 880;
                    g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
                    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.16);
                    o.connect(g);
                    g.connect(ctx.destination);
                    o.start(ctx.currentTime + t);
                    o.stop(ctx.currentTime + t + 0.17);
                });
                setTimeout(() => ctx.close && ctx.close(), 800);
            } catch (e) { /* el navegador bloqueó el audio */ }
        },
    },
};
</script>

<style>
.el-notification.hotel-yape-notify {
    z-index: 100000 !important;
    width: 360px;
    border-left: 6px solid #742284;
    box-shadow: 0 8px 30px rgba(0, 0, 0, .25);
    cursor: pointer;
}
.el-notification.hotel-yape-notify .el-notification__title {
    font-size: 18px !important;
}
</style>

