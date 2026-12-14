<template>
    <div v-if="isTapActive" class="bt-section">
        <div class="bt-section__head">
            <TablerIcon name="settings" :size="18"></TablerIcon>
            <h4 class="bt-section__title">Configuración de grifos</h4>
        </div>
        <p class="bt-section__text">Se guarda al momento de cambiarla.</p>

        <div class="bt-option">
            <el-switch v-model="form.save_plates_client" @change="submit"></el-switch>
            <div class="bt-option__body">
                <label class="bt-option__label">Guardar las placas por cliente</label>
                <p class="bt-option__text">
                    Las placas quedan registradas en el cliente y al cobrar se eligen de una
                    lista, en vez de escribirlas en cada venta.
                </p>
            </div>
        </div>
    </div>
</template>
<script>

import TablerIcon from './icon.vue'

export default {
    components: {
        TablerIcon
    },
    props: {
        records: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            form: {
                save_plates_client: false,
            },
            errors: {},
            typeUser: '',
        };
    },
    computed: {
        isTapActive() {
            const grifos = this.records.find(record => record.id === 4);
            return grifos ? grifos.active : false;
        }
    },
    created() {
        this.getRecord();
    },
    methods: {
        getRecord() {
            this.$http
                .get('/bussiness_turns/configuration/tap')
                .then((response) => {
                    this.form = response.data;
                });
        },
        submit() {
            this.errors = {};
            this.$http
                .post('/bussiness_turns/configuration/tap', this.form)
                .then((response) => {
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                    }
                })
                .catch((error) => {
                    if (error.response.status === 422) {
                        this.errors = error.response.data.errors;
                    }
                });
        }
    },
}
</script>