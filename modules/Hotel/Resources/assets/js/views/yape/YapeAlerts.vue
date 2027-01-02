<template>
    <div>
        <div class="page-header pr-0">
            <h2>Avisos de Yape</h2>
        </div>

        <div class="card mb-3">
            <div class="card-body">
                <div v-if="!ready" class="alert alert-warning mb-0">Falta actualizar la base de datos de esta empresa.</div>
                <template v-else>
                    <div v-if="!enabled" class="alert alert-info">
                        Los avisos están apagados en Configuración → Hotel → Avisos de Yape. Se siguen guardando, pero no suena el aviso.
                    </div>
                    <div class="d-flex flex-wrap align-items-center mb-3" style="gap: 12px">
                        <el-date-picker v-model="date" type="date" value-format="yyyy-MM-dd" :clearable="false" @change="load" style="width: 170px"></el-date-picker>
                        <el-select v-if="branches.length > 1" v-model="branch" @change="load()" style="width: 230px">
                            <el-option v-for="b in branches" :key="b.id" :label="b.name" :value="String(b.id)"></el-option>
                            <el-option label="Todas las sucursales" value="all"></el-option>
                        </el-select>
                        <el-button icon="el-icon-refresh" :loading="loading" @click="load">Actualizar</el-button>
                        <small v-if="branches.length > 1 && branch !== 'all'" class="text-muted" style="max-width: 340px; line-height: 1.25">
                            Solo los Yape y cobros de esta sucursal. Un Yape que todavía nadie registró se ve en las dos sucursales hasta que lo registren.
                        </small>
                        <div class="ms-auto text-end">
                            <div class="text-muted small">Total recibido</div>
                            <div class="h4 mb-0 text-success">S/ {{ Number(total).toFixed(2) }}</div>
                            <small class="text-muted">{{ records.length }} aviso(s) · {{ pending }} sin revisar</small>
                        </div>
                    </div>

                    <!-- Cuadre del día: avisos de Yape/Plin contra cobros del hotel marcados como Yape/Plin -->
                    <div v-if="rec && rec.ready" class="yape-cuadre mb-3">
                        <div class="d-flex flex-wrap align-items-center mb-2" style="gap: 8px">
                            <h5 class="mb-0">Cuadre del día</h5>
                            <small class="text-muted">Mismo monto y hora con ±{{ rec.minutes || 30 }} min entre el aviso y el cobro registrado con Yape/Plin.</small>
                        </div>
                        <div class="row g-2 mb-2">
                            <div class="col-md-4">
                                <div class="cuadre-box cuadre-ok" @click="toggle('matched')">
                                    <div class="small">Cuadrados</div>
                                    <div class="h5 mb-0">{{ count('matched') }} · S/ {{ money(rec.totals && rec.totals.matched) }}</div>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="cuadre-box cuadre-bad" @click="toggle('unregistered')">
                                    <div class="small">Yape recibidos sin registrar</div>
                                    <div class="h5 mb-0">{{ count('unregistered') }} · S/ {{ money(rec.totals && rec.totals.unregistered) }}</div>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="cuadre-box cuadre-warn" @click="toggle('without_notice')">
                                    <div class="small">Cobros marcados como Yape sin aviso</div>
                                    <div class="h5 mb-0">{{ count('without_notice') }} · S/ {{ money(rec.totals && rec.totals.without_notice) }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="open.unregistered && count('unregistered')" class="cuadre-list cuadre-list-bad mb-2">
                            <b>Yape recibidos sin registrar</b> <small>(llegó el dinero pero no hay cobro con Yape/Plin por ese monto a esa hora)</small>
                            <div v-for="n in rec.unregistered" :key="'u' + n.id" class="cuadre-line">
                                <span>{{ time(n.received_at) }}</span>
                                <span>{{ appName(n.app) }}</span>
                                <span class="flex-grow-1">{{ n.payer_name || '—' }}</span>
                                <b>S/ {{ money(n.amount) }}</b>
                            </div>
                        </div>

                        <div v-if="open.without_notice && count('without_notice')" class="cuadre-list cuadre-list-warn mb-2">
                            <b>Cobros marcados como Yape sin aviso</b> <small>(no llegó notificación por ese monto: revisa que no sea una captura falsa)</small>
                            <div v-for="p in rec.without_notice" :key="'w' + p.id" class="cuadre-line">
                                <span>{{ p.no_time ? 'sin hora' : time(p.at) }}</span>
                                <span>{{ p.method }}</span>
                                <span class="flex-grow-1">Hab. {{ p.room || '—' }} · {{ p.customer || '—' }}<template v-if="p.reference"> · Ref. {{ p.reference }}</template></span>
                                <b>S/ {{ money(p.amount) }}</b>
                            </div>
                        </div>

                        <div v-if="open.matched && count('matched')" class="cuadre-list cuadre-list-ok mb-2">
                            <b>Cuadrados</b>
                            <!-- un Yape que pagó varios cobros (habitación + productos) va en una sola línea -->
                            <div v-for="g in matchedGroups" :key="'m' + g.notice.id" class="cuadre-line">
                                <span>{{ time(g.notice.received_at) }}</span>
                                <span class="flex-grow-1">
                                    {{ g.notice.payer_name || '—' }} → Hab. {{ g.rooms }} · {{ g.customer || '—' }}
                                    <small v-if="g.payments.length > 1" class="text-muted d-block">
                                        {{ g.payments.length }} cobros: {{ g.payments.map(p => 'S/ ' + money(p.amount)).join(' + ') }}
                                    </small>
                                </span>
                                <small class="text-muted">{{ g.noTime ? 'cobro sin hora' : ('cobro ' + time(g.payments[0].at)) }}</small>
                                <b>S/ {{ money(g.notice.amount) }}</b>
                            </div>
                        </div>
                    </div>

                    <el-table :data="records" v-loading="loading" empty-text="Sin avisos este día" size="small">
                        <el-table-column label="Hora" width="90">
                            <template slot-scope="{row}">{{ (row.received_at || '').slice(11, 16) }}</template>
                        </el-table-column>
                        <el-table-column label="Medio" width="90">
                            <template slot-scope="{row}">
                                <el-tag size="mini" :type="row.app === 'plin' ? 'warning' : (row.app === 'prueba' ? 'info' : 'success')">{{ row.app === 'plin' ? 'Plin' : (row.app === 'prueba' ? 'Prueba' : 'Yape') }}</el-tag>
                            </template>
                        </el-table-column>
                        <el-table-column label="De" min-width="180">
                            <template slot-scope="{row}">
                                <b>{{ row.payer_name || '—' }}</b>
                                <el-tag v-if="matchedRoom(row)" size="mini" type="success" class="ms-1">✅ Cuadrado con hab. {{ matchedRoom(row) }}</el-tag>
                                <el-tag v-else-if="rec && rec.ready && row.app !== 'prueba'" size="mini" type="danger" class="ms-1">Sin cobro registrado</el-tag>
                                <div class="text-muted small" :title="row.text">{{ row.text }}</div>
                            </template>
                        </el-table-column>
                        <el-table-column label="Cód." width="80" prop="code"></el-table-column>
                        <el-table-column label="Monto" width="110" align="right">
                            <template slot-scope="{row}"><b>S/ {{ Number(row.amount || 0).toFixed(2) }}</b></template>
                        </el-table-column>
                        <el-table-column label="Revisado" width="190">
                            <template slot-scope="{row}">
                                <span v-if="row.checked" class="text-success small"><i class="el-icon-check"></i> {{ row.checked_by || '' }} {{ row.checked_at || '' }}</span>
                                <el-button v-else size="mini" type="primary" plain @click="check(row)">Marcar revisado</el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </template>
            </div>
        </div>

        <div class="card" v-if="isAdmin && ready">
            <div class="card-body">
                <!-- plegado: la URL/código solo se ve al abrirlo (Junior 02/01) -->
                <a href="#" class="yape-setup-toggle" @click.prevent="showSetup = !showSetup">
                    <i :class="showSetup ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
                    Configurar el celular que recibe los Yape
                    <small class="text-muted">({{ showSetup ? 'ocultar' : 'ver pasos y URL' }})</small>
                </a>
                <div v-if="showSetup" class="mt-2">
                <ol class="mb-3 ps-3">
                    <li>En el celular <b>Android</b> donde llegan los Yape, instala <b>MacroDroid</b> (gratis, Play Store).</li>
                    <li>Crea una macro → <b>Disparador</b>: <i>Notificación recibida</i> → elige las apps <b>Yape</b> (y la del banco si usas Plin) → "Cualquier contenido".</li>
                    <li><b>Acción</b>: <i>Solicitud HTTP</i> → método <b>POST</b> → URL: la de abajo → Contenido (cuerpo) tipo <b>JSON</b>:
                        <pre class="mt-1 mb-1 p-2 bg-light border rounded small">{"title": "[not_title]", "text": "[notification]", "app": "[not_app_name]"}</pre>
                    </li>
                    <li>Guarda la macro y en MacroDroid dale permiso de <b>Acceso a notificaciones</b> y quítale la optimización de batería.</li>
                    <li>Pide un Yape de prueba de S/ 1: aquí debe salir el aviso con sonido.</li>
                </ol>
                <div class="d-flex flex-wrap align-items-center" style="gap: 8px">
                    <el-input :value="webhook" readonly style="max-width: 620px"></el-input>
                    <el-button icon="el-icon-document-copy" @click="copy">Copiar URL</el-button>
                    <el-button icon="el-icon-bell" @click="test">Probar aviso</el-button>
                    <el-button icon="el-icon-refresh-right" type="danger" plain @click="regenerate">Cambiar URL</el-button>
                </div>
                <small class="text-muted d-block mt-2">La URL es secreta: quien la tenga puede registrar avisos. Si se filtra, usa "Cambiar URL" y pon la nueva en MacroDroid. El aviso solo lee la notificación: no necesita tu clave de Yape.</small>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import moment from 'moment'

export default {
    name: 'HotelYapeAlerts',
    data() {
        return {
            loading: false,
            ready: true,
            enabled: true,
            isAdmin: false,
            showSetup: false,
            date: moment().format('YYYY-MM-DD'),
            branch: '',
            branches: [],
            records: [],
            total: 0,
            pending: 0,
            webhook: '',
            timer: null,
            rec: null,
            // qué listas del cuadre están abiertas (las que tienen problemas, abiertas por defecto)
            open: {matched: false, unregistered: true, without_notice: true},
        };
    },
    mounted() {
        this.load();
        // la lista se refresca sola mientras está abierta
        this.timer = setInterval(() => {
            if (!document.hidden && this.date === moment().format('YYYY-MM-DD')) this.load(true);
        }, 15000);
    },
    beforeDestroy() {
        clearInterval(this.timer);
    },
    computed: {
        matchedGroups() {
            const groups = [];
            const byId = {};
            ((this.rec && this.rec.matched) || []).forEach(m => {
                let g = byId[m.notice.id];
                if (!g) {
                    g = byId[m.notice.id] = {notice: m.notice, payments: [], roomsList: [], customer: m.payment.customer, noTime: m.diff_minutes === null};
                    groups.push(g);
                }
                g.payments.push(m.payment);
                const room = m.payment.room || '—';
                if (!g.roomsList.includes(room)) g.roomsList.push(room);
            });
            groups.forEach(g => { g.rooms = g.roomsList.join(' y '); });
            return groups;
        },
    },
    methods: {
        money(v) {
            return Number(v || 0).toFixed(2);
        },
        time(v) {
            return (v || '').slice(11, 16);
        },
        appName(app) {
            return app === 'plin' ? 'Plin' : 'Yape';
        },
        count(key) {
            return (this.rec && this.rec.counts && this.rec.counts[key]) || 0;
        },
        toggle(key) {
            this.open[key] = !this.open[key];
        },
        matchedRoom(row) {
            const map = this.rec && this.rec.matched_by_notice;
            return map && map[row.id] ? map[row.id] : '';
        },
        async load(silent = false) {
            if (!silent) this.loading = true;
            try {
                const {data} = await this.$http.get('/hotels/yape/data', {params: {date: this.date, branch: this.branch || undefined}});
                this.ready = data.ready !== false;
                this.enabled = data.enabled !== false;
                this.records = data.records || [];
                this.total = data.total || 0;
                this.pending = data.pending || 0;
                this.isAdmin = !!data.is_admin;
                if (data.webhook) this.webhook = data.webhook;
                this.rec = data.reconcile || null;
                this.branches = data.branches || [];
                if (!this.branch && data.branch) this.branch = data.branch;
            } catch (e) {
                if (!silent) this.$message.error('No se pudieron cargar los avisos.');
            } finally {
                this.loading = false;
            }
        },
        async check(row) {
            const {data} = await this.$http.post(`/hotels/yape/${row.id}/check`);
            if (data.success) this.load(true);
            else this.$message.error(data.message || 'No se pudo marcar.');
        },
        async copy() {
            try {
                await navigator.clipboard.writeText(this.webhook);
                this.$message.success('URL copiada');
            } catch (e) {
                this.$message.info(this.webhook);
            }
        },
        async test() {
            const {data} = await this.$http.post('/hotels/yape/test');
            if (data.success) {
                this.$message.success('Aviso de prueba creado: en unos segundos sale la notificación con sonido.');
                this.load(true);
            } else {
                this.$message.error(data.message || 'No se pudo crear la prueba.');
            }
        },
        async regenerate() {
            try {
                await this.$confirm('La URL actual dejará de funcionar y tendrás que poner la nueva en MacroDroid. ¿Continuar?', 'Cambiar URL', {
                    confirmButtonText: 'Sí, cambiar', cancelButtonText: 'Cancelar', type: 'warning',
                });
            } catch (e) {
                return;
            }
            const {data} = await this.$http.post('/hotels/yape/regenerate');
            if (data.success) {
                this.webhook = data.webhook;
                this.$message.success('URL cambiada. Ponla en MacroDroid.');
            } else {
                this.$message.error(data.message || 'No se pudo cambiar.');
            }
        },
    },
};
</script>

<style scoped>
.cuadre-box {
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
    border: 1px solid transparent;
}
.cuadre-ok { background: #f0f9eb; border-color: #c2e7b0; color: #3a7d1f; }
.cuadre-bad { background: #fef0f0; border-color: #fbc4c4; color: #c0392b; }
.cuadre-warn { background: #fdf6ec; border-color: #f5dab1; color: #b86e00; }
.cuadre-list {
    border-radius: 6px;
    padding: 8px 12px;
    border-left: 4px solid;
}
.cuadre-list-ok { background: #f0f9eb; border-color: #67c23a; }
.cuadre-list-bad { background: #fef0f0; border-color: #f56c6c; }
.cuadre-list-warn { background: #fdf6ec; border-color: #e6a23c; }
.cuadre-line {
    display: flex;
    gap: 12px;
    align-items: baseline;
    padding: 3px 0;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.08);
    font-size: 13px;
}
.cuadre-line:last-child { border-bottom: 0; }
.yape-setup-toggle { font-size: 15px; font-weight: 600; color: #374151 !important; text-decoration: none; }
.yape-setup-toggle:hover { color: #111827 !important; }
</style>
