const posDefaultDocument = {
  data() {
    return { pos_default_document_form: "80" };
  },
  methods: {
    configuredDefaultDocument() {
      if (this.configuration.default_document_type_03)
        return "03";
      if (this.configuration.default_document_type_80)
        return "80";
      return "01";
    },
    async savePosDefaultDocument() {
      if (this.pos_default_document_form === this.configuredDefaultDocument())
        return;
      const { data } = await this.$http.post("/configurations/pos-default-document", {
        document_type_id: this.pos_default_document_form
      });
      if (!data.success)
        throw new Error(data.message || "No se pudo guardar el comprobante por defecto.");
      this.$set(this.configuration, "default_document_type_03", data.default_document_type_03);
      this.$set(this.configuration, "default_document_type_80", data.default_document_type_80);
      if (this.applySavedDefaultDocument) {
        this.applySavedDefaultDocument();
      } else if (!this.form.items || !this.form.items.length) {
        this.form.document_type_id = this.resolveDefaultDocumentTypeId();
        this.form.series_id = null;
        if (this.ensureAvailableDocType)
          this.ensureAvailableDocType();
        if (this.$refs.componentFastPaymentGarage)
          this.$refs.componentFastPaymentGarage.filterSeries();
        this.setFormPosLocalStorage();
      }
      return data.message;
    }
  }
};
const posDefaultDiscount = {
  data() {
    return { pos_default_discount_form: "amount" };
  },
  methods: {
    configuredDefaultDiscount() {
      return this.configuration.default_discount_input_type || "amount";
    },
    async savePosDefaultDiscount() {
      if (this.pos_default_discount_form === this.configuredDefaultDiscount())
        return;
      const { data } = await this.$http.post("/configurations/document-totals-options", {
        default_discount_input_type: this.pos_default_discount_form
      });
      if (!data.success || !data.options)
        throw new Error(data.message || "No se pudo guardar el descuento por defecto.");
      const type = data.options.default_discount_input_type;
      this.$set(this.configuration, "default_discount_input_type", type);
      this.$store.commit("setConfiguration", { ...this.config, default_discount_input_type: type });
      const payment = this.$refs.posPaymentForm || this.$refs.componentFastPaymentGarage;
      if (payment && !Number(payment.discount_amount)) {
        if ("is_discount_amount" in payment)
          payment.is_discount_amount = type !== "percentage";
        if ("discount_type" in payment)
          payment.discount_type = type === "percentage" ? "02" : "01";
      }
      return "Descuento por defecto actualizado";
    }
  }
};
export {
  posDefaultDiscount as a,
  posDefaultDocument as p
};
