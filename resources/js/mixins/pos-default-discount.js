export default {
    data() {
        return { pos_default_discount_form: 'amount' };
    },
    methods: {
        configuredDefaultDiscount() {
            return this.configuration.default_discount_input_type || 'amount';
        },
        async savePosDefaultDiscount() {
            if (this.pos_default_discount_form === this.configuredDefaultDiscount()) return;
            const { data } = await this.$http.post('/configurations/document-totals-options', {
                default_discount_input_type: this.pos_default_discount_form,
            });
            if (!data.success || !data.options) throw new Error(data.message || 'No se pudo guardar el descuento por defecto.');
            const type = data.options.default_discount_input_type;
            this.$set(this.configuration, 'default_discount_input_type', type);
            this.$store.commit('setConfiguration', { ...this.config, default_discount_input_type: type });
            const payment = this.$refs.posPaymentForm || this.$refs.componentFastPaymentGarage;
            if (payment && !Number(payment.discount_amount)) {
                if ('is_discount_amount' in payment) payment.is_discount_amount = type !== 'percentage';
                if ('discount_type' in payment) payment.discount_type = type === 'percentage' ? '02' : '01';
            }
            return 'Descuento por defecto actualizado';
        },
    },
};
