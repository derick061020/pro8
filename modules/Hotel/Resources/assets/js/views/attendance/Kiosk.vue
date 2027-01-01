<template>
    <div class="att-kiosk">
        <div class="page-header pr-0">
            <h2><a href="/hotels/reception"><i class="fas fa-hotel"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Marcar asistencia</span></li>
            </ol>
        </div>

        <div v-if="loading" class="card"><div class="card-body text-center text-muted py-5">Cargando…</div></div>

        <div v-else-if="!status.ready" class="card"><div class="card-body text-muted">
            Falta actualizar la base de datos de esta empresa para usar la asistencia.
        </div></div>

        <!-- PC sin autorizar -->
        <div v-else-if="!status.authorized" class="card">
            <div class="card-body att-unauth">
                <span class="att-unauth-icon"><svg class="att-ico-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10z"/><path d="M7 20h10"/><path d="M9 16v4"/><path d="M15 16v4"/></svg></span>
                <h4 class="mt-2">Esta PC no está autorizada para marcar asistencia</h4>
                <p class="text-muted">Para que nadie marque desde su casa o su celular, solo se marca desde las PCs de recepción que el administrador autoriza.</p>
                <div v-if="status.is_admin" class="att-auth-form">
                    <el-input v-model="auth.label" placeholder="Nombre de esta PC (ej. Recepción Buendía II)" maxlength="100"></el-input>
                    <el-select v-if="(status.branches || []).length > 1" v-model="auth.establishment_id" placeholder="Sucursal">
                        <el-option v-for="b in status.branches" :key="b.id" :label="b.name" :value="b.id"></el-option>
                    </el-select>
                    <el-button type="primary" :loading="auth.saving" @click="authorizeThis">Autorizar esta PC</el-button>
                </div>
                <p v-else class="text-muted">Pídale al administrador que entre aquí con su usuario y autorice esta PC.</p>
            </div>
        </div>

        <!-- Marcar -->
        <div v-else class="att-panel">
            <div class="att-clock">
                <div class="att-time">{{ clock.time }}<small>{{ clock.seconds }}</small></div>
                <div class="att-date">{{ clock.date }}</div>
                <div class="att-place"><svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/></svg> {{ status.label }}<template v-if="status.branch"> · {{ status.branch }}</template></div>
            </div>

            <div class="att-box">
                <div v-if="result" class="att-result" :class="result.ok ? (result.type === 'out' ? 'is-out' : (result.late ? 'is-late' : 'is-ok')) : 'is-error'">
                    <span v-if="result.ok && result.type === 'out'"><svg class="att-ico-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2"/><path d="M9 12h12l-3 -3m0 6l3 -3"/></svg></span>
                    <span v-else-if="result.ok"><svg class="att-ico-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/></svg></span>
                    <span v-else><svg class="att-ico-big" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg></span>
                    <div>{{ result.message }}</div>
                </div>
                <template v-else>
                    <p class="att-label">Escriba su PIN</p>
                    <div class="att-dots">
                        <span v-for="i in 4" :key="i" :class="{filled: pin.length >= i}"></span>
                    </div>
                    <div class="att-pad">
                        <button v-for="n in [1,2,3,4,5,6,7,8,9]" :key="n" type="button" @click="press(n)">{{ n }}</button>
                        <button type="button" class="att-pad-muted" @click="pin = ''">Borrar</button>
                        <button type="button" @click="press(0)">0</button>
                        <button type="button" class="att-pad-muted" @click="pin = pin.slice(0, -1)" title="Borrar el último"><svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-11l-5 -5a1.5 1.5 0 0 1 0 -2l5 -5z"/><path d="M12 10l4 4m0 -4l-4 4"/></svg></button>
                    </div>
                    <div class="att-actions">
                        <button type="button" class="att-btn att-btn-in" :disabled="pin.length !== 4 || sending" @click="mark('in')">
                            <svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2"/><path d="M20 12h-13l3 -3m0 6l-3 -3"/></svg> Entrada
                        </button>
                        <button type="button" class="att-btn att-btn-out" :disabled="pin.length !== 4 || sending" @click="mark('out')">
                            <svg class="att-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2"/><path d="M9 12h12l-3 -3m0 6l3 -3"/></svg> Salida
                        </button>
                    </div>
                    <p v-if="!status.staff_count" class="text-muted small mt-3 mb-0">
                        Todavía no hay personal registrado<template v-if="status.is_admin">: agréguelo en <a href="/hotels/attendance">Asistencia del personal</a></template>.
                    </p>
                </template>
            </div>
        </div>
    </div>
</template>

<script>
const TOKEN_KEY = 'hotel-attendance-device';

export default {
    name: 'HotelAttendanceKiosk',
    data() {
        return {
            loading: true,
            status: {ready: true, authorized: false},
            pin: '',
            sending: false,
            result: null,
            resultTimer: null,
            clock: {time: '', seconds: '', date: ''},
            clockTimer: null,
            auth: {label: '', establishment_id: null, saving: false},
        };
    },
    mounted() {
        this.tick();
        this.clockTimer = setInterval(this.tick, 1000);
        window.addEventListener('keydown', this.onKey);
        this.loadStatus();
    },
    beforeDestroy() {
        clearInterval(this.clockTimer);
        clearTimeout(this.resultTimer);
        window.removeEventListener('keydown', this.onKey);
    },
    methods: {
        token() {
            try {
                return localStorage.getItem(TOKEN_KEY) || '';
            } catch (e) {
                return '';
            }
        },
        headers() {
            return {headers: {'X-Attendance-Device': this.token()}};
        },
        async loadStatus() {
            try {
                const {data} = await this.$http.get('/hotels/attendance/device-status', this.headers());
                this.status = data;
                if (!this.auth.establishment_id) this.auth.establishment_id = data.user_branch || null;
            } catch (e) {
                this.$message.error('No se pudo cargar la pantalla de asistencia.');
            } finally {
                this.loading = false;
            }
        },
        async authorizeThis() {
            this.auth.saving = true;
            try {
                const {data} = await this.$http.post('/hotels/attendance/devices', {
                    label: this.auth.label, establishment_id: this.auth.establishment_id,
                });
                if (data.success && data.token) {
                    localStorage.setItem(TOKEN_KEY, data.token);
                    this.$message.success(data.message);
                    await this.loadStatus();
                } else {
                    this.$message.error(data.message || 'No se pudo autorizar.');
                }
            } catch (e) {
                const errors = e.response && e.response.data && e.response.data.errors;
                this.$message.error(errors ? Object.values(errors)[0][0] : ((e.response && e.response.data && e.response.data.message) || 'No se pudo autorizar.'));
            } finally {
                this.auth.saving = false;
            }
        },
        tick() {
            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            this.clock.time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
            this.clock.seconds = `:${pad(now.getSeconds())}`;
            const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
            const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
            this.clock.date = `${days[now.getDay()]} ${now.getDate()} de ${months[now.getMonth()]}`;
        },
        press(n) {
            if (this.result) this.clearResult();
            if (this.pin.length < 4) this.pin += String(n);
        },
        onKey(e) {
            if (!this.status.authorized || this.loading) return;
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (/^[0-9]$/.test(e.key)) {
                this.press(Number(e.key));
            } else if (e.key === 'Backspace') {
                this.pin = this.pin.slice(0, -1);
            } else if (e.key === 'Escape') {
                this.pin = '';
                this.clearResult();
            }
        },
        async mark(type) {
            if (this.pin.length !== 4 || this.sending) return;
            this.sending = true;
            try {
                const {data} = await this.$http.post('/hotels/attendance/mark', {pin: this.pin, type}, this.headers());
                this.showResult({ok: !!data.success, type: data.type, late: data.late, message: data.message});
                if (!data.success && /autorizada/.test(data.message || '')) this.loadStatus();
            } catch (e) {
                const msg = (e.response && e.response.status === 429)
                    ? 'Demasiados intentos. Espere un minuto.'
                    : ((e.response && e.response.data && e.response.data.message) || 'No se pudo registrar. Intente de nuevo.');
                this.showResult({ok: false, message: msg});
            } finally {
                this.pin = '';
                this.sending = false;
            }
        },
        showResult(result) {
            this.result = result;
            clearTimeout(this.resultTimer);
            this.resultTimer = setTimeout(this.clearResult, result.ok ? 5000 : 4000);
        },
        clearResult() {
            clearTimeout(this.resultTimer);
            this.result = null;
        },
    },
};
</script>

<style scoped>
.att-panel { display: flex; flex-wrap: wrap; gap: 24px; justify-content: center; align-items: stretch; }
.att-clock { flex: 1 1 320px; max-width: 460px; background: linear-gradient(135deg, #0f766e, #134e4a); color: #fff; border-radius: 14px; padding: 32px 24px; text-align: center; display: flex; flex-direction: column; justify-content: center; }
.att-time { font-size: 84px; font-weight: 800; line-height: 1; letter-spacing: 2px; }
.att-time small { font-size: 32px; font-weight: 600; opacity: .7; }
.att-date { font-size: 22px; margin-top: 10px; text-transform: capitalize; }
.att-place { margin-top: 18px; opacity: .85; }
.att-box { flex: 1 1 320px; max-width: 420px; background: #fff; border-radius: 14px; padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,.08); text-align: center; min-height: 460px; display: flex; flex-direction: column; justify-content: center; }
.att-label { font-size: 18px; font-weight: 600; color: #374151; margin-bottom: 10px; }
.att-dots { display: flex; justify-content: center; gap: 14px; margin-bottom: 18px; }
.att-dots span { width: 18px; height: 18px; border-radius: 50%; border: 2px solid #0f766e; }
.att-dots span.filled { background: #0f766e; }
.att-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 0 auto 18px; max-width: 300px; }
.att-pad button { height: 60px; font-size: 24px; font-weight: 700; border: 1px solid #d1d5db; border-radius: 10px; background: #f9fafb; color: #111827; cursor: pointer; }
.att-pad button:hover { background: #ecfdf5; }
.att-pad button:active { transform: scale(.97); }
.att-pad .att-pad-muted { font-size: 15px; color: #6b7280; }
.att-actions { display: flex; gap: 12px; justify-content: center; }
.att-btn { flex: 1; max-width: 160px; height: 60px; border: 0; border-radius: 10px; color: #fff; font-size: 19px; font-weight: 700; cursor: pointer; }
.att-btn:disabled { opacity: .45; cursor: not-allowed; }
.att-btn-in { background: #16a34a; }
.att-btn-out { background: #dc2626; }
.att-result { border-radius: 12px; padding: 30px 18px; font-size: 22px; font-weight: 700; line-height: 1.35; }
.att-ico { width: 1.15em; height: 1.15em; vertical-align: -0.2em; }
.att-ico-big { width: 60px; height: 60px; display: block; margin: 0 auto 14px; }
.att-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.att-unauth-icon { color: #9ca3af; display: block; }
.att-result.is-ok { background: #dcfce7; color: #166534; }
.att-result.is-late { background: #fef3c7; color: #92400e; }
.att-result.is-out { background: #e0f2fe; color: #075985; }
.att-result.is-error { background: #fee2e2; color: #991b1b; font-size: 19px; }
.att-unauth { text-align: center; padding: 40px 20px; }
.att-auth-form { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 640px; margin: 16px auto 0; }
.att-auth-form .el-input { flex: 1 1 260px; }
@media (max-width: 600px) { .att-time { font-size: 60px; } .att-box { min-height: 0; } }
</style>
