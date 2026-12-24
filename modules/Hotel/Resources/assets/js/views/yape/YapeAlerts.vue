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
                        <el-button icon="el-icon-refresh" :loading="loading" @click="load">Actualizar</el-button>
                        <div class="ms-auto text-end">
                            <div class="text-muted small">Total recibido</div>
                            <div class="h4 mb-0 text-success">S/ {{ Number(total).toFixed(2) }}</div>
                            <small class="text-muted">{{ records.length }} aviso(s) · {{ pending }} sin revisar</small>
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
                <h5 class="mb-2">Configurar el celular que recibe los Yape</h5>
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
            date: moment().format('YYYY-MM-DD'),
            records: [],
            total: 0,
            pending: 0,
            webhook: '',
            timer: null,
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
    methods: {
        async load(silent = false) {
            if (!silent) this.loading = true;
            try {
                const {data} = await this.$http.get('/hotels/yape/data', {params: {date: this.date}});
                this.ready = data.ready !== false;
                this.enabled = data.enabled !== false;
                this.records = data.records || [];
                this.total = data.total || 0;
                this.pending = data.pending || 0;
                this.isAdmin = !!data.is_admin;
                if (data.webhook) this.webhook = data.webhook;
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
