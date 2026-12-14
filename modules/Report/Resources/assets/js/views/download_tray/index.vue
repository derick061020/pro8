<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/list-reports">
                <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;" width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-file-analytics"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 17l0 -5" /><path d="M12 17l0 -1" /><path d="M15 17l0 -3" /></svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Bandeja de descargas </span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <el-button type="success" size="small" :loading="loading_workers" @click="clickExecuteWorkers">
                    <i class="fa fa-play mr-1" v-if="!loading_workers"></i> Ejecutar reportes pendientes
                </el-button>
            </div>
        </div>
        <div class="card mb-0 pt-2 pt-md-0 tab-content-default row-new">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Bandeja de descargas</h3>
            </div> -->
            <div class="card mb-0">
                    <div class="card-body">
                        <data-table :resource="resource" ref="datatable">
                            <tr slot="heading">
                                <th class="">#</th>
                                <th class="">Formato</th>
                                <th class="">Fecha generación</th>
                                <th class="">Fecha proceso completado</th>
                                <th>Estado</th>
                                <th>Usuario</th>
                                <th>Tipo</th>
                                <th class="text-center">Descarga</th>
                            </tr>
                            <tr slot-scope="{ index, row }">
                                <td>{{ index }}</td> 
                                <td>{{row.format}}</td>
                                <td>{{row.date_init}}</td>
                                <td>{{row.date_end}}</td>
                                <td>
                                    <el-tag :type="row.status_tag_type || 'info'" size="small">
                                        {{ row.status_description || row.status }}
                                    </el-tag>
                                </td>
                                <td>{{row.user}}</td>
                                <td>{{row.type}}</td>
                                <td class="text-center">  
                                    <el-button v-if="row.file_name" @click="clickDownload(row.id)">
                                        <i :class="row.format == 'pdf' ? 'fa fa-file-pdf' : 'fa fa-file-excel'"></i> 
                                        <span class="ms-1">Descargar archivo</span>
                                    </el-button>
                                </td>
                            </tr>
                            
                        </data-table>
                         
                        
                    </div> 
            </div>
     
        </div>
    </div>
</template>

<script>
 
    import DataTable from '../../components/DataTableDownloadTray.vue'

    export default {
        components: {DataTable},
        data() {
            return {
                resource: 'reports/download-tray',                 
                form: {}, 
                loading_workers: false,

            }
        },
        async created() { 
        },
        methods: { 
            clickDownload(id) {
                window.open(`/reports/download-tray/download/${id}`, '_blank');
            },
            async clickExecuteWorkers() {
                this.loading_workers = true;
                this.$message.info('Iniciando la ejecución de reportes atascados, por favor espere...');
                try {
                    const response = await this.$http.post(`/${this.resource}/execute-workers`);
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                        this.$refs.datatable.getRecords(); // Recargamos el listado
                    } else {
                        this.$message.error(response.data.message);
                    }
                } catch (error) {
                    let message = 'Error inesperado';
                    if (error.response && error.response.data && error.response.data.message) {
                        message = error.response.data.message;
                    }
                    this.$message.error(message);
                } finally {
                    this.loading_workers = false;
                }
            }
        }
    }
</script>