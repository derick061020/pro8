<template>
    <div>
        <div v-if="blocked" class="hotel-cash-guard">
            <div class="hotel-cash-guard__box">
                <i class="el-icon-lock hotel-cash-guard__icon"></i>
                <h3 class="mb-1">La caja está cerrada</h3>
                <p class="text-muted mb-3">Para registrar ingresos, productos o cobros primero abra su caja. Así todo queda en el cierre del día.</p>
                <el-button type="primary" size="large" icon="el-icon-unlock" @click="showCashForm = true">Abrir caja</el-button>
                <div v-if="canSkip" class="mt-3">
                    <button type="button" class="hotel-cash-guard__skip" @click="skip">Solo voy a revisar (entrar sin abrir caja)</button>
                </div>
                <div class="mt-2"><a href="/cash" class="small">Ir a Caja chica</a></div>
            </div>
        </div>
        <cash-form :showDialog.sync="showCashForm" :recordId="null"></cash-form>
    </div>
</template>

<script>
// Caja cerrada = pantalla bloqueada con "Abrir caja" (Junior, 27/12; como en su sistema anterior).
// Se apaga en Configuración → Hotel → Caja cerrada. No bloquea Caja ni Configuración.
import CashForm from '@views/cash/form.vue'

const FREE_PATHS = [/^\/cash/, /^\/configurations/, /^\/users/, /^\/companies/, /^\/establishments/, /^\/login/, /^\/account/];

export default {
    name: 'HotelCashGuard',
    components: {CashForm},
    data() {
        return {
            blocked: false,
            canSkip: false,
            showCashForm: false,
            timer: null,
        };
    },
    mounted() {
        if (FREE_PATHS.some(re => re.test(window.location.pathname))) return;
        this.check();
        this.timer = setInterval(this.check, 60000);
        if (this.$eventHub) this.$eventHub.$on('openCash', this.check);
    },
    beforeDestroy() {
        clearInterval(this.timer);
        if (this.$eventHub) this.$eventHub.$off('openCash', this.check);
    },
    methods: {
        skip() {
            sessionStorage.setItem('hotel-cash-skip', new Date().toDateString());
            this.blocked = false;
        },
        async check() {
            try {
                const {data} = await this.$http.get('/hotels/cash-status');
                this.canSkip = !!(data && data.can_skip);
                // el admin eligió "solo voy a revisar": no se vuelve a bloquear en esta pestaña hoy
                if (this.canSkip && sessionStorage.getItem('hotel-cash-skip') === new Date().toDateString()) {
                    this.blocked = false;
                    return;
                }
                this.blocked = !!(data && data.success && data.required && !data.open);
                if (!data || !data.required) clearInterval(this.timer);
            } catch (e) {
                // sin permiso o error: no bloquear
                this.blocked = false;
                clearInterval(this.timer);
            }
        },
    },
};
</script>

<style>
.hotel-cash-guard {
    position: fixed;
    inset: 0;
    z-index: 2000; /* por debajo de los diálogos de Element (abrir caja) */
    background: rgba(15, 23, 42, .72);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
}
.hotel-cash-guard__box {
    background: #fff;
    border-radius: 14px;
    padding: 28px 24px;
    max-width: 420px;
    width: 100%;
    text-align: center;
    box-shadow: 0 20px 50px rgba(0, 0, 0, .35);
}
.hotel-cash-guard__skip {
    background: #f3f4f6;
    border: 1px solid #d1d5db;
    color: #1f2937 !important;
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
.hotel-cash-guard__skip:hover { background: #e5e7eb; }
.hotel-cash-guard__icon {
    font-size: 42px;
    color: #e6a23c;
    margin-bottom: 8px;
}
</style>
