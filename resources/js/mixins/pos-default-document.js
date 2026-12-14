export default {
    data() {
        return { pos_default_document_form: '80' };
    },
    methods: {
        configuredDefaultDocument() {
            if (this.configuration.default_document_type_03) return '03';
            if (this.configuration.default_document_type_80) return '80';
            return '01';
        },
        async savePosDefaultDocument() {
            if (this.pos_default_document_form === this.configuredDefaultDocument()) return;
            const { data } = await this.$http.post('/configurations/pos-default-document', {
                document_type_id: this.pos_default_document_form,
            });
            if (!data.success) throw new Error(data.message || 'No se pudo guardar el comprobante por defecto.');
            this.$set(this.configuration, 'default_document_type_03', data.default_document_type_03);
            this.$set(this.configuration, 'default_document_type_80', data.default_document_type_80);
            if (this.applySavedDefaultDocument) {
                this.applySavedDefaultDocument();
            } else if (!this.form.items || !this.form.items.length) {
                this.form.document_type_id = this.resolveDefaultDocumentTypeId();
                this.form.series_id = null;
                if (this.ensureAvailableDocType) this.ensureAvailableDocType();
                if (this.$refs.componentFastPaymentGarage) this.$refs.componentFastPaymentGarage.filterSeries();
                this.setFormPosLocalStorage();
            }
            return data.message;
        },
    },
};
