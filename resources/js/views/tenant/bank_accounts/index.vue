<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Destinos y orígenes de dinero </span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <button type="button" class="btn btn-custom btn-sm  mt-2 me-2" @click.prevent="clickCreate()"><i class="fa fa-plus-circle"></i> Nuevo</button>
            </div>
        </div>
        <div class="card tab-content-default row-new">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Destinos de cobro</h3>
            </div> -->
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                        <tr>
                            <th>#</th>
                            <th>Descripción</th>
                            <th>Tipo</th>
                            <th>Uso</th>
                            <th>Sucursal</th>
                            <th>Dónde se cuadra</th>
                            <th class="text-end">Número</th>
                            <!-- <th class="text-right">CCI</th> -->
                            <th class="text-end">Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr v-for="(row, index) in records">
                            <td>{{ index + 1 }}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <img v-if="row.logo_url" :src="row.logo_url" alt="" class="destination-logo">
                                    <span v-else class="destination-monogram" :style="{ backgroundColor: row.monogram_color }">{{ row.initials }}</span>
                                    <span>{{ row.description }}</span>
                                </div>
                            </td>
                            <td>{{ row.type_label }}</td>
                            <td>{{ row.uses_label }}</td>
                            <td>{{ row.establishment_label }}</td>
                            <td class="text-muted">{{ row.reconciles_with }}</td>
                            <td class="text-end">{{ row.number }}</td>
                            <!-- <td class="text-right">{{ row.cci }}</td> -->
                            <td class="text-end">
                                <button type="button" class="btn btn-xs btn-info btn-shad me-1" @click.prevent="clickCreate(row.id)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>
                                </button>
    
                                <template v-if="typeUser === 'admin'">
                                  <button type="button" class="btn btn-xs btn-danger btn-shad"  @click.prevent="clickDelete(row.id)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                  </button>
                                </template>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <bank-accounts-form :showDialog.sync="showDialog"
                                :recordId="recordId"></bank-accounts-form>
        </div>
    </div>
</template>

<style scoped>
.destination-logo { width: 26px; height: 26px; object-fit: contain; flex-shrink: 0; }
.destination-monogram {
    width: 26px; height: 26px; flex-shrink: 0; border-radius: 6px; color: #fff;
    font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
}
</style>

<script>

    import BankAccountsForm from './form.vue'
    import {deletable} from '../../../mixins/deletable'

    export default {
        mixins: [deletable],
        props: ['typeUser'],
        components: {BankAccountsForm},
        data() {
            return {
                showDialog: false,
                resource: 'bank_accounts',
                recordId: null,
                records: [],
            }
        },
        created() {
            this.$eventHub.$on('reloadData', () => {
                this.getData()
            })
            this.getData()
        },
        methods: {
            getData() {
                this.$http.get(`/${this.resource}/records`)
                    .then(response => {
                        this.records = response.data.data
                    })
            },
            clickCreate(recordId = null) {
                this.recordId = recordId
                this.showDialog = true
            },
            clickDelete(id) {
                this.destroy(`/${this.resource}/${id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            }
        }
    }
</script>
