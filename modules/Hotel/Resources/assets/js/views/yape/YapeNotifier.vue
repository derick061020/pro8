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
            if (this.busy || this.stopped || document.hidden) return;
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
            const app = r.app === 'plin' ? 'Plin' : 'Yape';
            const amount = 'S/ ' + Number(r.amount || 0).toFixed(2);
            const who = r.payer_name ? ` de ${r.payer_name}` : '';
            const code = r.code ? ` · Cód. ${r.code}` : '';
            this.$notify({
                title: `${app} recibido: ${amount}`,
                message: `${who.trim() || 'Pago recibido'}${code}`,
                type: 'success',
                duration: 20000,
                position: 'bottom-right',
                onClick: () => {
                    window.location.href = '/hotels/yape';
                },
            });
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
