<template>
    <el-dialog :visible="showDialog" class="dialog-import" title="Excel DIGEMID" @close="close">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div class="form-body">
                <div class="row">
                    <div class="col-12">
                        <template>
                            <label class="control-label">
                                Se generará el Excel para cargarlo en DIGEMID con los productos marcados como Exportable y sus precios actuales.

                            </label>

                        </template>
                    </div>
                </div>
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close()">Cancelar</el-button>
            <el-button :loading="loading_submit" native-type="submit" :form="'dialog-form-' + _uid" type="primary">Procesar</el-button>
        </span>
    </el-dialog>
</template>

<script>

export default {
    props: [
        'showDialog',
        'pharmacy',
    ],
    data() {
        return {
            loading_submit: false,
            headers: headers_token,
            resource: 'items',
            errors: {},
            form: {
            },
            max_item: 1,
            fromPharmacy: false,
        }
    },
    created() {
        if (this.pharmacy !== undefined && this.pharmacy === true) {
            this.fromPharmacy = true;
        }
        this.initForm()
    },
    methods: {
        initForm() {
            this.errors = {}
        },
        close() {
            this.$emit('update:showDialog', false)
            this.initForm()
        },
        async submit() {
            // Se consulta primero: sin productos Exportable o sin código de establecimiento
            // antes se abría una pestaña con error 500
            this.loading_submit = true
            try {
                const response = await this.$http.get(`/${this.resource}/export/digemid`, {params: {check: 1}})
                if (!response.data.success) {
                    this.$message.error(response.data.message)
                    return
                }
                window.open(`/${this.resource}/export/digemid`, '_blank');
                this.$emit('update:showDialog', false)
                this.initForm()
            } catch (error) {
                const message = error.response && error.response.data && error.response.data.message
                this.$message.error(typeof message === 'string' ? message : 'No se pudo generar el Excel DIGEMID.')
            } finally {
                this.loading_submit = false
            }
        },
    }
}
</script>
