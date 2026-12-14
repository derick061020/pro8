/**
 * El nombre se escribe una sola vez en el editor, al elegir el producto.
 * Lo que la persona teclea después se guarda tal cual.
 * No se vuelve a llamar setData por cada tecla: eso borra lo escrito.
 */
export const nameProductPdfEditor = {
    data() {
        return {
            namePdfWanted: null,
            namePdfLock: false,
        };
    },
    beforeDestroy() {
        this.namePdfToken = -1;
        clearTimeout(this._namePdfTimer);
    },
    methods: {
        escapePdfText(value) {
            return String(value)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
        },
        plainNamePdf(value) {
            return String(value || "")
                .replace(/<[^>]*>/g, " ")
                .replace(/&nbsp;/gi, " ")
                .replace(/&amp;/g, "&")
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/\s+/g, " ")
                .trim();
        },
        namePdfUsesItemDescription() {
            if (this.$options.computed && this.$options.computed.canAddDescriptionToDocumentItem) {
                return !!this.canAddDescriptionToDocumentItem;
            }

            const configuration = this.configuration || this.config;
            return !!(configuration && configuration.add_description_to_document_item);
        },
        fillNameProductPdf() {
            const item = this.form.item || {};

            if (this.namePdfUsesItemDescription()) {
                const name = item.description
                    ? `<p>${this.escapePdfText(item.description)}</p>`
                    : "";
                const description = item.name
                    ? `<p>${this.escapePdfText(item.name)}</p>`
                    : "";
                this.form.name_product_pdf = `${name}${description}` || item.name_product_pdf || "";
                return;
            }

            if (item.name_product_pdf && this.config && this.config.item_name_pdf_description) {
                this.form.name_product_pdf = item.name_product_pdf;
            }
        },
        applyNamePdfEditor() {
            this.namePdfWanted = this.form.name_product_pdf || "";
            this.namePdfLock = true;
            this.namePdfToken = (this.namePdfToken || 0) + 1;
            this.putNamePdf(this.namePdfToken, 0);
        },
        onNamePdfEditorReady() {
            if (this.namePdfWanted == null && !this.form.name_product_pdf) {
                return;
            }
            this.applyNamePdfEditor();
        },
        onNamePdfUserEdit() {},
        onNamePdfUserBlur() {},
        namePdfInstance() {
            const editor = this.$refs.namePdfEditor;
            return editor && editor.instance ? editor.instance : null;
        },
        putNamePdf(token, attempt) {
            clearTimeout(this._namePdfTimer);
            this._namePdfTimer = setTimeout(() => {
                if (token !== this.namePdfToken || this.showDialog === false) {
                    return;
                }

                const instance = this.namePdfInstance();
                if (!instance) {
                    if (attempt < 40) {
                        this.putNamePdf(token, attempt + 1);
                    } else {
                        this.namePdfLock = false;
                    }
                    return;
                }

                if (this.showDialogNewItem) {
                    this.namePdfLock = false;
                    return;
                }

                const wanted = this.namePdfWanted || "";
                try {
                    if (this.plainNamePdf(instance.getData()) === this.plainNamePdf(wanted)) {
                        this.namePdfLock = false;
                        return;
                    }

                    this.namePdfLock = true;
                    const pending = instance.setData(wanted);
                    const release = () => {
                        if (token === this.namePdfToken) {
                            this.namePdfLock = false;
                        }
                    };
                    if (pending && typeof pending.then === "function") {
                        pending.then(release, release);
                    } else {
                        release();
                    }
                } catch (e) {
                    this.namePdfLock = false;
                }
            }, attempt === 0 ? 0 : 40);
        },
        syncNameProductPdf() {
            this.namePdfLock = true;
            this.fillNameProductPdf();
            this.applyNamePdfEditor();
        },
        commitNameProductPdf() {
            try {
                const instance = this.namePdfInstance();
                if (!instance || typeof instance.getData !== "function") {
                    return;
                }

                this.namePdfToken = (this.namePdfToken || 0) + 1;
                clearTimeout(this._namePdfTimer);
                this.namePdfLock = false;
                const incoming = instance.getData();
                this.form.name_product_pdf = incoming;
                this.namePdfWanted = incoming;
            } catch (e) {
                this.namePdfLock = false;
            }
        },
        onNameProductPdfInput(value) {
            if (this.showDialogNewItem) {
                return;
            }

            const incoming = value == null ? "" : value;

            if (this.namePdfLock) {
                if (this.plainNamePdf(incoming) === this.plainNamePdf(this.namePdfWanted)) {
                    this.form.name_product_pdf = incoming;
                    this.namePdfWanted = incoming;
                    this.namePdfLock = false;
                }
                return;
            }

            this.form.name_product_pdf = incoming;
            this.namePdfWanted = incoming;
        },
    },
};
