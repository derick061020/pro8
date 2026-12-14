<template>
    <!-- Con Servicio PSE el proveedor firma los comprobantes: no se usa certificado -->
    <div v-if="showCertificate" class="card card-config">
        <div class="card-header bg-info">
            <h3 class="my-0">Certificado</h3>
        </div>
        <div class="card-body">
            <div class="table-responsive" v-if="record">
                <table class="table">
                    <thead>
                    <tr>
                        <th>Archivo</th>
                        <th class="text-end">Acciones</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <td>{{ record }}</td>
                        <td class="text-end">
                            <button title="Eliminar" type="button" class="btn btn-xs btn-danger btn-shad"
                                    @click.prevent="clickDelete"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg></button>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
            <div class="row" v-else>
                <div class="col-md-12 text-center">
                    <certificates-form :recordId="recordId"
                                       :disabled="!config_system_env"></certificates-form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>

    import CertificatesForm from './form.vue'
    import {deletable} from '../../../mixins/deletable'
    import {companyEnvironment, loadCompanyEnvironment} from '../companies/environment_state'

    export default {
        mixins: [deletable],
        components: {CertificatesForm},
        data() {
            return {
                resource: 'certificates',
                recordId: null,
                record: {},
                config_system_env: false,
                environment: companyEnvironment
            }
        },
        computed: {
            showCertificate() {
                return this.environment.loaded && !this.environment.send_document_to_pse
            }
        },
        created() {
            loadCompanyEnvironment(this.$http)
            this.$eventHub.$on('reloadData', () => {
                this.getData()
            })
            this.getData()
        },
        methods: {
            getData() {
                this.$http.get(`/${this.resource}/record`)
                    .then(response => {
                        this.record = response.data.certificate
                        this.config_system_env = response.data.config_system_env
                    })
            },
            clickDelete() {
                this.destroy(`/${this.resource}`).then(() => {

                    this.$eventHub.$emit('reloadData')
                    this.$eventHub.$emit('reloadDataCompany')
                    
                })
            }
        }
    }
</script>
