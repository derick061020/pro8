<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Motivos de ingresos / Gastos </span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <button type="button" class="btn btn-custom btn-sm  mt-2 me-2" @click.prevent="clickCreate()"><i class="fa fa-plus-circle"></i> Nuevo</button>
            </div>
        </div>
        <div class="row tab-content-default row-new bg-transparent" style="background: transparent !important;">
            <div class="col-12 ui-sortable">
                <div class="card">
                    <div class="card-body">
                        <div class="btn-filter-content">
                            <el-button
                                type="secondary"
                                class="btn-show-filter mb-2"
                                :class="{ shift: isVisible }"
                                @click="toggleInformation"
                            >
                                {{ isVisible ? "Ocultar filtros" : "Mostrar filtros" }}
                            </el-button>
                        </div>
                        <div class="row mt-2 mt-md-0 mb-3 px-2" v-if="isVisible">
                            <div class="col-12 col-md-6 col-lg-4">
                                <el-input v-model="search.description" placeholder="Buscar por descripción" prefix-icon="el-icon-search" clearable></el-input>
                            </div>
                            <div class="col-12 col-md-4 col-lg-3 mt-2 mt-md-0">
                                <el-select v-model="search.type" placeholder="Todos los tipos" clearable>
                                    <el-option v-for="option in types" :key="option.id" :value="option.id" :label="option.description"></el-option>
                                </el-select>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table">
                                <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Descripción</th>
                                    <th>Tipo</th>
                                    <th class="text-end">Acciones</th>
                                </tr>
                                </thead>
                                <tbody>
                                <tr v-if="records.length > 0 && filteredRecords.length === 0">
                                    <td colspan="4" class="text-center">No se encontraron motivos</td>
                                </tr>
                                <tr v-for="(row, index) in filteredRecords" :key="`${row.type}-${row.id}`">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ row.description }}</td>
                                    <td>{{ row.type_description }}</td>
                                    <td class="text-end">
                                        <button type="button" class="btn btn-xs btn-info btn-shad me-1" title="Editar" @click.prevent="clickCreate(row)">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>
                                        </button>
                                        <template v-if="canDelete(row)">
                                            <button type="button" class="btn btn-xs btn-danger btn-shad" title="Eliminar" @click.prevent="clickDelete(row)">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                            </button>
                                        </template>
                                    </td>
                                </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <reasons-form :showDialog.sync="showDialog"
                                  :recordId="recordId"
                                  :recordType="recordType"></reasons-form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>

    import ReasonsForm from './form.vue'
    import {deletable} from '@mixins/deletable'
    import {reasonTypes} from './types'

    export default {
        mixins: [deletable],
        props: ['typeUser'],
        components: {ReasonsForm},
        data() {
            return {
                showDialog: false,
                recordId: null,
                recordType: null,
                records: [],
                types: reasonTypes,
                isVisible: false,
                search: {
                    description: '',
                    type: null,
                },
            }
        },
        computed: {
            filteredRecords() {
                const description = this.normalizeText(this.search.description)

                return this.records.filter(row => {
                    if (this.search.type && row.type !== this.search.type) return false

                    return this.normalizeText(row.description).includes(description)
                })
            },
        },
        created() {
            this.$eventHub.$on('reloadData', () => {
                this.getData()
            })
            this.getData()
        },
        methods: {
            getData() {
                Promise.all(reasonTypes.map(type => this.$http.get(`/${type.resource}/records`)))
                    .then(responses => {
                        let records = []
                        responses.forEach((response, index) => {
                            const type = reasonTypes[index]
                            response.data.data.forEach(row => {
                                records.push({...row, type: type.id, type_description: type.description})
                            })
                        })
                        this.records = records
                    })
            },
            toggleInformation() {
                this.isVisible = !this.isVisible
            },
            normalizeText(text) {
                return (text || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
            },
            canDelete(row) {
                return this.typeUser === 'admin' && !(row.type === 'income' && row.id == 1)
            },
            clickCreate(row = null) {
                this.recordId = row ? row.id : null
                this.recordType = row ? row.type : null
                this.showDialog = true
            },
            clickDelete(row) {
                const type = reasonTypes.find(type => type.id === row.type)
                this.destroy(`/${type.resource}/${row.id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            }
        }
    }
</script>
