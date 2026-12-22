import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const ClaimResultDialog_vue_vue_type_style_index_0_scoped_df8d4336_lang = "";
const _sfc_main$1 = {
  name: "ClaimResultDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    success: {
      type: Boolean,
      default: false
    },
    code: {
      type: String,
      default: ""
    },
    errorMsg: {
      type: String,
      default: "Ocurrió un error al registrar el reclamo. Inténtelo nuevamente."
    },
    pdfUrl: {
      type: String,
      default: ""
    },
    email: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      copied: false
    };
  },
  methods: {
    close() {
      this.$emit("update:visible", false);
      this.$emit("closed");
    },
    onOverlayClick() {
    },
    copyCode() {
      const write = () => {
        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 2e3);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(this.code).then(write).catch(() => this.fallbackCopy(write));
      } else {
        this.fallbackCopy(write);
      }
    },
    fallbackCopy(cb) {
      const el = document.createElement("textarea");
      el.value = this.code;
      el.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        cb && cb();
      } catch {
        this.$message && this.$message.error("No se pudo copiar automáticamente");
      }
      document.body.removeChild(el);
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("transition", { attrs: { "name": "crd-fade" } }, [_vm.visible ? _c("div", { staticClass: "crd-overlay", on: { "mousedown": function($event) {
    if ($event.target !== $event.currentTarget)
      return null;
    return _vm.onOverlayClick.apply(null, arguments);
  } } }, [_c("div", { staticClass: "crd-dialog", attrs: { "role": "dialog", "aria-modal": "true" } }, [_c("button", { staticClass: "crd-close", attrs: { "aria-label": "Cerrar" }, on: { "click": _vm.close } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "18", "y1": "6", "x2": "6", "y2": "18" } }), _c("line", { attrs: { "x1": "6", "y1": "6", "x2": "18", "y2": "18" } })])]), _vm.success ? [_c("div", { staticClass: "crd-icon-wrap crd-icon-wrap--success" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "28", "height": "28", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })])]), _c("h3", { staticClass: "crd-title" }, [_vm._v("¡Reclamo registrado!")]), _c("p", { staticClass: "crd-subtitle" }, [_vm._v("Su código de seguimiento es:")]), _c("div", { staticClass: "crd-code-box" }, [_c("span", { staticClass: "crd-code-text" }, [_vm._v(_vm._s(_vm.code))]), _c("button", { staticClass: "crd-copy-btn", class: { "crd-copy-btn--copied": _vm.copied }, on: { "click": _vm.copyCode } }, [!_vm.copied ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "9", "y": "9", "width": "13", "height": "13", "rx": "2", "ry": "2" } }), _c("path", { attrs: { "d": "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" } })]) : _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })]), _vm._v(" " + _vm._s(_vm.copied ? "Copiado" : "Copiar") + " ")])]), _c("p", { staticClass: "crd-note" }, [_vm._v(" Guarde este código para consultar el estado de su reclamo."), _c("br"), _vm._v(" El plazo máximo de respuesta es de "), _c("strong", [_vm._v("15 días hábiles")]), _vm._v(". ")]), _vm.email ? _c("p", { staticClass: "crd-note", staticStyle: { "margin-top": "8px" } }, [_vm._v(" Enviaremos una copia de su reclamo a "), _c("strong", [_vm._v(_vm._s(_vm.email))]), _vm._v(". Si no la recibe, descargue la constancia desde esta pantalla. ")]) : _vm._e()] : [_c("div", { staticClass: "crd-icon-wrap crd-icon-wrap--error" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "28", "height": "28", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "18", "y1": "6", "x2": "6", "y2": "18" } }), _c("line", { attrs: { "x1": "6", "y1": "6", "x2": "18", "y2": "18" } })])]), _c("h3", { staticClass: "crd-title" }, [_vm._v("No se pudo registrar")]), _c("p", { staticClass: "crd-error-msg" }, [_vm._v(_vm._s(_vm.errorMsg))])], _c("div", { staticClass: "crd-footer" }, [_vm.success && _vm.pdfUrl ? _c("a", { staticClass: "crd-pdf-btn", attrs: { "href": _vm.pdfUrl, "target": "_blank", "rel": "noopener noreferrer" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" } }), _c("polyline", { attrs: { "points": "7 10 12 15 17 10" } }), _c("line", { attrs: { "x1": "12", "y1": "15", "x2": "12", "y2": "3" } })]), _vm._v(" Descargar constancia (PDF) ")]) : _vm._e(), _c("button", { staticClass: "crd-btn-primary", on: { "click": _vm.close } }, [_vm._v(" " + _vm._s(_vm.success ? "Aceptar" : "Cerrar") + " ")])])], 2)]) : _vm._e()]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "df8d4336",
  null,
  null
);
const ClaimResultDialog = __component__$1.exports;
const claim_form_vue_vue_type_style_index_0_scoped_11c75940_lang = "";
const GUARDIAN_FIELDS = [
  "guardian_type",
  "guardian_identity_document_type",
  "guardian_document_number",
  "guardian_name",
  "guardian_email",
  "guardian_phone",
  "guardian_address"
];
function hexToOklch(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const toLinear = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b);
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bv = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const H = (Math.atan2(bv, a) * 180 / Math.PI % 360 + 360) % 360;
  return { l: +L.toFixed(4), c: +Math.sqrt(a * a + bv * bv).toFixed(4), h: +H.toFixed(2) };
}
const _sfc_main = {
  components: { ClaimResultDialog },
  props: {
    // Modo embebido para el widget (iframe en sitio externo)
    embedded: {
      type: Boolean,
      default: false
    },
    // Slug del tenant — requerido cuando embedded = true
    tenantSlug: {
      type: String,
      default: ""
    },
    primaryColor: {
      type: String,
      default: ""
    },
    colorL: { type: [Number, String], default: null },
    colorC: { type: [Number, String], default: null },
    colorH: { type: [Number, String], default: null },
    // Mostrar u ocultar los datos de la empresa en el encabezado
    showCompany: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      currentStep: 1,
      submitting: false,
      showClaimDetails: false,
      showPrevCodeForm: false,
      showPrevCodeSection: true,
      // Control del modal de resultado
      showResultDialog: false,
      resultSuccess: false,
      submittedCode: "",
      resultErrorMsg: "",
      resultPdfUrl: "",
      resultEmail: "",
      lookingUp: false,
      // Número de documento del reclamante: la consulta lo exige junto al código
      lookupDocument: "",
      previousClaim: null,
      fileList: [],
      attachmentFiles: [],
      // Tablas auxiliares
      tables: {
        identity_document_types: [],
        claim_channels: [],
        locations: [],
        company: null
      },
      // Datos del formulario (todos los pasos)
      form: {
        previous_code: "",
        // Paso 1
        identity_document_type: "",
        identity_document_number: "",
        name: "",
        email: "",
        phone: "",
        location_cascade: [],
        address: "",
        is_minor: false,
        guardian_type: "",
        guardian_identity_document_type: "",
        guardian_name: "",
        guardian_document_number: "",
        guardian_address: "",
        guardian_phone: "",
        guardian_email: "",
        // Paso 2
        asset_type: "",
        asset_description: "",
        asset_date: "",
        has_receipt: false,
        receipt_amount: "",
        receipt_currency: "PEN",
        receipt_document_type: "03",
        receipt_series: "",
        receipt_number: "",
        // Paso 3
        claim_type: "",
        detail: "",
        expected_result: "",
        channel: "",
        terms_accepted: false
      },
      // Reglas de validación por paso
      rulesStep1: {
        identity_document_type: [{ required: true, message: "Seleccione un tipo de documento", trigger: "change" }],
        identity_document_number: [{ required: true, message: "Ingrese el número de documento", trigger: "blur" }],
        name: [{ required: true, message: "Ingrese su nombre completo", trigger: "blur" }],
        email: [
          { required: true, message: "Ingrese su email", trigger: "blur" },
          { type: "email", message: "Formato de email inválido", trigger: "blur" }
        ],
        guardian_type: [{ required: true, validator: this.requiredIfMinor("Seleccione el vínculo"), trigger: "change" }],
        guardian_name: [{ required: true, validator: this.requiredIfMinor("Ingrese el nombre del padre, madre o representante"), trigger: "blur" }],
        guardian_identity_document_type: [{ required: true, validator: this.requiredIfMinor("Seleccione un tipo de documento"), trigger: "change" }],
        guardian_document_number: [{ required: true, validator: this.requiredIfMinor("Ingrese el número de documento"), trigger: "blur" }],
        guardian_email: [
          { required: true, validator: this.requiredIfMinor("Ingrese el correo electrónico"), trigger: "blur" },
          { type: "email", message: "Formato de email inválido", trigger: "blur" }
        ],
        guardian_phone: [{ required: true, validator: this.requiredIfMinor("Ingrese el teléfono"), trigger: "blur" }],
        guardian_address: [{ required: true, validator: this.requiredIfMinor("Ingrese el domicilio"), trigger: "blur" }]
      },
      rulesStep2: {
        asset_type: [{ required: true, message: "Seleccione el tipo de bien", trigger: "change" }],
        asset_date: [{ required: true, message: "Seleccione la fecha", trigger: "change" }],
        asset_description: [{ required: true, message: "Describa el bien o servicio", trigger: "blur" }],
        receipt_amount: [{ required: true, message: "Ingrese el monto reclamado", trigger: "blur" }]
      },
      rulesStep3: {
        claim_type: [{ required: true, message: "Seleccione el tipo de registro", trigger: "change" }],
        detail: [{ required: true, message: "Describa su queja o reclamo", trigger: "blur" }],
        expected_result: [{ required: true, message: "Indique el resultado esperado", trigger: "blur" }],
        terms_accepted: [
          {
            validator: (rule, value, callback) => {
              if (!value)
                callback(new Error("Debe aceptar la declaración"));
              else
                callback();
            },
            trigger: "change"
          }
        ]
      }
    };
  },
  computed: {
    selectedChannelInfo() {
      if (!this.form.channel)
        return null;
      const ch = this.tables.claim_channels.find((c) => c.name === this.form.channel);
      if (!ch)
        return null;
      const parts = [ch.address, ch.telephone, ch.email].filter(Boolean);
      if (parts.length)
        return parts.join(" · ");
      return ch.description || null;
    },
    // Determina la URL base de los endpoints según el modo (widget o panel)
    baseUrl() {
      return this.embedded ? "" : "";
    },
    // Calcula el índice activo del stepper según si el paso 0 está visible
    activeStep() {
      return this.previousClaim ? this.currentStep : this.currentStep - 1;
    },
    // Extrae el district_id final de la cascada de ubicación
    districtId() {
      return this.form.location_cascade && this.form.location_cascade.length === 3 ? this.form.location_cascade[2] : null;
    }
  },
  mounted() {
    let l = this.colorL, c = this.colorC, h = this.colorH;
    if (l === null && this.primaryColor && /^#[0-9A-Fa-f]{6}$/.test(this.primaryColor)) {
      const ok = hexToOklch(this.primaryColor);
      l = ok.l;
      c = ok.c;
      h = ok.h;
    }
    if (l !== null && c !== null && h !== null) {
      this.$el.style.setProperty("--base-l", l);
      this.$el.style.setProperty("--base-c", c);
      this.$el.style.setProperty("--base-h", h);
    }
  },
  created() {
    this.loadTables();
  },
  methods: {
    // Carga los datos auxiliares desde el endpoint correspondiente
    loadTables() {
      if (this.embedded && this.tenantSlug) {
        const remoteBase = window.location.protocol + "//" + this.tenantSlug;
        this.$http.get(remoteBase + "/claims/remote/tables/" + encodeURIComponent(this.tenantSlug)).then((response) => {
          this.tables = response.data;
        });
      } else if (!this.embedded) {
        this.$http.get("/claims/tables").then((response) => {
          this.tables = response.data;
        });
      }
    },
    // Verifica el código de reclamo previo en el backend
    lookupPreviousCode() {
      const code = (this.form.previous_code || "").trim();
      if (!code) {
        this.previousClaim = null;
        return;
      }
      const documentNumber = (this.lookupDocument || "").trim();
      if (!documentNumber) {
        this.$message.warning("Ingrese el número de documento con el que registró el reclamo");
        return;
      }
      this.lookingUp = true;
      this.$http.get(`/claims/lookup/${encodeURIComponent(code)}`, { params: { document: documentNumber } }).then((response) => {
        this.previousClaim = response.data;
        const d = response.data;
        if (d.identity_document_type)
          this.form.identity_document_type = d.identity_document_type;
        if (d.identity_document_number)
          this.form.identity_document_number = d.identity_document_number;
        if (d.name)
          this.form.name = d.name;
        if (d.email)
          this.form.email = d.email;
        if (d.phone)
          this.form.phone = d.phone;
        if (d.address)
          this.form.address = d.address;
        this.form.is_minor = !!d.is_minor;
        if (d.is_minor) {
          GUARDIAN_FIELDS.forEach((key) => {
            this.form[key] = d[key] || "";
          });
        }
        if (d.district_id) {
          const distStr = String(d.district_id);
          this.form.location_cascade = [
            distStr.substring(0, 2),
            distStr.substring(0, 4),
            distStr
          ];
        }
        if (d.is_closed) {
          if (d.asset_type)
            this.form.asset_type = d.asset_type;
          if (d.asset_description)
            this.form.asset_description = d.asset_description;
          if (d.asset_date)
            this.form.asset_date = d.asset_date;
          this.form.has_receipt = !!d.has_receipt;
          if (d.has_receipt) {
            if (d.receipt_amount)
              this.form.receipt_amount = d.receipt_amount;
            if (d.receipt_currency)
              this.form.receipt_currency = d.receipt_currency;
            if (d.receipt_series)
              this.form.receipt_series = d.receipt_series;
            if (d.receipt_number)
              this.form.receipt_number = d.receipt_number;
          }
          if (d.claim_type)
            this.form.claim_type = d.claim_type;
          if (d.channel)
            this.form.channel = d.channel;
          this.currentStep = 0;
        } else {
          this.currentStep = 0;
        }
      }).catch((error) => {
        this.previousClaim = null;
        if (this.currentStep === 0)
          this.currentStep = 1;
        const status = error && error.response ? error.response.status : null;
        this.$message.warning(status === 429 ? "Demasiados intentos. Espere un minuto y vuelva a intentarlo." : "El código y el número de documento no coinciden con ningún reclamo");
      }).finally(() => {
        this.lookingUp = false;
      });
    },
    goNext() {
      if (this.currentStep === 0 && this.previousClaim && this.previousClaim.is_closed) {
        this.currentStep = 3;
        return;
      }
      this.currentStep++;
    },
    goPrev() {
      const minStep = this.previousClaim ? 0 : 1;
      if (this.previousClaim && this.previousClaim.is_closed && this.currentStep === 3) {
        this.currentStep = 0;
        return;
      }
      if (this.currentStep > minStep)
        this.currentStep--;
    },
    // Reinicia completamente el formulario (borra código previo, previous claim y todos los campos)
    clearForm() {
      this.previousClaim = null;
      this.lookingUp = false;
      this.fileList = [];
      this.attachmentFiles = [];
      this.currentStep = 1;
      this.form = {
        previous_code: "",
        identity_document_type: "",
        identity_document_number: "",
        name: "",
        email: "",
        phone: "",
        location_cascade: [],
        address: "",
        is_minor: false,
        guardian_type: "",
        guardian_identity_document_type: "",
        guardian_name: "",
        guardian_document_number: "",
        guardian_address: "",
        guardian_phone: "",
        guardian_email: "",
        asset_type: "",
        asset_description: "",
        asset_date: "",
        has_receipt: false,
        receipt_amount: "",
        receipt_currency: "PEN",
        receipt_document_type: "03",
        receipt_series: "",
        receipt_number: "",
        claim_type: "",
        detail: "",
        expected_result: "",
        channel: "",
        terms_accepted: false
      };
      if (this.$refs.uploader)
        this.$refs.uploader.clearFiles();
      if (this.$refs.formStep1)
        this.$refs.formStep1.clearValidate();
      if (this.$refs.formStep2)
        this.$refs.formStep2.clearValidate();
      if (this.$refs.formStep3)
        this.$refs.formStep3.clearValidate();
    },
    requiredIfMinor(message) {
      return (rule, value, callback) => {
        if (this.form.is_minor && !String(value || "").trim())
          callback(new Error(message));
        else
          callback();
      };
    },
    // Valida el formulario del paso actual antes de avanzar
    validateAndNext(refName) {
      this.$refs[refName].validate((valid) => {
        if (valid)
          this.currentStep++;
      });
    },
    onFileChange(file, fileList) {
      if (file.size > 1024 * 1024) {
        this.$message.error(`"${file.name}" supera 1 MB`);
        const idx = fileList.findIndex((f) => f.uid === file.uid);
        if (idx !== -1)
          fileList.splice(idx, 1);
      }
      this.attachmentFiles = fileList.map((f) => f.raw).filter(Boolean);
    },
    onFileRemove(file, fileList) {
      this.attachmentFiles = fileList.map((f) => f.raw).filter(Boolean);
    },
    // Construye FormData y envía el reclamo al backend
    submit() {
      this.$refs.formStep3.validate((valid) => {
        if (!valid)
          return;
        this.submitting = true;
        const fd = this.buildFormData();
        const url = this.embedded ? window.location.protocol + "//" + this.tenantSlug + "/api/claims/remote/store" : "/claims/store";
        this.$http.post(url, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        }).then((response) => {
          if (response.data.success) {
            this.submittedCode = response.data.code;
            this.resultPdfUrl = response.data.pdf_url || "";
            this.resultEmail = response.data.email || "";
            this.resultSuccess = true;
            this.showResultDialog = true;
          }
        }).catch((error) => {
          if (error.response && error.response.data && error.response.data.errors) {
            const firstError = Object.values(error.response.data.errors)[0];
            this.resultErrorMsg = firstError[0] || "Error al enviar el reclamo";
          } else {
            this.resultErrorMsg = "Ocurrió un error al registrar el reclamo. Inténtelo nuevamente.";
          }
          this.resultSuccess = false;
          this.showResultDialog = true;
        }).finally(() => {
          this.submitting = false;
        });
      });
    },
    // Construye el FormData con todos los campos del formulario
    buildFormData() {
      const fd = new FormData();
      if (this.embedded && this.tenantSlug) {
        fd.append("tenant_slug", this.tenantSlug);
      }
      if (this.form.previous_code) {
        fd.append("previous_code", this.form.previous_code);
      }
      fd.append("identity_document_type", this.form.identity_document_type);
      fd.append("identity_document_number", this.form.identity_document_number);
      fd.append("name", this.form.name);
      fd.append("email", this.form.email);
      if (this.form.phone)
        fd.append("phone", this.form.phone);
      if (this.districtId)
        fd.append("district_id", this.districtId);
      if (this.form.address)
        fd.append("address", this.form.address);
      fd.append("is_minor", this.form.is_minor ? "1" : "0");
      if (this.form.is_minor) {
        GUARDIAN_FIELDS.forEach((key) => fd.append(key, this.form[key]));
      }
      fd.append("asset_type", this.form.asset_type);
      fd.append("asset_description", this.form.asset_description);
      fd.append("asset_date", this.form.asset_date);
      fd.append("has_receipt", this.form.has_receipt ? "1" : "0");
      if (this.form.has_receipt) {
        fd.append("receipt_amount", this.form.receipt_amount);
        fd.append("receipt_currency", this.form.receipt_currency);
        fd.append("receipt_document_type", this.form.receipt_document_type);
        if (this.form.receipt_series)
          fd.append("receipt_series", this.form.receipt_series);
        if (this.form.receipt_number)
          fd.append("receipt_number", this.form.receipt_number);
      }
      fd.append("claim_type", this.form.claim_type);
      fd.append("detail", this.form.detail);
      fd.append("expected_result", this.form.expected_result);
      if (this.form.channel)
        fd.append("channel", this.form.channel);
      fd.append("terms_accepted", "1");
      this.attachmentFiles.slice(0, 5).forEach((file, i) => {
        fd.append(`attachments[${i}]`, file);
      });
      return fd;
    },
    // Copia el código de seguimiento al portapapeles
    copyCode() {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(this.submittedCode).then(() => {
          this.$message.success("Código copiado");
        }).catch(() => this.fallbackCopyCode());
      } else {
        this.fallbackCopyCode();
      }
    },
    fallbackCopyCode() {
      const el = document.createElement("textarea");
      el.value = this.submittedCode;
      el.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        this.$message.success("Código copiado");
      } catch {
        this.$message.error("No se pudo copiar automáticamente");
      }
      document.body.removeChild(el);
    },
    // Genera un slug CSS a partir del nombre del estado
    statusSlug(description) {
      if (!description)
        return "";
      return description.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    },
    // Estilos inline derivados del color del estado
    statusAlertStyle(color) {
      if (!color)
        return {};
      return {
        borderColor: color,
        backgroundColor: color + "22",
        color
      };
    },
    // Enmascarar email: car****@gmail.com
    maskEmail(email) {
      if (!email)
        return "";
      const [local, domain] = String(email).split("@");
      if (!domain)
        return email;
      const visible = local.length > 3 ? local.substring(0, 3) : local.substring(0, 1);
      return `${visible}****@${domain}`;
    },
    // Obtener nombre de archivo desde una URL
    getFilenameFromUrl(url) {
      try {
        const parts = String(url).split("/");
        const last = parts[parts.length - 1] || "";
        return decodeURIComponent(last.split("?")[0] || "archivo");
      } catch {
        return "archivo";
      }
    },
    // Forzar descarga del recurso (genera un enlace y dispara click)
    downloadUrl(url) {
      try {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.download = this.getFilenameFromUrl(url) || "";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (e) {
        window.open(url, "_blank");
      }
    },
    // Reinicia el formulario para registrar otro reclamo
    reset() {
      this.showResultDialog = false;
      this.resultSuccess = false;
      this.submittedCode = "";
      this.resultErrorMsg = "";
      this.currentStep = 1;
      this.previousClaim = null;
      this.fileList = [];
      this.attachmentFiles = [];
      this.form = {
        previous_code: "",
        identity_document_type: "",
        identity_document_number: "",
        name: "",
        email: "",
        phone: "",
        location_cascade: [],
        address: "",
        is_minor: false,
        guardian_type: "",
        guardian_identity_document_type: "",
        guardian_name: "",
        guardian_document_number: "",
        guardian_address: "",
        guardian_phone: "",
        guardian_email: "",
        asset_type: "",
        asset_description: "",
        asset_date: "",
        has_receipt: false,
        receipt_amount: "",
        receipt_currency: "PEN",
        receipt_document_type: "03",
        receipt_series: "",
        receipt_number: "",
        claim_type: "",
        detail: "",
        expected_result: "",
        channel: "",
        terms_accepted: false
      };
      if (this.$refs.formStep1)
        this.$refs.formStep1.clearValidate();
      if (this.$refs.formStep2)
        this.$refs.formStep2.clearValidate();
      if (this.$refs.formStep3)
        this.$refs.formStep3.clearValidate();
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "cf-wrapper", class: { "cf-embedded": _vm.embedded } }, [_c("div", { staticClass: "cf-header" }, [_vm.showCompany && _vm.tables.company && _vm.tables.company.logo ? _c("div", { staticClass: "cf-header-icon" }, [_c("img", { staticStyle: { "width": "148px", "height": "148px", "object-fit": "contain" }, attrs: { "src": _vm.tables.company.logo, "alt": _vm.tables.company.trade_name || _vm.tables.company.name } })]) : _c("div", { staticClass: "cf-header-icon" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "96", "height": "96", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12" } }), _c("path", { attrs: { "d": "M19 16h-12a2 2 0 0 0 -2 2" } }), _c("path", { attrs: { "d": "M9 8h6" } })])]), _vm.showCompany && _vm.tables.company ? [_c("p", { staticClass: "cf-subtitle", staticStyle: { "margin-bottom": "16px" } }, [_vm.tables.company.name ? _c("span", [_vm._v(_vm._s(_vm.tables.company.name))]) : _vm._e(), _vm.tables.company.name && _vm.tables.company.ruc ? _c("span", { staticStyle: { "margin": "0 5px" } }, [_vm._v("·")]) : _vm._e(), _vm.tables.company.ruc ? _c("span", [_vm._v("RUC " + _vm._s(_vm.tables.company.ruc))]) : _vm._e()])] : _vm._e(), _c("h3", { staticClass: "cf-title" }, [_vm._v("Libro de Reclamaciones")]), _c("p", { staticClass: "cf-subtitle" }, [_vm._v(" Conforme a lo establecido en el Código de Protección y Defensa del Consumidor (Ley N° 29571), usted tiene derecho a presentar su queja o reclamo. ")])], 2), _vm.showPrevCodeSection ? _c("div", { staticClass: "cf-prev-code-card" }, [_c("p", { staticClass: "cf-prev-code-hint", staticStyle: { "cursor": "pointer", "user-select": "none", "display": "flex", "align-items": "center", "justify-content": "space-between", "margin": "0" }, on: { "click": function($event) {
    _vm.showPrevCodeForm = !_vm.showPrevCodeForm;
  } } }, [_c("span", [_vm._v("¿Ya presentó un reclamo? Consulte su estado aquí")]), _c("svg", { style: _vm.showPrevCodeForm ? "transform:rotate(180deg)" : "", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "6 9 12 15 18 9" } })])]), _vm.showPrevCodeForm ? _c("div", { staticClass: "cf-inline", staticStyle: { "margin-top": "12px" } }, [_c("el-input", { attrs: { "placeholder": "Código (ej: K7MXR)", "size": "small", "disabled": _vm.lookingUp }, model: { value: _vm.form.previous_code, callback: function($$v) {
    _vm.$set(_vm.form, "previous_code", $$v);
  }, expression: "form.previous_code" } }), _c("el-input", { attrs: { "placeholder": "N° de documento del reclamante", "size": "small", "disabled": _vm.lookingUp }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.lookupPreviousCode.apply(null, arguments);
  } }, model: { value: _vm.lookupDocument, callback: function($$v) {
    _vm.lookupDocument = $$v;
  }, expression: "lookupDocument" } }), _c("button", { staticClass: "cf-btn cf-btn-primary", attrs: { "disabled": _vm.lookingUp }, on: { "click": _vm.lookupPreviousCode } }, [_vm.lookingUp ? _c("span", { staticClass: "cf-spinner" }) : _c("span", [_vm._v("Verificar")])]), _c("button", { staticClass: "cf-btn cf-btn-outline", attrs: { "disabled": _vm.lookingUp }, on: { "click": _vm.clearForm } }, [_vm._v("Limpiar")])], 1) : _vm._e()]) : _vm._e(), !_vm.showPrevCodeForm ? _c("div", { staticClass: "cf-stepper" }, [_vm.previousClaim ? [_c("div", { staticClass: "cf-step-item", class: { active: _vm.activeStep === 0, done: _vm.activeStep > 0 } }, [_c("div", { staticClass: "cf-step-circle" }, [_vm.activeStep > 0 ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })]) : _c("span", [_vm._v("1")])]), _c("span", { staticClass: "cf-step-label" }, [_vm._v("Reclamo previo")])]), _c("div", { staticClass: "cf-step-connector", class: { done: _vm.activeStep > 0 } })] : _vm._e(), _c("div", { staticClass: "cf-step-item", class: { active: _vm.activeStep === (_vm.previousClaim ? 1 : 0), done: _vm.activeStep > (_vm.previousClaim ? 1 : 0) } }, [_c("div", { staticClass: "cf-step-circle" }, [_vm.activeStep > (_vm.previousClaim ? 1 : 0) ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })]) : _c("span", [_vm._v(_vm._s(_vm.previousClaim ? 2 : 1))])]), _c("span", { staticClass: "cf-step-label" }, [_vm._v("Datos")])]), _c("div", { staticClass: "cf-step-connector", class: { done: _vm.activeStep > (_vm.previousClaim ? 1 : 0) } }), _c("div", { staticClass: "cf-step-item", class: { active: _vm.activeStep === (_vm.previousClaim ? 2 : 1), done: _vm.activeStep > (_vm.previousClaim ? 2 : 1) } }, [_c("div", { staticClass: "cf-step-circle" }, [_vm.activeStep > (_vm.previousClaim ? 2 : 1) ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })]) : _c("span", [_vm._v(_vm._s(_vm.previousClaim ? 3 : 2))])]), _c("span", { staticClass: "cf-step-label" }, [_vm._v("Bien")])]), _c("div", { staticClass: "cf-step-connector", class: { done: _vm.activeStep > (_vm.previousClaim ? 2 : 1) } }), _c("div", { staticClass: "cf-step-item", class: { active: _vm.activeStep === (_vm.previousClaim ? 3 : 2), done: _vm.activeStep > (_vm.previousClaim ? 3 : 2) } }, [_c("div", { staticClass: "cf-step-circle" }, [_vm.activeStep > (_vm.previousClaim ? 3 : 2) ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })]) : _c("span", [_vm._v(_vm._s(_vm.previousClaim ? 4 : 3))])]), _c("span", { staticClass: "cf-step-label" }, [_vm._v("Detalle")])])], 2) : _vm._e(), _vm.currentStep === 0 ? _c("div", { staticClass: "cf-step-content" }, [_vm.previousClaim ? _c("div", { staticClass: "cf-prev-result" }, [_c("div", { staticClass: "cf-alert", class: [
    _vm.previousClaim.is_closed ? "cf-alert--closed" : "cf-alert--open",
    _vm.previousClaim.status ? "cf-alert--" + _vm.statusSlug(_vm.previousClaim.status.description) : ""
  ], style: _vm.previousClaim.status && _vm.previousClaim.status.color ? _vm.statusAlertStyle(_vm.previousClaim.status.color) : {} }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "12", "cy": "12", "r": "10" } }), _c("line", { attrs: { "x1": "12", "y1": "8", "x2": "12", "y2": "12" } }), _c("line", { attrs: { "x1": "12", "y1": "16", "x2": "12.01", "y2": "16" } })]), _c("div", [_c("div", [_vm._v("Reclamo "), _c("strong", [_vm._v(_vm._s(_vm.previousClaim.code))]), _vm._v(" — Estado: "), _c("strong", [_vm._v(_vm._s(_vm.previousClaim.status ? _vm.previousClaim.status.description : "Sin estado"))])]), _c("div", { staticStyle: { "font-size": "12px", "margin-top": "3px", "opacity": ".85" } }, [_vm.previousClaim.is_closed ? _c("span", [_vm._v("Reclamo cerrado y resuelto. Puede vincular un nuevo reclamo a continuación.")]) : _c("span", [_vm._v("Su reclamo está en proceso de atención. Puede realizar seguimiento con el código indicado.")])])])]), _vm.previousClaim.is_closed ? _c("div", { staticClass: "cf-resolution-box", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-resolution-label" }, [_vm._v("Resolución de la empresa")]), _vm.previousClaim.resolution ? _c("div", { staticClass: "cf-resolution-text", staticStyle: { "white-space": "pre-wrap" } }, [_vm._v(_vm._s(_vm.previousClaim.resolution))]) : _c("p", { staticClass: "cf-resolution-text" }, [_vm._v("Sin resolución registrada.")])]) : _vm._e(), _vm.previousClaim.response_attachments && _vm.previousClaim.response_attachments.length ? _c("div", { staticClass: "cf-receipt-section", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-receipt-section-title" }, [_vm._v("Archivos adjuntos por la empresa")]), _c("ul", { staticClass: "cf-file-list" }, _vm._l(_vm.previousClaim.response_attachments, function(url, idx) {
    return _c("li", { key: "resp-" + idx }, [_c("a", { attrs: { "href": url, "title": _vm.getFilenameFromUrl(url), "rel": "noopener noreferrer" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadUrl(url);
    } } }, [_vm._v(_vm._s(_vm.getFilenameFromUrl(url)))])]);
  }), 0)]) : _vm._e(), _c("div", { staticStyle: { "margin-top": "12px", "text-align": "center" } }, [_c("button", { staticClass: "cf-btn cf-btn-link", staticStyle: { "font-size": "13px" }, on: { "click": function($event) {
    _vm.showClaimDetails = !_vm.showClaimDetails;
  } } }, [_vm._v(" " + _vm._s(_vm.showClaimDetails ? "Ocultar detalles" : "Ver todos los detalles del reclamo") + " ")])]), _vm.showClaimDetails ? _c("div", [_c("div", { staticClass: "cf-prev-summary" }, [_vm.previousClaim.name ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Nombre")]), _c("span", [_vm._v(_vm._s(_vm.previousClaim.name))])]) : _vm._e(), _vm.previousClaim.email ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Email")]), _c("span", [_vm._v(_vm._s(_vm.maskEmail(_vm.previousClaim.email)))])]) : _vm._e(), _vm.previousClaim.phone ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Teléfono")]), _c("span", [_vm._v(_vm._s(_vm.previousClaim.phone))])]) : _vm._e(), _vm.previousClaim.claim_type ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Tipo")]), _c("span", [_vm._v(_vm._s(_vm.previousClaim.claim_type === "queja" ? "Queja" : "Reclamo"))])]) : _vm._e(), _vm.previousClaim.channel ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Canal")]), _c("span", [_vm._v(_vm._s(_vm.previousClaim.channel))])]) : _vm._e()]), _vm.previousClaim.asset_type || _vm.previousClaim.asset_description ? _c("div", { staticClass: "cf-info-block", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-info-block-title" }, [_vm._v("Bien o servicio reclamado")]), _vm.previousClaim.asset_type ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Tipo")]), _c("span", [_vm._v(_vm._s(_vm.previousClaim.asset_type === "producto" ? "Producto" : "Servicio"))])]) : _vm._e(), _vm.previousClaim.asset_description ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Descripción")]), _c("span", { staticStyle: { "white-space": "pre-wrap" } }, [_vm._v(_vm._s(_vm.previousClaim.asset_description))])]) : _vm._e()]) : _vm._e(), _vm.previousClaim.detail || _vm.previousClaim.expected_result ? _c("div", { staticClass: "cf-info-block", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-info-block-title" }, [_vm._v("Detalle del reclamo")]), _vm.previousClaim.detail ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Detalle")]), _c("span", { staticStyle: { "white-space": "pre-wrap" } }, [_vm._v(_vm._s(_vm.previousClaim.detail))])]) : _vm._e(), _vm.previousClaim.expected_result ? _c("div", { staticClass: "cf-summary-row" }, [_c("span", { staticClass: "cf-summary-label" }, [_vm._v("Pedido")]), _c("span", { staticStyle: { "white-space": "pre-wrap" } }, [_vm._v(_vm._s(_vm.previousClaim.expected_result))])]) : _vm._e()]) : _vm._e(), _vm.previousClaim.attachments && _vm.previousClaim.attachments.length ? _c("div", { staticClass: "cf-receipt-section", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-receipt-section-title" }, [_vm._v("Archivos adjuntos del reclamante")]), _c("ul", { staticClass: "cf-file-list" }, _vm._l(_vm.previousClaim.attachments, function(url, idx) {
    return _c("li", { key: "att-" + idx }, [_c("a", { attrs: { "href": url, "title": _vm.getFilenameFromUrl(url), "rel": "noopener noreferrer" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadUrl(url);
    } } }, [_vm._v(_vm._s(_vm.getFilenameFromUrl(url)))])]);
  }), 0)]) : _vm._e(), _vm.previousClaim.pdf_url ? _c("div", { staticClass: "cf-receipt-section", staticStyle: { "margin-top": "12px" } }, [_c("p", { staticClass: "cf-receipt-section-title" }, [_vm._v("Constancia (PDF)")]), _c("ul", { staticClass: "cf-file-list" }, [_c("li", [_c("a", { attrs: { "href": _vm.previousClaim.pdf_url, "title": _vm.getFilenameFromUrl(_vm.previousClaim.pdf_url), "rel": "noopener noreferrer" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.downloadUrl(_vm.previousClaim.pdf_url);
  } } }, [_vm._v(_vm._s(_vm.getFilenameFromUrl(_vm.previousClaim.pdf_url)))])])])]) : _vm._e(), !_vm.previousClaim.is_closed ? _c("div") : _vm._e()]) : _vm._e()]) : _vm._e(), _vm.previousClaim && _vm.previousClaim.is_closed ? _c("div", { staticClass: "cf-step-actions" }, [_c("p", { staticStyle: { "text-align": "right" } }, [_c("small", [_vm._v("¿La resolución no responde a tu reclamo? Puedes enviarnos tu respuesta y revisaremos el caso nuevamente.")]), _c("button", { staticClass: "cf-btn cf-btn-link", on: { "click": function($event) {
    _vm.showPrevCodeSection = false;
    _vm.showPrevCodeForm = false;
    _vm.goNext();
  } } }, [_vm._v("Enviar respuesta ")])])]) : _vm._e()]) : _vm._e(), !_vm.showPrevCodeForm && _vm.currentStep === 1 ? _c("div", { staticClass: "cf-step-content" }, [_c("p", { staticClass: "cf-section-title" }, [_vm._v("Datos del reclamante")]), _c("el-form", { ref: "formStep1", attrs: { "model": _vm.form, "rules": _vm.rulesStep1, "label-position": "top", "size": "small" } }, [_c("el-row", { attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Tipo de documento", "prop": "identity_document_type" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.identity_document_type, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_type", $$v);
  }, expression: "form.identity_document_type" } }, _vm._l(_vm.tables.identity_document_types, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.description, "value": item.id } });
  }), 1)], 1)], 1), _c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Número de documento", "prop": "identity_document_number" } }, [_c("el-input", { attrs: { "placeholder": "12345678" }, model: { value: _vm.form.identity_document_number, callback: function($$v) {
    _vm.$set(_vm.form, "identity_document_number", $$v);
  }, expression: "form.identity_document_number" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Nombre completo", "prop": "name" } }, [_c("el-input", { attrs: { "placeholder": "Nombres y apellidos" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } })], 1)], 1), _c("el-col", { attrs: { "span": 16, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Correo electrónico", "prop": "email" } }, [_c("el-input", { attrs: { "placeholder": "correo@ejemplo.com", "type": "email" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } })], 1)], 1), _c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Teléfono" } }, [_c("el-input", { attrs: { "placeholder": "987654321" }, model: { value: _vm.form.phone, callback: function($$v) {
    _vm.$set(_vm.form, "phone", $$v);
  }, expression: "form.phone" } })], 1)], 1), _c("el-col", { attrs: { "span": 16, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Dirección" } }, [_c("el-input", { attrs: { "placeholder": "Av. Ejemplo 123..." }, model: { value: _vm.form.address, callback: function($$v) {
    _vm.$set(_vm.form, "address", $$v);
  }, expression: "form.address" } })], 1)], 1), _c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Departamento / Provincia / Distrito" } }, [_c("el-cascader", { staticStyle: { "width": "100%" }, attrs: { "options": _vm.tables.locations, "props": { expandTrigger: "hover", value: "value", label: "label", children: "children" }, "placeholder": "Seleccione su ubicación", "filterable": "", "clearable": "" }, model: { value: _vm.form.location_cascade, callback: function($$v) {
    _vm.$set(_vm.form, "location_cascade", $$v);
  }, expression: "form.location_cascade" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", [_c("div", { staticClass: "cf-switch-row" }, [_c("el-switch", { model: { value: _vm.form.is_minor, callback: function($$v) {
    _vm.$set(_vm.form, "is_minor", $$v);
  }, expression: "form.is_minor" } }), _c("span", { staticClass: "cf-switch-label" }, [_vm._v("Soy menor de edad")])], 1)])], 1), _vm.form.is_minor ? [_c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cf-receipt-section" }, [_c("p", { staticClass: "cf-receipt-section-title" }, [_vm._v("Datos del padre, madre o representante")]), _c("el-row", { attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Vínculo", "prop": "guardian_type" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.guardian_type, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_type", $$v);
  }, expression: "form.guardian_type" } }, [_c("el-option", { attrs: { "value": "padre", "label": "Padre" } }), _c("el-option", { attrs: { "value": "madre", "label": "Madre" } }), _c("el-option", { attrs: { "value": "representante", "label": "Representante" } })], 1)], 1)], 1), _c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Tipo de documento", "prop": "guardian_identity_document_type" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.guardian_identity_document_type, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_identity_document_type", $$v);
  }, expression: "form.guardian_identity_document_type" } }, _vm._l(_vm.tables.identity_document_types, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.description, "value": item.id } });
  }), 1)], 1)], 1), _c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "N° de documento", "prop": "guardian_document_number" } }, [_c("el-input", { attrs: { "placeholder": "12345678" }, model: { value: _vm.form.guardian_document_number, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_document_number", $$v);
  }, expression: "form.guardian_document_number" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Nombre completo", "prop": "guardian_name" } }, [_c("el-input", { attrs: { "placeholder": "Nombres y apellidos" }, model: { value: _vm.form.guardian_name, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_name", $$v);
  }, expression: "form.guardian_name" } })], 1)], 1), _c("el-col", { attrs: { "span": 16, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Correo electrónico", "prop": "guardian_email" } }, [_c("el-input", { attrs: { "placeholder": "correo@ejemplo.com", "type": "email" }, model: { value: _vm.form.guardian_email, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_email", $$v);
  }, expression: "form.guardian_email" } })], 1)], 1), _c("el-col", { attrs: { "span": 8, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Teléfono", "prop": "guardian_phone" } }, [_c("el-input", { attrs: { "placeholder": "987654321" }, model: { value: _vm.form.guardian_phone, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_phone", $$v);
  }, expression: "form.guardian_phone" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Domicilio", "prop": "guardian_address" } }, [_c("el-input", { attrs: { "placeholder": "Av. Ejemplo 123..." }, model: { value: _vm.form.guardian_address, callback: function($$v) {
    _vm.$set(_vm.form, "guardian_address", $$v);
  }, expression: "form.guardian_address" } })], 1)], 1)], 1)], 1)])] : _vm._e()], 2)], 1), _c("div", { staticClass: "cf-step-actions" }, [_c("button", { staticClass: "cf-btn cf-btn-outline", on: { "click": _vm.goPrev } }, [_vm._v("Atrás")]), _c("button", { staticClass: "cf-btn cf-btn-primary", on: { "click": function($event) {
    return _vm.validateAndNext("formStep1");
  } } }, [_vm._v("Continuar")])])], 1) : _vm._e(), !_vm.showPrevCodeForm && _vm.currentStep === 2 ? _c("div", { staticClass: "cf-step-content" }, [_c("p", { staticClass: "cf-section-title" }, [_vm._v("Bien o servicio contratado")]), _c("el-form", { ref: "formStep2", attrs: { "model": _vm.form, "rules": _vm.rulesStep2, "label-position": "top", "size": "small" } }, [_c("el-row", { attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Tipo de bien", "prop": "asset_type" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.asset_type, callback: function($$v) {
    _vm.$set(_vm.form, "asset_type", $$v);
  }, expression: "form.asset_type" } }, [_c("el-option", { attrs: { "value": "producto", "label": "Producto" } }), _c("el-option", { attrs: { "value": "servicio", "label": "Servicio" } })], 1)], 1)], 1), _c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Fecha de contratación", "prop": "asset_date" } }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Seleccione fecha", "value-format": "yyyy-MM-dd", "picker-options": { disabledDate: (d) => d > /* @__PURE__ */ new Date() } }, model: { value: _vm.form.asset_date, callback: function($$v) {
    _vm.$set(_vm.form, "asset_date", $$v);
  }, expression: "form.asset_date" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Descripción del bien o servicio", "prop": "asset_description" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Describa el producto o servicio contratado..." }, model: { value: _vm.form.asset_description, callback: function($$v) {
    _vm.$set(_vm.form, "asset_description", $$v);
  }, expression: "form.asset_description" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", [_c("div", { staticClass: "cf-switch-row" }, [_c("el-switch", { model: { value: _vm.form.has_receipt, callback: function($$v) {
    _vm.$set(_vm.form, "has_receipt", $$v);
  }, expression: "form.has_receipt" } }), _c("span", { staticClass: "cf-switch-label" }, [_vm._v("Cuenta con comprobante de pago")])], 1)])], 1), _vm.form.has_receipt ? [_c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cf-receipt-section" }, [_c("p", { staticClass: "cf-receipt-section-title" }, [_vm._v("Datos del comprobante")]), _c("el-row", { attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 5, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Moneda" } }, [_c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.receipt_currency, callback: function($$v) {
    _vm.$set(_vm.form, "receipt_currency", $$v);
  }, expression: "form.receipt_currency" } }, [_c("el-option", { attrs: { "value": "PEN", "label": "Soles (PEN)" } }), _c("el-option", { attrs: { "value": "USD", "label": "Dólares (USD)" } })], 1)], 1)], 1), _c("el-col", { attrs: { "span": 4, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Monto", "prop": "receipt_amount" } }, [_c("el-input", { attrs: { "type": "number", "min": "0", "placeholder": "0.00" }, model: { value: _vm.form.receipt_amount, callback: function($$v) {
    _vm.$set(_vm.form, "receipt_amount", $$v);
  }, expression: "form.receipt_amount" } })], 1)], 1), _c("el-col", { attrs: { "span": 6, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Tipo de documento" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.receipt_document_type, callback: function($$v) {
    _vm.$set(_vm.form, "receipt_document_type", $$v);
  }, expression: "form.receipt_document_type" } }, [_c("el-option", { attrs: { "value": "01", "label": "Factura" } }), _c("el-option", { attrs: { "value": "03", "label": "Boleta de venta" } }), _c("el-option", { attrs: { "value": "07", "label": "Nota de crédito" } }), _c("el-option", { attrs: { "value": "08", "label": "Nota de débito" } })], 1)], 1)], 1), _c("el-col", { attrs: { "span": 3, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Serie" } }, [_c("el-input", { attrs: { "placeholder": "B001" }, model: { value: _vm.form.receipt_series, callback: function($$v) {
    _vm.$set(_vm.form, "receipt_series", $$v);
  }, expression: "form.receipt_series" } })], 1)], 1), _c("el-col", { attrs: { "span": 6, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "N° de comprobante" } }, [_c("el-input", { attrs: { "placeholder": "00000001" }, model: { value: _vm.form.receipt_number, callback: function($$v) {
    _vm.$set(_vm.form, "receipt_number", $$v);
  }, expression: "form.receipt_number" } })], 1)], 1)], 1)], 1)])] : _vm._e()], 2)], 1), _c("div", { staticClass: "cf-step-actions" }, [_c("button", { staticClass: "cf-btn cf-btn-outline", on: { "click": _vm.goPrev } }, [_vm._v("Atrás")]), _c("button", { staticClass: "cf-btn cf-btn-primary", on: { "click": function($event) {
    return _vm.validateAndNext("formStep2");
  } } }, [_vm._v("Continuar")])])], 1) : _vm._e(), !_vm.showPrevCodeForm && _vm.currentStep === 3 ? _c("div", { staticClass: "cf-step-content" }, [!_vm.showPrevCodeSection ? _c("div", { staticStyle: { "background": "#f0fdf4", "border": "1px solid #bbf7d0", "border-radius": "8px", "padding": "12px 16px", "margin-bottom": "16px", "font-size": "13px", "color": "#166534", "line-height": "1.6" } }, [_vm._v(" Ya tenemos guardada toda su información personal y los datos del reclamo anterior. Solo complete los campos a continuación con la nueva información que desea agregar. ")]) : _vm._e(), _c("p", { staticClass: "cf-section-title" }, [_vm._v("Detalle del reclamo")]), _c("el-form", { ref: "formStep3", attrs: { "model": _vm.form, "rules": _vm.rulesStep3, "label-position": "top", "size": "small" } }, [_c("el-row", { attrs: { "gutter": 16 } }, [_vm.showPrevCodeSection ? _c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Tipo de registro", "prop": "claim_type" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.claim_type, callback: function($$v) {
    _vm.$set(_vm.form, "claim_type", $$v);
  }, expression: "form.claim_type" } }, [_c("el-option", { attrs: { "value": "queja", "label": "Queja" } }), _c("el-option", { attrs: { "value": "reclamo", "label": "Reclamo" } })], 1), _c("div", { staticStyle: { "margin-top": "6px", "font-size": "12px", "color": "#9298a5", "line-height": "1.5" } }, [_c("div", [_c("strong", [_vm._v("RECLAMO:")]), _vm._v(" Disconformidad relacionada a los productos o servicios.")]), _c("div", { staticStyle: { "margin-top": "3px" } }, [_c("strong", [_vm._v("QUEJA:")]), _vm._v(" Disconformidad NO relacionada a los productos o servicios; si no al descontento respecto a la atención al público.")])])], 1)], 1) : _vm._e(), _vm.showPrevCodeSection ? _c("el-col", { attrs: { "span": 12, "xs": 24 } }, [_c("el-form-item", { attrs: { "label": "Canal de atención" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione un canal", "clearable": "" }, model: { value: _vm.form.channel, callback: function($$v) {
    _vm.$set(_vm.form, "channel", $$v);
  }, expression: "form.channel" } }, _vm._l(_vm.tables.claim_channels, function(ch) {
    return _c("el-option", { key: ch.id, attrs: { "label": ch.name, "value": ch.name } });
  }), 1), _vm.selectedChannelInfo ? _c("div", { staticClass: "cf-channel-info" }, [_vm._v(" " + _vm._s(_vm.selectedChannelInfo) + " ")]) : _vm._e()], 1)], 1) : _vm._e(), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Detalle de la queja o reclamo", "prop": "detail" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 4, "placeholder": "Describa con detalle el motivo de su queja o reclamo..." }, model: { value: _vm.form.detail, callback: function($$v) {
    _vm.$set(_vm.form, "detail", $$v);
  }, expression: "form.detail" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Resultado esperado", "prop": "expected_result" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "¿Qué solución espera recibir?" }, model: { value: _vm.form.expected_result, callback: function($$v) {
    _vm.$set(_vm.form, "expected_result", $$v);
  }, expression: "form.expected_result" } })], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "label": "Adjunto (opcional · máx. 5 archivos · máx. 1 MB por archivo: jpg, jpeg, png, pdf)" } }, [_c("el-upload", { ref: "uploader", attrs: { "action": "#", "http-request": () => {
  }, "on-change": _vm.onFileChange, "on-remove": _vm.onFileRemove, "file-list": _vm.fileList, "limit": 5, "multiple": "", "auto-upload": false, "on-exceed": () => _vm.$message.warning("Máximo 5 archivos permitidos"), "accept": ".jpg,.jpeg,.png,.pdf" } }, [_c("button", { staticClass: "cf-btn cf-btn-outline cf-btn-sm", attrs: { "type": "button" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" } })]), _vm._v(" Adjuntar archivos ")])])], 1)], 1), _c("el-col", { attrs: { "span": 24 } }, [_c("el-form-item", { attrs: { "prop": "terms_accepted" } }, [_c("div", { staticClass: "cf-checkbox-row" }, [_c("el-checkbox", { model: { value: _vm.form.terms_accepted, callback: function($$v) {
    _vm.$set(_vm.form, "terms_accepted", $$v);
  }, expression: "form.terms_accepted" } }), _c("span", { staticClass: "cf-checkbox-label" }, [_vm._v(" Acepto que los datos brindados son verídicos y me responsabilizo de la información consignada en esta declaración. ")])], 1)])], 1)], 1)], 1), _c("div", { staticClass: "cf-step-actions" }, [!_vm.showPrevCodeSection ? _c("button", { staticClass: "cf-btn cf-btn-link", staticStyle: { "margin-right": "auto" }, on: { "click": _vm.reset } }, [_vm._v("← Enviar un nuevo reclamo")]) : _vm._e(), _c("button", { staticClass: "cf-btn cf-btn-outline", on: { "click": _vm.goPrev } }, [_vm._v("Atrás")]), _c("button", { staticClass: "cf-btn cf-btn-primary", attrs: { "disabled": _vm.submitting }, on: { "click": _vm.submit } }, [_vm.submitting ? _c("span", { staticClass: "cf-spinner cf-spinner-white" }) : _c("span", [_vm._v("Enviar reclamo")])])])], 1) : _vm._e(), _vm._m(0), _c("div", [_c("small", { staticClass: "cf-prev-code-hint" }, [_vm._v(" Este libro de reclamaciones virtual"), _vm.tables.system_domain ? [_vm._v(" es un servicio proporcionado por "), _c("a", { attrs: { "href": "https://" + _vm.tables.system_domain, "target": "_blank" } }, [_vm._v(_vm._s(_vm.tables.system_domain))])] : _vm._e(), _vm._v(" en cumplimiento de la Ley N° 29571, Código de Protección y Defensa del Consumidor. ")], 2)]), _c("claim-result-dialog", { attrs: { "visible": _vm.showResultDialog, "success": _vm.resultSuccess, "code": _vm.submittedCode, "pdf-url": _vm.resultPdfUrl, "email": _vm.resultEmail, "error-msg": _vm.resultErrorMsg }, on: { "update:visible": function($event) {
    _vm.showResultDialog = $event;
  }, "closed": _vm.reset } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "cf-alert cf-alert-default" }, [_c("div", [_c("p", { staticClass: "cf-prev-code-hint" }, [_vm._v("La formulación de la queja o reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI.")]), _c("p", { staticClass: "cf-prev-code-hint" }, [_vm._v("El proveedor debe dar respuesta al reclamo o queja en un plazo no mayor a quince (15) días hábiles, el cual es improrrogable.")]), _c("p", { staticClass: "cf-prev-code-hint", staticStyle: { "margin-bottom": "0" } }, [_vm._v("Si no se consigna de manera adecuada toda la información mínima obligatoria, la queja o el reclamo se considerará no presentado.")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "11c75940",
  null,
  null
);
const ClaimsBookForm = __component__.exports;
export {
  ClaimsBookForm as default
};
