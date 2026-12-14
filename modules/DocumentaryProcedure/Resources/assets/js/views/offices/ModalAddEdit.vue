<template>
    <el-dialog
        v-if="OfficeNotNull"
        :title="title"
        :visible="visible"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @close="onClose"
        @open="onCreate"
    >
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="onSubmit">
            <div class="form-body row">
                <div class="form-group col-md-12">
                    <label class="control-label" for="name">
                        Nombre de la etapa
                    </label>
                    <el-input
                        id="name"
                        v-model="form.name"
                        :class="{ 'is-invalid': errors.name }"
                        type="text"
                    />
                    <div v-if="errors.name" class="invalid-feedback">
                        {{ errors.name[0] }}
                    </div>
                </div>
                <div class="form-group col-md-12">
                <label class="control-label" for="description">Descripción</label>
                    <el-input
                        id="description"
                        v-model="form.description"
                        :class="{ 'is-invalid': errors.description }"
                        type="text"
                    />
                    <div v-if="errors.description" class="invalid-feedback">
                        {{ errors.description[0] }}
                    </div>
                </div>





                <div class="form-group col-md-3">
                    <label for="color">
                        Color de fondo<br>
                    </label>
                    <el-color-picker
                        id="color"
                        v-model="form.color"
                        :color-format="'hex'"
                        :predefine="predefineColors"
                        :size="'medium'"
                    >
                    </el-color-picker>

                    <div v-if="errors.color"
                         class="invalid-feedback">
                        {{ errors.color[0] }}
                    </div>

                </div>
                <div class="form-group col-md-3">

                    <label
                        class=" badge"
                        :style="'background-color:'+ form.color+
                                             ';font-size: 12px;'"
                    > Texto de prueba</label>
                </div>


                <div class="form-group col-md-12">
                    <label class="control-label">
                        Usuarios asignados
                    </label>
                    <el-select
                        v-model="form.users"
                        multiple
                        filterable
                        clearable
                        placeholder="Usuarios que pueden ver los expedientes de esta etapa"
                    >
                        <el-option
                            v-for="worker in workers"
                            :key="worker.id"
                            :label="worker.name"
                            :value="worker.id"
                        ></el-option>
                    </el-select>
                    <div v-if="errors.users" class="invalid-feedback">
                        {{ errors.users[0] }}
                    </div>
                </div>
                <div class="form-group col-md-6">
                    <label>Activo</label>
                    <el-switch v-model="form.active"></el-switch>
                </div>
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click="onClose">Cancelar</el-button>
            <el-button
                :disabled="loading"
                :loading="loading"
                native-type="submit"
                :form="'dialog-form-' + _uid"
                type="primary"
            >Guardar
            </el-button
            >
        </span>
    </el-dialog>
</template>

<script>
import {mapActions, mapState} from "vuex";

export default {
    props: {
        visible: {
            type: Boolean,
            required: true,
            default: false,
        },/*
        parent_offices: {
            type: Array,
            required: false,
            default: [],
        }*/
        /*
        office: {
            type: Object,
            required: false,
            default: {},
        },
        */
    },
    computed: {
        ...mapState([
            'offices',
            'office',
            'workers',
        ]),
        OfficeNotNull: function () {
            return this.office !== null;

        },
        hasParent: function () {
            return this.office !== undefined &&
                this.office.parent !== undefined &&
                this.office.parent.id > 0;


        },
    },
    created() {
        this.loadWorkers()


    },
    mounted() {
    },
    data() {
        return {
            form: {
                color: "#fff",
            },
            title: "",
            errors: {},
            loading: false,
            basePath: "/documentary-procedure/offices",
            predefineColors: [
                '#ff4500',
                '#ff8c00',
                '#ffd700',
                '#90ee90',
                '#00ced1',
                '#1e90ff',
                '#c71585',
            ],
        };
    },
    methods: {
        ...mapActions([
            'loadWorkers',
        ]),
        onUpdate() {
            this.loading = true;
            this.$http
                .put(`${this.basePath}/${this.office.id}/update`, this.form)
                .then((response) => {
                    this.$message({
                        message: response.data.message,
                        type: "success",
                    });
                    this.$emit("onUpdateItem", response.data.data);
                    this.onClose();
                })
                .finally(() => {
                    this.loading = false;
                    this.errors = {};
                })
                .catch((error) => {
                    this.axiosError(error);
                });
        },
        onStore() {
            this.loading = true;
            this.$http
                .post(`${this.basePath}/store`, this.form)
                .then((response) => {
                    this.$message({
                        message: response.data.message,
                        type: "success",
                    });
                    this.$emit("onAddItem", response.data.data);
                    this.onClose();
                })
                .finally(() => {
                    this.loading = false;
                    this.errors = {};
                })
                .catch((error) => {
                    this.axiosError(error);
                });
        },
        onSubmit() {
            if (this.office && this.office.id) {

                this.onUpdate();
            } else {
                this.onStore();
            }
        },
        onClose() {
            this.$emit("update:visible", false);
            this.$store.commit('setOffice', {})
        },
        onCreate() {
            this.color = null;
            if (this.office && this.office.id) {
                this.form = this.office;
                // Usuarios asignados a la etapa
                if (!Array.isArray(this.form.users)) {
                    this.$set(this.form, 'users', []);
                }
                this.title = "Editar Etapa";
            } else {
                this.title = "Crear Etapa";
                this.form = {
                    active: true,
                    users: [],
                };
            }
        },
    },
};
</script>
