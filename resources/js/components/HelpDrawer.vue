<template>
    <el-drawer
        :visible.sync="visible"
        :with-header="false"
        size="400px"
        direction="rtl"
        custom-class="help-drawer-custom"
    >
        <div class="help-drawer-content" v-loading="loading">
            <div class="help-header">
                <div class="d-flex align-items-center">
                    <el-button 
                        v-if="history.length > 0"
                        icon="el-icon-back" 
                        circle 
                        size="mini" 
                        @click="goBack"
                        class="me-2"
                    ></el-button>
                    <h3>{{ contentType === 'news' ? 'Novedades' : 'Centro de Ayuda' }}</h3>
                </div>
                <div class="d-flex align-items-center">
                    <a v-if="contentType !== 'news' && docsUrl"
                       class="help-link-btn me-2"
                       :href="docsUrl" target="_blank" rel="noopener">Ver más →</a>
                    <a v-if="contentType === 'news' && news.url"
                       class="help-link-btn me-2"
                       :href="news.url" target="_blank" rel="noopener">Ver todas →</a>
                    <el-button icon="el-icon-close" circle size="small" @click="visible = false"></el-button>
                </div>
            </div>
            
            <div class="help-body">
                <!-- Overlay de Zoom de Imagen -->
                <div v-if="previewImage" class="help-image-preview-overlay" @click="previewImage = null">
                    <img :src="previewImage" alt="Preview" @click.stop />
                    <el-button class="help-close-preview" icon="el-icon-close" circle @click="previewImage = null"></el-button>
                </div>
                <!-- Buscador para directorios -->
                <div v-if="contentType === 'directory'" class="mb-3">
                    <el-input
                        placeholder="Buscar manual..."
                        v-model="searchQuery"
                        prefix-icon="el-icon-search"
                        clearable
                        size="small"
                    ></el-input>
                </div>

                <!-- Listado de Manuales -->
                <div v-if="contentType === 'directory'" class="manual-list">
                    <p class="manual-list__hint">Manuales de esta sección</p>
                    <div v-if="filteredManuals.length" class="manual-list__card">
                        <button
                            v-for="manual in filteredManuals"
                            :key="manual.topic"
                            type="button"
                            class="manual-item"
                            @click="openManual(manual.topic)"
                        >
                            <span v-if="manual.icon" class="manual-item__icon" v-html="manual.icon"></span>
                            <span v-else class="manual-item__icon">
                                <i :class="manual.is_folder ? 'el-icon-folder' : 'el-icon-document'"></i>
                            </span>
                            <span class="manual-item__text">
                                <span class="manual-item__title">{{ manual.label }}</span>
                                <span v-if="manual.description" class="manual-item__desc">{{ manual.description }}</span>
                            </span>
                            <i class="el-icon-arrow-right manual-item__arrow"></i>
                        </button>
                    </div>
                    <div v-if="filteredManuals.length === 0" class="text-center py-4 text-muted">
                        No se encontraron manuales con "{{ searchQuery }}"
                    </div>
                </div>

                <!-- Novedades -->
                <div v-else-if="contentType === 'news'" class="help-news">
                    <p class="text-muted small mb-3">Lo último que puedes hacer en el sistema.</p>
                    <div v-for="feature in news.features" :key="feature.title" class="help-news-item">
                        <img v-if="feature.image" :src="feature.image" :alt="feature.title" @click="previewImage = feature.image">
                        <small class="text-muted d-block">{{ feature.date }}</small>
                        <strong class="d-block">{{ feature.title }}</strong>
                        <span class="d-block mb-1">{{ feature.text }}</span>
                        <a v-if="feature.guide" :href="feature.guide" target="_blank" rel="noopener">Ver en el manual →</a>
                    </div>
                    <div v-for="month in news.months" :key="month.label" class="help-news-month">
                        <strong class="d-block mb-1">{{ month.label }}</strong>
                        <ul class="mb-0 ps-3">
                            <li v-for="item in month.items" :key="item">{{ item }}</li>
                        </ul>
                    </div>
                    <a v-if="news.url" class="help-link-btn help-news-button" :href="news.url" target="_blank" rel="noopener">
                        Ver todas las novedades
                    </a>
                </div>

                <!-- Contenido del Manual -->
                <div v-else-if="htmlContent" class="markdown-body" v-html="htmlContent"></div>
                
                <!-- Error o Vacío -->
                <div v-else-if="!loading" class="help-error">
                    No se pudo cargar la documentación.
                </div>
            </div>
        </div>
    </el-drawer>
</template>

<script>
export default {
    name: 'HelpDrawer',
    data() {
        return {
            visible: false,
            loading: false,
            htmlContent: null,
            currentTopic: null,
            targetHash: null,
            contentType: 'file', // 'file' o 'directory'
            manuals: [],
            docsUrl: null,
            news: { features: [], months: [], url: null },
            searchQuery: '',
            history: [], // Historial de temas para botón volver
            previewImage: null // Estado para hacer zoom en la imagen
        }
    },
    computed: {
        filteredManuals() {
            if (!this.searchQuery) return this.manuals;
            
            const normalize = (str) => {
                return str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : '';
            };
            
            const query = normalize(this.searchQuery);
            return this.manuals.filter(m => 
                normalize(m.label).includes(query) || 
                normalize(m.title).includes(query)
            );
        }
    },
    mounted() {
        this.$eventHub.$on('openHelpDrawer', this.onOpenHelp);
        document.addEventListener('system-open-help', this.onNativeOpenHelp);
    },
    beforeDestroy() {
        this.$eventHub.$off('openHelpDrawer', this.onOpenHelp);
        document.removeEventListener('system-open-help', this.onNativeOpenHelp);
    },
    methods: {
        onNativeOpenHelp(event) {
            this.onOpenHelp(event && event.detail);
        },
        onOpenHelp(topic) {
            if (!topic) return;

            if (this.currentTopic && this.currentTopic !== topic) {
                this.history.push(this.currentTopic);
            }

            const parts = String(topic).split('#');
            this.currentTopic = parts[0].replace(/^\/+/, '');
            this.targetHash = parts[1] || null;

            this.visible = true;
            this.fetchDocumentation();
        },
        goBack() {
            if (this.history.length > 0) {
                const prev = this.history.pop();
                this.currentTopic = prev;
                this.fetchDocumentation();
            }
        },
        openManual(topic) {
            this.history.push(this.currentTopic);
            this.currentTopic = topic;
            this.fetchDocumentation();
        },
        async fetchDocumentation() {
            if (!this.currentTopic) return;
            
            this.loading = true;
            this.htmlContent = null;
            this.docsUrl = null;
            this.manuals = [];
            this.searchQuery = '';
            
            try {
                const response = await this.$http.get(`/api/help-center/${this.currentTopic}`);
                if (response.data && response.data.success) {
                    this.docsUrl = response.data.docs_url || null;
                    if (response.data.type === 'news') {
                        this.contentType = 'news';
                        this.news = {
                            features: response.data.features || [],
                            months: response.data.months || [],
                            url: response.data.url || null
                        };
                    } else if (response.data.type === 'directory') {
                        this.contentType = 'directory';
                        this.manuals = response.data.manuals;
                    } else {
                        this.contentType = 'file';
                        this.htmlContent = response.data.html;
                        
                        this.$nextTick(() => {
                            // Implementar zoom en imágenes
                            const images = this.$el.querySelectorAll('.markdown-body img');
                            images.forEach(img => {
                                img.addEventListener('click', (e) => {
                                    this.previewImage = e.target.src;
                                });
                            });

                            // Interceptar clicks en enlaces relativos para cargarlos en el drawer
                            const links = this.$el.querySelectorAll('.markdown-body a');
                            links.forEach(link => {
                                const href = link.getAttribute('href');
                                if (href && !href.startsWith('http') && !href.startsWith('#')) {
                                    link.addEventListener('click', (e) => {
                                        e.preventDefault();
                                        let targetTopic = href.replace(/\.md$/, '');

                                        // Enlaces al manual público (/docs/app/..., /docs/admin/...): se abren aquí mismo
                                        const docsLink = targetTopic.match(/^\/docs\/(app|admin)\/(.+?)\/?(?:#.*)?$/);
                                        if (docsLink) {
                                            this.openManual((docsLink[1] === 'app' ? 'tenant/' : 'system/') + docsLink[2]);
                                            return;
                                        }
                                        
                                        // Si no empieza con '/' y estamos en un subdirectorio, resolver relativo al topic actual
                                        if (!targetTopic.startsWith('/') && this.currentTopic && this.currentTopic.includes('/')) {
                                            const lastSlash = this.currentTopic.lastIndexOf('/');
                                            targetTopic = this.currentTopic.substring(0, lastSlash + 1) + targetTopic;
                                        }
                                        
                                        this.openManual(targetTopic);
                                    });
                                }
                            });

                            if (this.targetHash) {
                                this.scrollToSection(this.targetHash);
                            }
                        });
                    }
                }
            } catch (error) {
                console.error("Error cargando ayuda:", error);
                if (error.response && error.response.status === 403) {
                    this.$message.warning("El Centro de Ayuda está deshabilitado.");
                    this.visible = false;
                } else {
                    this.htmlContent = "<p>Ocurrió un error al cargar la documentación.</p>";
                }
            } finally {
                this.loading = false;
            }
        },
        scrollToSection(hash) {
            const container = this.$el.querySelector('.help-body');
            if (!container) return;

            // Función para normalizar texto (quitar acentos y caracteres especiales)
            const normalize = (str) => {
                return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
            };

            const normalizedHash = normalize(hash.replace(/-/g, ' '));
            const searchTerms = normalizedHash.split(' ').filter(t => t.length > 2);
            
            // Buscar en todos los encabezados
            const headers = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
            let element = null;

            // Primero intentar coincidencia exacta por ID si el parser los genera
            element = container.querySelector(`#${hash}`);

            // Si no, buscar por contenido de texto normalizado
            if (!element) {
                element = Array.from(headers).find(h => {
                    const text = normalize(h.textContent);
                    return searchTerms.every(term => text.includes(term));
                });
            }

            if (element) {
                // Hacer scroll
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    
                    // Resaltar visualmente
                    element.classList.add('highlight-help-section');
                    setTimeout(() => {
                        element.classList.remove('highlight-help-section');
                    }, 3000);
                }, 300);
            }
        }
    }
}
</script>

<style scoped>
.help-drawer-content {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: #fcfcfc;
}

.help-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
    background-color: #fff;
}

.help-header h3 {
    margin: 0;
    font-size: 1.1rem;
    color: #303133;
    font-weight: 600;
}

.help-body {
    padding: 20px;
    overflow-y: auto;
    flex: 1;
}

/* Estilos básicos para el Markdown renderizado (GitHub-like) */
.markdown-body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #24292e;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
    margin-top: 24px;
    margin-bottom: 16px;
    font-weight: 600;
    line-height: 1.25;
}

.markdown-body :deep(h1) { font-size: 1.5em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
.markdown-body :deep(h2) { font-size: 1.3em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
.markdown-body :deep(h3) { font-size: 1.1em; }

.markdown-body :deep(p),
.markdown-body :deep(blockquote),
.markdown-body :deep(ul),
.markdown-body :deep(ol) {
    margin-top: 0;
    margin-bottom: 16px;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
    padding-left: 2em;
}

.markdown-body :deep(a) {
    color: #7c3aed !important;
    text-decoration: underline !important;
    text-underline-offset: 2px;
    cursor: pointer;
}

.markdown-body :deep(a:hover) {
    color: #5b21b6 !important;
}

/* Títulos del panel: más compactos que los de la página */
.markdown-body :deep(h1) { font-size: 1.6rem !important; }
.markdown-body :deep(h2) { font-size: 1.3rem !important; }
.markdown-body :deep(h3) { font-size: 1.1rem !important; }

/* Íconos de los títulos más discretos */
.markdown-body :deep(h1 i),
.markdown-body :deep(h2 i),
.markdown-body :deep(h3 i) {
    font-size: 0.85em;
    margin-right: 4px;
    vertical-align: -1px;
}

.markdown-body :deep(h1 svg),
.markdown-body :deep(h2 svg),
.markdown-body :deep(h3 svg) {
    width: 0.85em;
    height: 0.85em;
    margin-right: 4px;
    vertical-align: -1px;
}

/* Cada captura tiene versión clara y oscura: se muestra la del tema activo */
.markdown-body :deep(img.only-dark) { display: none; }
html.dark .markdown-body :deep(img.only-light) { display: none; }
html.dark .markdown-body :deep(img.only-dark) { display: inline-block; }

html.dark .markdown-body :deep(a) { color: #a78bfa !important; }
html.dark .markdown-body :deep(a:hover) { color: #c4b5fd !important; }

.markdown-body :deep(blockquote) {
    padding: 0 1em;
    color: #6a737d;
    border-left: 0.25em solid #dfe2e5;
}

.markdown-body :deep(code) {
    padding: 0.2em 0.4em;
    margin: 0;
    font-size: 85%;
    background-color: rgba(27,31,35,0.05);
    border-radius: 3px;
}

.manual-list {
    display: flex;
    flex-direction: column;
}

.help-news-item {
    padding: 14px 0;
    border-bottom: 1px solid #ebeef5;
}

.help-news-item img {
    width: 100%;
    border-radius: 8px;
    border: 1px solid #ebeef5;
    margin-bottom: 8px;
    cursor: zoom-in;
}

.help-news-month {
    padding: 14px 0;
    border-bottom: 1px solid #ebeef5;
    font-size: 0.9rem;
}

/* Botones y colores según el tema elegido (variables del tema; claro y oscuro) */
.help-link-btn {
    display: inline-block;
    padding: 4px 10px;
    font-size: 0.8rem;
    line-height: 1.4;
    border: 1px solid var(--primary-color, #3d6bf5);
    border-radius: 6px;
    color: var(--primary-color, #3d6bf5);
    background: transparent;
    text-decoration: none;
    transition: background-color 0.15s, color 0.15s;
}

.help-link-btn:hover,
a.help-link-btn:hover {
    background: var(--primary-color, #3d6bf5);
    color: #fff !important;
}

.help-news-button {
    display: block;
    margin-top: 20px;
    padding: 9px 12px;
    text-align: center;
    background: var(--primary-color, #3d6bf5);
    color: #fff;
}

.help-news-button,
a.help-news-button {
    color: #fff !important;
}

.help-news-button:hover {
    background: var(--dark-color, #3a4658);
    border-color: var(--dark-color, #3a4658);
}

html.dark .help-drawer-content {
    background-color: var(--background-dark, #0e1525);
}

html.dark .help-header {
    background-color: var(--contents-dark, #1a2235);
    border-bottom-color: var(--borders-dark, #3a4258);
}

html.dark .help-header h3,
html.dark .help-body,
html.dark .help-news-item strong,
html.dark .help-news-month strong {
    color: #e5e9f2;
}

html.dark .help-news-item,
html.dark .help-news-month {
    border-bottom-color: var(--borders-dark, #3a4258);
}

html.dark .help-news-item img {
    border-color: var(--borders-dark, #3a4258);
}



.manual-list__hint {
    margin: 0 0 8px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .02em;
    color: #6b7280;
}

.manual-list__card {
    background-color: #fff;
    border: 1px solid #e7e9ec;
    border-radius: 12px;
    overflow: hidden;
}

.manual-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 12px 14px;
    background: transparent;
    border: 0;
    border-top: 1px solid #eef0f2;
    text-align: left;
    cursor: pointer;
    color: #1f2328;
    transition: background-color .15s ease;
}

.manual-item:first-child {
    border-top: 0;
}

.manual-item:hover,
.manual-item:focus-visible {
    background-color: #f6f7f8;
    outline: none;
}

.manual-item__icon {
    flex: 0 0 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background-color: #f1f3f5;
    color: #374151;
    font-size: 18px;
}

.manual-item__icon :deep(svg) {
    width: 20px;
    height: 20px;
}

.manual-item__text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
}

.manual-item__title {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.3;
}

.manual-item__desc {
    margin-top: 2px;
    font-size: 12.5px;
    line-height: 1.4;
    color: #6b7280;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.manual-item__arrow {
    flex: 0 0 auto;
    font-size: 14px;
    color: #9ca3af;
    transition: transform .15s ease, color .15s ease;
}

.manual-item:hover .manual-item__arrow {
    color: #374151;
    transform: translateX(2px);
}

html.dark .manual-list__card {
    background-color: var(--contents-dark, #1a2235);
    border-color: var(--borders-dark, #3a4258);
}

html.dark .manual-item {
    color: #e5e9f2;
    border-top-color: var(--borders-dark, #3a4258);
}

html.dark .manual-item:hover,
html.dark .manual-item:focus-visible {
    background-color: rgba(255, 255, 255, .04);
}

html.dark .manual-item__icon {
    background-color: rgba(255, 255, 255, .06);
    color: #e5e9f2;
}

html.dark .manual-list__hint,
html.dark .manual-item__desc {
    color: #9aa3b2;
}

html.dark .manual-item:hover .manual-item__arrow {
    color: #e5e9f2;
}

:deep(.highlight-help-section) {
    animation: highlight-fade 3s ease-out;
    border-radius: 4px;
    padding: 2px 5px;
}

@keyframes highlight-fade {
    0% {
        background-color: #28a74533;
        box-shadow: 0 0 0 4px #28a74533;
    }
    100% {
        background-color: transparent;
        box-shadow: 0 0 0 0 transparent;
    }
}

.help-image-preview-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0,0,0,0.8);
    z-index: 99999;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: zoom-out;
}

.help-image-preview-overlay img {
    max-width: 90%;
    max-height: 90%;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    cursor: default;
}

.help-close-preview {
    position: absolute;
    top: 20px;
    right: 20px;
}

.markdown-body :deep(img) {
    cursor: zoom-in;
    max-width: 100%;
    transition: transform 0.2s;
    border-radius: 4px;
    border: 1px solid #ebeef5;
}

.markdown-body :deep(img:hover) {
    transform: scale(1.02);
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* Estilos para Admonitions */
.markdown-body :deep(.admonition) {
    margin: 1.5em 0;
    padding: 12px 16px;
    border: 0;
    border-radius: 6px;
    background-color: #f8f9fa;
}

.markdown-body :deep(.admonition-title) {
    font-weight: 700;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    font-size: 0.95rem;
    text-transform: uppercase;
}

.markdown-body :deep(.admonition-info) {
    background-color: #ebf2ff;
}
.markdown-body :deep(.admonition-info .admonition-title) { color: #3578e5; }

.markdown-body :deep(.admonition-tip) {
    background-color: #e6ffed;
}
.markdown-body :deep(.admonition-tip .admonition-title) { color: #00a400; }

.markdown-body :deep(.admonition-warning) {
    background-color: #fff8e1;
}
.markdown-body :deep(.admonition-warning .admonition-title) { color: #b08d00; }

.markdown-body :deep(.admonition-danger) {
    background-color: #ffeef0;
}
.markdown-body :deep(.admonition-danger .admonition-title) { color: #fa383e; }

.markdown-body :deep(.admonition-note) {
    background-color: #f6f7f8;
}
.markdown-body :deep(.admonition-note .admonition-title) { color: #606770; }

.markdown-body :deep(.admonition p:last-child) {
    margin-bottom: 0;
}

/* Modo oscuro: texto legible y avisos con fondo translúcido */
html.dark .markdown-body :deep(p),
html.dark .markdown-body :deep(li),
html.dark .markdown-body :deep(strong),
html.dark .markdown-body :deep(td),
html.dark .markdown-body :deep(th),
html.dark .markdown-body :deep(h1),
html.dark .markdown-body :deep(h2),
html.dark .markdown-body :deep(h3),
html.dark .markdown-body :deep(h4) {
    color: #e5e9f2 !important;
}
html.dark .markdown-body :deep(.admonition) { background-color: rgba(255, 255, 255, 0.06); }
html.dark .markdown-body :deep(.admonition-info) { background-color: rgba(53, 120, 229, 0.16); }
html.dark .markdown-body :deep(.admonition-tip) { background-color: rgba(0, 164, 0, 0.16); }
html.dark .markdown-body :deep(.admonition-warning) { background-color: rgba(231, 192, 0, 0.16); }
html.dark .markdown-body :deep(.admonition-danger) { background-color: rgba(250, 56, 62, 0.16); }
html.dark .markdown-body :deep(.admonition-note) { background-color: rgba(255, 255, 255, 0.08); }
html.dark .markdown-body :deep(.admonition-title) { color: #e5e9f2 !important; }

/* Preguntas frecuentes como acordeón */
.markdown-body :deep(.docs-faq) {
    margin: 8px 0;
    border: 1px solid #dfe2e5;
    border-radius: 8px;
    background: #fff;
    overflow: hidden;
}
.markdown-body :deep(.docs-faq summary) {
    position: relative;
    padding: 10px 40px 10px 14px;
    font-weight: 600;
    cursor: pointer;
    list-style: none;
    color: #1f2937;
}
.markdown-body :deep(.docs-faq summary::-webkit-details-marker) { display: none; }
.markdown-body :deep(.docs-faq summary::after) {
    content: '+';
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 1.2rem;
    font-weight: 400;
    color: var(--primary-color, #7c3aed);
}
.markdown-body :deep(.docs-faq[open] summary::after) { content: '\2212'; }
.markdown-body :deep(.docs-faq[open] summary) { border-bottom: 1px solid #dfe2e5; }
.markdown-body :deep(.docs-faq__answer) { padding: 10px 14px; }
.markdown-body :deep(.docs-faq__answer p) { margin: 0; }
html.dark .markdown-body :deep(.docs-faq) {
    background: rgba(255, 255, 255, 0.04);
    border-color: var(--borders-dark, #3a4258);
}
html.dark .markdown-body :deep(.docs-faq summary) { color: #e5e9f2 !important; }
html.dark .markdown-body :deep(.docs-faq[open] summary) { border-bottom-color: var(--borders-dark, #3a4258); }
</style>
