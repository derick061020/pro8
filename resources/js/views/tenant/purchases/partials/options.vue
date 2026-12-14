<template>
    <el-dialog :visible="showDialog" @open="create" width="800px"
               :close-on-click-modal="false"
               :close-on-press-escape="false"
               :show-close="false">
        <span slot="title">
            <div class="widget-summary widget-summary-xs d-flex align-items-center">
                <div class="">
                    <div class="summary-icon bg-success succes-check-container m-0">
                        <i class="fas fa-check"></i>
                    </div>
                </div>
                <div class="widget-summary-col">
                    <div>
                        <div>
                            <span class="ml-2 el-dialog__title">{{ titleDialog }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </span>
        <div class="row" v-if="form.external_id">
            <div class="col-12">
                <el-tabs v-model="activeName">
                    <el-tab-pane label="A4" name="a4">
                        <iframe v-if="activeName === 'a4'"
                                :src="previewUrl('a4')"
                                type="application/pdf"
                                width="100%"
                                height="460px"></iframe>
                    </el-tab-pane>
                    <el-tab-pane label="Ticket 80mm" name="ticket" v-if="ShowTicket80">
                        <iframe v-if="activeName === 'ticket'"
                                :src="previewUrl('ticket')"
                                type="application/pdf"
                                width="100%"
                                height="460px"></iframe>
                    </el-tab-pane>
                </el-tabs>
            </div>
        </div>
        <span slot="footer" class="dialog-footer">
            <template v-if="showClose">
                <el-button class="second-buton" @click="clickClose">Cerrar</el-button>
            </template>
            <template v-else>
                <el-button @click="clickFinalize">Ir al listado</el-button>
                <el-button type="primary" @click="clickNewDocument">Nueva compra</el-button>
            </template>
        </span>
    </el-dialog>
</template>

<script>
    import {mapActions, mapState} from "vuex/dist/vuex.mjs";

    export default {
        props: ['showDialog', 'recordId', 'showClose', 'type'],
        data() {
            return {
                titleDialog: null,
                loading: false,
                resource: 'purchases',
                errors: {},
                form: {},
                activeName: 'a4',
                previewStamp: null,
            }
        },
        created() {
            this.initForm()
            this.loadConfiguration()
        },
        computed: {
            ...mapState([
                'config',
            ]),
            ShowTicket80() {
                return !!(this.config && this.config.show_ticket_80)
            },
        },
        methods: {
            ...mapActions(['loadConfiguration']),
            previewUrl(format) {
                return `/${this.resource}/print/${this.form.external_id}/${format}?cache_bust=${this.previewStamp}`
            },
            initForm() {
                this.errors = {}
                this.activeName = 'a4'
                this.previewStamp = null
                this.form = {
                    id: null,
                    external_id: null,
                    number: null,
                    customer_email: null,
                    download_pdf: null
                }
            },
            create() {
                this.activeName = 'a4'
                this.previewStamp = null
                this.$http.get(`/${this.resource}/record/${this.recordId}`)
                    .then(response => {
                        this.form = response.data.data
                        this.previewStamp = Date.now()
                        let typei = this.type == 'edit' ? 'editada' : 'registrada'
                        this.titleDialog = `Compra ${typei}: ` +this.form.number
                    })
            },
          
            clickFinalize() {
                location.href = `/${this.resource}`
            },
            clickNewDocument() {
                this.clickClose()
            },
            clickClose() {
                this.$emit('update:showDialog', false)
                this.initForm()
            },
        }
    }
</script>