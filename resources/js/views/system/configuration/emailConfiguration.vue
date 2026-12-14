<template>
    <div>
        <div class="card">
            <div class="card-header bg-info bg-info-customer-admin d-flex justify-content-between align-items-center">
                <h3 class="my-0">Configuración de correo</h3>
                <div class="d-flex align-items-center">
                    <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary mr-2"
                        @click="openLocalDocs"
                    >
                        Ver guía en Docs
                    </button>
                </div>
            </div>
            <form class="card-body px-3 py-3" autocomplete="off" @submit.prevent="submit">
                <!-- Selector de Proveedor de Correo (Email Provider) -->
                <div class="email-provider-card mb-4 p-3 rounded border">
                    <div class="form-group mb-0">
                        <label class="control-label font-weight-bold d-flex justify-content-between align-items-center mb-1" for="mail_provider">
                            <span>Email provider / Proveedor de correo</span>
                            <span v-if="currentProviderBadge" class="badge badge-info" style="font-size: 11px;">
                                {{ currentProviderBadge }}
                            </span>
                        </label>
                        <el-select
                            id="mail_provider"
                            v-model="form.mail_provider"
                            placeholder="Seleccione un proveedor para autocompletar..."
                            style="width: 100%"
                            @change="onProviderChange"
                        >
                            <el-option
                                v-for="(provider, key) in providerOptions"
                                :key="key"
                                :label="provider.label"
                                :value="key"
                            >
                                <span style="float: left">{{ provider.label }}</span>
                                <span style="float: right; color: #8492a6; font-size: 12px; margin-left: 15px;">{{ provider.sublabel }}</span>
                            </el-option>
                        </el-select>
                    </div>

                    <!-- Mensaje contextual de ayuda del proveedor seleccionado -->
                    <div v-if="selectedProviderInfo" class="provider-tip-container mt-2 pt-2 border-top">
                        <p class="provider-tip-text mb-1 text-muted" style="font-size: 12.5px; line-height: 1.45;">
                            <i class="el-icon-info text-primary mr-1"></i>
                            {{ selectedProviderInfo.tip }}
                        </p>
                        <div v-if="selectedProviderInfo.linkUrl" class="mt-1">
                            <a
                                :href="selectedProviderInfo.linkUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-primary font-weight-semibold"
                                style="font-size: 12px; text-decoration: underline;"
                            >
                                <i class="el-icon-link"></i> {{ selectedProviderInfo.linkText }}
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Sub-encabezado SENDING (SMTP) -->
                <div class="smtp-section-header mb-3 pb-1 border-bottom">
                    <h6 class="text-uppercase font-weight-bold text-muted mb-0" style="letter-spacing: 0.5px; font-size: 11.5px;">
                        SENDING (SMTP)
                    </h6>
                    <small class="text-muted">Servidor y cuenta utilizados para enviar correo electrónico.</small>
                </div>

                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="control-label" for="mail_host">Dirección del host de correo (SMTP host)</label>
                            <el-input
                                id="mail_host"
                                v-model="form.mail_host"
                                :placeholder="currentPlaceholderHost"
                            ></el-input>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="form-group">
                            <label class="control-label" for="mail_port">Puerto (Port)</label>
                            <el-input
                                id="mail_port"
                                v-model="form.mail_port"
                                placeholder="587"
                            ></el-input>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="form-group">
                            <label class="control-label" for="mail_encryption">Encriptación (Encryption)</label>
                            <el-select id="mail_encryption" v-model="form.mail_encryption" style="width: 100%">
                                <el-option label="TLS" value="tls"></el-option>
                                <el-option label="SSL" value="ssl"></el-option>
                                <el-option label="Ninguna" value=""></el-option>
                            </el-select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="control-label" for="mail_username">Nombre de usuario (Username)</label>
                            <el-input
                                id="mail_username"
                                v-model="form.mail_username"
                                :placeholder="currentPlaceholderUsername"
                            ></el-input>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="control-label" for="mail_password">Contraseña (Password)</label>
                            <el-input
                                id="mail_password"
                                v-model="form.mail_password"
                                type="password"
                                show-password
                                placeholder="Contraseña o contraseña de aplicación"
                            ></el-input>
                        </div>
                    </div>

                    <div class="col-md-6 d-flex align-items-center mt-2">
                        <button
                            type="button"
                            class="btn btn-sm btn-outline-success"
                            :disabled="loading_submit || loading_test"
                            @click="testEmail"
                        >
                            <i class="el-icon-message mr-1"></i>
                            <span v-if="loading_test">Probando conexión...</span>
                            <span v-else>Hacer prueba de envío</span>
                        </button>
                    </div>
                    <div class="col-md-6 text-right text-end mt-2">
                        <el-button type="primary" native-type="submit" :loading="loading_submit">
                            Guardar configuración
                        </el-button>
                    </div>
                </div>
            </form>
        </div>

        <div class="card mt-3">
            <div class="card-header bg-info bg-info-customer-admin">
                <h3 class="my-0">Buscador de documentos embebido</h3>
            </div>
            <div class="card-body">
                    <div class="mb-4 pb-3 border-bottom">
                        <system-public-search-configuration
                            load-url="/configurations/public-search"
                            save-url="/configurations/public-search"
                        ></system-public-search-configuration>
                    </div>

                    <p class="text-muted mb-3">
                        Copia este script y pégalo en la web del cliente para mostrar el buscador de comprobantes.
                    </p>

                    <div class="form-group mb-3">
                        <label class="control-label" for="consultation_embed_code">Script de integración</label>
                        <div class="bg-dark text-light rounded p-3 position-relative border" style="border-color: #111827 !important; box-shadow: 0 6px 16px rgba(2,6,23,.24);">
                            <pre id="consultation_embed_code" class="mb-0 text-break" style="white-space: pre-wrap; word-break: break-word; font-size: 12px; color: #f8fafc;">{{ consultationEmbedCode }}</pre>
                            <el-button
                                size="mini"
                                type="primary"
                                icon="el-icon-document-copy"
                                class="position-absolute"
                                style="top: 10px; right: 10px;"
                                @click="copyConsultationCode(consultationEmbedCode)"
                            >Copiar</el-button>
                        </div>
                        <small class="text-muted d-block mt-1">
                            Este es el código que el cliente debe pegar en su web para mostrar el buscador embebido.
                        </small>
                    </div>

                    <div class="row mt-4">
                        <div class="col-md-6 mb-3 mb-md-0">
                            <div class="form-group mb-0 position-relative">
                                <label class="control-label" for="consultation_url">URL pública</label>
                                <el-input class="url-input" id="consultation_url" v-model="consultationUrl" readonly>
                                </el-input>
                                <span class="url-copy-icon" @click="copyConsultationCode(consultationUrl)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-copy"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" /><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" /></svg>
                                </span>
                                <small class="text-muted d-block mt-1">
                                    URL por cliente (tenant): incluye el dominio del cliente en la ruta del widget.
                                </small>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group mb-0 position-relative">
                                <label class="control-label" for="consultation_api_url">API pública</label>
                                <el-input class="url-input" id="consultation_api_url" v-model="consultationApiUrl" readonly>
                                </el-input>
                                <span class="url-copy-icon" @click="copyConsultationCode(consultationApiUrl)">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-copy"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" /><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" /></svg>
                                </span>
                                <small class="text-muted d-block mt-1">
                                    Consumir con <strong>POST</strong> enviando los datos en JSON.
                                </small>
                            </div>
                        </div>
                    </div>
                    <small class="text-muted d-block mt-3">
                        El script detecta automáticamente el dominio principal y muestra el formulario dentro de un iframe.
                    </small>
            </div>
        </div>
    </div>
</template>

<style>
.email-provider-card {
    background-color: rgba(0, 0, 0, 0.02);
    border-color: #e2e8f0 !important;
}
.url-input input {
    padding-right: 34px !important;
}
.url-copy-icon{
    position: absolute;
    top: 29px;
    right: 10px;
    cursor: pointer;
}
</style>

<script>
const PROVIDER_PRESETS = {
    gmail: {
        label: 'Google / Gmail Workspace',
        sublabel: 'smtp.gmail.com:587 (TLS)',
        mail_host: 'smtp.gmail.com',
        mail_port: '587',
        mail_encryption: 'tls',
        tip: 'Gmail requiere una contraseña de aplicación de 16 caracteres generada desde su cuenta de Google (con verificación en 2 pasos activada). No use su contraseña normal.',
        linkText: 'Generar contraseña de aplicación en Google',
        linkUrl: 'https://myaccount.google.com/apppasswords',
        placeholderUsername: 'usuario@gmail.com o usuario@tudominio.com',
    },
    outlook: {
        label: 'Microsoft Outlook / Office 365',
        sublabel: 'smtp.office365.com:587 (TLS)',
        mail_host: 'smtp.office365.com',
        mail_port: '587',
        mail_encryption: 'tls',
        tip: 'Microsoft Outlook / 365 requiere habilitar "SMTP autenticado" en el Centro de Administración de M365 o usar una contraseña de aplicación si tiene 2FA.',
        linkText: 'Seguridad y contraseñas de cuenta Microsoft',
        linkUrl: 'https://account.live.com/proofs/manage/additional',
        placeholderUsername: 'usuario@outlook.com o usuario@tudominio.com',
    },
    yahoo: {
        label: 'Yahoo Mail',
        sublabel: 'smtp.mail.yahoo.com:465 (SSL)',
        mail_host: 'smtp.mail.yahoo.com',
        mail_port: '465',
        mail_encryption: 'ssl',
        tip: 'Yahoo requiere generar una contraseña de aplicación de un solo uso desde la configuración de seguridad.',
        linkText: 'Seguridad de cuenta Yahoo',
        linkUrl: 'https://login.yahoo.com/account/security',
        placeholderUsername: 'usuario@yahoo.com',
    },
    mailgun: {
        label: 'Mailgun',
        sublabel: 'smtp.mailgun.org:587 (TLS)',
        mail_host: 'smtp.mailgun.org',
        mail_port: '587',
        mail_encryption: 'tls',
        tip: 'Utilice las credenciales SMTP asignadas a su dominio verificado en el panel de Mailgun (Domain > SMTP credentials).',
        linkText: 'Panel de control de Mailgun',
        linkUrl: 'https://app.mailgun.com/',
        placeholderUsername: 'postmaster@mg.tudominio.com',
    },
    sendgrid: {
        label: 'SendGrid',
        sublabel: 'smtp.sendgrid.net:587 (TLS)',
        mail_host: 'smtp.sendgrid.net',
        mail_port: '587',
        mail_encryption: 'tls',
        defaultUsername: 'apikey',
        tip: 'En SendGrid el usuario SMTP siempre es la palabra fija "apikey" y la contraseña es su clave API.',
        linkText: 'Claves API en SendGrid',
        linkUrl: 'https://app.sendgrid.com/settings/api_keys',
        placeholderUsername: 'apikey',
    },
    cpanel_ssl: {
        label: 'cPanel / Hosting Propio (SSL Seguro)',
        sublabel: 'mail.tudominio.com:465 (SSL)',
        mail_host: 'mail.tudominio.com',
        mail_port: '465',
        mail_encryption: 'ssl',
        tip: 'cPanel (SSL Seguro): Reemplace "mail.tudominio.com" por el servidor de su hosting. Utilice su dirección de correo corporativo completa como usuario.',
        linkText: null,
        linkUrl: null,
        placeholderUsername: 'facturacion@tudominio.com',
    },
    cpanel_tls: {
        label: 'cPanel / Hosting Propio (TLS)',
        sublabel: 'mail.tudominio.com:587 (TLS)',
        mail_host: 'mail.tudominio.com',
        mail_port: '587',
        mail_encryption: 'tls',
        tip: 'cPanel (STARTTLS): Reemplace "mail.tudominio.com" por el servidor de su hosting con puerto 587. El usuario debe ser su correo completo.',
        linkText: null,
        linkUrl: null,
        placeholderUsername: 'facturacion@tudominio.com',
    },
    custom: {
        label: 'Personalizado / Otro servidor SMTP',
        sublabel: 'Configuración manual',
        mail_host: '',
        mail_port: '',
        mail_encryption: 'tls',
        tip: 'Servidor SMTP personalizado: Ingrese manualmente el host, puerto, encriptación y credenciales provistas por su proveedor.',
        linkText: null,
        linkUrl: null,
        placeholderUsername: 'usuario@dominio.com',
    },
};

export default {
    props: ['configuration'],
    created() {
        this.initForm();
        this.buildConsultationIntegration();
    },
    data() {
        return {
            loading_submit: false,
            loading_test: false,
            resource: 'configurations',
            errors: {},
            consultationUrl: '',
            consultationApiUrl: '',
            consultationEmbedCode: '',
            providerOptions: PROVIDER_PRESETS,
            form: {
                mail_provider: '',
                mail_host: '',
                mail_port: '',
                mail_username: '',
                mail_password: '',
                mail_encryption: ''
            }
        }
    },
    computed: {
        selectedProviderInfo() {
            return this.providerOptions[this.form.mail_provider] || null;
        },
        currentProviderBadge() {
            const info = this.selectedProviderInfo;
            return info ? info.label : null;
        },
        currentPlaceholderHost() {
            return this.selectedProviderInfo?.mail_host || 'smtp.tudominio.com';
        },
        currentPlaceholderUsername() {
            return this.selectedProviderInfo?.placeholderUsername || 'Enter username / correo';
        }
    },
    methods: {
        initForm() {
            let provider = (this.configuration && this.configuration.mail_provider) ? this.configuration.mail_provider : '';

            // Si aún no está guardado en la base de datos pero ya existe mail_host, autodeducir
            if (!provider && this.configuration && this.configuration.mail_host) {
                const host = (this.configuration.mail_host || '').toLowerCase();
                if (host.includes('gmail.com')) {
                    provider = 'gmail';
                } else if (host.includes('office365.com') || host.includes('outlook.com')) {
                    provider = 'outlook';
                } else if (host.includes('yahoo.com')) {
                    provider = 'yahoo';
                } else if (host.includes('mailgun.org')) {
                    provider = 'mailgun';
                } else if (host.includes('sendgrid.net')) {
                    provider = 'sendgrid';
                } else if (host.startsWith('mail.') && (this.configuration.mail_port == '465' || this.configuration.mail_encryption === 'ssl')) {
                    provider = 'cpanel_ssl';
                } else if (host.startsWith('mail.') && (this.configuration.mail_port == '587' || this.configuration.mail_encryption === 'tls')) {
                    provider = 'cpanel_tls';
                } else {
                    provider = 'custom';
                }
            }

            this.form = {
                mail_provider: provider,
                mail_host: this.configuration?.mail_host || '',
                mail_port: this.configuration?.mail_port || '',
                mail_username: this.configuration?.mail_username || '',
                mail_password: this.configuration?.mail_password || '',
                mail_encryption: this.configuration?.mail_encryption || ''
            };
        },
        onProviderChange(providerKey) {
            const preset = this.providerOptions[providerKey];
            if (!preset) return;

            if (providerKey !== 'custom') {
                this.form.mail_host = preset.mail_host;
                this.form.mail_port = preset.mail_port;
                this.form.mail_encryption = preset.mail_encryption;
                if (preset.defaultUsername) {
                    this.form.mail_username = preset.defaultUsername;
                }
            }
        },
        buildConsultationIntegration() {
            const origin = globalThis.location.origin;
            const slug = globalThis.location.hostname;
            this.consultationUrl = `${origin}/consultas/widget/${slug}`;
            this.consultationApiUrl = `${origin}/api/consultas/search`;
            this.consultationEmbedCode = [
                '<!-- Consulta de comprobantes — copie y pegue esta línea donde quiera mostrar el formulario -->',
                '<script src="' + origin + '/consultas/embed.js?tenant=' + slug + '"><' + '/script>',
            ].join('\n');
        },
        openLocalDocs() {
            globalThis.open('/docs/admin/panel-admin/configuracion/notificaciones#configuracion-de-correo-smtp', '_blank', 'noopener');
        },
        copyConsultationCode(text) {
            if (navigator.clipboard && globalThis.isSecureContext) {
                navigator.clipboard.writeText(text)
                    .then(() => this.$message.success('Código copiado al portapapeles'))
                    .catch(() => this.fallbackCopy(text));
            } else {
                this.fallbackCopy(text);
            }
        },
        fallbackCopy(text) {
            const el = document.createElement('textarea');
            el.value = text;
            el.style.position = 'fixed';
            el.style.opacity = '0';
            document.body.appendChild(el);
            el.select();
            try {
                document.execCommand('copy');
                this.$message.success('Código copiado al portapapeles');
            } catch (error) {
                console.error(error);
                this.$message.error('No se pudo copiar automáticamente. Seleccione el texto manualmente.');
            }
            el.remove();
        },
        submit() {
            this.loading_submit = true;
            this.$http.post(`${this.resource}/emails`, this.form)
                .then(response => {
                    if (response.data.success) {
                        return this.$message.success('Configuración guardada correctamente');
                    }
                })
                .catch(error => {
                    this.errors = error.response?.data?.errors || {};
                    this.$message.error('Error al guardar la configuración');
                })
                .finally(() => {
                    this.loading_submit = false;
                });
        },
        testEmail() {
            this.loading_test = true;
            this.$http.post(`${this.resource}/emails/test`, this.form)
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                    } else {
                        this.$message.error(response.data.message || 'Error al enviar correo de prueba');
                    }
                })
                .catch(error => {
                    const message = error.response?.data?.message || 'Error al enviar correo de prueba';
                    this.$message.error(message);
                })
                .finally(() => {
                    this.loading_test = false;
                });
        },
    }
}
</script>
