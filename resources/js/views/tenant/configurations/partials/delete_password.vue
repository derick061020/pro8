<template>
    <div class="card-body">
        <h5 class="fw-semibold mb-1"><span class="text-primary text-uppercase">Clave de eliminación</span></h5>
        <p class="text-muted mb-3">
            Si la activa, cada vez que alguien elimine algo en el sistema (reservas, productos, pagos, comprobantes, etc.)
            se le pedirá esta clave. Así se evitan eliminaciones innecesarias.
        </p>
        <p class="mb-3">
            Estado:
            <el-tag v-if="enabled" type="success">Activada</el-tag>
            <el-tag v-else type="info">Desactivada</el-tag>
        </p>
        <template v-if="isAdmin">
            <div class="row">
                <div class="col-md-4 mb-2">
                    <label>{{ enabled ? 'Nueva clave' : 'Clave' }}</label>
                    <el-input v-model="form.password" type="password" show-password placeholder="Mínimo 4 caracteres"></el-input>
                </div>
                <div class="col-md-4 mb-2">
                    <label>Repetir clave</label>
                    <el-input v-model="form.password_confirm" type="password" show-password></el-input>
                </div>
                <div class="col-md-4 mb-2">
                    <label>Su contraseña de usuario (para confirmar)</label>
                    <el-input v-model="form.user_password" type="password" show-password></el-input>
                </div>
            </div>
            <div class="mt-2">
                <el-button type="primary" :loading="loading" @click="save(false)">{{ enabled ? 'Cambiar clave' : 'Activar clave' }}</el-button>
                <el-button v-if="enabled" type="danger" plain :loading="loading" @click="save(true)">Desactivar</el-button>
            </div>
        </template>
        <p v-else class="text-muted">Solo un administrador puede cambiar esta clave.</p>
    </div>
</template>

<script>
export default {
    name: 'DeletePasswordConfig',
    data() {
        return {
            enabled: false,
            isAdmin: false,
            loading: false,
            form: { password: '', password_confirm: '', user_password: '' },
        };
    },
    created() {
        this.load();
    },
    methods: {
        async load() {
            const { data } = await this.$http.get('/configurations/delete-password');
            this.enabled = !!data.enabled;
            this.isAdmin = !!data.is_admin;
        },
        async save(disable) {
            if (!this.form.user_password) return this.$message.error('Ingrese su contraseña de usuario');
            if (!disable) {
                if ((this.form.password || '').length < 4) return this.$message.error('La clave debe tener al menos 4 caracteres');
                if (this.form.password !== this.form.password_confirm) return this.$message.error('Las claves no coinciden');
            }
            this.loading = true;
            try {
                const { data } = await this.$http.post('/configurations/delete-password', {
                    password: disable ? '' : this.form.password,
                    user_password: this.form.user_password,
                });
                if (data.success) {
                    this.$message.success(data.message);
                    this.form = { password: '', password_confirm: '', user_password: '' };
                    await this.load();
                } else {
                    this.$message.error(data.message);
                }
            } catch (e) {
                const msg = e.response && e.response.data && (e.response.data.message || '');
                this.$message.error(msg || 'No se pudo guardar');
            } finally {
                this.loading = false;
            }
        },
    },
};
</script>
