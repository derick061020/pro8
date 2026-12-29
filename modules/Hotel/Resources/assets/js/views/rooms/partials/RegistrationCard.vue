<template>
    <el-dialog
        :title="card ? `Ficha de registro - Habitación ${card.room}` : 'Ficha de registro'"
        :visible="visible"
        width="640px"
        top="4vh"
        append-to-body
        :close-on-click-modal="false"
        custom-class="registration-card-dialog"
        @close="$emit('update:visible', false)"
        @opened="onOpened"
    >
        <div v-loading="loading">
            <template v-if="card">
                <table class="rc-table">
                    <tr><td class="rc-label">Huésped</td><td><b>{{ card.name }}</b></td></tr>
                    <tr><td class="rc-label">{{ card.doc }}</td><td>{{ card.number || '-' }}<span v-if="card.nationality"> · {{ card.nationality }}</span></td></tr>
                    <tr v-if="card.phone || card.address"><td class="rc-label">Contacto</td><td>{{ [card.phone, card.address].filter(Boolean).join(' · ') }}</td></tr>
                    <tr><td class="rc-label">Estadía</td><td>{{ card.input }} → {{ card.output }} ({{ card.duration }})</td></tr>
                    <tr v-if="card.companions && card.companions.length">
                        <td class="rc-label">Acompañantes</td>
                        <td>{{ card.companions.map(g => g.name).join(', ') }}</td>
                    </tr>
                </table>
                <p class="rc-terms">
                    Declaro que los datos son verdaderos y me comprometo a respetar el reglamento del hotel,
                    la hora de salida y a responder por los daños ocasionados durante mi estadía.
                </p>

                <div v-if="signed && !resigning" class="rc-signed">
                    <i class="el-icon-success"></i> Ya firmó el {{ signedAt }}.
                    <el-button size="mini" type="text" @click="startResign">Volver a firmar</el-button>
                </div>
                <template v-else>
                    <div class="rc-pad-title">Firma del huésped (con el dedo o el mouse)</div>
                    <div class="rc-pad-wrap" ref="wrap">
                        <canvas
                            ref="canvas"
                            class="rc-pad"
                            @pointerdown="onDown"
                            @pointermove="onMove"
                            @pointerup="onUp"
                            @pointerleave="onUp"
                            @pointercancel="onUp"
                        ></canvas>
                        <span v-if="!hasInk" class="rc-pad-hint">Firme aquí</span>
                    </div>
                </template>
            </template>
            <div v-else-if="!loading" class="text-muted">No se pudo cargar la ficha.</div>
        </div>
        <span slot="footer">
            <el-button @click="$emit('update:visible', false)">Cerrar</el-button>
            <el-button v-if="!signed || resigning" icon="el-icon-delete" :disabled="!hasInk" @click="clearPad">Limpiar</el-button>
            <el-button type="info" plain icon="el-icon-printer" :disabled="!card" @click="openPdf">Ver PDF</el-button>
            <el-button v-if="!signed || resigning" type="primary" icon="el-icon-edit" :loading="saving" :disabled="!hasInk" @click="save">Guardar firma</el-button>
        </span>
    </el-dialog>
</template>

<script>
export default {
    name: 'RegistrationCard',
    props: {
        visible: {type: Boolean, default: false},
        rentId: {type: [Number, String], default: null},
    },
    data() {
        return {
            loading: false,
            saving: false,
            card: null,
            signed: false,
            signedAt: null,
            resigning: false,
            drawing: false,
            hasInk: false,
            last: null,
        };
    },
    methods: {
        async onOpened() {
            this.card = null;
            this.signed = false;
            this.resigning = false;
            this.hasInk = false;
            if (!this.rentId) return;
            this.loading = true;
            try {
                const {data} = await this.$http.get(`/hotels/reception/${this.rentId}/registration-card`);
                this.card = data.card || null;
                this.signed = !!data.signed;
                this.signedAt = data.signed_at;
            } catch (e) {
                this.$message.error('No se pudo cargar la ficha de registro.');
            } finally {
                this.loading = false;
            }
            this.$nextTick(this.setupCanvas);
        },
        startResign() {
            this.resigning = true;
            this.hasInk = false;
            this.$nextTick(this.setupCanvas);
        },
        setupCanvas() {
            const canvas = this.$refs.canvas;
            if (!canvas) return;
            const ratio = Math.max(window.devicePixelRatio || 1, 1);
            const width = canvas.offsetWidth || 560;
            const height = canvas.offsetHeight || 200;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            const ctx = canvas.getContext('2d');
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#111827';
            ctx.clearRect(0, 0, width, height);
            this.hasInk = false;
        },
        point(e) {
            const rect = this.$refs.canvas.getBoundingClientRect();
            return {x: e.clientX - rect.left, y: e.clientY - rect.top};
        },
        onDown(e) {
            if (!this.$refs.canvas) return;
            e.preventDefault();
            try { this.$refs.canvas.setPointerCapture(e.pointerId); } catch (err) {}
            this.drawing = true;
            this.last = this.point(e);
            const ctx = this.$refs.canvas.getContext('2d');
            ctx.beginPath();
            ctx.arc(this.last.x, this.last.y, 1.1, 0, Math.PI * 2);
            ctx.fillStyle = '#111827';
            ctx.fill();
            this.hasInk = true;
        },
        onMove(e) {
            if (!this.drawing) return;
            e.preventDefault();
            const p = this.point(e);
            const ctx = this.$refs.canvas.getContext('2d');
            ctx.beginPath();
            ctx.moveTo(this.last.x, this.last.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
            this.last = p;
        },
        onUp() {
            this.drawing = false;
        },
        clearPad() {
            this.setupCanvas();
        },
        async save() {
            if (!this.hasInk || !this.$refs.canvas) return;
            this.saving = true;
            try {
                const signature = this.$refs.canvas.toDataURL('image/png');
                const {data} = await this.$http.post(`/hotels/reception/${this.rentId}/registration-card/sign`, {signature});
                if (data && data.success) {
                    this.$message.success('Firma guardada en la ficha de registro.');
                    await this.onOpened();
                } else {
                    this.$message.error((data && data.message) || 'No se pudo guardar la firma.');
                }
            } catch (e) {
                this.$message.error((e.response && e.response.data && e.response.data.message) || 'No se pudo guardar la firma.');
            } finally {
                this.saving = false;
            }
        },
        openPdf() {
            window.open(`/hotels/reception/${this.rentId}/registration-card/pdf`, '_blank');
        },
    },
};
</script>

<style scoped>
.rc-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
.rc-table td { padding: 4px 6px; border-bottom: 1px solid #eef0f3; vertical-align: top; font-size: 13px; }
.rc-label { color: #6b7280; width: 120px; white-space: nowrap; }
.rc-terms { font-size: 12px; color: #4b5563; background: #f8fafc; border-radius: 6px; padding: 8px 10px; margin: 8px 0 12px; }
.rc-pad-title { font-weight: 600; font-size: 13px; margin-bottom: 6px; }
.rc-pad-wrap { position: relative; border: 2px dashed #cbd5e1; border-radius: 8px; background: #fff; }
.rc-pad { display: block; width: 100%; height: 200px; touch-action: none; cursor: crosshair; }
.rc-pad-hint { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); color: #cbd5e1; font-size: 22px; pointer-events: none; }
.rc-signed { color: #15803d; font-weight: 600; padding: 10px 0; }
</style>
