<template>
<div>
    <!-- Cuadrante 1: Otras configuraciones -->
    <div class="card">
        <div class="card-header bg-info bg-info-customer-admin">
            <h3 class="my-0">Otras configuraciones</h3>
        </div>
        <div class="card-body">
            <form autocomplete="off" @submit.prevent="submit">
                <div class="row">
                    <div class="col-md-6">
                        <label class="control-label">
                            Habilitar Registro de invitados
                            <el-tooltip class="item"
                                        content="Permitir a los clientes registrarse sin necesidad de un usuario administrador que los cree (se necesita configurar el correo previamente)."
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.enable_guest_register}"
                             class="form-group">
                            <el-switch v-model="form.enable_guest_register"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.enable_guest_register"
                                   class="form-control-feedback"
                                   v-text="errors.enable_guest_register[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-6" v-if="form.enable_guest_register">
                        <label class="control-label">
                            Validar RUC en el registro
                            <el-tooltip class="item"
                                        content="Si está activo, el RUC deberá existir en SUNAT (validación obligatoria). Si está desactivado, se permite registrar con un RUC ficticio."
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.validate_ruc_register}"
                             class="form-group">
                            <el-switch v-model="form.validate_ruc_register"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.validate_ruc_register"
                                   class="form-control-feedback"
                                   v-text="errors.validate_ruc_register[0]"></small>
                        </div>
                    </div>
                    
                    <!-- URL de registro simplificada (visible solo cuando está habilitado) -->
                    <div class="col-md-6" v-if="form.enable_guest_register">
                        <div class="form-group mb-0 position-relative">
                            <label class="control-label">
                                URL de registro
                                <el-tooltip class="item"
                                            content="Enlace simplificado para compartir con potenciales clientes. Redirige al formulario de registro."
                                            effect="dark"
                                            placement="top-start">
                                    <i class="fa fa-info-circle"></i>
                                </el-tooltip>
                            </label>
                            <el-input v-model="registerUrl" readonly>
                            </el-input>
                            <span class="url-copy-icon" @click="copyUrl">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-copy"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" /><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" /></svg>
                            </span>
                            <small class="text-success" v-if="urlCopied">¡URL copiada al portapapeles!</small>
                        </div>
                    </div>

                    <!-- Selector de plan para nuevos registrados -->
                    <div class="col-md-6" v-if="form.enable_guest_register">
                        <div :class="{'has-danger': errors.guest_register_plan_id}" class="form-group">
                            <label class="control-label">
                                Plan por defecto para nuevos registrados
                                <el-tooltip class="item"
                                            content="Selecciona qué plan se asignará automáticamente a los nuevos usuarios que se registren."
                                            effect="dark"
                                            placement="top-start">
                                    <i class="fa fa-info-circle"></i>
                                </el-tooltip>
                            </label>
                            <el-select v-model="form.guest_register_plan_id" @change="submit" style="width: 100%;" placeholder="Seleccione un plan">
                                <el-option
                                    v-for="plan in allPlans"
                                    :key="plan.id"
                                    :label="plan.name + ' - S/' + plan.pricing + ' (' + plan.limit_documents + ' docs / ' + plan.limit_users + ' usuarios)'"
                                    :value="plan.id">
                                </el-option>
                            </el-select>
                            <small v-if="errors.guest_register_plan_id"
                                   class="form-control-feedback"
                                   v-text="errors.guest_register_plan_id[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-6">
                        <label class="control-label">
                            Habilitar contraseña segura
                            <el-tooltip class="item"
                                        content="Se solicitará una contraseña segura (cumplir patrón) al registrar cliente"
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.regex_password_client}"
                             class="form-group">
                            <el-switch v-model="form.regex_password_client"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.regex_password_client"
                                   class="form-control-feedback"
                                   v-text="errors.regex_password_client[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-6">
                        <label class="control-label">
                            Habilitar descuento global en todos los clientes
                            <el-tooltip class="item"
                                        content="Si está activo, el descuento global estará disponible para todos los clientes (existentes y nuevos), sin necesidad de activarlo individualmente en cada empresa."
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.enable_global_discount_all_tenants}"
                             class="form-group">
                            <el-switch v-model="form.enable_global_discount_all_tenants"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.enable_global_discount_all_tenants"
                                   class="form-control-feedback"
                                   v-text="errors.enable_global_discount_all_tenants[0]"></small>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <!-- Cuadrante 2: Centro de ayuda y Documentación pública -->
    <div class="card mt-4">
        <div class="card-header bg-info bg-info-customer-admin">
            <h3 class="my-0">Centro de ayuda y Documentación pública</h3>
        </div>
        <div class="card-body">
            <form autocomplete="off" @submit.prevent="submit">
                <div class="row">
                    <div class="col-md-6">
                        <label class="control-label">
                            Centro de ayuda
                            <el-tooltip class="item"
                                        content="Habilitar el botón del manual en el panel reseller."
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.enable_help_center}"
                             class="form-group">
                            <el-switch v-model="form.enable_help_center"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.enable_help_center"
                                   class="form-control-feedback"
                                   v-text="errors.enable_help_center[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-6">
                        <label class="control-label">
                            Documentación pública
                            <el-tooltip class="item"
                                        content="Sitio público en /docs para compartir el manual sin iniciar sesión. No afecta el centro de ayuda del panel."
                                        effect="dark"
                                        placement="top-start">
                                <i class="fa fa-info-circle"></i>
                            </el-tooltip>
                        </label>
                        <div :class="{'has-danger': errors.enable_public_docs}"
                             class="form-group">
                            <el-switch v-model="form.enable_public_docs"
                                       active-text="Si"
                                       inactive-text="No"
                                       @change="submit"></el-switch>
                            <small v-if="errors.enable_public_docs"
                                   class="form-control-feedback"
                                   v-text="errors.enable_public_docs[0]"></small>
                        </div>
                    </div>

                    <div class="col-md-6" v-if="form.enable_public_docs">
                        <div class="form-group mb-0 position-relative">
                            <label class="control-label">
                                URL del manual admin
                            </label>
                            <el-input :value="publicDocsUrl" readonly>
                            </el-input>
                            <span class="url-copy-icon" @click="copyPublicDocsUrl">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-copy"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" /><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" /></svg>
                            </span>
                            <small class="text-success" v-if="docsUrlCopied">¡URL copiada al portapapeles!</small>
                        </div>
                    </div>

                    <div class="col-md-6" v-if="form.enable_public_docs">
                        <div class="form-group mb-0 position-relative">
                            <label class="control-label">
                                URL del manual app
                            </label>
                            <el-input :value="publicDocsAppUrl" readonly>
                            </el-input>
                            <span class="url-copy-icon" @click="copyPublicDocsAppUrl">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-copy"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" /><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" /></svg>
                            </span>
                            <small class="text-success" v-if="docsAppUrlCopied">¡URL copiada al portapapeles!</small>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>


    <div class="card mt-4" v-if="form.enable_public_docs">
        <div class="card-header bg-info bg-info-customer-admin d-flex justify-content-between align-items-center">
            <h3 class="my-0">Sincronización de Novedades de Documentación</h3>
            <span class="badge badge-light" v-if="syncStatus.pending_count > 0">
                {{ syncStatus.pending_count }} commits pendientes
            </span>
            <span class="badge badge-success" v-else-if="syncStatus.last_synced_commit">
                Al día
            </span>
        </div>
        <div class="card-body">
            <p class="text-muted small mb-3">
                Extrae automáticamente los commits recientes del sistema (omitiendo merges, builds de assets y tareas de mantenimiento) y actualiza la sección de <strong>Línea de tiempo (cronologia.md)</strong> en la documentación pública.
            </p>

            <div class="row align-items-center">
                <div class="col-md-4 mb-2 mb-md-0">
                    <label class="control-label small d-block mb-1">Método de redacción</label>
                    <el-radio-group v-model="syncMode" size="small">
                        <el-radio-button label="rules">Reglas Fijas</el-radio-button>
                        <el-radio-button label="ai" :disabled="!syncStatus.has_openai">
                            Con IA {{ !syncStatus.has_openai ? '(Falta API Key)' : '' }}
                        </el-radio-button>
                    </el-radio-group>
                </div>

                <div class="col-md-5 mb-2 mb-md-0">
                    <div class="small text-muted">
                        <div><strong>Última sincronización:</strong> {{ syncStatus.last_synced_date || 'Nunca' }}</div>
                        <div v-if="syncStatus.last_synced_commit"><strong>Último commit:</strong> <code>{{ syncStatus.last_synced_commit }}</code></div>
                    </div>
                </div>

                <div class="col-md-3 text-md-right">
                    <el-button 
                        type="primary" 
                        size="medium" 
                        icon="el-icon-refresh" 
                        :loading="loading_sync" 
                        @click="executeSync">
                        Sincronizar Novedades
                    </el-button>
                </div>
            </div>

            <div class="mt-3 pt-3 border-top" v-if="syncStatus.pending_commits && syncStatus.pending_commits.length > 0">
                <span class="text-muted small font-weight-bold d-block mb-2">Próximos cambios detectados a incorporar:</span>
                <ul class="list-unstyled mb-0 small">
                    <li v-for="c in syncStatus.pending_commits.slice(0, 5)" :key="c.hash" class="text-truncate mb-1">
                        <code class="text-primary mr-1">[{{ c.hash }}]</code> 
                        <span class="badge badge-secondary mr-1">{{ c.date }}</span>
                        <span>{{ c.subject }}</span>
                    </li>
                </ul>
            </div>
        </div>
    </div>
    
</div>
</template>

<script>
export default {
    props: {
        plans: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            loading_submit: false,
            resource: 'configurations',
            errors: {},
            urlCopied: false,
            docsUrlCopied: false,
            docsAppUrlCopied: false,
            loadedPlans: [],
            loading_sync: false,
            syncMode: 'rules',
            syncStatus: {
                last_synced_commit: null,
                last_synced_date: null,
                pending_count: 0,
                pending_commits: [],
                has_openai: false,
                openai_model: null,
            },
            form: {
                enable_guest_register: true,
                validate_ruc_register: true,
                regex_password_client: false,
                guest_register_plan_id: null,
                enable_help_center: true,
                enable_public_docs: true,
                enable_global_discount_all_tenants: false,
            }
        }
    },
    computed: {
        registerUrl() {
            return window.location.origin + '/register';
        },
        publicDocsUrl() {
            return window.location.origin + '/docs/admin';
        },
        publicDocsAppUrl() {
            return window.location.origin + '/docs/app';
        },
        allPlans() {
            // Usar planes pasados desde PHP (prop) o los cargados desde API
            return this.plans.length > 0 ? this.plans : this.loadedPlans;
        }
    },
    async created() {
        this.initForm()
        this.loadPlans()
        this.loadConfiguration()
        this.loadSyncStatus()
    },
    methods: {
        copyUrl() {
            this.copyText(this.registerUrl, 'register');
        },
        copyPublicDocsUrl() {
            this.copyText(this.publicDocsUrl, 'docs');
        },
        copyPublicDocsAppUrl() {
            this.copyText(this.publicDocsAppUrl, 'docs-app');
        },
        copyText(urlToCopy, kind) {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(urlToCopy)
                    .then(() => {
                        this.handleCopySuccess(kind);
                    })
                    .catch((err) => {
                        console.error('Error al copiar:', err);
                        this.fallbackCopy(urlToCopy, kind);
                    });
            } else {
                this.fallbackCopy(urlToCopy, kind);
            }
        },
        
        fallbackCopy(text, kind) {
            // Crear un textarea temporal
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-9999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            try {
                const successful = document.execCommand('copy');
                if (successful) {
                    this.handleCopySuccess(kind);
                } else {
                    this.$message.error('No se pudo copiar la URL');
                }
            } catch (err) {
                console.error('Error en fallback copy:', err);
                this.$message.error('Error al copiar al portapapeles');
            }
            
            document.body.removeChild(textArea);
        },
        
        handleCopySuccess(kind) {
            if (kind === 'docs' || kind === 'docs-app') {
                if (kind === 'docs-app') {
                    this.docsAppUrlCopied = true;
                } else {
                    this.docsUrlCopied = true;
                }
                this.$message.success('¡URL copiada al portapapeles!');
                setTimeout(() => {
                    this.docsUrlCopied = false;
                    this.docsAppUrlCopied = false;
                }, 3000);
                return;
            }
            this.urlCopied = true;
            this.$message.success('¡URL copiada al portapapeles!');
            setTimeout(() => {
                this.urlCopied = false;
            }, 3000);
        },
        loadPlans() {
            // Solo cargar desde API si no se recibieron planes desde PHP
            if (this.plans.length === 0) {
                this.$http.get('/plans/records')
                    .then(response => {
                        this.loadedPlans = response.data.data || [];
                    })
                    .catch(error => {
                        console.error('Error loading plans:', error);
                        this.loadedPlans = [];
                    });
            }
        },
        loadConfiguration() {
            this.$http.get(`/${this.resource}/get-other-configuration`)
                .then(response => {
                    const data = response.data;
                    this.form.enable_guest_register = data.enable_guest_register;
                    this.form.validate_ruc_register = data.validate_ruc_register;
                    this.form.regex_password_client = data.regex_password_client;
                    this.form.guest_register_plan_id = data.guest_register_plan_id;
                    this.form.enable_help_center = data.enable_help_center;
                    this.form.enable_public_docs = data.enable_public_docs !== undefined ? data.enable_public_docs : true;
                    this.form.enable_global_discount_all_tenants = data.enable_global_discount_all_tenants !== undefined ? !!data.enable_global_discount_all_tenants : false;
                })
                .catch(error => {
                    console.error('Error loading configuration:', error);
                });
        },
        initForm() {
            this.errors = {}
            this.form = {
                enable_guest_register: true,
                validate_ruc_register: true,
                regex_password_client: false,
                guest_register_plan_id: null,
                enable_help_center: true,
                enable_public_docs: true,
                enable_global_discount_all_tenants: false,
            }
        },
        submit() {
            this.loading_submit = true
            this.$http
                .post(`/${this.resource}/other-configuration`, this.form)
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message)
                    } else {
                        this.$message.error(response.data.message)
                    }
                })
                .catch(error => {
                    if (error.response.status === 422) {
                        this.errors = error.response.data
                    } else {
                        console.log(error)
                    }
                })
                .then(() => {
                    this.loading_submit = false
                })
        },
        loadSyncStatus() {
            this.$http.get(`/${this.resource}/docs-novedades/status`)
                .then(response => {
                    this.syncStatus = response.data;
                })
                .catch(err => {
                    console.error('Error cargando estado de sincronización:', err);
                });
        },
        executeSync() {
            this.loading_sync = true;
            this.$http.post(`/${this.resource}/docs-novedades/sync`, {
                mode: this.syncMode,
                limit: 50,
            })
            .then(response => {
                if (response.data.success) {
                    this.$message.success(response.data.message);
                    this.loadSyncStatus();
                } else {
                    this.$message.error(response.data.message || 'Error al sincronizar');
                }
            })
            .catch(error => {
                this.$message.error('Ocurrió un error al procesar la sincronización');
                console.error(error);
            })
            .finally(() => {
                this.loading_sync = false;
            });
        },
    }
}
</script>

