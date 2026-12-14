<template>
    <div>
        <header class="page-header">
            <h2><a href="/dashboard">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-cloud-download" style="margin-top: -5px;"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M19 18a3.5 3.5 0 0 0 0 -7h-1a5 4.5 0 0 0 -11 -2a4.6 4.4 0 0 0 -2.1 8.4" /><path d="M12 13l0 9" /><path d="M9 19l3 3l3 -3" /></svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Backup</span></li>
            </ol>
        </header>

        <div class="row">
            <div class="col-12 col-xl-8 d-flex flex-column">
                <div class="card flex-grow-1">
                    <div class="card-header bg-info bg-info-customer-admin">
                        <h3 class="my-0">Generar backup</h3>
                    </div>
                    <form class="card-body d-flex flex-column" autocomplete="off" @submit.prevent="generate">
                        <div class="stat-tiles">
                            <div class="stat-tile">
                                <span class="stat-tile__label">Disponible en disco</span>
                                <span class="stat-tile__value">{{ diskAvailable }}</span>
                            </div>
                            <div class="stat-tile">
                                <span class="stat-tile__label">Ocupado por archivos de facturación</span>
                                <span class="stat-tile__value">{{ storageSize || '—' }}</span>
                            </div>
                        </div>

                        <label class="control-label d-block mt-0 mb-2">Clientes a respaldar</label>
                        <el-radio-group v-model="formBackups.type" size="small">
                            <el-radio-button label="todos">Todos los clientes</el-radio-button>
                            <el-radio-button label="individual">Un cliente</el-radio-button>
                        </el-radio-group>

                        <div class="row" v-if="formBackups.type === 'individual'">
                            <div class="col-12 col-md-7 form-group mb-0" :class="{'has-danger': errors.hostname_id}">
                                <label class="control-label">Cliente</label>
                                <el-select v-model="formBackups.hostname_id" class="w-100" clearable filterable placeholder="Selecciona un cliente">
                                    <el-option v-for="cl in clients" :key="cl.hostname_id" :label="cl.name" :value="cl.hostname_id"></el-option>
                                </el-select>
                                <small class="form-control-feedback" v-if="errors.hostname_id" v-text="errors.hostname_id[0]"></small>
                            </div>
                        </div>

                        <div class="mt-4">
                            <el-switch v-model="formBackups.includes_files" active-text="Incluir archivos"></el-switch>
                            <small class="d-block text-muted mt-1">XML, CDR y PDF de cada empresa. Sin ellos solo se respalda la base de datos.</small>
                        </div>

                        <div class="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-auto pt-4">
                            <small class="text-muted me-auto">Se genera en segundo plano: el avance se ve en la bandeja de descargas.</small>
                            <el-button type="primary" native-type="submit" :loading="loading_submit">Generar backup</el-button>
                        </div>
                    </form>
                </div>
            </div>

            <div class="col-12 col-xl-4 d-flex flex-column">
                <div class="card flex-grow-1">
                    <div class="card-header bg-info bg-info-customer-admin">
                        <h3 class="my-0">Enviar por FTP</h3>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <form v-if="newLastZip" class="d-flex flex-column flex-grow-1" autocomplete="off" @submit.prevent="uploadFtp">
                            <div class="file-chip">
                                <span class="file-chip__icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-zip"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 20.735a2 2 0 0 1 -1 -1.735v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-1" /><path d="M11 17a2 2 0 0 1 2 2v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-2a2 2 0 0 1 2 -2z" /><path d="M11 5l-1 0" /><path d="M13 7l-1 0" /><path d="M11 9l-1 0" /><path d="M13 11l-1 0" /><path d="M11 13l-1 0" /><path d="M13 15l-1 0" /></svg>
                                </span>
                                <span class="file-chip__body">
                                    <span class="file-chip__name" :title="newLastZip.name">{{ newLastZip.name }}</span>
                                    <span class="file-chip__meta">Último backup · {{ newLastZip.date }}</span>
                                </span>
                            </div>

                            <div class="row">
                                <div class="col-8 form-group" :class="{'has-danger': errors.host}">
                                    <label class="control-label">Host/IP</label>
                                    <el-input v-model="form.host"></el-input>
                                    <small class="form-control-feedback" v-if="errors.host" v-text="errors.host[0]"></small>
                                </div>
                                <div class="col-4 form-group" :class="{'has-danger': errors.port}">
                                    <label class="control-label">Puerto</label>
                                    <el-input v-model="form.port" placeholder="21"></el-input>
                                    <small class="form-control-feedback" v-if="errors.port" v-text="errors.port[0]"></small>
                                </div>
                            </div>
                            <div class="form-group" :class="{'has-danger': errors.username}">
                                <label class="control-label">Usuario</label>
                                <el-input v-model="form.username"></el-input>
                                <small class="form-control-feedback" v-if="errors.username" v-text="errors.username[0]"></small>
                            </div>
                            <div class="form-group" :class="{'has-danger': errors.password}">
                                <label class="control-label">Contraseña</label>
                                <el-input v-model="form.password" type="password" show-password autocomplete="new-password"></el-input>
                                <small class="form-control-feedback" v-if="errors.password" v-text="errors.password[0]"></small>
                            </div>

                            <div class="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-auto pt-4">
                                <small class="text-muted me-auto">Por seguridad, los datos FTP no se guardan.</small>
                                <el-button type="primary" native-type="submit" :loading="loading_upload">Enviar</el-button>
                            </div>
                        </form>

                        <div v-else class="empty-state flex-grow-1">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-state__icon icon icon-tabler icons-tabler-outline icon-tabler-cloud-upload"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" /><path d="M9 15l3 -3l3 3" /><path d="M12 12l0 9" /></svg>
                            <span class="empty-state__title">Todavía no hay un backup para enviar</span>
                            <span class="empty-state__text">Cuando generes uno, desde aquí podrás subirlo a tu servidor FTP.</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-12">
                <div class="card">
                    <div class="card-header bg-info bg-info-customer-admin d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div class="d-flex flex-wrap align-items-baseline gap-2">
                            <h3 class="my-0">Bandeja de descargas</h3>
                            <small class="text-muted" v-if="in_progress > 0">
                                <i class="el-icon-loading"></i> {{ in_progress }} en proceso
                            </small>
                        </div>
                        <el-button size="small" icon="el-icon-refresh" :loading="loading_tray" @click.prevent="getTray()">Actualizar</el-button>
                    </div>
                    <div class="card-body" v-loading="loading_tray && !tray.length">
                        <div class="table-responsive">
                            <table class="table mb-0">
                                <thead>
                                    <tr>
                                        <th>Cliente</th>
                                        <th>Tipo</th>
                                        <th>Estado</th>
                                        <th>Solicitado</th>
                                        <th>Finalizado</th>
                                        <th class="text-end">Tamaño</th>
                                        <th class="text-end">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="row in tray" :key="row.id">
                                        <td>
                                            <span class="d-block fw-semibold">{{ row.client_name || row.database }}</span>
                                            <small class="text-muted" v-if="row.database">{{ row.database }}</small>
                                        </td>
                                        <td>{{ scopeLabel(row.scope) }}</td>
                                        <td>
                                            <el-tooltip v-if="row.status === 'FAILED'" :content="row.error_message || 'Error desconocido'" placement="top">
                                                <span class="badge badge-danger">Fallido</span>
                                            </el-tooltip>
                                            <span v-else class="badge" :class="statusBadge(row.status)">{{ statusLabel(row.status) }}</span>
                                        </td>
                                        <td class="text-nowrap">{{ row.created_at }}</td>
                                        <td class="text-nowrap">{{ row.date_end || '—' }}</td>
                                        <td class="text-end text-nowrap">{{ formatSize(row.size) }}</td>
                                        <td class="text-end">
                                            <el-dropdown v-if="row.downloadable || canDelete(row)" trigger="click" @command="handleCommand" placement="bottom-end">
                                                <el-button type="text" size="small" class="dropdown-trigger">
                                                    <i class="fas fa-ellipsis-v"></i>
                                                </el-button>
                                                <el-dropdown-menu slot="dropdown">
                                                    <el-dropdown-item v-if="row.downloadable" :command="{action: 'download', row: row}">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-download me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>
                                                        Descargar
                                                    </el-dropdown-item>
                                                    <el-dropdown-item v-if="canDelete(row)" class="text-danger option-delete" :command="{action: 'delete', row: row}">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash me-2"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                                        Eliminar
                                                    </el-dropdown-item>
                                                </el-dropdown-menu>
                                            </el-dropdown>
                                        </td>
                                    </tr>
                                    <tr v-if="!loading_tray && !tray.length">
                                        <td colspan="7" class="text-center text-muted py-4">Todavía no se generó ningún backup</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-12">
                <div class="card">
                    <div class="card-header bg-info bg-info-customer-admin">
                        <h3 class="my-0">Cómo restaurar un backup</h3>
                    </div>
                    <div class="card-body">
                        <div class="row g-4">
                            <div class="col-12">
                                <h4 class="step-heading"><span class="step-heading__number">1</span> Base de datos</h4>
                                <p class="mb-2">Descomprime el .zip y ejecuta:</p>
                                <pre class="command-block">gunzip &lt; [archivo].sql.gz | mysql -u [usuario] -p [base_de_datos]</pre>
                            </div>
                            <div class="col-12">
                                <h4 class="step-heading"><span class="step-heading__number">2</span> Archivos</h4>
                                <p class="mb-2">Copia cada carpeta del .zip dentro de la carpeta del cliente:</p>
                                <pre class="command-block">cp -r [ruta_del_zip]/signed storage/app/tenancy/tenants/tenancy_[subdominio]
cp -r [ruta_del_zip]/unsigned storage/app/tenancy/tenants/tenancy_[subdominio]
cp -r [ruta_del_zip]/cdr storage/app/tenancy/tenants/tenancy_[subdominio]
cp -r [ruta_del_zip]/pdf storage/app/tenancy/tenants/tenancy_[subdominio]</pre>
                                <small class="d-block text-muted mt-2">Repite el comando con cada carpeta que traiga el .zip.</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>

export default {
    props: ['storageSize','discUsed', 'lastZip', 'clients'],
    data() {
        return {
            resource: 'backup',
            errors: {},
            form: {},
            loading_submit: false,
            loading_upload: false,
            loading_tray: false,
            newLastZip: '',
            formBackups: {
                type: 'todos',
                hostname_id: null,
                includes_files: true,
            },
            tray: [],
            in_progress: 0,
            poll: null,
        }
    },
    computed: {
        diskAvailable() {
            const lines = (this.discUsed || '').trim().split('\n')
            const value = lines[lines.length - 1].trim()

            return value && !/^avail/i.test(value) ? value : '—'
        },
    },
    created() {
        this.initForm();
    },
    mounted() {
        this.getTray();
    },
    beforeDestroy() {
        this.stopPolling();
    },
    methods: {
        initForm(){
            this.form = {
                host: null,
                port: null,
                username: null,
                password: null,
            }
            this.newLastZip = this.lastZip;
        },
        /**
         * El backup ya no se genera dentro del request: se encola y el avance se
         * sigue desde la bandeja.
         */
        generate() {
            this.loading_submit = true
            this.errors = {}

            this.$http.post(`/${this.resource}/generate`, this.formBackups)
                .then(response => {
                    this.$message.success(response.data.message)
                    this.getTray()
                    this.startPolling()
                })
                .catch(error => {
                    const status = error.response.status
                    if (status === 422) {
                        this.errors = error.response.data
                    } else if (status === 409) {
                        this.$message.warning(error.response.data.message)
                    } else {
                        this.$message.error(error.response.data.message || 'Ocurrió un error inesperado')
                    }
                })
                .then(() => this.loading_submit = false)
        },
        getTray(silent = false) {
            if (!silent) this.loading_tray = true

            return this.$http.get(`/${this.resource}/tray`)
                .then(response => {
                    this.tray = response.data.data
                    this.in_progress = response.data.in_progress

                    // Solo se consulta mientras haya algo corriendo.
                    if (this.in_progress > 0) {
                        this.startPolling()
                    } else {
                        this.stopPolling()
                    }
                })
                .catch(() => this.$message.error('No se pudo cargar la bandeja de descargas'))
                .then(() => this.loading_tray = false)
        },
        startPolling() {
            if (this.poll) return
            this.poll = setInterval(() => this.getTray(true), 5000)
        },
        stopPolling() {
            if (!this.poll) return
            clearInterval(this.poll)
            this.poll = null
        },
        handleCommand(command) {
            switch (command.action) {
                case 'download':
                    this.downloadTray(command.row)
                    break
                case 'delete':
                    this.deleteTray(command.row)
                    break
            }
        },
        canDelete(row) {
            return row.status !== 'IN_PROCESS' && row.status !== 'PENDING'
        },
        downloadTray(row) {
            window.open(`/${this.resource}/tray/${row.id}/download`, '_blank')
        },
        deleteTray(row) {
            this.$confirm(`¿Eliminar el backup de ${row.client_name || row.database}? Se borrará el archivo del servidor.`, 'Confirmar', {
                confirmButtonText: 'Eliminar',
                cancelButtonText: 'Cancelar',
                type: 'warning'
            }).then(() => {
                this.$http.delete(`/${this.resource}/tray/${row.id}`)
                    .then(response => {
                        this.$message.success(response.data.message)
                        this.getTray()
                    })
                    .catch(() => this.$message.error('No se pudo eliminar el registro'))
            }).catch(() => {})
        },
        scopeLabel(scope) {
            return {
                todos: 'Todos',
                individual: 'Individual',
            }[scope] || scope || '—'
        },
        statusLabel(status) {
            return {
                PENDING: 'Pendiente',
                IN_PROCESS: 'Procesando',
                FINISHED: 'Listo',
                FAILED: 'Fallido',
            }[status] || status
        },
        statusBadge(status) {
            return {
                PENDING: 'badge-secondary',
                IN_PROCESS: 'badge-warning',
                FINISHED: 'badge-success',
                FAILED: 'badge-danger',
            }[status] || 'badge-secondary'
        },
        formatSize(bytes) {
            if (!bytes) return '—'
            const units = ['B', 'KB', 'MB', 'GB', 'TB']
            let i = 0
            let size = bytes
            while (size >= 1024 && i < units.length - 1) {
                size = size / 1024
                i++
            }
            return `${size.toFixed(1)} ${units[i]}`
        },
        uploadFtp() {
            this.loading_upload = true
            this.sendFtp()
        },
        sendFtp() {
            this.errors = {}

            this.$http.post(`${this.resource}/upload`, this.form)
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message)
                        this.$eventHub.$emit('reloadData')
                        this.loading_upload = false
                        this.initForm()
                    } else {
                        this.$message.error(response.data.message)
                    }
                })
                .catch(error => {
                    if (error.response.status === 422) {
                        this.errors = error.response.data
                    } else if (error.response.status === 500) {
                        this.$message.error(error.response.data.message);
                    } else {
                        console.log(error.response)
                    }
                })
                .then(() => {
                    this.loading_upload = false
                })
        }
    }
}
</script>
