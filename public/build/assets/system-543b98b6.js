import { d as draggable, S as Swal, n as notifyHiddenErrors, T as TenantHelpDrawer, V as VueClipboard, s as store } from "./vue-clipboard-4d1accef.js";
import { V as Vue } from "./vue.esm-79369350.js";
import { h as hooks, e as elementUi_commonExports, l as locale, _ as _default, E as ElementUI } from "./index-9013fab9.js";
import CheckoutIzipay from "./izipay-02ce8b0f.js";
import CheckoutCulqi from "./culqi-3b7a6935.js";
import CheckoutMercadopago from "./mercadopago-90e6b3a8.js";
import CheckoutAdmin from "./CheckoutAdmin-42ec0477.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { V as VueCkeditor, C as ClassicEditor } from "./vue-ckeditor5-5219b520.js";
import { d as deletable } from "./deletable-6ac5d5f2.js";
import { C as Chart } from "./Chart-828ff81e.js";
import { s as serviceNumber } from "./functions-36dc29db.js";
import { d as dropParentsWithoutChildren } from "./collapsible-modules-94891f4c.js";
import "./bus-f892e227.js";
import { q as queryString } from "./base-f17dfd72.js";
import { D as DataTable } from "./DataTable-c4d8a66f.js";
import { T as TablerIconPicker } from "./TablerIconPicker-7fdd8eae.js";
import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import InputService from "./InputService-87c6aef6.js";
import "./index-2203e924.js";
import "./functions-fb58c2e1.js";
const systemUpdate = "";
const CheckoutGuest_vue_vue_type_style_index_0_scoped_e7fac037_lang = "";
const _sfc_main$1d = {
  props: {
    paymentUuid: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      default: "Pago de servicio"
    },
    currency: {
      type: String,
      default: "PEN"
    },
    orderNumber: {
      type: String,
      default: ""
    },
    customerEmail: {
      type: String,
      default: ""
    },
    customerName: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      type: null,
      loading: true,
      error: null
    };
  },
  computed: {
    baseEndpoint() {
      return `/pago/${this.paymentUuid}`;
    },
    amountInCents() {
      return Math.round(Number(this.amount) * 100);
    },
    culqiForm() {
      return {
        amount: this.amountInCents,
        currency: this.currency,
        title: this.description,
        description: this.description,
        email: this.customerEmail,
        order: this.orderNumber
      };
    },
    izipayForm() {
      const [firstName, ...rest] = (this.customerName || "").split(" ");
      return {
        amount: this.amountInCents,
        currency: this.currency,
        orderId: this.orderNumber,
        customer: {
          email: this.customerEmail,
          billingDetails: {
            firstName: firstName || this.customerName,
            lastName: rest.join(" ") || "-",
            phoneNumber: ""
          }
        }
      };
    }
  },
  created() {
    this.loadCheckout();
  },
  methods: {
    loadCheckout() {
      this.loading = true;
      this.$http.get(`${this.baseEndpoint}/checkout-config`).then((response) => {
        this.type = response.data.checkout || null;
      }).catch((err) => {
        console.error(err);
        this.error = "No se pudo cargar el checkout. Intenta nuevamente.";
      }).finally(() => {
        this.loading = false;
      });
    },
    onSubmit(payload) {
      if (payload && payload.status === "venta_exitosa") {
        this.$message.success("Pago exitoso");
        window.location.href = `${this.baseEndpoint}/success`;
      }
    }
  }
};
var _sfc_render$1d = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "checkout-guest" }, [_vm.loading ? _c("div", { staticClass: "checkout-guest__loading" }, [_vm._v(" Cargando opciones de pago… ")]) : _vm.error ? _c("div", { staticClass: "checkout-guest__error" }, [_vm._v(" " + _vm._s(_vm.error) + " ")]) : !_vm.type ? _c("div", { staticClass: "checkout-guest__error" }, [_vm._v(" No hay una pasarela de pago configurada. Por favor contacta al administrador. ")]) : [_vm.type === "culqi" ? _c("system-checkout-culqi", { attrs: { "form": _vm.culqiForm, "endpoint-prefix": `${_vm.baseEndpoint}/culqi` }, on: { "submit": _vm.onSubmit } }) : _vm.type === "izipay" ? _c("system-checkout-izipay", { attrs: { "form": _vm.izipayForm, "endpoint-prefix": `${_vm.baseEndpoint}/izipay` }, on: { "submit": _vm.onSubmit } }) : _vm._e()]], 2);
};
var _sfc_staticRenderFns$1d = [];
var __component__$1d = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1d,
  _sfc_render$1d,
  _sfc_staticRenderFns$1d,
  false,
  null,
  "e7fac037",
  null,
  null
);
const CheckoutGuest = __component__$1d.exports;
const _sfc_main$1c = {
  components: {
    "vue-ckeditor": VueCkeditor.component
  },
  data() {
    return {
      loading_submit: false,
      resource: "users",
      errors: {},
      editors: {
        classic: ClassicEditor
      },
      editorConfig: {
        licenseKey: "GPL",
        toolbar: [
          "heading",
          "|",
          "bold",
          "italic",
          "link",
          "bulletedList",
          "numberedList",
          "|",
          "blockQuote",
          "undo",
          "redo",
          "|",
          "sourceEditing"
        ]
      },
      form: {
        phone: null,
        whatsapp_number: null,
        address_contact: null,
        enable_whatsapp: true,
        introduction: ""
      }
    };
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = Object.assign({
          phone: null,
          whatsapp_number: null,
          address_contact: null,
          enable_whatsapp: true,
          introduction: ""
        }, response.data.data || {});
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        phone: null,
        whatsapp_number: null,
        address_contact: null,
        enable_whatsapp: true,
        introduction: ""
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$1c = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.phone } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Teléfono")]), _c("el-input", { model: { value: _vm.form.phone, callback: function($$v) {
    _vm.$set(_vm.form, "phone", $$v);
  }, expression: "form.phone" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Agregar código de país, ejemplo; 51955955955")]), _vm.errors.phone ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.phone[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.whatsapp_number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de WhatsApp")]), _c("el-input", { model: { value: _vm.form.whatsapp_number, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_number", $$v);
  }, expression: "form.whatsapp_number" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Agregar código de país, ejemplo; 51955955955")]), _vm.errors.whatsapp_number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.whatsapp_number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.address_contact } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo Electrónico")]), _c("el-input", { attrs: { "type": "email" }, model: { value: _vm.form.address_contact, callback: function($$v) {
    _vm.$set(_vm.form, "address_contact", $$v);
  }, expression: "form.address_contact" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Ejemplo: soporte@miempresa.com")]), _vm.errors.address_contact ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.address_contact[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6 mt-3" }, [_c("label", [_vm._v("Mostrar botón flotante de WhatsApp")]), _c("div", { class: { "has-danger": _vm.errors.enable_whatsapp } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, model: { value: _vm.form.enable_whatsapp, callback: function($$v) {
    _vm.$set(_vm.form, "enable_whatsapp", $$v);
  }, expression: "form.enable_whatsapp" } }), _vm.errors.enable_whatsapp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_whatsapp[0]) } }) : _vm._e(), _c("br"), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Se mostrará el botón de Whatsapp en la parte inferior derecha en el sistema del cliente.")])], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.introduction } }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Mensaje de introducción")]), _c("vue-ckeditor", { attrs: { "editors": _vm.editors, "type": "classic", "config": _vm.editorConfig }, model: { value: _vm.form.introduction, callback: function($$v) {
    _vm.$set(_vm.form, "introduction", $$v);
  }, expression: "form.introduction" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Agrega detalles sobre el soporte. Puede indicar algún mensaje corto sobre como es la atención o el horario o forma de comunicarse con soporte.")]), _vm.errors.introduction ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.introduction[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$1c = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de Soporte")])]);
}];
var __component__$1c = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1c,
  _sfc_render$1c,
  _sfc_staticRenderFns$1c,
  false,
  null,
  null,
  null,
  null
);
const SystemSupportConfiguration = __component__$1c.exports;
const DEFAULT_MODELS = ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"];
const _sfc_main$1b = {
  created() {
    this.fetch();
  },
  data() {
    return {
      form: {
        openai_api_key: null,
        openai_model: "gpt-4o-mini"
      },
      models: DEFAULT_MODELS,
      resource: "configurations",
      loading_submit: false,
      loading_test: false,
      loading_models: false
    };
  },
  methods: {
    async fetch() {
      try {
        const { data } = await this.$http.get(`${this.resource}/openai`);
        this.form.openai_api_key = data.openai_api_key;
        this.form.openai_model = data.openai_model || "gpt-4o-mini";
        if (this.form.openai_api_key)
          this.loadModels();
      } catch (e) {
      }
    },
    async loadModels() {
      if (!this.form.openai_api_key)
        return;
      this.loading_models = true;
      try {
        const { data } = await this.$http.post(`${this.resource}/openai/models`, {
          openai_api_key: this.form.openai_api_key
        });
        if (data.success && data.models && data.models.length) {
          this.models = data.models;
        } else if (!data.success) {
          this.$message({ message: data.message || "No se pudieron cargar los modelos", type: "warning" });
        }
      } catch (e) {
      } finally {
        this.loading_models = false;
      }
    },
    onApiKeyBlur() {
      if (this.form.openai_api_key)
        this.loadModels();
    },
    async submit() {
      this.loading_submit = true;
      try {
        const { data } = await this.$http.post(`${this.resource}/openai`, this.form);
        this.$message({ message: data.message || "Guardado", type: data.success ? "success" : "error" });
      } catch (e) {
        this.$message({ message: "Error al guardar", type: "error" });
      } finally {
        this.loading_submit = false;
      }
    },
    async testConnection() {
      this.loading_test = true;
      try {
        const { data } = await this.$http.post(`${this.resource}/openai/test`, this.form);
        this.$message({ message: data.message, type: data.success ? "success" : "error", duration: 6e3 });
      } catch (e) {
        this.$message({ message: "Error al probar la conexión", type: "error" });
      } finally {
        this.loading_test = false;
      }
    }
  }
};
var _sfc_render$1b = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("form", { staticClass: "row card-body px-0", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_vm._m(1), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("OpenAI API Key")]), _c("el-input", { attrs: { "placeholder": "sk-...", "show-password": "" }, on: { "blur": _vm.onApiKeyBlur }, model: { value: _vm.form.openai_api_key, callback: function($$v) {
    _vm.$set(_vm.form, "openai_api_key", $$v);
  }, expression: "form.openai_api_key" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Modelo "), !_vm.loading_models ? _c("el-button", { staticStyle: { "padding": "0 0 0 6px" }, attrs: { "type": "text", "size": "mini" }, on: { "click": _vm.loadModels } }, [_vm._v("refrescar")]) : _c("span", { staticClass: "text-muted", staticStyle: { "margin-left": "6px", "font-size": "11px" } }, [_vm._v("cargando…")])], 1), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "", "allow-create": "", "default-first-option": "", "placeholder": "gpt-4o-mini" }, model: { value: _vm.form.openai_model, callback: function($$v) {
    _vm.$set(_vm.form, "openai_model", $$v);
  }, expression: "form.openai_model" } }, _vm._l(_vm.models, function(m) {
    return _c("el-option", { key: m, attrs: { "label": m, "value": m } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-12 text-right pt-2" }, [_c("el-button", { attrs: { "loading": _vm.loading_test }, on: { "click": _vm.testConnection } }, [_vm._v("Probar conexión")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])]);
};
var _sfc_staticRenderFns$1b = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de IA (compartida con clientes)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" El proveedor de IA se ofrece como servicio del reseller. Los tenants no configuran su propia key — todos los bots de WhatsApp usan estos valores. ")])]);
}];
var __component__$1b = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1b,
  _sfc_render$1b,
  _sfc_staticRenderFns$1b,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationOpenAi = __component__$1b.exports;
const googleMapsConfiguration_vue_vue_type_style_index_0_scoped_5fd71942_lang = "";
const _sfc_main$1a = {
  props: ["configuration"],
  created() {
    this.initForm();
  },
  data() {
    return {
      form: {
        google_maps_api_key: null
      },
      resource: "configurations",
      loading_submit: false
    };
  },
  methods: {
    initForm() {
      if (this.configuration) {
        this.form.google_maps_api_key = this.configuration.google_maps_api_key;
      }
    },
    async submit() {
      this.loading_submit = true;
      try {
        await this.$http.post(`${this.resource}/google-maps`, this.form);
        this.$message({
          message: "Configuración guardada",
          type: "success"
        });
      } catch (e) {
        this.$message({
          message: "Error al guardar la configuración",
          type: "error"
        });
      } finally {
        this.loading_submit = false;
      }
    }
  }
};
var _sfc_render$1a = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("form", { staticClass: "row card-body px-0", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Api Key")]), _c("el-input", { model: { value: _vm.form.google_maps_api_key, callback: function($$v) {
    _vm.$set(_vm.form, "google_maps_api_key", $$v);
  }, expression: "form.google_maps_api_key" } })], 1)]), _c("div", { staticClass: "col-md-12 text-right pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1), _vm._m(1)])]);
};
var _sfc_staticRenderFns$1a = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de Google Maps")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12 mt-3" }, [_c("small", { staticClass: "form-control-feedback text-muted" }, [_c("label", { staticStyle: { "text-align": "justify" } }, [_c("strong", [_vm._v("Nota:")]), _vm._v(" Para que la integración de Google Maps funcione correctamente, debes haber configurado una API Key de Google Maps con las siguientes APIs habilitadas. Asegúrate de que la API Key tenga los permisos necesarios para acceder a estas APIs y que esté restringida adecuadamente para evitar usos no autorizados. ")]), _c("br"), _c("br"), _c("strong", [_vm._v("Las APIs necesarias:")]), _c("ul", { staticClass: "mb-0" }, [_c("li", [_vm._v("Maps JavaScript API")]), _c("li", [_vm._v("Geocoding API")]), _c("li", [_vm._v("Places API (New)")])])])]);
}];
var __component__$1a = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1a,
  _sfc_render$1a,
  _sfc_staticRenderFns$1a,
  false,
  null,
  "5fd71942",
  null,
  null
);
const SystemGoogleMapsConfiguration = __component__$1a.exports;
const gitRepositoryConfiguration_vue_vue_type_style_index_0_scoped_2e542351_lang = "";
const _sfc_main$19 = {
  data() {
    return {
      resource: "configurations",
      loading_submit: false,
      errors: {},
      form: {
        git_remote_url: null,
        git_provider: null,
        git_user: null,
        git_token: null
      }
    };
  },
  computed: {
    /** Proveedor deducido del dominio cuando no se ha seleccionado uno. */
    detectedProvider() {
      const url = (this.form.git_remote_url || "").toLowerCase();
      if (url.includes("gitlab"))
        return "gitlab";
      if (url.includes("github"))
        return "github";
      return null;
    },
    provider() {
      return this.form.git_provider || this.detectedProvider;
    },
    providerLabel() {
      if (this.provider === "gitlab")
        return "GitLab";
      if (this.provider === "github")
        return "GitHub";
      return "Git";
    }
  },
  created() {
    this.fetch();
  },
  methods: {
    async fetch() {
      try {
        const { data } = await this.$http.get(`/${this.resource}/git-repository`);
        this.form.git_remote_url = data.git_remote_url;
        this.form.git_provider = data.git_provider;
        this.form.git_user = data.git_user;
        this.form.git_token = data.git_token;
      } catch (e) {
        console.log(e);
      }
    },
    async submit() {
      this.loading_submit = true;
      this.errors = {};
      try {
        const { data } = await this.$http.post(`/${this.resource}/git-repository`, this.form);
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || error.response.data;
        } else {
          this.$message.error("Error al guardar la configuración");
          console.log(error);
        }
      } finally {
        this.loading_submit = false;
      }
    }
  }
};
var _sfc_render$19 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("form", { staticClass: "row card-body px-0", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_vm._m(1), _c("div", { staticClass: "col-md-8" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.git_remote_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL remota "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { staticStyle: { "max-width": "320px" }, attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" URL HTTPS del repositorio, por ejemplo"), _c("br"), _c("code", [_vm._v("https://github.com/usuario/proyecto.git")]), _c("br"), _c("code", [_vm._v("https://gitlab.com/grupo/proyecto.git")]), _c("br"), _c("br"), _vm._v(" No incluyas usuario ni token en la URL: se agregan automáticamente. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "placeholder": "https://github.com/usuario/proyecto.git" }, model: { value: _vm.form.git_remote_url, callback: function($$v) {
    _vm.$set(_vm.form, "git_remote_url", $$v);
  }, expression: "form.git_remote_url" } }), _vm.errors.git_remote_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.git_remote_url[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.git_provider } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Proveedor "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { staticStyle: { "max-width": "320px" }, attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Define qué API se consulta (ramas protegidas, tags) y cómo se envía el token."), _c("br"), _vm._v(" Necesario si usas una instancia propia de GitLab, donde el dominio no lo delata. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": _vm.detectedProvider ? _vm.providerLabel + " (detectado)" : "Selecciona", "clearable": "" }, model: { value: _vm.form.git_provider, callback: function($$v) {
    _vm.$set(_vm.form, "git_provider", $$v);
  }, expression: "form.git_provider" } }, [_c("el-option", { attrs: { "label": "GitHub", "value": "github" } }), _c("el-option", { attrs: { "label": "GitLab", "value": "gitlab" } })], 1), _vm.errors.git_provider ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.git_provider[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.git_user } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Usuario de " + _vm._s(_vm.providerLabel) + " "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { staticStyle: { "max-width": "320px" }, attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Nombre de usuario dueño del token."), _c("br"), _vm._v(" En GitLab también funciona "), _c("code", [_vm._v("oauth2")]), _vm._v(". ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "placeholder": "mi-usuario" }, model: { value: _vm.form.git_user, callback: function($$v) {
    _vm.$set(_vm.form, "git_user", $$v);
  }, expression: "form.git_user" } }), _vm.errors.git_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.git_user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.git_token } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Access Token "), _c("el-tooltip", { attrs: { "placement": "right-start", "effect": "dark" } }, [_c("div", { staticStyle: { "max-width": "380px", "line-height": "1.5" }, attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("Permisos necesarios según el proveedor:")]), _c("br"), _c("br"), _c("span", { style: _vm.provider === "github" ? "font-weight: bold;" : "opacity: .7;" }, [_c("u", [_vm._v("GitHub")]), _vm._v(" — Personal Access Token ")]), _c("ul", { staticClass: "mb-0 ps-3", style: _vm.provider === "github" ? "" : "opacity: .7;" }, [_c("li", [_vm._v("Clásico: scope "), _c("code", [_vm._v("repo")]), _vm._v(" (incluye "), _c("code", [_vm._v("repo:status")]), _vm._v(" y acceso a repos privados).")]), _c("li", [_vm._v("Fine-grained: "), _c("code", [_vm._v("Contents: Read-only")]), _vm._v(" y "), _c("code", [_vm._v("Metadata: Read-only")]), _vm._v(" (usa "), _c("code", [_vm._v("Read and write")]), _vm._v(" solo si necesitas subir cambios).")])]), _c("br"), _c("span", { style: _vm.provider === "gitlab" ? "font-weight: bold;" : "opacity: .7;" }, [_c("u", [_vm._v("GitLab")]), _vm._v(" — Personal / Project Access Token ")]), _c("ul", { staticClass: "mb-0 ps-3", style: _vm.provider === "gitlab" ? "" : "opacity: .7;" }, [_c("li", [_vm._v("Scope "), _c("code", [_vm._v("read_repository")]), _vm._v(" para clonar y actualizar.")]), _c("li", [_vm._v("Scope "), _c("code", [_vm._v("read_api")]), _vm._v(" para listar ramas protegidas y tags.")]), _c("li", [_vm._v("Rol mínimo del token: "), _c("code", [_vm._v("Reporter")]), _vm._v(" ("), _c("code", [_vm._v("write_repository")]), _vm._v(" solo si necesitas subir cambios).")])]), _c("br"), _vm._v(" El token se guarda en la base de datos y solo se inyecta en la URL de conexión al actualizar; nunca queda escrito en el repositorio. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "show-password": "", "placeholder": "ghp_... / glpat-..." }, model: { value: _vm.form.git_token, callback: function($$v) {
    _vm.$set(_vm.form, "git_token", $$v);
  }, expression: "form.git_token" } }), _vm.errors.git_token ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.git_token[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])]);
};
var _sfc_staticRenderFns$19 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Repositorio remoto (GitHub / GitLab)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12" }, [_c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Credenciales que usa el sistema para conectarse al repositorio (auto-actualización). Reemplazan a "), _c("code", [_vm._v("GIT_REMOTE_URL")]), _vm._v(", "), _c("code", [_vm._v("GIT_USER")]), _vm._v(" y "), _c("code", [_vm._v("GIT_TOKEN")]), _vm._v("; si dejas un campo vacío se sigue usando el valor del archivo "), _c("code", [_vm._v(".env")]), _vm._v(". ")])]);
}];
var __component__$19 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$19,
  _sfc_render$19,
  _sfc_staticRenderFns$19,
  false,
  null,
  "2e542351",
  null,
  null
);
const SystemGitRepositoryConfiguration = __component__$19.exports;
const _sfc_main$18 = {
  components: {
    "vue-ckeditor": VueCkeditor.component
  },
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      editors: {
        classic: ClassicEditor
      },
      editorConfig: {
        licenseKey: "GPL",
        toolbar: [
          "heading",
          "|",
          "bold",
          "italic",
          "link",
          "bulletedList",
          "numberedList",
          "|",
          "blockQuote",
          "undo",
          "redo",
          "|",
          "sourceEditing"
        ]
      },
      form: {
        terms_mode: "disabled",
        terms_content: "",
        terms_url: null
      }
    };
  },
  computed: {
    publicUrl() {
      return `${window.location.origin}/terminos-y-condiciones`;
    }
  },
  created() {
    this.$http.get(`/${this.resource}/terms`).then((response) => {
      const data = response.data || {};
      this.form = {
        terms_mode: data.terms_mode || "disabled",
        terms_content: data.terms_content || "",
        terms_url: data.terms_url || null
      };
    });
  },
  methods: {
    submit() {
      this.loading_submit = true;
      this.errors = {};
      this.$http.post(`/${this.resource}/terms`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$18 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.terms_mode } }, [_c("el-radio-group", { model: { value: _vm.form.terms_mode, callback: function($$v) {
    _vm.$set(_vm.form, "terms_mode", $$v);
  }, expression: "form.terms_mode" } }, [_c("el-radio", { attrs: { "label": "disabled" } }, [_vm._v("Desactivado")]), _c("el-radio", { attrs: { "label": "content" } }, [_vm._v("Contenido propio")]), _c("el-radio", { attrs: { "label": "url" } }, [_vm._v("URL externa")])], 1), _vm._m(1), _vm.errors.terms_mode ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.terms_mode[0]) } }) : _vm._e()], 1)]), _vm.form.terms_mode === "content" ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.terms_content } }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Contenido")]), _c("vue-ckeditor", { attrs: { "editors": _vm.editors, "type": "classic", "config": _vm.editorConfig }, model: { value: _vm.form.terms_content, callback: function($$v) {
    _vm.$set(_vm.form, "terms_content", $$v);
  }, expression: "form.terms_content" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("Redacta aquí los términos y condiciones que verán los usuarios.")]), _vm.errors.terms_content ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.terms_content[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.terms_mode === "url" ? _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.terms_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v("URL externa")]), _c("el-input", { attrs: { "placeholder": "https://miempresa.com/terminos" }, model: { value: _vm.form.terms_url, callback: function($$v) {
    _vm.$set(_vm.form, "terms_url", $$v);
  }, expression: "form.terms_url" } }), _c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v("La página pública redirigirá a esta dirección.")]), _vm.errors.terms_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.terms_url[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.terms_mode !== "disabled" ? _c("div", { staticClass: "col-12" }, [_c("small", { staticClass: "form-control-feedback text-muted" }, [_vm._v(" Página pública: "), _c("a", { attrs: { "href": _vm.publicUrl, "target": "_blank" }, domProps: { "textContent": _vm._s(_vm.publicUrl) } })])]) : _vm._e()])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$18 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Términos y Condiciones")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", { staticClass: "form-control-feedback text-muted d-block" }, [_vm._v(" Si está "), _c("strong", [_vm._v("desactivado")]), _vm._v(", la página pública no muestra nada (redirige al login). Solo puede usarse una fuente a la vez. ")]);
}];
var __component__$18 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$18,
  _sfc_render$18,
  _sfc_staticRenderFns$18,
  false,
  null,
  null,
  null,
  null
);
const SystemTermsConfiguration = __component__$18.exports;
const changeable = {
  methods: {
    change(url) {
      return new Promise((resolve) => {
        this.$confirm("¿Desea cambiar la clave?", "Cambiar clave", {
          confirmButtonText: "Cambiar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }).then(() => {
          this.$http.post(url).then((res) => {
            if (res.data.success) {
              this.$message.success("Se cambió correctamente la clave");
              resolve();
            }
          }).catch((error) => {
            if (error.response.status === 500) {
              this.$message.error("Error al intentar cambiar");
            } else {
              console.log(error.response.data.message);
            }
          });
        }).catch((error) => {
          console.log(error);
        });
      });
    }
  }
};
const Line_vue_vue_type_style_index_0_lang = "";
const _sfc_main$17 = {
  props: ["data"],
  data() {
    return {
      chart: null,
      observer: null,
      _themeChangeHandler: null,
      isReady: false
    };
  },
  mounted() {
    this.$nextTick(() => {
      setTimeout(() => {
        this.setupThemeObserver();
        this.createChart();
        this.isReady = true;
      }, 100);
    });
  },
  beforeDestroy() {
    this.teardownThemeObserver();
    if (this.chart) {
      this.chart.destroy();
    }
  },
  watch: {
    data: {
      handler() {
        if (this.isReady && this.data && this.data.datasets && this.data.datasets.length > 0) {
          this.$nextTick(() => {
            this.createChart();
          });
        }
      },
      deep: true
    }
  },
  methods: {
    getCSSVariable(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    },
    setupThemeObserver() {
      this.teardownThemeObserver();
      const handler = () => {
        this.handleThemeChange();
      };
      document.addEventListener("themeChanged", handler);
      window.addEventListener("theme:change", handler);
      this._themeChangeHandler = handler;
      this.observer = new MutationObserver(() => {
        this.handleThemeChange();
      });
      this.observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style"]
      });
      const themeStyleTag = document.getElementById("theme-styles");
      if (themeStyleTag) {
        this.observer.observe(themeStyleTag, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    },
    teardownThemeObserver() {
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      if (this._themeChangeHandler) {
        document.removeEventListener("themeChanged", this._themeChangeHandler);
        window.removeEventListener("theme:change", this._themeChangeHandler);
        this._themeChangeHandler = null;
      }
    },
    handleThemeChange() {
      console.log("Cambio de tema detectado en Line.vue");
      if (!this.isReady) {
        return;
      }
      setTimeout(() => {
        if (this.data && this.data.datasets && this.data.datasets.length) {
          this.createChart();
        }
      }, 50);
    },
    hexToRgba(hex, alpha) {
      if (hex.length === 7) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      } else if (hex.length === 4) {
        const r = parseInt(hex.slice(1, 2).repeat(2), 16);
        const g = parseInt(hex.slice(2, 3).repeat(2), 16);
        const b = parseInt(hex.slice(3, 4).repeat(2), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      return hex;
    },
    createChart() {
      if (!this.data || !this.data.datasets || this.data.datasets.length === 0) {
        console.warn("No hay datos disponibles para el gráfico");
        return;
      }
      if (!this.data.labels || this.data.labels.length === 0) {
        console.warn("No hay etiquetas disponibles para el gráfico");
        return;
      }
      if (!this.data.datasets[0].data || this.data.datasets[0].data.length === 0) {
        console.warn("No hay datos en el dataset");
        return;
      }
      if (this.chart) {
        this.chart.destroy();
      }
      const ctx = this.$refs.canvas.getContext("2d");
      const cssColors = {
        primary: this.getCSSVariable("--primary-color") || "#2b5bfb",
        highlight: this.getCSSVariable("--highlight-color") || "#7575e5",
        dark: this.getCSSVariable("--dark-color") || "#273747"
      };
      console.log("Creando gráfico con colores:", cssColors);
      const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
      gradient.addColorStop(0, this.hexToRgba(cssColors.primary, 0.3));
      gradient.addColorStop(0.5, this.hexToRgba(cssColors.highlight, 0.2));
      gradient.addColorStop(1, this.hexToRgba(cssColors.primary, 0.05));
      const coloredDatasets = this.data.datasets.map((dataset) => {
        return {
          ...dataset,
          borderColor: cssColors.primary,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: cssColors.primary,
          pointBorderColor: cssColors.primary,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: cssColors.primary,
          pointHoverBorderColor: cssColors.primary
        };
      });
      this.chart = new Chart(ctx, {
        type: "line",
        data: {
          labels: this.data.labels,
          datasets: coloredDatasets
        },
        options: {
          legend: {
            display: false
          },
          responsive: true,
          maintainAspectRatio: false,
          elements: {
            line: {
              borderJoinStyle: "round",
              borderWidth: 3
            }
          },
          scales: {
            yAxes: [{
              gridLines: {
                display: false,
                drawBorder: false
              },
              ticks: {
                beginAtZero: true,
                fontColor: cssColors.dark,
                fontSize: 12
              }
            }],
            xAxes: [{
              gridLines: {
                display: false,
                drawBorder: false
              },
              ticks: {
                fontColor: cssColors.dark,
                fontSize: 12
              }
            }]
          },
          plugins: {
            tooltip: {
              mode: "index",
              intersect: false,
              displayColors: true
            }
          }
        }
      });
    }
  }
};
var _sfc_render$17 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "chart-line-container" }, [_c("canvas", { ref: "canvas" })]);
};
var _sfc_staticRenderFns$17 = [];
var __component__$17 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$17,
  _sfc_render$17,
  _sfc_staticRenderFns$17,
  false,
  null,
  null,
  null,
  null
);
const ChartLine$1 = __component__$17.exports;
const _sfc_main$16 = {
  props: ["showDialog", "clientId"],
  data() {
    return {
      title: "Órdenes de pago pendientes",
      resource: "client_payments",
      records: []
    };
  },
  computed: {
    total_pending() {
      return this.records.reduce((sum, row) => sum + parseFloat(row.amount || 0), 0).toFixed(2);
    }
  },
  methods: {
    async getData() {
      this.records = [];
      await this.$http.get(`/${this.resource}/client/${this.clientId}`).then((response) => {
        this.title = "Órdenes de pago pendientes del cliente: " + response.data.name;
      });
      await this.$http.get(`/${this.resource}/records/${this.clientId}`).then((response) => {
        this.records = response.data.data;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$16 = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "60%", "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_vm.records.length > 0 ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Orden")]), _c("th", [_vm._v("Descripción")]), _c("th", [_vm._v("Fecha de vencimiento")]), _c("th", [_vm._v("Estado")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.order))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", [_vm._v(_vm._s(row.due_date))]), _c("td", [_c("span", { staticClass: "badge", class: row.order_state_id == 3 ? "badge-danger" : "badge-warning" }, [_vm._v(" " + _vm._s(row.order_state) + " ")])]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(row.amount))])]);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "4" } }, [_vm._v("TOTAL PENDIENTE")]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(_vm.total_pending))])])])])]) : _c("p", { staticClass: "text-center text-muted pt-3" }, [_vm._v(" No hay órdenes de pago pendientes. ")])])])])]);
};
var _sfc_staticRenderFns$16 = [];
var __component__$16 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$16,
  _sfc_render$16,
  _sfc_staticRenderFns$16,
  false,
  null,
  null,
  null,
  null
);
const ClientPayments = __component__$16.exports;
const _sfc_main$15 = {
  props: ["showDialog", "clientId"],
  mixins: [deletable],
  data() {
    return {
      title: "Configuración de entornos para demos y pruebas",
      recordId: null,
      resource: "demo_environments",
      records: [],
      payment_method_types: [],
      card_brands: [],
      showAddButton: true,
      has_card: false,
      client: {},
      error: {},
      form: {},
      loading_create: false,
      loading_restore: false,
      restore_databases: {}
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        client_id: this.clientId,
        name: null,
        restore_dbname_bkdemo: null,
        restore_type_bkdemo: null,
        enabled_cron_restore_bkdemo: false
      };
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/client/${this.clientId}`).then((response) => {
        this.form.restore_dbname_bkdemo = response.data.data.restore_dbname_bkdemo;
        this.form.restore_type_bkdemo = response.data.data.restore_type_bkdemo;
        this.form.enabled_cron_restore_bkdemo = response.data.data.enabled_cron_restore_bkdemo;
        this.form.name = response.data.data.subdomain;
      });
      this.getFiles();
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    async getFiles() {
      await this.$http.get(`/${this.resource}/files`).then((response) => {
        this.restore_databases = response.data.data;
      });
    },
    saveBackupDemo() {
      this.form.client_id = this.clientId;
      this.loading_create = true;
      this.$http.post(`/${this.resource}/backup-create`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getData();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error);
        this.$message.error("Error al crear demo");
      }).finally(() => this.loading_create = false);
    },
    restoreBackupDemo() {
      this.form.client_id = this.clientId;
      if (!this.form.restore_dbname_bkdemo) {
        this.$message.error("Seleccionar una demo para restaurar");
        return true;
      }
      const foundElement = this.restore_databases.find((element) => element.name === this.form.restore_dbname_bkdemo);
      this.form.restore_type_bkdemo = foundElement ? foundElement.type : null;
      this.loading_restore = true;
      this.$http.post(`/${this.resource}/backup-restore`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          setTimeout(() => {
            window.location.reload();
          }, 2e3);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error);
        this.$message.error("Error al restaurar demo");
      }).finally(() => this.loading_restore = false);
    },
    enabledCronDemo() {
      this.form.client_id = this.clientId;
      if (!this.form.restore_dbname_bkdemo && this.form.enabled_cron_restore_bkdemo) {
        this.$message.error("Seleccionar una demo para restaurar");
        this.form.enabled_cron_restore_bkdemo = false;
        return true;
      }
      this.$http.post(`/${this.resource}/enable-cron`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error);
        this.$message.error("Error al actualizar cron");
      });
    }
  }
};
var _sfc_render$15 = function render9() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "50%", "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Crear una copia de esta cuenta:")])]), _c("span", [_vm._v("Crea una réplica exacta de tu base de datos actual para fines de demostración.")])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre ")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-md-4 form-group d-flex align-items-center" }, [_c("br"), _c("el-button", { staticClass: "mt-3", attrs: { "type": "primary", "loading": _vm.loading_create, "disabled": _vm.loading_create }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.saveBackupDemo();
  } } }, [_vm._v(" Crear Demo ")])], 1)])])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Restaurar demo:")])]), _c("span", [_vm._v("Selecciona una demo de la lista para restaurar todos los datos originales de tal sistema.")]), _c("span", [_vm._v("Util para crear entornos de pruebas rápidas para rubros específicos o personalizados.")])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-8 form-group", class: { "has-danger": _vm.errors.restore_dbname } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Demos")]), _c("el-select", { model: { value: _vm.form.restore_dbname_bkdemo, callback: function($$v) {
    _vm.$set(_vm.form, "restore_dbname_bkdemo", $$v);
  }, expression: "form.restore_dbname_bkdemo" } }, _vm._l(_vm.restore_databases, function(option) {
    return _c("el-option", { key: option.name, attrs: { "value": option.name, "label": option.name + " (" + option.type + ")" } });
  }), 1), _vm.errors.restore_dbname ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restore_dbname[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-md-4 form-group d-flex align-items-center" }, [_c("br"), _c("el-button", { staticClass: "mt-2", attrs: { "type": "primary", "loading": _vm.loading_restore, "disabled": _vm.loading_restore }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.restoreBackupDemo();
  } } }, [_vm._v(" Restaurar Demo ")])], 1)])])]), _c("hr"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Habilitar cron para resetear esta cuenta:")])]), _c("span", [_vm._v("Cuando esta opción esta habilitada el sistema restaurará automáticamente los datos originales de la demo seleccionada.")])]), _c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar cron (Se ejecuta durante la madrugada todos los días) ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_cron_restore_bkdemo } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": function($event) {
    return _vm.enabledCronDemo();
  } }, model: { value: _vm.form.enabled_cron_restore_bkdemo, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_cron_restore_bkdemo", $$v);
  }, expression: "form.enabled_cron_restore_bkdemo" } }), _vm.errors.enabled_cron_restore_bkdemo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_cron_restore_bkdemo[0]) } }) : _vm._e()], 1)])])])]);
};
var _sfc_staticRenderFns$15 = [];
var __component__$15 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$15,
  _sfc_render$15,
  _sfc_staticRenderFns$15,
  false,
  null,
  null,
  null,
  null
);
const DemoConfiguration = __component__$15.exports;
const _sfc_main$14 = {
  props: ["showDialog", "clientId"],
  data() {
    return {
      title: null,
      recordId: null,
      image_url: null,
      resource: "client_account_status",
      records: [],
      payment_method_types: [],
      card_brands: [],
      showAddButton: true,
      has_card: false,
      client: {},
      totals: {}
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    initForm() {
      this.records = [];
      this.showAddButton = true;
      this.title = "Estado de cuenta";
    },
    async getData() {
      this.initForm();
      await this.$http.get(`/${this.resource}/client/${this.clientId}`).then((response) => {
        this.client = response.data.client;
        this.totals = response.data.totals;
        this.image_url = response.data.image_url;
      });
      await this.$http.get(`/${this.resource}/records/${this.clientId}`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickAddRow() {
      this.records.push({
        id: null,
        date_of_payment: moment().format("YYYY-MM-DD"),
        payment_method_type_id: null,
        card_brand_id: null,
        reference: null,
        reference: null,
        payment: 0,
        errors: {},
        loading: false
      });
      this.showAddButton = false;
    },
    clickCancel(index) {
      this.records.splice(index, 1);
      this.showAddButton = true;
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$14 = function render10() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.getData } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.client.name, callback: function($$v) {
    _vm.$set(_vm.client, "name", $$v);
  }, expression: "client.name" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("RUC")]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.client.number, callback: function($$v) {
    _vm.$set(_vm.client, "number", $$v);
  }, expression: "client.number" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("C. electrónico")]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.client.email, callback: function($$v) {
    _vm.$set(_vm.client, "email", $$v);
  }, expression: "client.email" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label d-block" }, [_vm._v("Total deuda")]), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.totals.total_due, callback: function($$v) {
    _vm.$set(_vm.totals, "total_due", $$v);
  }, expression: "totals.total_due" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/ ")])], 2)], 1), _c("center", { staticClass: "mt-4" }, [_c("img", { attrs: { "src": _vm.image_url, "height": "80", "width": "80" } }), _vm.totals.total_due > 0 ? _c("label", { staticClass: "d-block" }, [_vm._v(" Tiene deuda ")]) : _c("label", { staticClass: "d-block" }, [_vm._v(" No tiene deuda ")])])], 1)]), _c("div", { staticClass: "row mt-4" }, [_vm.records.length > 0 ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Fec. Pago")]), _c("th", [_vm._v("Método de pago")]), _c("th", [_vm._v("Tarjeta")]), _c("th", [_vm._v("Referencia")]), _c("th", { staticClass: "text-right" }, [_vm._v("Estado")]), _c("th", { staticClass: "text-right" }, [_vm._v("Monto")])])]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(row.date_of_payment))]), _c("td", [_vm._v(_vm._s(row.payment_method_type_description))]), row.card_brand ? _c("td", [_vm._v(_vm._s(row.card_brand.description))]) : _c("td", [_vm._v("-")]), _c("td", [_vm._v(_vm._s(row.reference))]), _c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(row.state_description))]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(row.payment))])]);
  }), 0), _c("tfoot", [_c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "5" } }, [_vm._v("TOTAL PAGADO")]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(_vm.totals.total_paid))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "5" } }, [_vm._v("TOTAL A PAGAR")]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(_vm.totals.total))]), _c("td")]), _c("tr", [_c("td", { staticClass: "text-right", attrs: { "colspan": "5" } }, [_vm._v("PENDIENTE DE PAGO")]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(_vm.totals.total_difference))]), _c("td")])])])])]) : _vm._e()])])]);
};
var _sfc_staticRenderFns$14 = [];
var __component__$14 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$14,
  _sfc_render$14,
  _sfc_staticRenderFns$14,
  false,
  null,
  null,
  null,
  null
);
const AccountStatus = __component__$14.exports;
const delete_vue_vue_type_style_index_0_scoped_16a1e227_lang = "";
const _sfc_main$13 = {
  props: ["showDialog", "record"],
  data() {
    return {
      title: null,
      resource: "clients",
      loading_submit: false,
      is_available_delete: false,
      form: {}
    };
  },
  async created() {
    await this.initForm();
  },
  methods: {
    inputCheckAvailableDelete() {
      if (this.form.input_validate) {
        if (this.form.input_validate === this.record.name || this.form.input_validate === this.record.number) {
          this.is_available_delete = true;
        } else {
          this.is_available_delete = false;
        }
      } else {
        this.is_available_delete = false;
      }
    },
    async clickDelete() {
      this.loading_submit = true;
      await this.$http.delete(`${this.resource}/${this.record.id}/${this.form.input_validate}`).then((res) => {
        if (res.data.success) {
          this.$message.success(res.data.message);
          this.close();
        } else {
          this.$message.error(res.data.message);
        }
        this.$eventHub.$emit("reloadData");
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error("Error al intentar eliminar");
        } else {
          console.log(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    initForm() {
      this.form = {
        input_validate: null
      };
      this.is_available_delete = false;
    },
    create() {
      this.title = `Eliminar cliente`;
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$13 = function render11() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "35%", "title": _vm.title, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "el-alert el-alert--error is-light", attrs: { "role": "alert" } }, [_c("i", { staticClass: "el-alert__icon el-icon-error is-big" }), _c("div", { staticClass: "el-alert__content" }, [_c("span", { staticClass: "el-alert__title is-bold fs-title" }, [_vm._v("¿Está seguro de eliminar al cliente " + _vm._s(_vm.record.name) + "?")]), _c("p", { staticClass: "el-alert__description text-justify mt-3 fs-description" }, [_c("strong", [_vm._v("Este proceso elimina al cliente y todos los recursos relacionados (base de datos, archivos, etc).")])])])])]), _c("div", { staticClass: "col-md-12 mt-5" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Ingrese el número de ruc o nombre de la empresa para confirmar la acción"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("p", [_c("el-tag", { attrs: { "type": "info" } }, [_c("b", [_vm._v(_vm._s(_vm.record.number))])]), _vm._v(" o "), _c("el-tag", { attrs: { "type": "info" } }, [_c("b", [_vm._v(_vm._s(_vm.record.name))])])], 1), _c("el-input", { on: { "input": _vm.inputCheckAvailableDelete }, model: { value: _vm.form.input_validate, callback: function($$v) {
    _vm.$set(_vm.form, "input_validate", $$v);
  }, expression: "form.input_validate" } })], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _vm.is_available_delete ? [_c("el-button", { attrs: { "loading": _vm.loading_submit, "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDelete();
  } } }, [_vm._v("Eliminar ")])] : [_c("el-button", { attrs: { "type": "info", "disabled": "" } }, [_vm._v("Eliminar ")])]], 2)]);
};
var _sfc_staticRenderFns$13 = [];
var __component__$13 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$13,
  _sfc_render$13,
  _sfc_staticRenderFns$13,
  false,
  null,
  "16a1e227",
  null,
  null
);
const ClientDelete = __component__$13.exports;
const _sfc_main$12 = {
  props: {
    style_div: {
      type: String,
      required: false,
      default: ""
    },
    entity_description: {
      type: String,
      required: true
    },
    unlimited: {
      type: Boolean,
      required: true
    },
    quantity: {
      required: true
    },
    max_quantity: {
      required: true
    }
  },
  data() {
    return {};
  },
  computed: {
    exceedsLimit() {
      return !this.unlimited && parseFloat(this.quantity) > parseFloat(this.max_quantity);
    }
  },
  async created() {
  },
  methods: {}
};
var _sfc_render$12 = function render12() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { style: _vm.style_div }, [_vm.exceedsLimit ? [_c("el-popover", { attrs: { "content": `El límite de ${_vm.entity_description} fue superado.`, "placement": "top-start", "trigger": "hover", "width": "220" } }, [_c("label", { staticClass: "text-danger", attrs: { "slot": "reference" }, slot: "reference" }, [_c("strong", [_vm._v(_vm._s(_vm.quantity))])])])] : [_c("label", [_c("strong", [_vm._v(_vm._s(_vm.quantity))])])], _vm._v(" / "), _vm.unlimited ? [_c("i", { staticClass: "fas fa-infinity" })] : [_c("strong", [_vm._v(_vm._s(_vm.max_quantity))])]], 2);
};
var _sfc_staticRenderFns$12 = [];
var __component__$12 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$12,
  _sfc_render$12,
  _sfc_staticRenderFns$12,
  false,
  null,
  null,
  null,
  null
);
const DataLimitNotification = __component__$12.exports;
const index_vue_vue_type_style_index_0_lang$3 = "";
const _sfc_main$11 = {
  mixins: [
    deletable,
    changeable
  ],
  props: [
    "deletePermission",
    "discUsed",
    "iUsed",
    "storageSize",
    "version",
    "canCreateClients"
  ],
  components: {
    // CompaniesForm,
    ChartLine: ChartLine$1,
    ClientPayments,
    AccountStatus,
    ClientDelete,
    DataLimitNotification,
    DemoConfiguration
  },
  data() {
    return {
      resellerLimits: null,
      searchQuery: "",
      selectBillingDate: "",
      showDialogEdit: false,
      showDialog: false,
      showDialogPayments: false,
      showDialogAccountStatus: false,
      resource: "clients",
      recordId: null,
      records: [],
      mainWebClientId: null,
      isLoading: true,
      checkLimitUsers: true,
      text_limit_doc: null,
      text_limit_users: null,
      loaded: false,
      chartDataLoaded: false,
      year: moment().format("YYYY"),
      total_documents: 0,
      filters: {
        entorno: "",
        plan: "",
        bloqueo: ""
      },
      dataChartLine: {
        labels: [],
        datasets: [
          {
            // label: 'Data One',
            // backgroundColor: '#f87979',
            data: []
          }
        ]
      },
      showDialogDelete: false,
      record: {},
      showDemoConfiguration: false,
      planColors: ["#667eea", "#11c26d", "#ffa726", "#26c6da", "#ff7043"],
      showLeftShadow: false,
      showRightShadow: false,
      isFiltersVisible: false,
      columns: {
        nombre: {
          title: "Nombre",
          visible: true
        },
        ruc: {
          title: "RUC",
          visible: true
        },
        plan: {
          title: "Plan",
          visible: true
        },
        correo: {
          title: "Correo",
          visible: true
        },
        entorno: {
          title: "Entorno",
          visible: true
        },
        total_comprobantes: {
          title: "Total de Comprobantes",
          visible: false
        },
        notificaciones: {
          title: "Notificaciones",
          visible: true
        },
        inicio_ciclo: {
          title: "Inicio Ciclo Facturación",
          visible: false
        },
        comprobantes_ciclo: {
          title: "Comprobantes Ciclo Facturación",
          visible: true
        },
        usuarios: {
          title: "Usuarios",
          visible: true
        },
        sucursales: {
          title: "Sucursales",
          visible: false
        },
        ventas_mes: {
          title: "Ventas (Mes)",
          visible: false
        },
        mensajes_whatsapp: {
          title: "Mensajes WhatsApp",
          visible: true
        },
        fecha_creacion: {
          title: "F.Creación",
          visible: true
        },
        consultas_api: {
          title: "Consultas API Peru (mes)",
          visible: false
        },
        notas_venta: {
          title: "Cant.Notas de venta",
          visible: false
        },
        total_mes: {
          title: "Total (Comprobantes por mes)",
          visible: false
        },
        total_pse: {
          title: "Total (Comprobantes a PSE)",
          visible: false
        },
        total_notas: {
          title: "Total (Comprobantes notas de venta)",
          visible: false
        },
        bloquear_cuenta: {
          title: "Bloquear cuenta",
          visible: true
        },
        limitar_doc: {
          title: "Limitar Doc.",
          visible: false
        },
        limitar_usuarios: {
          title: "Limitar Usuarios",
          visible: false
        },
        limitar_sucursales: {
          title: "Limitar Sucursales",
          visible: false
        },
        limitar_ventas: {
          title: "Limitar Ventas (Mes)",
          visible: false
        }
      }
    };
  },
  async mounted() {
    this.loaded = false;
    this.chartDataLoaded = false;
    try {
      const response = await this.$http.get(`/${this.resource}/charts`);
      let line = response.data.line;
      if (line && line.labels && line.data) {
        this.dataChartLine.labels = line.labels;
        this.dataChartLine.datasets[0].data = line.data;
        this.total_documents = response.data.total_documents || 0;
        this.$nextTick(() => {
          this.chartDataLoaded = true;
        });
      } else {
        this.dataChartLine.labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];
        this.dataChartLine.datasets[0].data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        this.total_documents = 0;
        this.chartDataLoaded = true;
      }
    } catch (error) {
      console.error("Error loading chart data:", error);
      this.dataChartLine.labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];
      this.dataChartLine.datasets[0].data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.total_documents = 0;
      this.chartDataLoaded = true;
    }
    this.loaded = true;
    this.initScrollShadow();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
      this.getResellerLimits();
    });
    this.getData();
    this.getMainWeb();
    this.checkLimit();
    this.getResellerLimits();
    this.text_limit_doc = "El límite de comprobantes fue superado";
    this.text_limit_users = "El límite de usuarios fue superado";
    this.loadColumnVisibility();
  },
  computed: {
    kpiActivos() {
      return this.records.filter((r) => !r.locked_tenant).length;
    },
    kpiBloqueados() {
      return this.records.filter((r) => r.locked_tenant).length;
    },
    kpiProduccion() {
      return this.records.filter((r) => r.soap_type == "02").length;
    },
    kpiDemo() {
      return this.records.filter((r) => r.soap_type == "01").length;
    },
    kpiInterno() {
      return this.records.filter((r) => r.soap_type == "03").length;
    },
    kpiPctProduccion() {
      if (!this.records.length)
        return 0;
      return Math.round(this.kpiProduccion / this.records.length * 100);
    },
    kpiDocsMes() {
      return this.records.reduce((s, r) => s + (r.current_count_doc_month || 0), 0);
    },
    kpiAlertas() {
      return this.records.filter((r) => r.document_not_sent > 0 || r.document_to_be_regularized > 0 || r.document_to_be_canceled > 0).length;
    },
    topPlanes() {
      const counts = {};
      this.records.forEach((r) => {
        const p = r.plan || "Sin plan";
        counts[p] = (counts[p] || 0) + 1;
      });
      return Object.entries(counts).map(([plan, count]) => ({ plan, count })).sort((a, b) => b.count - a.count).slice(0, 5);
    },
    limitDonuts() {
      if (!this.resellerLimits)
        return [];
      const defs = [
        { key: "clientes", label: "Empresas", format: (v) => this.formatNum(v) },
        { key: "documentos_mensual", label: "Comprobantes del mes", format: (v) => this.formatNum(v) },
        { key: "almacenamiento", label: "Almacenamiento", format: (v) => this.formatBytes(v) }
      ];
      return defs.filter((d) => this.resellerLimits[d.key] && this.resellerLimits[d.key].source === "api").map((d) => {
        const row = this.resellerLimits[d.key];
        const limit = Number(row.limit) || 0;
        const used = row.used === null || row.used === void 0 ? null : Number(row.used);
        const limited = limit > 0;
        const pct = limited && used !== null ? Math.min(100, Math.round(used / limit * 1e3) / 10) : 0;
        const exceeded = !!row.exceeded || limited && used !== null && used >= limit;
        let color = "#3b82f6";
        if (!limited)
          color = "#94a3b8";
        else if (exceeded || pct >= 90)
          color = "#ef4444";
        else if (pct >= 75)
          color = "#f59e0b";
        return {
          key: d.key,
          label: d.label,
          used: used === null ? "sin medir" : d.format(used),
          limit: limited ? d.format(limit) : "Ilimitado",
          limited,
          pct,
          exceeded,
          color
        };
      });
    },
    envDonutSegments() {
      const total = this.records.length;
      if (!total)
        return [];
      const segs = [
        { label: "Producción", count: this.kpiProduccion, color: "#3b82f6" },
        { label: "Demo", count: this.kpiDemo, color: "#f59e0b" },
        { label: "Interno", count: this.kpiInterno, color: "#06b6d4" }
      ];
      let acc = 0;
      return segs.filter((s) => s.count > 0).map((s) => {
        const pct = parseFloat((s.count / total * 100).toFixed(2));
        const offset = -acc;
        acc += pct;
        return { ...s, pct, offset };
      });
    },
    planDonutSegments() {
      const total = this.records.length;
      if (!total || !this.topPlanes.length)
        return [];
      let acc = 0;
      return this.topPlanes.map((item, idx) => {
        const pct = parseFloat((item.count / total * 100).toFixed(2));
        const offset = -acc;
        acc += pct;
        return { ...item, pct, offset, color: this.planColors[idx % this.planColors.length] };
      });
    },
    filteredRecords() {
      let filtered = this.records;
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter((row) => {
          return row.name && row.name.toLowerCase().includes(query) || row.hostname && row.hostname.toLowerCase().includes(query) || row.email && row.email.toLowerCase().includes(query) || row.number && row.number.toLowerCase().includes(query);
        });
      }
      if (this.filters.entorno) {
        filtered = filtered.filter((row) => {
          return row.soap_type === this.filters.entorno;
        });
      }
      if (this.filters.plan) {
        filtered = filtered.filter((row) => {
          return row.plan === this.filters.plan;
        });
      }
      if (this.filters.bloqueo !== "") {
        filtered = filtered.filter((row) => {
          const isBlocked = Boolean(row.locked_tenant);
          if (this.filters.bloqueo === "1") {
            return isBlocked;
          } else if (this.filters.bloqueo === "0") {
            return !isBlocked;
          }
          return true;
        });
      }
      return filtered;
    },
    availablePlans() {
      const plans = [...new Set(this.records.map((record) => record.plan).filter((plan) => plan))];
      return plans.sort();
    },
    columnsComputed: function() {
      return this.columns;
    },
    hasActiveFilters() {
      return !!(this.searchQuery || this.filters.entorno || this.filters.plan || this.filters.bloqueo !== "");
    }
  },
  methods: {
    formatNum(n) {
      return (n || 0).toLocaleString("es-PE");
    },
    getResellerLimits() {
      this.$http.get("clients/reseller-limits").then((response) => {
        this.resellerLimits = response.data;
      }).catch(() => {
        this.resellerLimits = null;
      });
    },
    formatBytes(bytes) {
      const value = Number(bytes) || 0;
      if (value === 0)
        return "0 B";
      const units = ["B", "KB", "MB", "GB", "TB"];
      const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
      const size = value / Math.pow(1024, exponent);
      return `${size.toFixed(exponent === 0 ? 0 : 2)} ${units[exponent]}`;
    },
    checkLimit() {
      this.isLoading = true;
      this.$http.get("clients/confirm-limit-reseller").then((response) => {
        if (response.data.success) {
          this.checkLimitUsers = true;
        } else {
          this.checkLimitUsers = false;
        }
      }).finally(() => {
        this.isLoading = false;
      }).catch((error) => {
        console.error("Error al verificar el límite:", error);
        this.checkLimitUsers = true;
      });
    },
    saveColumnVisibility() {
      localStorage.setItem("columnVisibilityClients", JSON.stringify(this.columns));
    },
    loadColumnVisibility() {
      const savedColumns = localStorage.getItem("columnVisibilityClients");
      if (savedColumns) {
        const parsed = JSON.parse(savedColumns);
        Object.keys(this.columns).forEach((key) => {
          if (parsed[key] && typeof parsed[key].visible === "boolean") {
            this.columns[key].visible = parsed[key].visible;
          }
        });
      }
    },
    applyFilters() {
      console.log("Filtros aplicados:", this.filters);
      this.$nextTick(() => {
        const totalRecords = this.records.length;
        const filteredCount = this.filteredRecords.length;
        if (this.filters.bloqueo !== "" && filteredCount === 0) {
          const filterType = this.filters.bloqueo === "1" ? "bloqueados" : "activos";
          console.log(`No se encontraron clientes ${filterType} de un total de ${totalRecords} registros`);
        }
      });
    },
    clearFilters() {
      this.filters.entorno = "";
      this.filters.plan = "";
      this.filters.bloqueo = "";
      this.searchQuery = "";
    },
    toggleFilters() {
      this.isFiltersVisible = !this.isFiltersVisible;
    },
    getEntornoLabel(value) {
      const entornos = {
        "01": "Demo",
        "02": "Producción",
        "03": "Interno"
      };
      return entornos[value] || value;
    },
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    handleCommand(command) {
      switch (command.action) {
        case "password":
          this.clickPassword(command.id);
          break;
        case "delete":
          this.clickDelete(command.row);
          break;
        case "edit":
          this.clickEdit(command.id);
          break;
        case "demoConfig":
          this.clickDemoConfiguration(command.id);
          break;
        case "secretLogin":
          this.clickSecretLogin(command.id);
          break;
        case "payments":
          this.clickPayments(command.id);
          break;
        case "accountStatus":
          this.clickAccountStatus(command.id);
          break;
        case "mainWeb":
          this.setMainWeb(command.id);
          break;
      }
    },
    getMainWeb() {
      this.$http.get(`/${this.resource}/main-web`).then((response) => {
        this.mainWebClientId = response.data.main_web_client_id;
      }).catch(() => {
      });
    },
    setMainWeb(id) {
      this.$http.post(`/${this.resource}/set-main-web`, { client_id: id }).then((response) => {
        if (response.data.success) {
          this.mainWebClientId = response.data.main_web_client_id;
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message || "No se pudo actualizar la web principal.");
        }
      }).catch((error) => {
        const msg = error.response && error.response.data && error.response.data.message ? error.response.data.message : "No se pudo actualizar la web principal.";
        this.$message.error(msg);
      });
    },
    initScrollShadow() {
      this.$nextTick(() => {
        const container = this.$refs.scrollContainer;
        if (!container)
          return;
        container.addEventListener("scroll", () => {
          const isScrolled = container.scrollLeft > 0;
          const thSticky = container.querySelector("th.sticky-column");
          const tdStickies = container.querySelectorAll("tbody td.sticky-column");
          if (thSticky) {
            if (isScrolled)
              thSticky.classList.add("scroll-active");
            else
              thSticky.classList.remove("scroll-active");
          }
          tdStickies.forEach((td) => {
            if (isScrolled)
              td.classList.add("scroll-active");
            else
              td.classList.remove("scroll-active");
          });
        });
        container.dispatchEvent(new Event("scroll"));
      });
    },
    changeLockedTenant(row) {
      this.$http.post(`${this.resource}/locked_tenant`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
      });
    },
    changeLockedUser(row) {
      this.$http.post(`${this.resource}/locked_user`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
      });
    },
    changeLockedByColumn(row, column) {
      const params = { ...row };
      params.column = column;
      this.$http.post(`${this.resource}/locked-by-column`, params).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
      });
    },
    setStartBillingCycle(event, id) {
      this.$http.post(`${this.resource}/set_billing_cycle`, {
        id,
        start_billing_cycle: event
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.$eventHub.$emit("reloadData");
      });
    },
    changeLockedEmission(row) {
      this.$http.post(`${this.resource}/locked_emission`, row).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
      });
    },
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickPayments(recordId = null) {
      this.recordId = recordId;
      this.showDialogPayments = true;
    },
    clickAccountStatus(recordId = null) {
      this.recordId = recordId;
      this.showDialogAccountStatus = true;
    },
    clickSecretLogin(clientId) {
      const form = document.createElement("form");
      form.method = "POST";
      form.action = `/secret-login`;
      form.target = "_blank";
      form.style.display = "none";
      const csrfToken = document.head.querySelector('meta[name="csrf-token"]').content;
      const csrfInput = document.createElement("input");
      csrfInput.type = "hidden";
      csrfInput.name = "_token";
      csrfInput.value = csrfToken;
      form.appendChild(csrfInput);
      const clientIdInput = document.createElement("input");
      clientIdInput.type = "hidden";
      clientIdInput.name = "client_id";
      clientIdInput.value = clientId;
      form.appendChild(clientIdInput);
      document.body.appendChild(form);
      form.submit();
    },
    clickPassword(id) {
      this.change(`/${this.resource}/password/${id}`);
    },
    clickDelete(record) {
      this.record = record;
      this.showDialogDelete = true;
    },
    clickEdit(recordId) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDemoConfiguration(recordId = null) {
      this.recordId = recordId;
      this.showDemoConfiguration = true;
    }
  }
};
var _sfc_render$11 = function render13() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-layout-dashboard", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1" } }), _c("path", { attrs: { "d": "M5 16h4a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1" } }), _c("path", { attrs: { "d": "M15 12h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1" } }), _c("path", { attrs: { "d": "M15 4h4a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1" } })])])]), _vm._m(0)]), _c("div", { staticClass: "row px-2 mb-3" }, [_c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Total Clientes")]), _c("svg", { staticClass: "shad-kpi-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" } }), _c("path", { attrs: { "d": "M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } }), _c("path", { attrs: { "d": "M16 3.13a4 4 0 0 1 0 7.75" } }), _c("path", { attrs: { "d": "M21 21v-2a4 4 0 0 0 -3 -3.85" } })])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.records.length))]), _c("div", { staticClass: "shad-kpi-desc" }, [_c("span", { staticClass: "shad-kpi-green" }, [_vm._v(_vm._s(_vm.kpiActivos))]), _vm._v(" activos · "), _c("span", { class: _vm.kpiBloqueados > 0 ? "shad-kpi-red" : "" }, [_vm._v(_vm._s(_vm.kpiBloqueados))]), _vm._v(" bloqueados")])])]), _c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("En Producción")]), _c("svg", { staticClass: "shad-kpi-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M9 8l1 0" } }), _c("path", { attrs: { "d": "M9 12l1 0" } }), _c("path", { attrs: { "d": "M9 16l1 0" } }), _c("path", { attrs: { "d": "M14 8l1 0" } }), _c("path", { attrs: { "d": "M14 12l1 0" } }), _c("path", { attrs: { "d": "M14 16l1 0" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16" } })])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.kpiProduccion))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v(_vm._s(_vm.kpiPctProduccion) + "% del total de clientes")])])]), _c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("En Demo")]), _c("svg", { staticClass: "shad-kpi-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 3l-6 18" } }), _c("path", { attrs: { "d": "M15 3l6 18" } }), _c("path", { attrs: { "d": "M4 14l16 0" } }), _c("path", { attrs: { "d": "M12 3c-1.333 4.667 -2 8 -2 10c0 3 .667 5.333 2 7" } }), _c("path", { attrs: { "d": "M12 3c1.333 4.667 2 8 2 10c0 3 -.667 5.333 -2 7" } })])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.kpiDemo))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v(_vm._s(_vm.kpiInterno) + " entorno interno")])])]), _c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Total Comprobantes")]), _c("svg", { staticClass: "shad-kpi-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 9l1 0" } }), _c("path", { attrs: { "d": "M9 13l6 0" } }), _c("path", { attrs: { "d": "M9 17l6 0" } })])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.formatNum(_vm.total_documents)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("Historial acumulado")])])]), _c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Docs. este Mes")]), _c("svg", { staticClass: "shad-kpi-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 17l0 -5" } }), _c("path", { attrs: { "d": "M12 17l0 -3" } }), _c("path", { attrs: { "d": "M15 17l0 -1" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } })])]), _c("div", { staticClass: "shad-kpi-value" }, [_vm._v(_vm._s(_vm.formatNum(_vm.kpiDocsMes)))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v("Ciclo actual en curso")])])]), _c("div", { staticClass: "col-xl-2 col-md-4 col-6 mb-3" }, [_c("div", { staticClass: "shad-kpi", class: _vm.kpiAlertas > 0 ? "shad-kpi-danger" : "" }, [_c("div", { staticClass: "shad-kpi-header" }, [_c("span", { staticClass: "shad-kpi-label" }, [_vm._v("Con Alertas")]), _c("svg", { staticClass: "shad-kpi-icon", style: _vm.kpiAlertas > 0 ? "color:#ef4444" : "", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" } }), _c("path", { attrs: { "d": "M9 17v1a3 3 0 0 0 6 0v-1" } })])]), _c("div", { staticClass: "shad-kpi-value", style: _vm.kpiAlertas > 0 ? "color:#ef4444" : "" }, [_vm._v(_vm._s(_vm.kpiAlertas))]), _c("div", { staticClass: "shad-kpi-desc" }, [_vm._v(_vm._s(_vm.kpiAlertas > 0 ? "Clientes con docs pendientes" : "Sin alertas activas"))])])])]), _c("div", { staticClass: "row px-2 mb-md-4" }, [_c("div", { staticClass: "col-lg-8 d-flex flex-column mb-3" }, [_c("div", { staticClass: "card flex-fill" }, [_c("div", { staticClass: "card-body p-0 m-0" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "chart-data-selector ready ps-3 pe-4 pt-4" }, [_c("div", { staticClass: "chart-data-selector-items" }, [_vm.chartDataLoaded && _vm.dataChartLine.labels.length > 0 ? _c("chart-line", { attrs: { "data": _vm.dataChartLine } }) : _c("div", { staticClass: "d-flex align-items-center justify-content-center", staticStyle: { "height": "200px" } }, [_c("div", { staticClass: "spinner-border text-primary", attrs: { "role": "status" } }, [_c("span", { staticClass: "sr-only" }, [_vm._v("Cargando gráfico...")])])])], 1)])])]), _c("div", { staticClass: "row px-4 mt-2 pb-3" }, [_c("div", { staticClass: "col-2 font-weight-bold text-primary-new" }, [_vm._v(_vm._s(_vm.year))]), _c("div", { staticClass: "col-10 font-weight-semibold text-end" }, [_vm._v("Comprobantes generados por mes")])])])])]), _c("div", { staticClass: "col-lg-4 d-flex flex-column mb-3" }, [_c("div", { staticClass: "card mb-0 flex-fill" }, [_c("div", { staticClass: "card-body p-4 m-0" }, [_vm.limitDonuts.length ? [_c("p", { staticClass: "donut-card-title" }, [_vm._v("Límites del plan")]), _vm._l(_vm.limitDonuts, function(item, i) {
    return _c("div", { key: item.key, staticClass: "donut-wrap", style: i ? "margin-top:14px" : "" }, [_c("div", { staticClass: "donut-svg-wrap" }, [_c("svg", { attrs: { "width": "76", "height": "76", "viewBox": "0 0 36 36" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#f1f5f9", "stroke-width": "3.8" } }), item.limited && item.pct > 0 ? _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": item.color, "stroke-width": "3.8", "stroke-dasharray": `${item.pct} ${100 - item.pct}`, "stroke-linecap": "butt", "transform": "rotate(-90 18 18)" } }) : _vm._e()]), _c("div", { staticClass: "donut-center" }, [_c("span", { staticClass: "donut-center-num", staticStyle: { "font-size": "13px" } }, [_vm._v(_vm._s(item.limited ? item.pct + "%" : "∞"))])])]), _c("div", { staticClass: "donut-legend" }, [_c("div", { staticClass: "donut-legend-row" }, [_c("span", { staticClass: "donut-legend-dot", style: `background:${item.color}` }), _c("span", { staticClass: "donut-legend-name" }, [_vm._v(_vm._s(item.label))])]), _c("div", { staticClass: "donut-legend-row" }, [_c("span", { staticClass: "donut-legend-count", style: `color:${item.color}` }, [_vm._v(_vm._s(item.used))]), _c("span", { staticClass: "donut-legend-pct", staticStyle: { "text-align": "left" } }, [_vm._v("/ " + _vm._s(item.limit))])]), item.exceeded ? _c("div", { staticClass: "donut-legend-row", staticStyle: { "color": "#ef4444", "font-size": "11px", "font-weight": "600" } }, [_vm._v(" Límite superado ")]) : _vm._e()])]);
  })] : [_c("p", { staticClass: "donut-card-title" }, [_vm._v("Distribución por Entorno")]), _c("div", { staticClass: "donut-wrap" }, [_c("div", { staticClass: "donut-svg-wrap" }, [_c("svg", { attrs: { "width": "100", "height": "100", "viewBox": "0 0 36 36" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#f1f5f9", "stroke-width": "3.8" } }), !_vm.records.length ? _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#e2e8f0", "stroke-width": "3.8" } }) : _vm._e(), _vm._l(_vm.envDonutSegments, function(seg, i) {
    return _c("circle", { key: i, attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": seg.color, "stroke-width": "3.8", "stroke-dasharray": `${seg.pct} ${100 - seg.pct}`, "stroke-dashoffset": seg.offset, "stroke-linecap": "butt", "transform": "rotate(-90 18 18)" } });
  })], 2), _c("div", { staticClass: "donut-center" }, [_c("span", { staticClass: "donut-center-num" }, [_vm._v(_vm._s(_vm.records.length))]), _c("span", { staticClass: "donut-center-lbl" }, [_vm._v("total")])])]), _c("div", { staticClass: "donut-legend" }, [_vm._l(_vm.envDonutSegments, function(seg, i) {
    return _c("div", { key: i, staticClass: "donut-legend-row" }, [_c("span", { staticClass: "donut-legend-dot", style: `background:${seg.color}` }), _c("span", { staticClass: "donut-legend-name" }, [_vm._v(_vm._s(seg.label))]), _c("span", { staticClass: "donut-legend-count", style: `color:${seg.color}` }, [_vm._v(_vm._s(seg.count))]), _c("span", { staticClass: "donut-legend-pct" }, [_vm._v(_vm._s(seg.pct) + "%")])]);
  }), _vm.kpiBloqueados > 0 ? _c("div", { staticClass: "donut-legend-row", staticStyle: { "margin-top": "5px", "padding-top": "5px", "border-top": "1px solid #f1f5f9" } }, [_c("span", { staticClass: "donut-legend-dot", staticStyle: { "background": "#ef4444" } }), _c("span", { staticClass: "donut-legend-name" }, [_vm._v("Bloqueados")]), _c("span", { staticClass: "donut-legend-count", staticStyle: { "color": "#ef4444" } }, [_vm._v(_vm._s(_vm.kpiBloqueados))]), _c("span", { staticClass: "donut-legend-pct" }, [_vm._v("—")])]) : _vm._e()], 2)]), _c("hr", { staticStyle: { "border-color": "#f1f5f9", "margin": "12px 0" } }), _c("p", { staticClass: "donut-card-title" }, [_vm._v("Planes más usados")]), _c("div", { staticClass: "donut-wrap" }, [_c("div", { staticClass: "donut-svg-wrap" }, [_c("svg", { attrs: { "width": "100", "height": "100", "viewBox": "0 0 36 36" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#f1f5f9", "stroke-width": "3.8" } }), !_vm.topPlanes.length ? _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#e2e8f0", "stroke-width": "3.8" } }) : _vm._e(), _vm._l(_vm.planDonutSegments, function(seg, i) {
    return _c("circle", { key: i, attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": seg.color, "stroke-width": "3.8", "stroke-dasharray": `${seg.pct} ${100 - seg.pct}`, "stroke-dashoffset": seg.offset, "stroke-linecap": "butt", "transform": "rotate(-90 18 18)" } });
  })], 2), _c("div", { staticClass: "donut-center" }, [_c("span", { staticClass: "donut-center-num" }, [_vm._v(_vm._s(_vm.topPlanes.length))]), _c("span", { staticClass: "donut-center-lbl" }, [_vm._v("planes")])])]), _c("div", { staticClass: "donut-legend" }, [_vm._l(_vm.planDonutSegments, function(seg, i) {
    return _c("div", { key: i, staticClass: "donut-legend-row" }, [_c("span", { staticClass: "donut-legend-dot", style: `background:${seg.color}` }), _c("span", { staticClass: "donut-legend-name", staticStyle: { "max-width": "90px", "overflow": "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" } }, [_vm._v(_vm._s(seg.plan))]), _c("span", { staticClass: "donut-legend-count", style: `color:${seg.color}` }, [_vm._v(_vm._s(seg.count))]), _c("span", { staticClass: "donut-legend-pct" }, [_vm._v(_vm._s(seg.pct) + "%")])]);
  }), !_vm.topPlanes.length ? _c("div", { staticClass: "donut-legend-row", staticStyle: { "color": "#94a3b8", "font-size": "11px" } }, [_vm._v("Cargando...")]) : _vm._e()], 2)])]], 2)])])]), _c("div", { staticClass: "row px-2 mb-1", staticStyle: { "display": "none" } }, [_c("div", { staticClass: "col-md-3 col-6 mb-3" }, [_c("div", { staticClass: "sys-card" }, [_c("div", { staticClass: "sys-icon", staticStyle: { "background": "linear-gradient(135deg,#667eea,#764ba2)" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 5m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M12 9v.01" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0" } })])]), _c("div", { staticClass: "sys-data" }, [_c("div", { staticClass: "sys-value" }, [_vm._v(_vm._s(_vm.discUsed))]), _c("div", { staticClass: "sys-label" }, [_vm._v("Disco Duro")]), _c("a", { staticClass: "sys-action", attrs: { "href": "https://docs.google.com/document/d/1hpEQUs9OFha_35yyLb1cMKeluD-dEku5lQsQ3TJFib8/edit", "target": "_blank" } }, [_vm._v("Incrementar")])]), _c("div", { staticClass: "sys-ring" }, [_c("svg", { attrs: { "viewBox": "0 0 36 36", "width": "44", "height": "44" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15", "fill": "none", "stroke": "#f0f0f8", "stroke-width": "3" } }), _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15", "fill": "none", "stroke": "#667eea", "stroke-width": "3", "stroke-dasharray": "94.2", "stroke-dashoffset": 94.2 - 94.2 * Math.min(parseFloat(_vm.discUsed) || 0, 100) / 100, "stroke-linecap": "round", "transform": "rotate(-90 18 18)" } })])])])]), _c("div", { staticClass: "col-md-3 col-6 mb-3" }, [_c("div", { staticClass: "sys-card" }, [_c("div", { staticClass: "sys-icon", staticStyle: { "background": "linear-gradient(135deg,#26c6da,#00838f)" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 3m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M3 12m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M7 8l0 .01" } }), _c("path", { attrs: { "d": "M7 17l0 .01" } })])]), _c("div", { staticClass: "sys-data" }, [_c("div", { staticClass: "sys-value" }, [_vm._v(_vm._s(_vm.iUsed))]), _c("div", { staticClass: "sys-label" }, [_vm._v("Inodes")]), _c("a", { staticClass: "sys-action", attrs: { "href": "https://drive.google.com/open?id=1foPKDI3V3Z9uKTjRc2SPSoztVSOBevPAluT2BqFbfxA", "target": "_blank" } }, [_vm._v("Limpiar")])]), _c("div", { staticClass: "sys-ring" }, [_c("svg", { attrs: { "viewBox": "0 0 36 36", "width": "44", "height": "44" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15", "fill": "none", "stroke": "#f0f0f8", "stroke-width": "3" } }), _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15", "fill": "none", "stroke": "#26c6da", "stroke-width": "3", "stroke-dasharray": "94.2", "stroke-dashoffset": 94.2 - 94.2 * Math.min(parseFloat(_vm.iUsed) || 0, 100) / 100, "stroke-linecap": "round", "transform": "rotate(-90 18 18)" } })])])])]), _c("div", { staticClass: "col-md-3 col-6 mb-3" }, [_c("div", { staticClass: "sys-card" }, [_c("div", { staticClass: "sys-icon", staticStyle: { "background": "linear-gradient(135deg,#11c26d,#00966f)" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } })])]), _c("div", { staticClass: "sys-data" }, [_c("div", { staticClass: "sys-value" }, [_vm._v(_vm._s(_vm.storageSize))]), _c("div", { staticClass: "sys-label" }, [_vm._v("Archivos generados")]), _c("span", { staticClass: "sys-action", staticStyle: { "cursor": "default", "color": "#ccc" } }, [_vm._v("—")])])])]), _c("div", { staticClass: "col-md-3 col-6 mb-3" }, [_c("div", { staticClass: "sys-card" }, [_vm._m(1), _c("div", { staticClass: "sys-data" }, [_c("div", { staticClass: "sys-value", staticStyle: { "font-size": "15px" } }, [_vm._v(_vm._s(_vm.version))]), _c("div", { staticClass: "sys-label" }, [_vm._v("Versión del sistema")]), _c("span", { staticClass: "sys-action", staticStyle: { "cursor": "default", "color": "#ccc" } }, [_vm._v("—")])])])])]), _c("div", { staticClass: "row mb-0 mt-3" }, [_c("div", { staticClass: "col-12" }, [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-users", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" } }), _c("path", { attrs: { "d": "M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } }), _c("path", { attrs: { "d": "M16 3.13a4 4 0 0 1 0 7.75" } }), _c("path", { attrs: { "d": "M21 21v-2a4 4 0 0 0 -3 -3.85" } })])])]), _vm._m(2), _c("div", { staticClass: "right-wrapper pull-right" }, [_vm.canCreateClients !== false ? _c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2 mb-3 primary-buton pull-end", attrs: { "type": "button", "disabled": !_vm.checkLimitUsers || _vm.isLoading }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa", class: {
    "fa-plus-circle": _vm.checkLimitUsers,
    "fa-exclamation-circle": !_vm.checkLimitUsers
  } }), _vm._v(" " + _vm._s(_vm.checkLimitUsers ? "Nuevo" : "Clientes máximos creados. Actualice su plan llamando al 944999965") + " ")])]) : _vm._e()])])])]), _c("div", { staticClass: "card", attrs: { "id": "client-list" } }, [_c("div", { staticClass: "card-body mx-2" }, [_c("div", { staticClass: "btn-filter-content mb-3 d-flex" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isFiltersVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleFilters } }, [_vm._v(" " + _vm._s(_vm.isFiltersVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _vm.hasActiveFilters ? _c("el-button", { attrs: { "type": "secondary" }, on: { "click": _vm.clearFilters } }, [_vm._v(" Limpiar Filtros ")]) : _vm._e()], 1), _vm.isFiltersVisible ? _c("div", { staticClass: "filter-section" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label mb-1" }, [_vm._v("Buscar:")]), _c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar por hostname, nombre, ruc o correo", "prefix-icon": "el-icon-search" }, on: { "input": _vm.applyFilters }, model: { value: _vm.searchQuery, callback: function($$v) {
    _vm.searchQuery = $$v;
  }, expression: "searchQuery" } })], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label mb-1" }, [_vm._v("Filtrar por Entorno:")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Todos los entornos" }, on: { "change": _vm.applyFilters }, model: { value: _vm.filters.entorno, callback: function($$v) {
    _vm.$set(_vm.filters, "entorno", $$v);
  }, expression: "filters.entorno" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "" } }), _c("el-option", { attrs: { "label": "Demo", "value": "01" } }), _c("el-option", { attrs: { "label": "Producción", "value": "02" } }), _c("el-option", { attrs: { "label": "Interno", "value": "03" } })], 1)], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label mb-1" }, [_vm._v("Filtrar por Plan:")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Todos los planes" }, on: { "change": _vm.applyFilters }, model: { value: _vm.filters.plan, callback: function($$v) {
    _vm.$set(_vm.filters, "plan", $$v);
  }, expression: "filters.plan" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "" } }), _vm._l(_vm.availablePlans, function(plan) {
    return _c("el-option", { key: plan, attrs: { "label": plan, "value": plan } });
  })], 2)], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label mb-1" }, [_vm._v("Estado de Cuenta:")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Todos los estados" }, on: { "change": _vm.applyFilters }, model: { value: _vm.filters.bloqueo, callback: function($$v) {
    _vm.$set(_vm.filters, "bloqueo", $$v);
  }, expression: "filters.bloqueo" } }, [_c("el-option", { attrs: { "label": "Todos", "value": "" } }), _c("el-option", { attrs: { "label": "Activos", "value": "0" } }), _c("el-option", { attrs: { "label": "Bloqueados", "value": "1" } })], 1)], 1)])]) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12" }, [_c("div", { staticClass: "text-end mt-2 me-2 data-table-visible-columns" }, [_c("el-dropdown", { attrs: { "hide-on-click": false, "placement": "bottom-end" } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas"), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { staticClass: "clients-columns-dropdown-menu", attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.columnsComputed, function(column, index) {
    return _c("el-dropdown-item", { key: index }, [column.title !== void 0 && column.visible !== void 0 ? _c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: column.visible, callback: function($$v) {
      _vm.$set(column, "visible", $$v);
    }, expression: "column.visible" } }, [_vm._v(_vm._s(column.title) + " ")]) : _vm._e()], 1);
  }), 1)], 1)], 1)])]), _c("div", { staticClass: "col-md-12 position-relative mt-4" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", { staticClass: "sticky-column" }, [_vm._v("Hostname")]), _vm.columns.bloquear_cuenta.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Bloquear "), _c("br"), _vm._v("cuenta")]) : _vm._e(), _vm.columns.nombre.visible ? _c("th", { staticClass: "column-name" }, [_vm._v("Nombre")]) : _vm._e(), _vm.columns.ruc.visible ? _c("th", [_vm._v("RUC")]) : _vm._e(), _vm.columns.plan.visible ? _c("th", [_vm._v("Plan")]) : _vm._e(), _vm.columns.correo.visible ? _c("th", [_vm._v("Correo")]) : _vm._e(), _vm.columns.entorno.visible ? _c("th", [_vm._v("Entorno")]) : _vm._e(), _vm.columns.total_comprobantes.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Total de"), _c("br"), _vm._v("Comprobantes")]) : _vm._e(), _vm.columns.notificaciones.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Notificaciones")]) : _vm._e(), _vm.columns.inicio_ciclo.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Inicio"), _c("br"), _vm._v("Ciclo Facturación")]) : _vm._e(), _vm.columns.comprobantes_ciclo.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Comprobantes"), _c("br"), _vm._v("Ciclo Facturación")]) : _vm._e(), _vm.columns.usuarios.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Usuarios")]) : _vm._e(), _vm.columns.sucursales.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Sucursales")]) : _vm._e(), _vm.columns.ventas_mes.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Ventas (Mes)")]) : _vm._e(), _vm.columns.mensajes_whatsapp.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Mensajes"), _c("br"), _vm._v("WhatsApp")]) : _vm._e(), _vm.columns.fecha_creacion.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("F.Creación")]) : _vm._e(), _vm.columns.consultas_api.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Consultas "), _c("br"), _vm._v("API Peru "), _c("br"), _vm._v("(mes)")]) : _vm._e(), _vm.columns.notas_venta.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Cant. "), _c("br"), _vm._v("Notas de venta")]) : _vm._e(), _vm.columns.total_mes.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Total"), _c("br"), _vm._m(3)]) : _vm._e(), _vm.columns.total_pse.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Total"), _c("br"), _vm._m(4)]) : _vm._e(), _vm.columns.total_notas.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Total"), _c("br"), _vm._m(5)]) : _vm._e(), _vm.columns.limitar_doc.visible ? _c("th", { staticClass: "text-end" }, [_vm._v("Limitar Doc.")]) : _vm._e(), _vm.columns.limitar_usuarios.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Limitar "), _c("br"), _vm._v("Usuarios")]) : _vm._e(), _vm.columns.limitar_sucursales.visible ? _c("th", { staticClass: "text-center" }, [_vm._v("Limitar "), _c("br"), _vm._v("Sucursales")]) : _vm._e(), _vm.columns.limitar_ventas.visible ? _c("th", { staticClass: "text-center" }, [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Límite de ventas mensual asociado al ciclo de facturación", "effect": "dark", "placement": "top" } }, [_c("label", [_vm._v("Limitar "), _c("br"), _vm._v("Ventas (Mes)")])])], 1) : _vm._e(), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]), _c("tbody", [_vm._l(_vm.filteredRecords, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", { staticClass: "sticky-column" }, [_c("a", { staticStyle: { "color": "black" }, attrs: { "href": `http://${row.hostname}`, "target": "_blank" } }, [_vm._v(_vm._s(row.hostname))])]), _vm.columns.bloquear_cuenta.visible ? _c("td", { staticClass: "text-center" }, [!row.locked ? [_c("el-switch", { staticStyle: { "display": "block" }, on: { "change": function($event) {
      return _vm.changeLockedTenant(row);
    } }, model: { value: row.locked_tenant, callback: function($$v) {
      _vm.$set(row, "locked_tenant", $$v);
    }, expression: "row.locked_tenant" } })] : _vm._e()], 2) : _vm._e(), _vm.columns.nombre.visible ? _c("td", { staticClass: "column-name table-cell" }, [_vm._v(" " + _vm._s(row.name) + " "), row.id === _vm.mainWebClientId ? _c("span", { staticClass: "main-web-badge", attrs: { "title": "Web principal del sistema" } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "currentColor", "stroke": "none" } }, [_c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z" } })]), _vm._v(" Web principal ")]) : _vm._e(), row.is_nrus ? _c("el-tag", { staticClass: "ms-1", attrs: { "type": "primary", "size": "mini" } }, [_vm._v("NRUS")]) : _vm._e()], 1) : _vm._e(), _vm.columns.ruc.visible ? _c("td", [_vm._v(_vm._s(row.number))]) : _vm._e(), _vm.columns.plan.visible ? _c("td", [_vm._v(_vm._s(row.plan))]) : _vm._e(), _vm.columns.correo.visible ? _c("td", [_vm._v(_vm._s(row.email))]) : _vm._e(), _vm.columns.entorno.visible ? _c("td", [row.soap_type == "01" ? _c("span", { staticClass: "badge badge-default" }, [_vm._v("Demo")]) : _vm._e(), row.soap_type == "02" ? _c("span", { staticClass: "badge badge-success" }, [_vm._v("Producción")]) : _vm._e(), row.soap_type == "03" ? _c("span", { staticClass: "badge badge-info" }, [_vm._v("Interno")]) : _vm._e()]) : _vm._e(), _vm.columns.total_comprobantes.visible ? _c("td", { staticClass: "text-center" }, [_c("label", [_c("strong", [_vm._v(_vm._s(row.count_doc))])])]) : _vm._e(), _vm.columns.notificaciones.visible ? _c("td", { staticClass: "d-flex justify-content-center" }, [row.document_not_sent > 0 || row.document_to_be_regularized > 0 || row.document_to_be_canceled > 0 ? [_c("el-tooltip", { staticClass: "item", attrs: { "content": "Comprobantes enviados / por enviar", "effect": "dark", "placement": "top-start" } }, [row.document_not_sent > 0 ? _c("el-badge", { staticClass: "item mx-2", attrs: { "value": row.document_not_sent, "type": row.document_not_sent == 0 ? "primary" : "danger" } }, [_c("i", { staticClass: "far fa-bell text-secondary" })]) : _vm._e()], 1), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Comprobantes pendientes de rectificación", "effect": "dark", "placement": "top-start" } }, [row.document_to_be_regularized > 0 ? _c("el-badge", { staticClass: "item mx-2", attrs: { "value": row.document_regularize_shipping, "type": row.document_regularize_shipping == 0 ? "primary" : "danger" } }, [_c("i", { staticClass: "fas fa-exclamation-triangle text-secondary" })]) : _vm._e()], 1), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Comprobantes por anular", "effect": "dark", "placement": "top-start" } }, [row.document_to_be_canceled > 0 ? _c("el-badge", { staticClass: "item mx-2", attrs: { "value": row.document_to_be_canceled, "type": row.document_to_be_canceled == 0 ? "primary" : "danger" } }, [_c("i", { staticClass: "fas fa-exclamation-circle text-secondary" })]) : _vm._e()], 1)] : [_c("span", { staticClass: "text-muted small d-flex align-items-center" }, [_vm._v(" Todo OK "), _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check ms-1 text-success", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })])])]], 2) : _vm._e(), _vm.columns.inicio_ciclo.visible ? _c("td", { staticClass: "text-center" }, [row.start_billing_cycle ? [_c("span"), _c("span", [_vm._v(_vm._s(row.start_billing_cycle))])] : [_c("el-date-picker", { attrs: { "placeholder": "...", "type": "date", "value-format": "yyyy-MM-dd" }, on: { "change": function($event) {
      return _vm.setStartBillingCycle($event, row.id);
    } }, model: { value: row.select_date_billing, callback: function($$v) {
      _vm.$set(row, "select_date_billing", $$v);
    }, expression: "row.select_date_billing" } })]], 2) : _vm._e(), _vm.columns.comprobantes_ciclo.visible ? _c("td", { staticClass: "text-center" }, [_c("strong", [row.sale_notes_quantity_if_include > 0 ? [_vm._v(" " + _vm._s(row.count_doc_month ? row.count_doc_month + row.sale_notes_quantity_if_include : 0) + " / ")] : [_vm._v(" " + _vm._s(row.count_doc_month ? row.count_doc_month : 0) + " / ")], row.max_documents == 0 ? [_c("i", { staticClass: "fas fa-infinity" })] : [_c("strong", [_vm._v(_vm._s(row.max_documents))])]], 2)]) : _vm._e(), _vm.columns.usuarios.visible ? _c("td", { staticClass: "text-center" }, [row.max_users !== 0 && row.count_user > row.max_users ? [_c("el-popover", { attrs: { "content": _vm.text_limit_users, "placement": "top-start", "trigger": "hover", "width": "220" } }, [_c("label", { staticClass: "text-danger", attrs: { "slot": "reference" }, slot: "reference" }, [_c("strong", [_vm._v(_vm._s(row.count_user))])])])] : [_c("label", [_c("strong", [_vm._v(_vm._s(row.count_user))])])], _vm._v(" / "), row.max_users == 0 ? [_c("i", { staticClass: "fas fa-infinity" })] : [_c("strong", [_vm._v(_vm._s(row.max_users))])]], 2) : _vm._e(), _vm.columns.sucursales.visible ? _c("td", { staticClass: "text-center" }, [_c("data-limit-notification", { attrs: { "entity_description": "sucursales", "unlimited": row.establishments_unlimited, "quantity": row.quantity_establishments, "max_quantity": row.max_quantity_establishments } })], 1) : _vm._e(), _vm.columns.ventas_mes.visible ? _c("td", { staticClass: "text-center" }, [_c("data-limit-notification", { attrs: { "entity_description": "ventas", "style_div": "width: 150px !important", "unlimited": row.sales_unlimited, "quantity": row.monthly_sales_total, "max_quantity": row.max_sales_limit } })], 1) : _vm._e(), _vm.columns.mensajes_whatsapp.visible ? _c("td", { staticClass: "text-center" }, [_c("data-limit-notification", { attrs: { "entity_description": "mensajes de WhatsApp", "unlimited": row.whatsapp_messages_unlimited, "quantity": row.count_whatsapp_month, "max_quantity": row.max_whatsapp_messages } })], 1) : _vm._e(), _vm.columns.fecha_creacion.visible ? _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.created_at))]) : _vm._e(), _vm.columns.consultas_api.visible ? _c("td", [_vm._v(_vm._s(row.queries_to_apiperu))]) : _vm._e(), _vm.columns.notas_venta.visible ? _c("td", { staticClass: "text-center" }, [_c("strong", [_vm._v(_vm._s(row.count_sales_notes))])]) : _vm._e(), _vm.columns.total_mes.visible ? _c("td", { staticClass: "text-center" }, [_c("strong", [_vm._v(_vm._s(row.current_count_doc_month))])]) : _vm._e(), _vm.columns.total_pse.visible ? _c("td", { staticClass: "text-center" }, [_c("strong", [_vm._v(_vm._s(row.count_doc_pse))])]) : _vm._e(), _vm.columns.total_notas.visible ? _c("td", { staticClass: "text-center" }, [_c("strong", [_vm._v(_vm._s(row.count_doc_month + row.count_sales_notes_month))])]) : _vm._e(), _vm.columns.limitar_doc.visible ? _c("td", { staticClass: "text-center" }, [_c("el-switch", { staticStyle: { "display": "block" }, on: { "change": function($event) {
      return _vm.changeLockedEmission(row);
    } }, model: { value: row.locked_emission, callback: function($$v) {
      _vm.$set(row, "locked_emission", $$v);
    }, expression: "row.locked_emission" } })], 1) : _vm._e(), _vm.columns.limitar_usuarios.visible ? _c("td", { staticClass: "text-center" }, [_c("el-switch", { staticStyle: { "display": "block" }, on: { "change": function($event) {
      return _vm.changeLockedUser(row);
    } }, model: { value: row.locked_users, callback: function($$v) {
      _vm.$set(row, "locked_users", $$v);
    }, expression: "row.locked_users" } })], 1) : _vm._e(), _vm.columns.limitar_sucursales.visible ? _c("td", { staticClass: "text-center" }, [_c("el-switch", { staticStyle: { "display": "block" }, on: { "change": function($event) {
      return _vm.changeLockedByColumn(row, "locked_create_establishments");
    } }, model: { value: row.locked_create_establishments, callback: function($$v) {
      _vm.$set(row, "locked_create_establishments", $$v);
    }, expression: "row.locked_create_establishments" } })], 1) : _vm._e(), _vm.columns.limitar_ventas.visible ? _c("td", { staticClass: "text-center" }, [_c("el-switch", { staticStyle: { "display": "block" }, on: { "change": function($event) {
      return _vm.changeLockedByColumn(row, "restrict_sales_limit");
    } }, model: { value: row.restrict_sales_limit, callback: function($$v) {
      _vm.$set(row, "restrict_sales_limit", $$v);
    }, expression: "row.restrict_sales_limit" } })], 1) : _vm._e(), _c("td", { staticClass: "text-end" }, [_c("el-dropdown", { attrs: { "trigger": "click", "placement": "bottom-end" }, on: { "command": _vm.handleCommand } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text", "size": "small" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": { action: "edit", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), _c("el-dropdown-item", { attrs: { "command": { action: "secretLogin", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-dual-screen me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 4l8 3v15l-8 -3z" } }), _c("path", { attrs: { "d": "M13 19h6v-15h-14" } })]), _vm._v(" Acceso Maestro ")]), _c("el-dropdown-item", { attrs: { "command": { action: "mainWeb", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-star me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z" } })]), _vm._v(" " + _vm._s(row.id === _vm.mainWebClientId ? "Quitar web principal" : "Marcar como web principal") + " ")]), row.soap_type == "01" ? _c("el-dropdown-item", { attrs: { "command": { action: "demoConfig", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-settings me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } })]), _vm._v(" Configurar Demo ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": { action: "payments", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash-banknote me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M3 8a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M18 12h.01" } }), _c("path", { attrs: { "d": "M6 12h.01" } })]), _vm._v(" Pagos ")]), _c("el-dropdown-item", { attrs: { "command": { action: "accountStatus", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-chart-line me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 19l16 0" } }), _c("path", { attrs: { "d": "M4 15l4 -6l4 2l4 -5l4 4" } })]), _vm._v(" Estado de cuenta ")]), !row.locked ? [_c("el-dropdown-item", { attrs: { "command": { action: "password", id: row.id } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-key me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z" } }), _c("path", { attrs: { "d": "M15 9h.01" } })]), _vm._v(" Restablecer contraseña ")]), _vm.deletePermission == true ? _c("el-dropdown-item", { attrs: { "divided": "" } }) : _vm._e(), _vm.deletePermission == true ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": { action: "delete", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar Cliente ")]) : _vm._e()] : _vm._e()], 2)], 1)], 1)]);
  }), _vm.filteredRecords.length === 0 && _vm.records.length > 0 ? _c("tr", [_c("td", { staticClass: "text-center py-4", attrs: { "colspan": "20" } }, [_c("div", { staticClass: "text-muted" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-search", staticStyle: { "opacity": "0.5" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "30", "height": "30", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" } }), _c("path", { attrs: { "d": "M21 21l-6 -6" } })]), _c("p", { staticClass: "mb-0" }, [_vm._v("No se encontraron clientes que coincidan con los filtros aplicados.")]), _c("small", [_vm.searchQuery ? [_vm._v(' Búsqueda: "' + _vm._s(_vm.searchQuery) + '" ')] : _vm._e(), _vm.filters.entorno ? [_vm._v(" | Entorno: " + _vm._s(_vm.getEntornoLabel(_vm.filters.entorno)) + " ")] : _vm._e(), _vm.filters.plan ? [_vm._v(" | Plan: " + _vm._s(_vm.filters.plan) + " ")] : _vm._e(), _vm.filters.bloqueo !== "" ? [_vm._v(" | Estado: " + _vm._s(_vm.filters.bloqueo === "1" ? "Bloqueados" : "Activos") + " ")] : _vm._e()], 2)])])]) : _vm._e()], 2)])])])])]), _c("system-clients-form", { attrs: { "recordId": _vm.recordId, "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } }), _c("client-payments", { attrs: { "clientId": _vm.recordId, "showDialog": _vm.showDialogPayments }, on: { "update:showDialog": function($event) {
    _vm.showDialogPayments = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPayments = $event;
  } } }), _c("account-status", { attrs: { "clientId": _vm.recordId, "showDialog": _vm.showDialogAccountStatus }, on: { "update:showDialog": function($event) {
    _vm.showDialogAccountStatus = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAccountStatus = $event;
  } } }), _c("client-delete", { attrs: { "record": _vm.record, "showDialog": _vm.showDialogDelete }, on: { "update:showDialog": function($event) {
    _vm.showDialogDelete = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogDelete = $event;
  } } }), _c("demo-configuration", { attrs: { "clientId": _vm.recordId, "showDialog": _vm.showDemoConfiguration }, on: { "update:showDialog": function($event) {
    _vm.showDemoConfiguration = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDemoConfiguration = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$11 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Dashboard")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sys-icon", staticStyle: { "background": "#292961" } }, [_c("i", { staticClass: "fab fa-gitlab", staticStyle: { "font-size": "16px" } })]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Listado de Clientes")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", [_vm._v("(Comprobantes "), _c("br"), _vm._v("por mes)")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", [_vm._v("(Comprobantes "), _c("br"), _vm._v("a PSE)")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", [_vm._v("(Comprobantes "), _c("br"), _vm._v("notas de venta)")]);
}];
var __component__$11 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$11,
  _sfc_render$11,
  _sfc_staticRenderFns$11,
  false,
  null,
  null,
  null,
  null
);
const SystemClientsIndex = __component__$11.exports;
const BASE_MODULES = [7, 1, 2, 18, 17, 8, 12, 52, 4, 11, 14, 5, 53];
const BASE_LEVELS = [
  "1-1",
  "1-2",
  "1-5",
  "1-8",
  "1-15",
  "1-84",
  "2-31",
  "2-32",
  "2-33",
  "2-34",
  "2-35",
  "2-36",
  "2-37",
  "2-38",
  "8-39",
  "8-40",
  "8-41",
  "8-42",
  "8-43",
  "8-44",
  "8-75",
  "12-16",
  "17-23",
  "17-24",
  "17-25",
  "17-26",
  "17-27",
  "17-28",
  "18-29",
  "18-30",
  "52-3",
  "52-6",
  "52-14",
  "5-76",
  "5-77",
  "5-78",
  "11-61",
  "11-62",
  "14-45",
  "14-46"
];
const BLOCKED_MODULES = [51, 3, 9];
const TAGS = {
  base: { text: "Recomendado", type: "success", tooltip: "Funciona sin problemas con NRUS: cubre la operación habitual del régimen." },
  extra: { text: "Compatible", type: "info", tooltip: "Se puede usar con NRUS: no depende de facturas, guías ni libros contables." },
  blocked: { text: "No Recomendado", type: "warning", tooltip: "Usa comprobantes u obligaciones que NRUS no tiene (guías, retención/percepción, libros contables)." }
};
const nrusModules = {
  data() {
    return {
      nrusBlockedSelected: false
    };
  },
  methods: {
    /**
     * @param  {Object} data nodo del árbol (módulo o nivel)
     * @return {String} base | extra | blocked
     */
    nrusStatus(data) {
      if (data.is_parent) {
        if (BLOCKED_MODULES.includes(Number(data.id)))
          return "blocked";
        return BASE_MODULES.includes(Number(data.id)) ? "base" : "extra";
      }
      const moduleId = Number(String(data.id).split("-")[0]);
      if (BLOCKED_MODULES.includes(moduleId))
        return "blocked";
      return BASE_LEVELS.includes(String(data.id)) ? "base" : "extra";
    },
    /**
     * Etiqueta a mostrar en el árbol, o null si el régimen no está activo.
     *
     * @param  {Object} data nodo del árbol
     * @return {Object|null}
     */
    nrusTag(data) {
      if (!this.form || !this.form.nrus)
        return null;
      return TAGS[this.nrusStatus(data)];
    },
    refreshNrusBlocked() {
      this.nrusBlockedSelected = [this.$refs.tree, this.$refs.Apptree].some((tree) => {
        return tree && tree.getCheckedNodes().some((node) => this.nrusStatus(node) === "blocked");
      });
    }
  }
};
const form_vue_vue_type_style_index_0_lang$2 = "";
const _sfc_main$10 = {
  mixins: [serviceNumber, nrusModules],
  props: ["showDialog", "recordId"],
  data() {
    return {
      defaultProps: {
        children: "childrens",
        label: "description"
      },
      defaultAppsProps: {
        children: "childrens",
        label: "description"
      },
      headers: headers_token,
      loading_submit: false,
      loading_search: false,
      titleDialog: null,
      button_text: null,
      resource: "clients",
      error: {},
      errors: {},
      form: {},
      url_base: null,
      plans: [],
      plan_periods: [],
      modules: [],
      apps: [],
      business_turns: [],
      types: [],
      soap_sends: [{ value: "01", text: "Sunat" }, { value: "02", text: "Ose" }],
      soap_types: [{ id: "01", description: "Demo" }, { id: "02", description: "Producción" }],
      toggle: false,
      certificate_admin: "",
      selectedCertificateName: null,
      soap_username: null,
      soap_password: null,
      collapse: 1,
      business: null,
      applyingBusinessModules: false,
      regex_password_client: false,
      loading_test: false,
      global_smtp_config: {}
    };
  },
  computed: {
    /**
     * Giros administrables: se ocultan los inactivos, salvo que el cliente ya
     * lo tenga asignado.
     */
    visibleBusinessTurns() {
      return this.business_turns.filter((turn) => turn.active || turn.id === this.business);
    },
    selectedPlan() {
      return this.plans.find((p) => p.id === this.form.plan_id);
    },
    selectedPlanMeetsNrusLimits() {
      if (!this.selectedPlan)
        return true;
      return this.planMeetsNrusLimits(this.selectedPlan);
    },
    selectedPlanWhatsappUnlimited() {
      return !!(this.selectedPlan && this.selectedPlan.whatsapp_messages_unlimited);
    },
    selectedPlanWhatsappLimit() {
      return this.selectedPlan ? this.selectedPlan.whatsapp_messages_limit : 0;
    }
  },
  updated() {
    if (this.modules !== void 0 && this.$refs.tree !== void 0)
      ;
  },
  async created() {
    await this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.url_base = response.data.url_base;
      this.plans = response.data.plans;
      this.modules = response.data.modules;
      this.apps = response.data.apps;
      this.types = response.data.types;
      this.certificate_admin = response.data.certificate_admin;
      this.soap_username = response.data.soap_username;
      this.soap_password = response.data.soap_password;
      this.business_turns = response.data.business_turns || [];
      this.regex_password_client = response.data.regex_password_client;
      this.plan_periods = response.data.plan_periods;
      this.global_smtp_config = response.data.global_smtp_config || {};
    });
    await this.initForm();
    this.form.soap_username = this.soap_username;
    this.form.soap_password = this.soap_password;
  },
  methods: {
    FixChildren(currentObj, treeStatus) {
      this.markCustomBusiness();
      let element = this.$refs.tree;
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParent(currentObj, element);
          this.FixSameValueToChild(currentObj, true, element);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChild(currentObj, false, element);
          }
        }
      }
      this.dropParentsWithoutChildren(element);
      this.refreshNrusBlocked();
    },
    FixAppChildren(currentObj, treeStatus) {
      this.markCustomBusiness();
      let element = this.$refs.Apptree;
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParent(currentObj, element);
          this.FixSameValueToChild(currentObj, true, element);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChild(currentObj, false, element);
          }
        }
      }
      this.dropParentsWithoutChildren(element);
      this.refreshNrusBlocked();
    },
    dropParentsWithoutChildren,
    markCustomBusiness() {
      if (this.applyingBusinessModules || this.business === 0)
        return;
      this.business = 0;
    },
    //funcion fusion fixchildren
    FixSameValueToChild(treeList, isSelected, element) {
      if (treeList !== void 0 && element !== void 0) {
        element.setChecked(treeList.id, isSelected);
        if (treeList.childrens !== void 0) {
          for (let i = 0; i < treeList.childrens.length; i++) {
            this.FixSameValueToChild(treeList.childrens[i], isSelected, element);
          }
        }
      }
    },
    SelectParent(currentObj, element) {
      if (currentObj !== void 0) {
        let currentNode = element.getNode(currentObj);
        if (currentNode.parent.key !== void 0) {
          element.setChecked(currentNode.parent, true);
          this.SelectParent(currentNode.parent, element);
        }
      }
    },
    initForm() {
      this.errors = {};
      this.nrusBlockedSelected = false;
      this.form = {
        id: null,
        name: null,
        email: null,
        identity_document_type_id: "6",
        number: "",
        password: null,
        plan_id: null,
        price: 0,
        plan_period_id: 1,
        locked_emission: false,
        nrus: false,
        whatsapp_messages_limit_override: null,
        type: "admin",
        is_update: false,
        modules: [],
        apps: [],
        levels: [],
        config_system_env: true,
        ruc_api_provider: "apisu",
        soap_send_id: "01",
        soap_type_id: "01",
        soap_username: null,
        soap_password: null,
        soap_url: null,
        password_certificate: null,
        certificate: null,
        temp_path: null,
        /** Mail */
        smtp_host: "smtp.gmail.com",
        smtp_port: 465,
        smtp_user: "username",
        smtp_password: null,
        smtp_encryption: "ssl",
        enable_list_product: true,
        client_name: null,
        contact_email: null,
        phone_ws: null
      };
      this.selectedCertificateName = null;
    },
    changePlan() {
      if (this.form.plan_id) {
        let plan = this.plans.find((p) => p.id === this.form.plan_id);
        this.form.price = plan.pricing;
        this.form.nrus = this.planIsNrus(plan);
        this.refreshNrusBlocked();
        if (this.form.nrus && !this.planMeetsNrusLimits(plan)) {
          this.$message.warning("El plan seleccionado no cumple los límites NRUS (ventas máx. S/ 8000 y 1 sucursal).");
        }
        if (plan.module_permissions) {
          if (this.form.is_update) {
            this.$confirm("El plan seleccionado tiene una configuración de módulos sugerida. ¿Deseas sobreescribir los módulos actuales con los de este plan?", "Atención", {
              confirmButtonText: "Sí, sobreescribir",
              cancelButtonText: "No, mantener actuales",
              type: "warning"
            }).then(() => {
              this.applyPlanModules(plan.module_permissions, this.planIsNrus(plan));
            }).catch(() => {
            });
          } else {
            this.applyPlanModules(plan.module_permissions, this.planIsNrus(plan));
          }
        }
      }
    },
    planMeetsNrusLimits(plan) {
      const salesLimit = Number(plan.sales_limit);
      const establishmentsLimit = Number(plan.establishments_limit);
      const exceedsSalesLimit = plan.sales_unlimited || !isNaN(salesLimit) && salesLimit > 8e3;
      const exceedsEstablishmentsLimit = plan.establishments_unlimited || !isNaN(establishmentsLimit) && establishmentsLimit > 1;
      return !exceedsSalesLimit && !exceedsEstablishmentsLimit;
    },
    permissionsAreNrus(permissions) {
      if (!permissions)
        return false;
      if (permissions.nrus !== void 0 && permissions.nrus !== null)
        return !!permissions.nrus;
      return Number(permissions.business) === 6;
    },
    planIsNrus(plan) {
      if (!plan)
        return false;
      return this.permissionsAreNrus(plan.module_permissions) || /\bnrus\b/i.test(plan.name || "");
    },
    applyPlanModules(permissions, nrus = null) {
      this.business = Number(permissions.business) === 6 ? null : permissions.business ?? null;
      this.form.nrus = nrus !== null ? nrus : this.permissionsAreNrus(permissions);
      const preSelecteds = [];
      const preAppSelecteds = [];
      const preSelectedsModules = permissions.modules || [];
      const preSelectedsApps = permissions.apps || [];
      const preSelectedsLevels = permissions.levels || [];
      this.modules.map((m) => {
        if (preSelectedsModules.includes(m.id)) {
          preSelecteds.push(m.id);
        }
        m.childrens.map((c) => {
          const idArray = c.id.split("-");
          if (preSelectedsLevels.includes(parseInt(idArray[1])) || preSelectedsLevels.includes(idArray[1].toString())) {
            preSelecteds.push(c.id);
          }
        });
      });
      this.apps.map((m) => {
        if (preSelectedsApps.includes(m.id)) {
          preAppSelecteds.push(m.id);
        }
        m.childrens.map((c) => {
          const idArray = c.id.split("-");
          if (preSelectedsLevels.includes(parseInt(idArray[1])) || preSelectedsLevels.includes(idArray[1].toString())) {
            preAppSelecteds.push(c.id);
          }
        });
      });
      this.applyingBusinessModules = true;
      if (this.$refs.tree)
        this.$refs.tree.setCheckedKeys(preSelecteds);
      if (this.$refs.Apptree)
        this.$refs.Apptree.setCheckedKeys(preAppSelecteds);
      this.dropParentsWithoutChildren(this.$refs.tree);
      this.dropParentsWithoutChildren(this.$refs.Apptree);
      this.applyingBusinessModules = false;
      this.refreshNrusBlocked();
    },
    defaultConfigurationKeys() {
      const module = [...this.modules, ...this.apps].find((item) => item.value === "configuration");
      if (!module) {
        return [];
      }
      const keys = [module.id];
      (module.childrens || []).forEach((child) => {
        keys.push(child.id);
      });
      return keys;
    },
    create() {
      if (this.recordId) {
        this.titleDialog = "Editar Cliente";
      } else {
        this.titleDialog = "Nuevo Cliente";
        if (this.global_smtp_config && Object.keys(this.global_smtp_config).length > 0) {
          this.form.smtp_host = this.global_smtp_config.smtp_host || "smtp.gmail.com";
          this.form.smtp_port = this.global_smtp_config.smtp_port || 465;
          this.form.smtp_user = this.global_smtp_config.smtp_user || "username";
          this.form.smtp_password = this.global_smtp_config.smtp_password || "";
          this.form.smtp_encryption = this.global_smtp_config.smtp_encryption || "ssl";
        }
        this.business = null;
        this.applyingBusinessModules = true;
        setTimeout(() => {
          const configuration = this.defaultConfigurationKeys();
          this.$refs.tree.setCheckedKeys(configuration);
          this.$refs.Apptree.setCheckedKeys(configuration);
          this.applyingBusinessModules = false;
          this.refreshNrusBlocked();
          const defaultTurn = this.business_turns.find((t) => t.active && t.is_default) || this.business_turns.find((t) => t.active && t.value === "basic");
          if (defaultTurn && this.business === null && !this.form.plan_id) {
            this.business = defaultTurn.id;
            this.changeModules();
            this.$nextTick(() => {
              configuration.forEach((key) => {
                if (this.$refs.tree.getNode(key))
                  this.$refs.tree.setChecked(key, true, false);
                if (this.$refs.Apptree.getNode(key))
                  this.$refs.Apptree.setChecked(key, true, false);
              });
            });
          }
        }, 1e3);
      }
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.$refs.tree.setCheckedKeys([]);
          this.$refs.Apptree.setCheckedKeys([]);
          this.form = response.data.data;
          this.business = this.form.business ?? null;
          this.form.nrus = !!this.form.nrus;
          this.form.is_update = true;
          this.selectedCertificateName = this.form.certificate || null;
          const preSelecteds = [];
          const preSelectedsModules = this.form.modules;
          const preSelectedsLevels = this.form.levels;
          const preAppSelecteds = [];
          const preSelectedsApps = this.form.apps;
          this.modules.map((m) => {
            if (preSelectedsModules.includes(m.id)) {
              preSelecteds.push(m.id);
            }
            m.childrens.map((c) => {
              const idArray = c.id.split("-");
              if (preSelectedsLevels.includes(parseInt(idArray[1]))) {
                preSelecteds.push(c.id);
              }
            });
          });
          this.apps.map((m) => {
            if (preSelectedsApps.includes(m.id)) {
              preAppSelecteds.push(m.id);
            }
            m.childrens.map((c) => {
              const idArray = c.id.split("-");
              if (preSelectedsLevels.includes(parseInt(idArray[1]))) {
                preAppSelecteds.push(c.id);
              }
            });
          });
          this.applyingBusinessModules = true;
          setTimeout(() => {
            this.$refs.tree.setCheckedKeys(preSelecteds);
            this.$refs.Apptree.setCheckedKeys(preAppSelecteds);
            this.dropParentsWithoutChildren(this.$refs.tree);
            this.dropParentsWithoutChildren(this.$refs.Apptree);
            this.applyingBusinessModules = false;
            this.refreshNrusBlocked();
          }, 1e3);
        });
      }
    },
    async submit() {
      const modulesAndLevelsSelecteds = this.$refs.tree.getCheckedNodes();
      const appsAndLevelsSelecteds = this.$refs.Apptree.getCheckedNodes();
      const modules = [];
      modulesAndLevelsSelecteds.map((m) => {
        if (m.is_parent) {
          modules.push(m.id);
        }
      });
      appsAndLevelsSelecteds.map((m) => {
        if (m.is_parent) {
          modules.push(m.id);
        }
      });
      const levels = [];
      modulesAndLevelsSelecteds.filter((l) => {
        if (!l.is_parent) {
          const idArray = l.id.split("-");
          levels.push(idArray[1]);
        }
      });
      appsAndLevelsSelecteds.filter((l) => {
        if (!l.is_parent) {
          const idArray = l.id.split("-");
          levels.push(idArray[1]);
        }
      });
      this.form.modules = modules;
      this.form.levels = levels;
      this.form.business = this.business;
      this.form.regex_password_client = this.regex_password_client;
      if (modules.length < 1) {
        return this.$message.error("Debe seleccionar al menos un módulo");
      }
      if (this.form.nrus && this.selectedPlan && !this.planMeetsNrusLimits(this.selectedPlan)) {
        return this.$message.error("El plan seleccionado no cumple los límites NRUS (ventas máx. S/ 8000 y 1 sucursal).");
      }
      if (!this.form.is_update) {
        if (this.form.certificate && !this.form.password_certificate) {
          return this.$message.error("Si carga un certificado, es necesario ingresar el password del certificado");
        }
      } else {
        if (this.form.temp_path && !this.form.password_certificate) {
          return this.$message.error("Si carga un certificado, es necesario ingresar el password del certificado");
        }
      }
      this.button_text = this.form.is_update ? "Actualizando cliente..." : "Creando base de datos...";
      this.loading_submit = true;
      console.log("modules", this.form.modules);
      console.log("levels", this.form.levels);
      console.log("form", this.form);
      await this.$http.post(`${this.resource}${this.form.is_update ? "/update" : ""}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          console.log("422 data:", error.response.data);
          console.log("422 errors:", error.response.data.errors);
          this.errors = error.response.data;
        } else if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    searchSunat() {
      this.searchServiceNumber();
    },
    errorUpload(r) {
      console.log(r);
    },
    onCertificateChange(file) {
      this.selectedCertificateName = file && file.name ? file.name : null;
    },
    successUpload(response) {
      if (response.success) {
        this.form.certificate = response.data.filename;
        this.form.temp_path = response.data.temp_path;
        this.selectedCertificateName = response.data.filename;
      } else {
        this.$message.error(response.message);
      }
    },
    searchNumber(data) {
      this.form.name = data.name;
    },
    changeModules() {
      if (this.business === 0)
        return;
      this.applyingBusinessModules = true;
      var group = {
        modules: [],
        levels: [],
        apps: []
      };
      if (this.business === 5) {
        group.modules = this.getIds(this.modules);
        group.apps = this.getIds(this.apps);
      } else {
        const turn = this.business_turns.find((t) => t.id === this.business);
        if (turn) {
          group.modules = turn.modules || [];
          group.levels = turn.levels || [];
          group.apps = [...turn.apps || [], ...turn.app_levels || []];
        }
      }
      this.$nextTick(() => {
        this.$refs.tree.setCheckedKeys([
          ...group.modules,
          ...group.levels
        ]);
        this.$refs.Apptree.setCheckedKeys(group.apps);
        this.dropParentsWithoutChildren(this.$refs.tree);
        this.dropParentsWithoutChildren(this.$refs.Apptree);
        this.applyingBusinessModules = false;
        this.refreshNrusBlocked();
      });
    },
    getIds(modules) {
      const preSelecteds = [];
      modules.map((m) => {
        preSelecteds.push(m.id);
        m.childrens.map((c) => {
          preSelecteds.push(c.id);
        });
      });
      return preSelecteds;
    },
    testEmail() {
      if (!this.form.email) {
        return this.$message.error("Debe ingresar un Correo de Acceso para enviar la prueba");
      }
      if (!this.form.smtp_host || !this.form.smtp_port || !this.form.smtp_user || !this.form.smtp_password) {
        return this.$message.error("Debe completar todos los campos SMTP antes de hacer la prueba");
      }
      this.loading_test = true;
      this.$http.post("clients/test-email", {
        smtp_host: this.form.smtp_host,
        smtp_port: this.form.smtp_port,
        smtp_user: this.form.smtp_user,
        smtp_password: this.form.smtp_password,
        smtp_encryption: this.form.smtp_encryption,
        email: this.form.email
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        var _a, _b;
        this.$message.error(((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al enviar correo de prueba");
      }).then(() => {
        this.loading_test = false;
      });
    },
    openMailManual() {
      window.open("/docs/admin/panel-admin/crear-empresa#5-configuracion-de-correo", "_blank", "noopener");
    }
  }
};
var _sfc_render$10 = function render14() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("RUC")]), _c("x-input-service", { staticClass: "btn-sunat-reniec-container", attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } })], 1), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la Empresa")]), _c("el-input", { attrs: { "disabled": _vm.form.is_update, "dusk": "name" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 url-container" }, [_vm.form.is_update ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.subdomain || _vm.errors.uuid } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de Subdominio ")]), _c("el-input", { attrs: { "disabled": _vm.form.is_update, "dusk": "name" }, model: { value: _vm.form.hostname, callback: function($$v) {
    _vm.$set(_vm.form, "hostname", $$v);
  }, expression: "form.hostname" } })], 1) : _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.subdomain || _vm.errors.uuid } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de Subdominio ")]), _c("el-input", { staticClass: "subdomain-input", attrs: { "dusk": "subdomain" }, model: { value: _vm.form.subdomain, callback: function($$v) {
    _vm.$set(_vm.form, "subdomain", $$v);
  }, expression: "form.subdomain" } }, [_c("template", { slot: "append" }, [_c("span", { staticClass: "url-text-ellipsis" }, [_vm._v(_vm._s(_vm.url_base))])])], 2), _vm.errors.subdomain ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.subdomain[0]) } }) : _vm._e(), _vm.errors.uuid ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.uuid[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Correo de Acceso ")]), _c("el-input", { attrs: { "disabled": _vm.form.is_update, "dusk": "email" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mb-3" }, [!_vm.form.is_update ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Contraseña "), _vm.regex_password_client ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("FORMATO DE CONTRASEÑA")]), _c("br"), _c("br"), _vm._v(" La contraseña debe contener al menos una letra minúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos una letra mayúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos un dígito."), _c("br"), _vm._v(" La contraseña debe contener al menos un carácter especial [@.$!%*#?&-]."), _c("br")])]) : _vm._e()], 1), _c("el-input", { attrs: { "disabled": _vm.form.is_update, "dusk": "password", "type": "password", "show-password": "" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.plan_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Plan ")]), _c("el-select", { attrs: { "filterable": "", "dusk": "plan_id" }, on: { "change": _vm.changePlan }, model: { value: _vm.form.plan_id, callback: function($$v) {
    _vm.$set(_vm.form, "plan_id", $$v);
  }, expression: "form.plan_id" } }, _vm._l(_vm.plans, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.plan_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.plan_id[0]) } }) : _vm._e()], 1)]), !_vm.form.is_update ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.type } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Perfil ")]), _c("el-select", { attrs: { "disabled": _vm.form.is_update }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, _vm._l(_vm.types, function(option) {
    return _c("el-option", { key: option.type, attrs: { "label": option.description, "value": option.type } });
  }), 1), _vm.errors.type ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.type[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-6 center-el-checkbox" }, [_vm.form.plan_id ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6 mb-2 form-group ps-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio ")]), _c("el-input", { attrs: { "dusk": "price" }, model: { value: _vm.form.price, callback: function($$v) {
    _vm.$set(_vm.form, "price", $$v);
  }, expression: "form.price" } }), _vm.errors.price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.price[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 mb-2 form-group pe-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Periodo ")]), _c("el-select", { attrs: { "dusk": "plan_id" }, model: { value: _vm.form.plan_period_id, callback: function($$v) {
    _vm.$set(_vm.form, "plan_period_id", $$v);
  }, expression: "form.plan_period_id" } }, _vm._l(_vm.plan_periods, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.plan_period_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.plan_period_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.locked_emission } }, [_c("el-checkbox", { attrs: { "disabled": _vm.form.is_update }, model: { value: _vm.form.locked_emission, callback: function($$v) {
    _vm.$set(_vm.form, "locked_emission", $$v);
  }, expression: "form.locked_emission" } }, [_vm._v(" Limitar emisión de documentos ")]), _c("br"), _vm.errors.locked_emission ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.locked_emission[0]) } }) : _vm._e()], 1), _vm.form.plan_id && !_vm.selectedPlanWhatsappUnlimited ? _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.whatsapp_messages_limit_override } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Límite de mensajes de WhatsApp para este cliente ")]), _c("el-input", { attrs: { "placeholder": `Usar el del plan (${_vm.selectedPlanWhatsappLimit})` }, model: { value: _vm.form.whatsapp_messages_limit_override, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_messages_limit_override", $$v);
  }, expression: "form.whatsapp_messages_limit_override" } }), _c("small", { staticClass: "form-text text-muted d-block" }, [_vm._v(" Vacío = usa el límite del plan. Mínimo " + _vm._s(_vm.selectedPlanWhatsappLimit) + ". Se resetea al renovar. ")]), _vm.errors.whatsapp_messages_limit_override ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.whatsapp_messages_limit_override[0]) } }) : _vm._e()], 1) : _vm._e()]), _c("div", { staticClass: "col-12 pt-3" }, [_c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.refreshNrusBlocked }, model: { value: _vm.form.nrus, callback: function($$v) {
    _vm.$set(_vm.form, "nrus", $$v);
  }, expression: "form.nrus" } }), _c("span", { staticClass: "ms-2" }, [_vm._v(" Régimen NRUS "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Requiere un plan de hasta S/ 8000 de ventas al mes y 1 sucursal. No limita los módulos.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _vm.form.nrus && !_vm.selectedPlanMeetsNrusLimits ? _c("small", { staticClass: "form-control-feedback d-block text-danger" }, [_vm._v(" El plan seleccionado no cumple los límites NRUS (ventas máx. S/ 8000 y 1 sucursal). ")]) : _vm._e()], 1)]), _c("h4", { staticClass: "mt-4" }, [_vm._v(" Información de contacto ")]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.client_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre del cliente ")]), _c("el-input", { model: { value: _vm.form.client_name, callback: function($$v) {
    _vm.$set(_vm.form, "client_name", $$v);
  }, expression: "form.client_name" } }), _vm.errors.client_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.client_name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.contact_email } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Correo de contacto ")]), _c("el-input", { model: { value: _vm.form.contact_email, callback: function($$v) {
    _vm.$set(_vm.form, "contact_email", $$v);
  }, expression: "form.contact_email" } }), _vm.errors.contact_email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.contact_email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.phone_ws } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Número de WhatsApp ")]), _c("el-input", { attrs: { "autocomplete": "tel", "name": "phone_ws", "inputmode": "tel", "maxlength": "20" }, model: { value: _vm.form.phone_ws, callback: function($$v) {
    _vm.$set(_vm.form, "phone_ws", $$v);
  }, expression: "form.phone_ws" } }), _vm.errors.phone_ws ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.phone_ws[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("el-collapse", { staticClass: "border-0", model: { value: _vm.collapse, callback: function($$v) {
    _vm.collapse = $$v;
  }, expression: "collapse" } }, [_c("el-collapse-item", { attrs: { "name": "1", "title": "Módulos" } }, [_c("div", { staticClass: "row" }, [_c("span", [_vm._v("Giro de negocio "), _c("small", [_vm._v("(opcional)")])]), _c("div", { staticClass: "col-12" }, [_c("el-radio-group", { on: { "change": _vm.changeModules }, model: { value: _vm.business, callback: function($$v) {
    _vm.business = $$v;
  }, expression: "business" } }, [_vm.business === 0 ? _c("el-radio", { attrs: { "label": 0 } }, [_vm._v("Personalizado")]) : _vm._e(), _c("el-radio", { attrs: { "label": 5 } }, [_vm._v("Completo")]), _vm._l(_vm.visibleBusinessTurns, function(turn) {
    return _c("el-radio", { key: turn.id, attrs: { "label": turn.id } }, [_vm._v(" " + _vm._s(turn.name) + " "), turn.description ? _c("el-tooltip", { staticClass: "item", attrs: { "content": turn.description, "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e()], 1);
  })], 2)], 1), _c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v(" Habilitar módulos ")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "tree", attrs: { "check-strictly": true, "data": _vm.modules, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixChildren }, scopedSlots: _vm._u([{ key: "default", fn: function({ node, data }) {
    return _c("span", { staticClass: "nrus-tree-node" }, [_c("span", [_vm._v(_vm._s(node.label))]), _vm.nrusTag(data) ? _c("el-tooltip", { attrs: { "content": _vm.nrusTag(data).tooltip, "effect": "dark", "placement": "right" } }, [_c("el-tag", { staticClass: "ms-2", attrs: { "type": _vm.nrusTag(data).type, "size": "mini" } }, [_vm._v(" " + _vm._s(_vm.nrusTag(data).text) + " ")])], 1) : _vm._e()], 1);
  } }]) })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v(" Habilitar apps ")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "Apptree", attrs: { "check-strictly": true, "data": _vm.apps, "props": _vm.defaultAppsProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixAppChildren }, scopedSlots: _vm._u([{ key: "default", fn: function({ node, data }) {
    return _c("span", { staticClass: "nrus-tree-node" }, [_c("span", [_vm._v(_vm._s(node.label))]), _vm.nrusTag(data) ? _c("el-tooltip", { attrs: { "content": _vm.nrusTag(data).tooltip, "effect": "dark", "placement": "right" } }, [_c("el-tag", { staticClass: "ms-2", attrs: { "type": _vm.nrusTag(data).type, "size": "mini" } }, [_vm._v(" " + _vm._s(_vm.nrusTag(data).text) + " ")])], 1) : _vm._e()], 1);
  } }]) })], 1)]), _vm.form.nrus && _vm.nrusBlockedSelected ? _c("div", { staticClass: "col-12 mt-2" }, [_c("el-alert", { attrs: { "type": "warning", "closable": false, "show-icon": "", "title": "Los módulos «No Recomendado» no están probados con NRUS", "description": "Puedes activarlos, pero bajo tu responsabilidad: pueden no funcionar con el régimen." } })], 1) : _vm._e(), _c("div", { staticClass: "col-md-6 center-el-checkbox mt-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_list_product } }, [_c("el-checkbox", { model: { value: _vm.form.enable_list_product, callback: function($$v) {
    _vm.$set(_vm.form, "enable_list_product", $$v);
  }, expression: "form.enable_list_product" } }, [_vm._v(" Habilitar multiples listas de precios por producto ")]), _c("br"), _vm.errors.enable_list_product ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_list_product[0]) } }) : _vm._e()], 1)])])]), _c("el-collapse-item", { attrs: { "name": "2", "title": "Entorno del sistema" } }, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_send_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" SOAP Envio ")]), _c("el-select", { model: { value: _vm.form.soap_send_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_send_id", $$v);
  }, expression: "form.soap_send_id" } }, _vm._l(_vm.soap_sends, function(option, index) {
    return _c("el-option", { key: index, attrs: { "label": option.text, "value": option.value } });
  }), 1), _vm.errors.soap_send_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_send_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" SOAP Tipo ")]), _c("el-select", { model: { value: _vm.form.soap_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_type_id", $$v);
  }, expression: "form.soap_type_id" } }, _vm._l(_vm.soap_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.form.soap_send_id == "02" && _vm.form.soap_type_id == "01" ? _c("el-checkbox", { attrs: { "label": "Ingresar Usuario" }, model: { value: _vm.toggle, callback: function($$v) {
    _vm.toggle = $$v;
  }, expression: "toggle" } }) : _vm._e(), _vm.errors.soap_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_type_id[0]) } }) : _vm._e()], 1)])]), _vm.form.soap_type_id == "02" || _vm.toggle == true ? [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-2" }, [_c("h4", { staticClass: "border-bottom" }, [_vm._v(" Usuario Secundario Sunat ")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_username } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" SOAP Usuario "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.soap_username, callback: function($$v) {
    _vm.$set(_vm.form, "soap_username", $$v);
  }, expression: "form.soap_username" } }), _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v(" RUC + Usuario. Ejemplo: 01234567890ELUSUARIO ")])]), _vm.errors.soap_username ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_username[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" SOAP Password "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.soap_password, callback: function($$v) {
    _vm.$set(_vm.form, "soap_password", $$v);
  }, expression: "form.soap_password" } }), _vm.errors.soap_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_password[0]) } }) : _vm._e()], 1)])])] : _vm._e(), _vm.form.soap_send_id == "02" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" SOAP Url ")]), _c("el-input", { model: { value: _vm.form.soap_url, callback: function($$v) {
    _vm.$set(_vm.form, "soap_url", $$v);
  }, expression: "form.soap_url" } }), _vm.errors.soap_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_url[0]) } }) : _vm._e()], 1)])]) : _vm._e(), _c("br"), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_certificate } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Contraseña certificado ")]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password_certificate, callback: function($$v) {
    _vm.$set(_vm.form, "password_certificate", $$v);
  }, expression: "form.password_certificate" } }), _vm.errors.password_certificate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_certificate[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group certificate-file", class: { "has-danger": _vm.errors.certificate } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Certificado digital (.pfx)")]), _c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "data": { "type": "certificate" }, "action": `/${_vm.resource}/upload`, "show-file-list": false, "multiple": false, "accept": ".pfx", "on-error": _vm.errorUpload, "on-change": _vm.onCertificateChange, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccionar un archivo (.pfx)")])], 1), _vm.selectedCertificateName ? _c("small", { staticClass: "selected-certificate", attrs: { "role": "status" } }, [_c("i", { staticClass: "el-icon-circle-check" }), _vm._v(_vm._s(_vm.selectedCertificateName) + " ")]) : _vm._e(), _vm.errors.certificate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.certificate[0]) } }) : _vm._e()], 1)])])], 2), _c("el-collapse-item", { attrs: { "name": "3", "title": "Configuracion de correo" } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_host } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Dirección del host de correo ")]), _c("el-input", { model: { value: _vm.form.smtp_host, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_host", $$v);
  }, expression: "form.smtp_host" } }), _vm.errors.smtp_host ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_host[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_port } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Puerto del host de correo ")]), _c("el-input", { model: { value: _vm.form.smtp_port, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_port", $$v);
  }, expression: "form.smtp_port" } }), _vm.errors.smtp_port ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_port[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_user } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de usuario de correo ")]), _c("el-input", { model: { value: _vm.form.smtp_user, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_user", $$v);
  }, expression: "form.smtp_user" } }), _vm.errors.smtp_user ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_user[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Contraseña del usuario de correo ")]), _c("el-input", { attrs: { "dusk": "password", "type": "password" }, model: { value: _vm.form.smtp_password, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_password", $$v);
  }, expression: "form.smtp_password" } }), _vm.errors.smtp_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_password[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.smtp_encryption } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Encriptación de correo ")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.smtp_encryption, callback: function($$v) {
    _vm.$set(_vm.form, "smtp_encryption", $$v);
  }, expression: "form.smtp_encryption" } }, [_c("el-option", { attrs: { "label": "SSL", "value": "ssl" } }), _c("el-option", { attrs: { "label": "TLS", "value": "tls" } }), _c("el-option", { attrs: { "label": "Ninguna", "value": "" } })], 1), _vm.errors.smtp_encryption ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.smtp_encryption[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group p-t-20 mt-3 d-flex flex-wrap gap-2" }, [_c("el-button", { attrs: { "size": "small", "type": "info", "plain": "" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openMailManual();
  } } }, [_vm._v(" Ver manual ")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading_test, "disabled": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.testEmail();
  } } }, [_vm._v(" Hacer prueba ")])], 1)])])])], 1)], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 center-el-checkbox mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { model: { value: _vm.form.config_system_env, callback: function($$v) {
    _vm.$set(_vm.form, "config_system_env", $$v);
  }, expression: "form.config_system_env" } }, [_vm._v(" ¿ Permitir a la empresa cambiar la configuración de producción ? ")]), _c("br")], 1)]), _c("div", { staticClass: "col-md-6 mt-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("API de consulta RUC / DNI")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.ruc_api_provider, callback: function($$v) {
    _vm.$set(_vm.form, "ruc_api_provider", $$v);
  }, expression: "form.ruc_api_provider" } }, [_c("el-option", { attrs: { "label": "API SUNAT propia (apisu)", "value": "apisu" } }), _c("el-option", { attrs: { "label": "SUNAT directo", "value": "sunat" } })], 1), _c("small", { staticClass: "form-text text-muted" }, [_vm._v(" Si la API seleccionada no encuentra datos, se usa la otra automáticamente. ")])], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v(" Cancelar ")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "dusk": "submit", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm.loading_submit ? [_vm._v(" " + _vm._s(_vm.button_text) + " ")] : [_vm._v(" Guardar ")]], 2)], 1)]);
};
var _sfc_staticRenderFns$10 = [];
var __component__$10 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$10,
  _sfc_render$10,
  _sfc_staticRenderFns$10,
  false,
  null,
  null,
  null,
  null
);
const SystemClientsForm = __component__$10.exports;
const _sfc_main$$ = {
  data() {
    return {
      loading_submit: false,
      headers: null,
      resource: "users",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        email: null,
        api_token: null,
        password: null,
        password_confirmation: null
        // phone: null,
        // enable_whatsapp: true
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.form.password = null;
          this.form.password_confirmation = null;
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$$ = function render15() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo Electrónico")]), _c("el-input", { attrs: { "disabled": true }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_confirmation } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Confirmar Contraseña")]), _c("el-input", { model: { value: _vm.form.password_confirmation, callback: function($$v) {
    _vm.$set(_vm.form, "password_confirmation", $$v);
  }, expression: "form.password_confirmation" } }), _vm.errors.password_confirmation ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_confirmation[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$$ = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Datos del Administrador "), _c("small", [_vm._v("Acceso al sistema")])])]);
}];
var __component__$$ = /* @__PURE__ */ normalizeComponent(
  _sfc_main$$,
  _sfc_render$$,
  _sfc_staticRenderFns$$,
  false,
  null,
  null,
  null,
  null
);
const SystemUsersform = __component__$$.exports;
const _sfc_main$_ = {
  data() {
    return {
      loading_submit: false,
      resource: "users",
      errors: {},
      form: {},
      showToken: false
    };
  },
  computed: {
    displayToken() {
      if (!this.form.api_token)
        return "";
      const token = this.form.api_token;
      if (this.showToken) {
        return token;
      } else {
        if (token.length <= 6)
          return token;
        const start = token.slice(0, 3);
        const end = token.slice(-3);
        return `${start}●●●●●●●●${end}`;
      }
    }
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        api_token: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/token`, this.form).then((response) => {
        if (response.data.success) {
          this.form.api_token = response.data.data.api_token;
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    toggleToken() {
      this.showToken = !this.showToken;
    },
    onCopy() {
      this.$message.success("Token copiado al portapapeles");
    }
  }
};
var _sfc_render$_ = function render16() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.api_token } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { attrs: { "disabled": true, "type": "text" }, model: { value: _vm.displayToken, callback: function($$v) {
    _vm.displayToken = $$v;
  }, expression: "displayToken" } }), _vm.errors.api_token ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.api_token[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "form-actions d-flex justify-content-between align-items-center pt-2" }, [_vm._m(1), _c("div", [_c("el-button", { attrs: { "type": "primary", "disabled": !_vm.form.api_token }, on: { "click": _vm.toggleToken } }, [_vm._v(" " + _vm._s(_vm.showToken ? "Ocultar Token" : "Mostrar Token") + " ")]), _c("el-button", { directives: [{ name: "clipboard", rawName: "v-clipboard:copy", value: _vm.form.api_token, expression: "form.api_token", arg: "copy" }, { name: "clipboard", rawName: "v-clipboard:success", value: _vm.onCopy, expression: "onCopy", arg: "success" }], attrs: { "type": "primary", "disabled": !_vm.form.api_token } }, [_vm._v(" Copiar Token ")])], 1)])])])]);
};
var _sfc_staticRenderFns$_ = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Token de Usuario")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("a", { staticClass: "btn btn-outline-info btn-sm text-nowrap", attrs: { "href": "/docs/api", "target": "_blank" } }, [_c("i", { staticClass: "el-icon-document" }), _vm._v(" Ver manual API ")])]);
}];
var __component__$_ = /* @__PURE__ */ normalizeComponent(
  _sfc_main$_,
  _sfc_render$_,
  _sfc_staticRenderFns$_,
  false,
  null,
  null,
  null,
  null
);
const SystemUsersTokenUser = __component__$_.exports;
const form_vue_vue_type_style_index_0_scoped_5a58dc7c_lang = "";
const _sfc_main$Z = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      titleDialog: null,
      resource: "items",
      errors: {},
      form: {},
      selectedFileName: null,
      showPassword: false
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        certificate: null,
        password: null
      };
      this.selectedFileName = null;
      this.showPassword = false;
    },
    create() {
      this.titleDialog = "Subir certificado";
    },
    onFileChange(file) {
      this.selectedFileName = file.name;
    },
    //            submit() {
    //                this.loading_submit = true
    //                this.$http.post(`/${this.resource}`, this.form)
    //                    .then(response => {
    //                        if (response.data.success) {
    //                            this.$message.success(response.data.message)
    //                            this.$eventHub.$emit('reloadData')
    //                            this.close()
    //                        } else {
    //                            this.$message.error(response.data.message)
    //                        }
    //                    })
    //                    .catch(error => {
    //                        if (error.response.status === 422) {
    //                            this.errors = error.response.data.errors
    //                        } else {
    //                            console.log(error)
    //                        }
    //                    })
    //                    .then(() => {
    //                        this.loading_submit = false
    //                    })
    //            },
    clickUpload() {
      this.$refs.upload.submit();
    },
    close() {
      this.$emit("update:showDialog", false);
      if (this.$refs.upload)
        this.$refs.upload.clearFiles();
      this.initForm();
    },
    successUpload(response, file, fileList) {
      if (response.success) {
        this.$message.success(response.message);
        this.$eventHub.$emit("reloadData");
        this.close();
      } else {
        this.$message({ message: response.message, type: "error" });
      }
    },
    errorUpload(response) {
      console.log(response);
    }
  }
};
var _sfc_render$Z = function render17() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "certificate-form", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "certificate-fields" }, [_c("div", { staticClass: "certificate-field certificate-file" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.certificate } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Certificado digital (.pfx)")]), _c("el-upload", { ref: "upload", attrs: { "headers": _vm.headers, "data": { "password": _vm.form.password }, "action": "/certificates/uploads", "show-file-list": false, "auto-upload": false, "multiple": false, "accept": ".pfx", "on-error": _vm.errorUpload, "on-change": _vm.onFileChange, "on-success": _vm.successUpload } }, [_c("el-button", { attrs: { "slot": "trigger", "type": "primary" }, slot: "trigger" }, [_vm._v("Seleccionar un archivo (.pfx)")])], 1), _vm.selectedFileName ? _c("small", { staticClass: "selected-certificate", attrs: { "role": "status" } }, [_c("i", { staticClass: "el-icon-circle-check" }), _vm._v(_vm._s(_vm.selectedFileName) + " ")]) : _vm._e(), _vm.errors.certificate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.certificate[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "certificate-field certificate-password" }, [_c("div", { staticClass: "form-group certificate-password", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { attrs: { "type": _vm.showPassword ? "text" : "password" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }, [_c("i", { staticClass: "el-input__icon el-icon-view password-toggle", attrs: { "slot": "suffix", "aria-label": _vm.showPassword ? "Ocultar contraseña" : "Mostrar contraseña", "role": "button", "tabindex": "0" }, on: { "click": function($event) {
    _vm.showPassword = !_vm.showPassword;
  }, "keydown": [function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    $event.preventDefault();
    _vm.showPassword = !_vm.showPassword;
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "space", 32, $event.key, [" ", "Spacebar"]))
      return null;
    $event.preventDefault();
    _vm.showPassword = !_vm.showPassword;
  }] }, slot: "suffix" })]), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickUpload.apply(null, arguments);
  } } }, [_vm._v("Aceptar")])], 1)]);
};
var _sfc_staticRenderFns$Z = [];
var __component__$Z = /* @__PURE__ */ normalizeComponent(
  _sfc_main$Z,
  _sfc_render$Z,
  _sfc_staticRenderFns$Z,
  false,
  null,
  "5a58dc7c",
  null,
  null
);
const CertificatesForm = __component__$Z.exports;
const _sfc_main$Y = {
  mixins: [deletable],
  components: { CertificatesForm },
  data() {
    return {
      showDialog: false,
      resource: "certificates",
      recordId: null,
      record: {},
      soap_username: null,
      soap_password: null
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    clickSaveSoapUser() {
      let soap_username = this.soap_username;
      let soap_password = this.soap_password;
      this.$http.post(`${this.resource}/saveSoapUser`, { soap_username, soap_password }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error("Sucedio un error.");
      }).then(() => {
      });
    },
    getData() {
      this.$http.get(`/${this.resource}/record`).then((response) => {
        this.record = response.data.certificate;
        this.soap_username = response.data.soap_username;
        this.soap_password = response.data.soap_password;
      });
    },
    clickCreate() {
      this.showDialog = true;
    },
    clickDelete() {
      this.destroy(`/${this.resource}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    }
  }
};
var _sfc_render$Y = function render18() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_vm._m(1), _vm.record ? _c("div", { staticClass: "table-responsive pt-2" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", [_c("tr", [_c("td", [_vm._v(_vm._s(_vm.record))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDelete.apply(null, arguments);
  } } }, [_vm._v("Eliminar")])])])])])]) : _c("div", { staticClass: "row pt-2" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.clickCreate } }, [_vm._v("Subir Certificado .pfx")])], 1)]), _vm._m(3), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 py-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Usuario")]), _c("el-input", { model: { value: _vm.soap_username, callback: function($$v) {
    _vm.soap_username = $$v;
  }, expression: "soap_username" } }), _vm._m(4)], 1)]), _c("div", { staticClass: "col-md-6 py-2" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { model: { value: _vm.soap_password, callback: function($$v) {
    _vm.soap_password = $$v;
  }, expression: "soap_password" } })], 1)]), _c("div", { staticClass: "col-md-12 py-2" }, [_c("div", { staticClass: "form-group" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSaveSoapUser.apply(null, arguments);
  } } }, [_vm._v("Guardar")])], 1)])])]), _c("certificates-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$Y = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Certificado PSE - Datos Sunat")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "title border-bottom pt-0" }, [_c("h4", [_vm._v("Certificado")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Archivo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "title border-bottom" }, [_c("h4", [_vm._v("Usuario Secundario SUNAT")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("RUC + Usuario. Ejemplo: 01234567890ELUSUARIO")])]);
}];
var __component__$Y = /* @__PURE__ */ normalizeComponent(
  _sfc_main$Y,
  _sfc_render$Y,
  _sfc_staticRenderFns$Y,
  false,
  null,
  null,
  null,
  null
);
const SystemCertificateIndex = __component__$Y.exports;
const _sfc_main$X = {
  data() {
    return {
      loading_submit: false,
      headers: headers_token,
      resource: "companies",
      errors: {},
      form: {},
      soap_sends: [],
      soap_types: [],
      toggle: false,
      //Creando el objeto a retornar con v-model
      soap_sends: [{ value: "01", text: "Sunat" }, { value: "02", text: "Ose" }],
      soap_types: [{ id: "01", description: "Demo" }, { id: "02", description: "Producción" }]
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      if (response.data !== "") {
        this.form = response.data.data;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        certificate: "",
        soap_send_id: "01",
        soap_type_id: "01",
        soap_username: null,
        soap_password: null,
        soap_url: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$X = function render19() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_vm._m(1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_send_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Envio")]), _c("el-select", { model: { value: _vm.form.soap_send_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_send_id", $$v);
  }, expression: "form.soap_send_id" } }, _vm._l(_vm.soap_sends, function(option, index) {
    return _c("el-option", { key: index, attrs: { "value": option.value, "label": option.text } });
  }), 1), _vm.errors.soap_send_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_send_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_type_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Tipo")]), _c("el-select", { model: { value: _vm.form.soap_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "soap_type_id", $$v);
  }, expression: "form.soap_type_id" } }, _vm._l(_vm.soap_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.form.soap_send_id == "02" && _vm.form.soap_type_id == "01" ? _c("el-checkbox", { attrs: { "label": "Ingresar Usuario" }, model: { value: _vm.toggle, callback: function($$v) {
    _vm.toggle = $$v;
  }, expression: "toggle" } }) : _vm._e(), _vm.errors.soap_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_type_id[0]) } }) : _vm._e()], 1)])]), _vm.form.soap_type_id == "02" || _vm.toggle == true ? [_vm._m(2), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_username } }, [_vm._m(3), _c("el-input", { model: { value: _vm.form.soap_username, callback: function($$v) {
    _vm.$set(_vm.form, "soap_username", $$v);
  }, expression: "form.soap_username" } }), _vm._m(4), _vm.errors.soap_username ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_username[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_password } }, [_vm._m(5), _c("el-input", { model: { value: _vm.form.soap_password, callback: function($$v) {
    _vm.$set(_vm.form, "soap_password", $$v);
  }, expression: "form.soap_password" } }), _vm.errors.soap_password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_password[0]) } }) : _vm._e()], 1)])])] : _vm._e(), _vm.form.soap_send_id == "02" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.soap_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SOAP Url")]), _c("el-input", { model: { value: _vm.form.soap_url, callback: function($$v) {
    _vm.$set(_vm.form, "soap_url", $$v);
  }, expression: "form.soap_url" } }), _vm.errors.soap_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.soap_url[0]) } }) : _vm._e()], 1)])]) : _vm._e()], 2), _c("div", { staticClass: "form-actions text-right pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$X = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Datos de la Empresa")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-2" }, [_c("h4", { staticClass: "border-bottom" }, [_vm._v("Entorno del sistema")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-2" }, [_c("h4", { staticClass: "border-bottom" }, [_vm._v("Usuario Secundario Sunat")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("SOAP Usuario "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("RUC + Usuario. Ejemplo: 01234567890ELUSUARIO")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("SOAP Password "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}];
var __component__$X = /* @__PURE__ */ normalizeComponent(
  _sfc_main$X,
  _sfc_render$X,
  _sfc_staticRenderFns$X,
  false,
  null,
  null,
  null,
  null
);
const SystemCompaniesForm = __component__$X.exports;
const _sfc_main$W = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "accounting",
      errors: {},
      form: {}
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    create() {
      this.titleDialog = "Exportar formatos contables";
      this.form.id = this.recordId;
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        month: moment().format("YYYY-MM"),
        type: "concar"
      };
    },
    clickDownload() {
      this.loading_submit = true;
      let query = queryString.stringify({
        ...this.form
      });
      window.open(`/${this.resource}/download?${query}`, "_blank");
      this.loading_submit = false;
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$W = function render20() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { staticClass: "certificate-form", attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Periodo")]), _c("div", [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MM/yyyy", "clearable": false }, model: { value: _vm.form.month, callback: function($$v) {
    _vm.$set(_vm.form, "month", $$v);
  }, expression: "form.month" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Exportar a")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.type, callback: function($$v) {
    _vm.$set(_vm.form, "type", $$v);
  }, expression: "form.type" } }, [_c("el-option", { key: "concar", attrs: { "value": "concar", "label": "CONCAR" } }), _c("el-option", { key: "siscont", attrs: { "value": "siscont", "label": "SISCONT" } }), _c("el-option", { key: "foxcont", attrs: { "value": "foxcont", "label": "FOXCONT" } }), _c("el-option", { key: "contasis", attrs: { "value": "contasis", "label": "CONTASIS" } })], 1)], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload.apply(null, arguments);
  } } }, [_vm._v("Generar")])], 1)]);
};
var _sfc_staticRenderFns$W = [];
var __component__$W = /* @__PURE__ */ normalizeComponent(
  _sfc_main$W,
  _sfc_render$W,
  _sfc_staticRenderFns$W,
  false,
  null,
  null,
  null,
  null
);
const AccountingForm = __component__$W.exports;
const _sfc_main$V = {
  components: { AccountingForm },
  data() {
    return {
      showDialog: false,
      resource: "accounting",
      recordId: null,
      record: {},
      records: []
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
  },
  methods: {
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId) {
      this.recordId = recordId;
      this.showDialog = true;
    }
  }
};
var _sfc_render$V = function render21() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.hostname))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_vm._v(" Exportar")])])]);
  }), 0)])])]), _c("accounting-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$V = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Clientes")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Dominio")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("RUC")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__$V = /* @__PURE__ */ normalizeComponent(
  _sfc_main$V,
  _sfc_render$V,
  _sfc_staticRenderFns$V,
  false,
  null,
  null,
  null,
  null
);
const SystemAccountingIndex = __component__$V.exports;
const form_vue_vue_type_style_index_0_lang$1 = "";
const _sfc_main$U = {
  props: {
    showDialog: Boolean,
    recordId: null,
    composedId: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      loading_submit: false,
      loading_tables: false,
      titleDialog: null,
      resource: "multi-users",
      errors: {},
      form: {},
      picker_id: null,
      clients: [],
      users: []
    };
  },
  async created() {
    await this.initForm();
    await this.getTables();
  },
  computed: {
    originClientId() {
      return this.form.user ? this.form.user.client_id : null;
    },
    linkedClientIds() {
      return this.form.user ? this.form.user.linked_client_ids || [] : [];
    },
    registeredClientIds() {
      if (!this.form.user || !this.form.user.email)
        return [];
      return this.users.filter((user) => user.email === this.form.user.email).map((user) => user.client_id);
    },
    availableClients() {
      if (!this.form.user || !this.form.user.email)
        return [];
      const linked = this.linkedClientIds;
      const registered = this.registeredClientIds;
      return this.clients.filter((client) => !linked.includes(client.id) && !registered.includes(client.id));
    },
    /**
     * Empresas que el filtro oculta a propósito: para que al buscarlas
     * el usuario vea por qué no se pueden vincular (no parece un error).
     */
    unavailableClients() {
      if (!this.form.user || !this.form.user.email)
        return [];
      const selected = this.form.destination_client_ids || [];
      const linked = this.linkedClientIds;
      const registered = this.registeredClientIds;
      const originId = this.originClientId;
      return this.clients.filter((client) => client.id !== originId).filter((client) => !selected.includes(client.id)).filter((client) => linked.includes(client.id) || registered.includes(client.id)).map((client) => ({
        ...client,
        reason: linked.includes(client.id) ? "Ya está vinculada a esta cuenta" : "Este correo ya está registrado en esa empresa"
      }));
    },
    selectedClients() {
      const ids = this.form.destination_client_ids || [];
      return this.clients.filter((client) => ids.includes(client.id));
    },
    remainingClients() {
      const ids = this.form.destination_client_ids || [];
      return this.availableClients.filter((client) => !ids.includes(client.id));
    },
    companiesPlaceholder() {
      if (!this.form.composed_id)
        return "Primero elige el usuario";
      if (!this.remainingClients.length)
        return "No hay empresas nuevas para vincular";
      return "Busca por RUC o razón social";
    },
    canSubmit() {
      return !!(this.form.composed_id && this.selectedClients.length);
    },
    submitLabel() {
      const count = this.selectedClients.length;
      if (count > 1)
        return `Vincular ${count} empresas`;
      return "Vincular empresa";
    }
  },
  methods: {
    changeUser() {
      this.form.user = { ..._.find(this.users, { composed_id: this.form.composed_id }) };
      this.form.destination_client_ids = (this.form.destination_client_ids || []).filter((id) => _.find(this.availableClients, { id }));
      this.picker_id = null;
    },
    addCompany(id) {
      if (!id || typeof id === "string" && id.indexOf("unavailable-") === 0) {
        this.picker_id = null;
        return;
      }
      if (!this.form.destination_client_ids.includes(id)) {
        this.form.destination_client_ids.push(id);
      }
      this.$nextTick(() => {
        this.picker_id = null;
      });
    },
    addAll() {
      this.remainingClients.forEach((client) => {
        if (!this.form.destination_client_ids.includes(client.id)) {
          this.form.destination_client_ids.push(client.id);
        }
      });
      this.picker_id = null;
    },
    removeCompany(id) {
      this.form.destination_client_ids = this.form.destination_client_ids.filter((row) => row !== id);
    },
    async getTables() {
      this.loading_tables = true;
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.clients = response.data.clients;
        this.users = response.data.users;
      }).finally(() => {
        this.loading_tables = false;
      });
    },
    initForm() {
      this.errors = {};
      this.picker_id = null;
      this.form = {
        destination_client_ids: [],
        composed_id: null,
        user: {}
      };
    },
    async create() {
      this.titleDialog = "Vincular otra empresa al usuario";
      if (!this.composedId)
        return;
      if (!this.users.length)
        await this.getTables();
      if (!_.find(this.users, { composed_id: this.composedId }))
        return;
      this.form.composed_id = this.composedId;
      this.changeUser();
      this.titleDialog = `Vincular otra empresa a ${this.form.user.name}`;
    },
    async submit() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.getTables();
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    }
  }
};
var _sfc_render$U = function render22() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "append-to-body": true }, on: { "close": _vm.close, "open": _vm.create } }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Vincula otra empresa a la cuenta del usuario: ingresará a todas sus empresas con el mismo correo y contraseña. ")]), _c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.composed_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("1. Usuario (dueño de la cuenta)")]), _c("el-select", { attrs: { "filterable": "", "loading": _vm.loading_tables, "placeholder": "Busca por nombre o correo", "popper-class": "mu-select-dropdown" }, on: { "change": _vm.changeUser }, model: { value: _vm.form.composed_id, callback: function($$v) {
    _vm.$set(_vm.form, "composed_id", $$v);
  }, expression: "form.composed_id" } }, _vm._l(_vm.users, function(option) {
    return _c("el-option", { key: option.composed_id, attrs: { "label": option.full_name, "value": option.composed_id } }, [_c("div", { staticClass: "mu-option" }, [_c("span", { staticClass: "mu-option-name" }, [_vm._v(_vm._s(option.name))]), _c("span", { staticClass: "mu-option-caption" }, [_vm._v(_vm._s(option.email) + " · " + _vm._s(option.client_full_name))])])]);
  }), 1), _vm.form.user && _vm.form.user.client_full_name ? _c("div", { staticClass: "mu-origin-hint" }, [_vm._v(" Su empresa principal: "), _c("b", [_vm._v(_vm._s(_vm.form.user.client_full_name))])]) : _vm._e(), _vm.errors.composed_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.composed_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.destination_client_ids } }, [_c("label", { staticClass: "control-label" }, [_vm._v("2. Empresas a vincular con su cuenta")]), _c("el-select", { attrs: { "filterable": "", "disabled": !_vm.form.composed_id, "loading": _vm.loading_tables, "placeholder": _vm.companiesPlaceholder, "popper-class": "mu-select-dropdown" }, on: { "change": _vm.addCompany }, model: { value: _vm.picker_id, callback: function($$v) {
    _vm.picker_id = $$v;
  }, expression: "picker_id" } }, [_vm._l(_vm.remainingClients, function(option) {
    return _c("el-option", { key: "ok-" + option.id, attrs: { "label": option.full_name, "value": option.id } }, [_c("div", { staticClass: "mu-option" }, [_c("span", { staticClass: "mu-option-name" }, [_vm._v(_vm._s(option.full_name))])])]);
  }), _vm._l(_vm.unavailableClients, function(option) {
    return _c("el-option", { key: "no-" + option.id, attrs: { "label": option.full_name, "value": "unavailable-" + option.id, "disabled": "" } }, [_c("div", { staticClass: "mu-option mu-option--unavailable" }, [_c("span", { staticClass: "mu-option-name" }, [_vm._v(_vm._s(option.full_name))]), _c("span", { staticClass: "mu-option-caption" }, [_vm._v(_vm._s(option.reason))])])]);
  })], 2), _vm.form.composed_id && _vm.remainingClients.length > 1 ? _c("button", { staticClass: "mu-add-rest", attrs: { "type": "button" }, on: { "click": _vm.addAll } }, [_vm._v(" Agregar las " + _vm._s(_vm.remainingClients.length) + " restantes ")]) : _vm._e(), _vm.selectedClients.length ? _c("div", { staticClass: "mu-picked" }, _vm._l(_vm.selectedClients, function(client) {
    return _c("div", { key: client.id, staticClass: "mu-picked-row" }, [_c("span", [_vm._v(_vm._s(client.full_name))]), _c("button", { attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.removeCompany(client.id);
    } } }, [_vm._v("Quitar")])]);
  }), 0) : _vm._e(), _vm.form.composed_id ? _c("div", { staticClass: "mu-origin-hint" }, [!_vm.availableClients.length ? [_vm._v(" Este correo ya está en todas las empresas disponibles: no hay nada nuevo que vincular. ")] : [_vm._v(" Si no encuentras una empresa, casi seguro ese correo "), _c("b", [_vm._v("ya está registrado")]), _vm._v(" ahí (o ya está vinculada). Aparece en gris con el motivo. ")]], 2) : _vm._e(), _vm.errors.destination_client_ids ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.destination_client_ids[0]) } }) : _vm._e()], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "disabled": !_vm.canSubmit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v(_vm._s(_vm.submitLabel) + " ")])], 1)]);
};
var _sfc_staticRenderFns$U = [];
var __component__$U = /* @__PURE__ */ normalizeComponent(
  _sfc_main$U,
  _sfc_render$U,
  _sfc_staticRenderFns$U,
  false,
  null,
  null,
  null,
  null
);
const MultiUserForm = __component__$U.exports;
const HELP_STORAGE_KEY = "multi_users_help_dismissed";
const COLLAPSED_LINKS = 3;
const _sfc_main$T = {
  components: {
    MultiUserForm,
    DataTable
  },
  data() {
    return {
      title: null,
      showDialog: false,
      resource: "multi-users",
      recordId: null,
      total: null,
      showHelp: true,
      collapsedLinks: COLLAPSED_LINKS,
      expandedRows: {},
      presetComposedId: null,
      checkingLink: false
    };
  },
  created() {
    this.title = "Multi Usuarios";
    this.showHelp = localStorage.getItem(HELP_STORAGE_KEY) !== "true";
  },
  mounted() {
    this.$nextTick(() => {
      const dataTable = this.$root.$refs.DataTable;
      if (dataTable)
        dataTable.isVisible = true;
    });
  },
  methods: {
    getInitial(value) {
      return value ? value.trim().charAt(0).toUpperCase() : "?";
    },
    linksOf(row) {
      return row.links || [];
    },
    roleClass(type) {
      return type === "seller" ? "mu-role--seller" : "mu-role--admin";
    },
    visibleLinks(row) {
      const links = this.linksOf(row);
      return this.isExpanded(row) ? links : links.slice(0, this.collapsedLinks);
    },
    hiddenLinksCount(row) {
      return Math.max(this.linksOf(row).length - this.collapsedLinks, 0);
    },
    hasHiddenLinks(row) {
      return this.hiddenLinksCount(row) > 0;
    },
    isExpanded(row) {
      return !!this.expandedRows[row.id];
    },
    toggleRow(row) {
      this.$set(this.expandedRows, row.id, !this.isExpanded(row));
    },
    toggleHelp() {
      this.showHelp = !this.showHelp;
      localStorage.setItem(HELP_STORAGE_KEY, this.showHelp ? "false" : "true");
    },
    dismissHelp() {
      this.showHelp = false;
      localStorage.setItem(HELP_STORAGE_KEY, "true");
    },
    onRecordsChanged() {
      const dataTable = this.$root.$refs.DataTable;
      this.total = dataTable && dataTable.pagination && dataTable.pagination.total !== void 0 ? dataTable.pagination.total : null;
      this.expandedRows = {};
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.presetComposedId = null;
      this.showDialog = true;
    },
    clickLink(row) {
      this.recordId = null;
      this.presetComposedId = row.composed_id;
      this.showDialog = true;
    },
    async clickDelete(row, link) {
      if (this.checkingLink)
        return;
      this.checkingLink = true;
      const check = await this.$http.get(`/${this.resource}/${link.id}/can-delete`).then((response) => response.data).catch(() => null).finally(() => {
        this.checkingLink = false;
      });
      if (!check) {
        this.$message.error("No se pudo validar la desvinculación");
        return;
      }
      if (!check.success) {
        this.$alert(check.message, "No se puede desvincular", {
          confirmButtonText: "Entendido",
          type: "warning"
        }).catch(() => {
        });
        return;
      }
      this.$confirm(
        `Se desvinculará la empresa ${link.full_name} de la cuenta de ${row.user_full_name}. Su empresa principal no se verá afectada.`,
        "Desvincular empresa",
        {
          confirmButtonText: "Desvincular",
          cancelButtonText: "Cancelar",
          type: "warning"
        }
      ).then(() => {
        this.$http.delete(`/${this.resource}/${link.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
          } else {
            this.$message.error(response.data.message);
          }
        }).catch(() => {
          this.$message.error("Error al intentar eliminar");
        }).finally(() => {
          this.$eventHub.$emit("reloadData");
        });
      }).catch(() => {
      });
    }
  }
};
var _sfc_render$T = function render23() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-users-group", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1" } }), _c("path", { attrs: { "d": "M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M17 10h2a2 2 0 0 1 2 2v1" } }), _c("path", { attrs: { "d": "M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M3 13v-1a2 2 0 0 1 2 -2h2" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(_vm._s(_vm.title))])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-default btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.toggleHelp.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-question-circle" }), _vm._v(" ¿Cómo funciona? ")]), _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Vincular empresa ")])])]), _vm.showHelp ? _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body mu-help" }, [_c("div", { staticClass: "mu-help-header" }, [_c("h6", { staticClass: "mu-help-title" }, [_vm._v("¿Qué hace este módulo?")]), _c("button", { staticClass: "mu-help-close", attrs: { "type": "button", "title": "Ocultar ayuda" }, on: { "click": _vm.dismissHelp } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])]), _vm._m(0), _vm._m(1)])]) : _vm._e(), _c("div", { staticClass: "card mb-0 mt-1" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "mu-table" }, [_c("data-table", { attrs: { "resource": _vm.resource }, on: { "records-changed": _vm.onRecordsChanged }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return _c("tr", {}, [_c("td", [_c("div", { staticClass: "mu-user" }, [_c("span", { staticClass: "mu-avatar" }, [_vm._v(_vm._s(_vm.getInitial(row.user_name)))]), _c("div", { staticClass: "mu-user-info" }, [_c("span", { staticClass: "mu-user-name" }, [_vm._v(_vm._s(row.user_name))]), _c("span", { staticClass: "mu-user-email" }, [_vm._v(_vm._s(row.user_full_name))])])])]), _c("td", [_c("div", { staticClass: "mu-company", class: { "mu-company--missing": row.origin_missing } }, [_c("span", { staticClass: "mu-company-name", attrs: { "title": row.client_origin_full_name } }, [_vm._v(_vm._s(row.origin_name))]), _c("span", { staticClass: "mu-company-meta" }, [row.origin_number ? _c("span", { staticClass: "mu-company-number" }, [_vm._v(_vm._s(row.origin_number))]) : _vm._e(), row.origin_number ? _c("span", { staticClass: "mu-meta-dot" }, [_vm._v("·")]) : _vm._e(), _c("span", { staticClass: "mu-company-host" }, [_vm._v(_vm._s(row.origin_hostname))])]), row.description_type ? _c("span", { staticClass: "mu-role", class: _vm.roleClass(row.type) }, [_vm._v(_vm._s(row.description_type))]) : _vm._e()])]), _c("td", [_c("div", { staticClass: "mu-links" }, [_vm._l(_vm.visibleLinks(row), function(link) {
      return _c("div", { key: link.id, staticClass: "mu-chip", class: { "mu-chip--missing": link.missing } }, [_c("div", { staticClass: "mu-chip-body" }, [_c("span", { staticClass: "mu-chip-name", attrs: { "title": link.full_name } }, [_vm._v(_vm._s(link.name))]), _c("span", { staticClass: "mu-chip-meta" }, [link.number ? _c("span", { staticClass: "mu-chip-number" }, [_vm._v(_vm._s(link.number))]) : _vm._e(), link.number ? _c("span", { staticClass: "mu-meta-dot" }, [_vm._v("·")]) : _vm._e(), _c("span", { staticClass: "mu-chip-host" }, [_vm._v(_vm._s(link.hostname))])])]), link.description_type ? _c("span", { staticClass: "mu-role", class: _vm.roleClass(link.type) }, [_vm._v(_vm._s(link.description_type))]) : _vm._e(), _c("el-tooltip", { attrs: { "content": "Desvincular esta empresa de su cuenta", "placement": "top" } }, [_c("button", { staticClass: "mu-chip-remove", attrs: { "type": "button" }, on: { "click": function($event) {
        $event.preventDefault();
        return _vm.clickDelete(row, link);
      } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })])])])], 1);
    }), _vm.hasHiddenLinks(row) ? _c("button", { staticClass: "mu-links-toggle", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.toggleRow(row);
    } } }, [_vm._v(" " + _vm._s(_vm.isExpanded(row) ? "Ver menos" : "+" + _vm.hiddenLinksCount(row) + " más") + " ")]) : _vm._e(), _c("button", { staticClass: "mu-links-add", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickLink(row);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })]), _vm._v(" Vincular empresa ")])], 2)])]);
  } }]) }, [_c("tr", { attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Empresa principal")]), _c("th", [_vm._v("Empresas vinculadas")])])])], 1)]), _c("multi-user-form", { attrs: { "recordId": _vm.recordId, "composedId": _vm.presetComposedId, "showDialog": _vm.showDialog }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1)]);
};
var _sfc_staticRenderFns$T = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "mu-help-text" }, [_vm._v(" Cuando una persona tiene "), _c("b", [_vm._v("más de una empresa")]), _vm._v(", aquí vinculas sus otras empresas a su "), _c("b", [_vm._v("misma cuenta")]), _vm._v(": ingresa a todas con el mismo correo y contraseña, sin manejar cuentas separadas. ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mu-help-steps" }, [_c("div", { staticClass: "mu-help-step" }, [_c("span", { staticClass: "mu-help-step-number" }, [_vm._v("1")]), _c("div", { staticClass: "mu-help-step-body" }, [_c("b", [_vm._v("Elige el usuario")]), _c("span", [_vm._v("La cuenta de la persona, en la empresa donde ya la usa.")])])]), _c("div", { staticClass: "mu-help-step" }, [_c("span", { staticClass: "mu-help-step-number" }, [_vm._v("2")]), _c("div", { staticClass: "mu-help-step-body" }, [_c("b", [_vm._v("Elige su otra empresa")]), _c("span", [_vm._v("La empresa que se vinculará a su cuenta.")])])]), _c("div", { staticClass: "mu-help-step" }, [_c("span", { staticClass: "mu-help-step-number" }, [_vm._v("3")]), _c("div", { staticClass: "mu-help-step-body" }, [_c("b", [_vm._v("Listo")]), _c("span", [_vm._v("Inicia sesión una sola vez y alterna entre sus empresas cuando lo necesite.")])])])]);
}];
var __component__$T = /* @__PURE__ */ normalizeComponent(
  _sfc_main$T,
  _sfc_render$T,
  _sfc_staticRenderFns$T,
  false,
  null,
  null,
  null,
  null
);
const SystemMultiUsersIndex = __component__$T.exports;
const index_vue_vue_type_style_index_0_lang$2 = "";
const _sfc_main$S = {
  data() {
    return {
      resource: "massive-invoice",
      loading: false,
      showUploadModal: false,
      showFilterModal: false,
      fileSelected: false,
      selectedFileName: "",
      processing: false,
      selectedFile: null,
      records: [],
      progressPercentage: 0,
      filters: {
        month: "",
        date: "",
        serie_numero: "",
        receptor: "",
        emisor: ""
      },
      pagination: {
        currentPage: 1,
        perPage: 10
      },
      paginationInfo: {
        total: 0,
        from: 0,
        to: 0
      }
    };
  },
  created() {
    this.getRecords();
  },
  methods: {
    async getRecords() {
      this.loading = true;
      try {
        const params = {
          page: this.pagination.currentPage,
          per_page: this.pagination.perPage,
          month: this.filters.month,
          date: this.filters.date,
          serie_numero: this.filters.serie_numero,
          receptor: this.filters.receptor,
          emisor: this.filters.emisor
        };
        const response = await this.$http.get(`/${this.resource}/records`, { params });
        if (response.data.success) {
          this.records = response.data.data.data;
          this.paginationInfo = {
            total: response.data.data.total,
            from: response.data.data.from,
            to: response.data.data.to
          };
        }
      } catch (error) {
        console.error(error);
        this.$message.error("Error al cargar registros");
      } finally {
        this.loading = false;
      }
    },
    formatDate(date) {
      if (!date)
        return "";
      const d = new Date(date);
      return d.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    },
    getTipoDoc(tipo) {
      const tipos = {
        "01": "FACTURA ELECTRÓNICA",
        "03": "BOLETA DE VENTA ELECTRÓNICA"
      };
      return tipos[tipo] || tipo;
    },
    getStatusClass(status) {
      const statusLower = status.toLowerCase();
      return {
        "badge": true,
        "badge-success": ["aceptado", "procesado"].includes(statusLower),
        "badge-dark": ["rechazado", "error"].includes(statusLower),
        "badge-secondary": ["registrado", "pendiente"].includes(statusLower),
        "badge-infos": ["enviado"].includes(statusLower)
      };
    },
    downloadFormat() {
      window.open(`/${this.resource}/download-format`, "_blank");
    },
    exportExcel() {
      const params = new URLSearchParams();
      if (this.filters.month)
        params.append("month", this.filters.month);
      if (this.filters.date)
        params.append("date", this.filters.date);
      if (this.filters.serie_numero)
        params.append("serie_numero", this.filters.serie_numero);
      if (this.filters.receptor)
        params.append("receptor", this.filters.receptor);
      if (this.filters.emisor)
        params.append("emisor", this.filters.emisor);
      const query = params.toString();
      window.open(`/${this.resource}/export${query ? "?" + query : ""}`, "_blank");
    },
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        this.selectedFile = file;
        this.selectedFileName = file.name;
        this.fileSelected = true;
      }
    },
    format(percentage) {
      return percentage === 100 ? "Completado" : `${percentage}%`;
    },
    async processFile() {
      if (!this.selectedFile)
        return;
      this.processing = true;
      const formData = new FormData();
      formData.append("file", this.selectedFile);
      try {
        const uploadResponse = await this.$http.post(`/${this.resource}/upload`, formData);
        if (!uploadResponse.data.success) {
          throw new Error(uploadResponse.data.message);
        }
        this.progressPercentage = 50;
        const processResponse = await this.$http.post(`/${this.resource}/process`, {
          documents: uploadResponse.data.data
        });
        if (processResponse.data.success) {
          this.progressPercentage = 100;
          await this.$message({
            message: "Facturas procesadas correctamente",
            type: "success"
          });
          this.closeModal();
          this.getRecords();
        } else {
          throw new Error(processResponse.data.message);
        }
      } catch (error) {
        console.error("Error:", error);
        const errorMessage = error.response && error.response.data ? error.response.data.message : error.message || "Error al procesar el archivo";
        this.$message.error(errorMessage);
      } finally {
        this.processing = false;
        this.progressPercentage = 0;
      }
    },
    async downloadFile(id, type) {
      try {
        window.open(`/${this.resource}/download/${id}/${type}`, "_blank");
      } catch (error) {
        console.error(error);
        this.$message.error("Error al descargar archivo");
      }
    },
    closeModal() {
      this.showUploadModal = false;
      this.showFilterModal = false;
      this.fileSelected = false;
      this.selectedFileName = "";
      this.selectedFile = null;
      this.processing = false;
      this.progressPercentage = 0;
    },
    onFilterChange() {
      this.pagination.currentPage = 1;
      this.getRecords();
    },
    onPageChange(page) {
      this.pagination.currentPage = page;
      this.getRecords();
    },
    onPerPageChange() {
      this.pagination.currentPage = 1;
      this.getRecords();
    },
    clearFilters() {
      this.filters = {
        month: "",
        date: "",
        serie_numero: "",
        receptor: "",
        emisor: ""
      };
      this.onFilterChange();
    },
    applyFilters() {
      this.showFilterModal = false;
      this.onFilterChange();
    },
    extractName(text) {
      if (!text)
        return "";
      const parts = text.split(" - ");
      return parts.length > 1 ? parts[1] : text;
    },
    extractRuc(text) {
      if (!text)
        return "";
      const parts = text.split(" - ");
      return parts[0] || "";
    }
  }
};
var _sfc_render$S = function render24() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", { staticClass: "text-white" }, [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-files", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M15 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M18 17h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h4l5 5v7a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M16 17v2a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h2" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-teal" }, [_c("div", [_c("button", { staticClass: "btn btn-primary me-2 float-right", on: { "click": function($event) {
    _vm.showUploadModal = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", staticStyle: { "margin-top": "-3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Subir Facturas ")]), _c("button", { staticClass: "btn btn-success me-2 float-right", on: { "click": _vm.exportExcel } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-spreadsheet", staticStyle: { "margin-top": "-3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M8 11h8v7h-8z" } }), _c("path", { attrs: { "d": "M8 15h8" } }), _c("path", { attrs: { "d": "M11 11v7" } })]), _vm._v(" Exportar Excel ")]), _c("button", { staticClass: "btn btn-info me-2 float-right", on: { "click": function($event) {
    _vm.showFilterModal = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-filter", staticStyle: { "margin-top": "-3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.414 4.414v7l-6 2v-8.5l-4.48 -4.928a2 2 0 0 1 -.52 -1.345v-2.227z" } })]), _vm._v(" Filtros ")])])]), _c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(record) {
    return _c("tr", { key: record.id }, [_c("td", [_vm._v(_vm._s(_vm.formatDate(record.fecha_emision)))]), _c("td", [_c("div", { staticClass: "nombre-ruc" }, [_c("span", [_vm._v(_vm._s(_vm.extractName(record.ruc_emisor)))]), _c("small", [_vm._v(_vm._s(_vm.extractRuc(record.ruc_emisor)))])])]), _c("td", [_c("div", { staticClass: "nombre-ruc" }, [_c("span", [_vm._v(_vm._s(_vm.extractName(record.ruc)))]), _c("small", [_vm._v(_vm._s(_vm.extractRuc(record.ruc)))])])]), _c("td", [_c("p", { staticClass: "mb-0" }, [_vm._v(_vm._s(record.serie_comprobante))]), _c("small", [_vm._v(_vm._s(_vm.getTipoDoc(record.tipo_comprobante)))])]), _c("td", [_c("span", { class: _vm.getStatusClass(record.estado_sunat || record.status) }, [_vm._v(" " + _vm._s(record.estado_sunat || record.status) + " ")])]), _c("td", [_vm._v("S/ " + _vm._s(record.total_gravado))]), _c("td", [_vm._v("S/ " + _vm._s(record.total_igv))]), _c("td", [_vm._v("S/ " + _vm._s(record.total_venta))]), _c("td", [_c("button", { staticClass: "btn btn-sm btn-info me-1", attrs: { "title": "Descargar PDF" }, on: { "click": function($event) {
      return _vm.downloadFile(record.id, "pdf");
    } } }, [_c("i", { staticClass: "fas fa-file-pdf" })]), _c("button", { staticClass: "btn btn-sm btn-secondary", attrs: { "title": "Descargar XML" }, on: { "click": function($event) {
      return _vm.downloadFile(record.id, "xml");
    } } }, [_c("i", { staticClass: "fas fa-file-code" })])])]);
  }), 0)]), _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("el-select", { staticClass: "pagination-select", attrs: { "size": "small" }, on: { "change": _vm.onPerPageChange }, model: { value: _vm.pagination.perPage, callback: function($$v) {
    _vm.$set(_vm.pagination, "perPage", $$v);
  }, expression: "pagination.perPage" } }, [_c("el-option", { attrs: { "value": 10, "label": "10" } }), _c("el-option", { attrs: { "value": 25, "label": "25" } }), _c("el-option", { attrs: { "value": 50, "label": "50" } }), _c("el-option", { attrs: { "value": 100, "label": "100" } })], 1), _c("span", { staticClass: "ms-3" }, [_vm._v(" Mostrando " + _vm._s(_vm.paginationInfo.from) + " - " + _vm._s(_vm.paginationInfo.to) + " de " + _vm._s(_vm.paginationInfo.total) + " registros ")])], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("el-pagination", { attrs: { "current-page": _vm.pagination.currentPage, "page-size": _vm.pagination.perPage, "total": _vm.paginationInfo.total, "layout": "prev, pager, next" }, on: { "current-change": _vm.onPageChange, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "currentPage", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "currentPage", $event);
  } } })], 1)])])])]), _c("el-dialog", { attrs: { "title": "Filtros de Búsqueda", "visible": _vm.showFilterModal, "width": "500px" }, on: { "update:visible": function($event) {
    _vm.showFilterModal = $event;
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mb-3" }, [_c("label", [_vm._v("Mes:")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "type": "month", "format": "MM/yyyy", "value-format": "yyyy-MM", "placeholder": "Seleccione mes" }, model: { value: _vm.filters.month, callback: function($$v) {
    _vm.$set(_vm.filters, "month", $$v);
  }, expression: "filters.month" } })], 1), _c("div", { staticClass: "col-md-12 mb-3" }, [_c("label", [_vm._v("Fecha Específica:")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "type": "date", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "placeholder": "Seleccione fecha" }, model: { value: _vm.filters.date, callback: function($$v) {
    _vm.$set(_vm.filters, "date", $$v);
  }, expression: "filters.date" } })], 1), _c("div", { staticClass: "col-md-12 mb-3" }, [_c("label", [_vm._v("Emisor:")]), _c("el-input", { attrs: { "placeholder": "Ingrese RUC o nombre del emisor", "prefix-icon": "el-icon-office-building" }, model: { value: _vm.filters.emisor, callback: function($$v) {
    _vm.$set(_vm.filters, "emisor", $$v);
  }, expression: "filters.emisor" } })], 1), _c("div", { staticClass: "col-md-12 mb-3" }, [_c("label", [_vm._v("Número de Factura:")]), _c("el-input", { attrs: { "placeholder": "Ingrese número de factura", "prefix-icon": "el-icon-document" }, model: { value: _vm.filters.serie_numero, callback: function($$v) {
    _vm.$set(_vm.filters, "serie_numero", $$v);
  }, expression: "filters.serie_numero" } })], 1), _c("div", { staticClass: "col-md-12" }, [_c("label", [_vm._v("RUC/DNI Receptor:")]), _c("el-input", { attrs: { "placeholder": "Ingrese RUC o DNI", "prefix-icon": "el-icon-user" }, model: { value: _vm.filters.receptor, callback: function($$v) {
    _vm.$set(_vm.filters, "receptor", $$v);
  }, expression: "filters.receptor" } })], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": _vm.clearFilters } }, [_vm._v("Limpiar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.applyFilters } }, [_vm._v("Aplicar Filtros")])], 1)]), _c("el-dialog", { attrs: { "title": "Subir Facturas Masivas", "visible": _vm.showUploadModal, "width": "500px", "close-on-click-modal": false, "before-close": _vm.closeModal }, on: { "update:visible": function($event) {
    _vm.showUploadModal = $event;
  } } }, [_c("div", { staticClass: "text-center" }, [_c("button", { staticClass: "btn btn-primary mb-4 w-100", on: { "click": _vm.downloadFormat } }, [_c("i", { staticClass: "fas fa-download" }), _vm._v(" Descargar Formato Excel ")]), !_vm.fileSelected ? _c("div", { staticClass: "upload-area p-4 border rounded" }, [_c("input", { ref: "fileInput", staticClass: "d-none", attrs: { "type": "file", "accept": ".xlsx,.xls" }, on: { "change": _vm.handleFileUpload } }), _c("button", { staticClass: "btn btn-outline-primary w-100", on: { "click": function($event) {
    return _vm.$refs.fileInput.click();
  } } }, [_c("i", { staticClass: "fas fa-file-excel" }), _vm._v(" Seleccionar Archivo Excel ")])]) : _vm._e(), _vm.fileSelected ? _c("div", { staticClass: "mt-3" }, [_c("p", { staticClass: "mb-2" }, [_c("i", { staticClass: "fas fa-file-excel text-success" }), _vm._v(" " + _vm._s(_vm.selectedFileName) + " ")]), _c("button", { staticClass: "btn btn-success", attrs: { "disabled": _vm.processing }, on: { "click": _vm.processFile } }, [_vm.processing ? _c("i", { staticClass: "fas fa-cog fa-spin" }) : _vm._e(), _vm._v(" " + _vm._s(_vm.processing ? "Procesando facturas..." : "Procesar Facturas") + " ")])]) : _vm._e(), _vm.processing ? _c("el-progress", { staticClass: "mt-3", attrs: { "percentage": _vm.progressPercentage, "format": _vm.format } }) : _vm._e()], 1)])], 1);
};
var _sfc_staticRenderFns$S = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", { staticClass: "text-white" }, [_vm._v("Facturas Masivas")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Emisión")]), _c("th", [_vm._v("Emisor")]), _c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Número")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("T.Gravado")]), _c("th", [_vm._v("T.IGV")]), _c("th", [_vm._v("Total")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__$S = /* @__PURE__ */ normalizeComponent(
  _sfc_main$S,
  _sfc_render$S,
  _sfc_staticRenderFns$S,
  false,
  null,
  null,
  null,
  null
);
const SystemMassiveInvoiceIndex = __component__$S.exports;
const index_vue_vue_type_style_index_0_lang$1 = "";
const _sfc_main$R = {
  data() {
    return {
      resource: "auto-update",
      version: "",
      changelog: "",
      currentStep: 0,
      wizardSteps: [
        { key: "validations", title: "Validaciones", icon: "el-icon-circle-check" },
        { key: "branch", title: "Rama", icon: "el-icon-share" },
        { key: "pull", title: "Git Pull", icon: "el-icon-download" },
        { key: "composer", title: "Composer", icon: "el-icon-setting" },
        { key: "artisan", title: "Artisan", icon: "el-icon-cpu" }
      ],
      preCheck: {
        loading: false,
        done: false,
        data: {}
      },
      branchesData: {
        loading: false,
        current: "",
        list: [],
        selected: ""
      },
      terminalLogs: "",
      loading_submit: false,
      exec_migration: true,
      updateCompleted: false
    };
  },
  computed: {
    formattedTerminalLogs() {
      if (!this.terminalLogs)
        return "";
      return this.terminalLogs.replace(/\n/g, "<br>").replace(/\[Creado\]/g, '<span class="text-success" style="font-weight: bold;">[Creado]</span>').replace(/\[Existe\]/g, '<span style="color: #6366f1; font-weight: bold;">[Existe]</span>').replace(/\[Error\]/g, '<span class="text-danger" style="font-weight: bold;">[Error]</span>').replace(/=== COMPOSER INSTALL ===/g, '<span style="color: #f59e0b; font-weight: bold; font-size: 1.05em;">=== COMPOSER INSTALL ===</span>').replace(/=== CREACIÓN DE DIRECTORIOS ===/g, '<span style="color: #00f0ff; font-weight: bold; font-size: 1.05em;">=== CREACIÓN DE DIRECTORIOS ===</span>').replace(/=== ASIGNACIÓN DE PERMISOS \(chmod 775\) ===/g, '<span style="color: #00f0ff; font-weight: bold; font-size: 1.05em;">=== ASIGNACIÓN DE PERMISOS (chmod 775) ===</span>').replace(/=== CAMBIO DE PROPIETARIO \(chown www-data\) ===/g, '<span style="color: #00f0ff; font-weight: bold; font-size: 1.05em;">=== CAMBIO DE PROPIETARIO (chown www-data) ===</span>').replace(/=== COMPOSER DUMP-AUTOLOAD ===/g, '<span style="color: #f59e0b; font-weight: bold; font-size: 1.05em;">=== COMPOSER DUMP-AUTOLOAD ===</span>').replace(/=== CONFIGURAR PDF WRITER \(mpdf 777\) ===/g, '<span style="color: #00f0ff; font-weight: bold; font-size: 1.05em;">=== CONFIGURAR PDF WRITER (mpdf 777) ===</span>');
    }
  },
  created() {
    this.getVersion();
    this.getChangelog();
  },
  methods: {
    validationCardBorder(ok, mode = "error") {
      if (ok) {
        return "border-start border-success border-3";
      }
      return mode === "warning" ? "border-start border-warning border-3" : "border-start border-danger border-3";
    },
    validationIconClass(state) {
      const map = {
        ok: "el-icon-success text-success",
        warning: "el-icon-warning text-warning",
        error: "el-icon-error text-danger"
      };
      return map[state] || map.error;
    },
    getVersion() {
      this.$http.get(`/${this.resource}/version`, {
        params: { _t: Date.now() }
      }).then((response) => {
        if (response.data !== "") {
          this.version = response.data;
        }
      }).catch(() => {
      });
    },
    getChangelog() {
      this.$http.get(`/${this.resource}/changelog`).then((response) => {
        if (response.data !== "") {
          this.changelog = response.data;
        }
      }).catch(() => {
      });
    },
    runPreChecks() {
      this.preCheck.loading = true;
      this.$http.get(`/${this.resource}/pre-check`).then((response) => {
        this.preCheck.data = response.data || {};
        this.preCheck.done = true;
        if (this.preCheck.data.token_valid && this.preCheck.data.git_connected && this.preCheck.data.git_writable) {
          this.$message.success("Pre-validaciones superadas con éxito");
        } else {
          this.$message.error("Fallo en las pre-validaciones. Por favor, revisa las tarjetas.");
        }
      }).catch(() => {
        this.$message.error("Error al ejecutar las comprobaciones de seguridad.");
      }).finally(() => {
        this.preCheck.loading = false;
      });
    },
    goToBranches() {
      this.currentStep = 1;
      this.getBranchesList();
    },
    getBranchesList() {
      this.branchesData.loading = true;
      this.$http.get(`/${this.resource}/branches`).then((response) => {
        this.branchesData.current = response.data.current;
        this.branchesData.list = response.data.list;
        this.branchesData.selected = response.data.current;
      }).catch(() => {
        this.$message.error("Error al listar las ramas del repositorio.");
      }).finally(() => {
        this.branchesData.loading = false;
      });
    },
    getStepIcon() {
      if (this.currentStep === 2)
        return "el-icon-download";
      if (this.currentStep === 3)
        return "el-icon-setting";
      if (this.currentStep === 4)
        return "el-icon-cpu";
      return "el-icon-monitor";
    },
    getStepTitle() {
      if (this.currentStep === 2)
        return "Paso 3: Descarga de Cambios (Git Pull)";
      if (this.currentStep === 3)
        return "Paso 4: Composer & Permisos de Directorios";
      if (this.currentStep === 4)
        return "Paso 5: Migración de Base de Datos y Caché";
      return "Ejecución del Servidor";
    },
    getStepDesc() {
      if (this.currentStep === 2)
        return "Restauramos skins CSS, public/mozo y public/vendeya si molestan al pull, y descargamos la rama seleccionada. No se hace reset del repositorio.";
      if (this.currentStep === 3)
        return "Instalamos dependencias de Composer solo si cambió composer.lock, y aplicamos permisos de directorios en el contenedor FPM.";
      if (this.currentStep === 4)
        return "Ejecutamos migraciones (si están habilitadas), config:cache, cache:clear y optimize:clear según el plan de actualización.";
      return "Logs de los procesos del servidor.";
    },
    confirmAndStartUpdate() {
      const selected = this.branchesData.selected;
      const current = this.branchesData.current;
      if (selected !== current) {
        this.$confirm(
          `Vas a cambiar de la rama "${current}" a "${selected}". Solo se restauran skins CSS, public/mozo y public/vendeya si están modificados. El resto de cambios locales se conserva. ¿Confirmas que es el entorno correcto (desarrollo / staging / producción)?`,
          "Confirmar cambio de rama",
          {
            confirmButtonText: "Sí, actualizar",
            cancelButtonText: "Cancelar",
            type: "warning"
          }
        ).then(() => {
          this.startUpdateProcess();
        }).catch(() => {
        });
      } else {
        this.startUpdateProcess();
      }
    },
    startUpdateProcess() {
      this.updateCompleted = false;
      this.currentStep = 2;
      this.terminalLogs = `Iniciando pull de la rama: ${this.branchesData.selected}...
`;
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/pull/${encodeURIComponent(this.branchesData.selected)}`).then((response) => {
        const data = response.data || {};
        const output = typeof data === "string" ? data : data.output || "";
        const restored = Array.isArray(data.restored_paths) ? data.restored_paths : [];
        const cleaned = Array.isArray(data.cleaned_paths) ? data.cleaned_paths : [];
        if (restored.length) {
          this.terminalLogs += `
Rutas restauradas (git checkout --):
- ${restored.join("\n- ")}
`;
        }
        if (cleaned.length) {
          this.terminalLogs += `
Rutas limpiadas (git clean -fd):
- ${cleaned.join("\n- ")}
`;
        }
        this.terminalLogs += `
[Git Pull Exitoso]
${output}
`;
        const alreadyUpToDate = data.already_up_to_date === true || output.includes("Already up to date.") || output.includes("Already up-to-date.");
        const composerLockChanged = data.composer_lock_changed === true;
        if (alreadyUpToDate) {
          this.terminalLogs += `
El sistema ya se encuentra en la versión más reciente.
`;
          this.$message.success("El repositorio ya estaba actualizado.");
        } else {
          this.$message.success("Actualizaciones descargadas correctamente.");
        }
        if (composerLockChanged) {
          this.goToComposerInstall();
        } else {
          this.terminalLogs += `
composer.lock no cambió. Se omite Composer e instalación de dependencias.
`;
          this.continueAfterPull();
        }
      }).catch((error) => {
        const data = error.response && error.response.data;
        const detail = data && data.message ? data.message : error.message;
        this.terminalLogs += `
[ERROR Git Pull]
${detail}
`;
        this.$message.error("Fallo en la descarga de cambios del repositorio.");
        this.loading_submit = false;
      });
    },
    continueAfterPull() {
      if (this.exec_migration) {
        this.goToArtisanMigrate();
      } else {
        this.goToPostUpdateCaches();
      }
    },
    goToComposerInstall() {
      this.currentStep = 3;
      this.terminalLogs += `
Instalando dependencias mediante Composer e inicializando permisos de directorios en el contenedor FPM...
`;
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/composer/install`).then((response) => {
        this.terminalLogs += `
${response.data}
`;
        this.$message.success("Composer y permisos configurados.");
        this.continueAfterPull();
      }).catch((error) => {
        this.terminalLogs += `
[ERROR Composer/Permisos]
${error.response ? error.response.data.message : error.message}
`;
        if (error.response && error.response.status === 504) {
          this.terminalLogs += `
[Aviso] Se detectó un timeout del servidor web (504), pero Composer suele seguir ejecutándose en segundo plano. Continuando...
`;
          this.$message.warning("Timeout del servidor. Continuando con el siguiente paso.");
          this.continueAfterPull();
        } else {
          this.$message.error("Fallo en la instalación de dependencias Composer.");
          this.loading_submit = false;
        }
      });
    },
    goToArtisanMigrate() {
      this.currentStep = 4;
      this.terminalLogs += `
Iniciando migraciones de la base de datos principal de Laravel...
`;
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/artisan/migrate`).then((response) => {
        this.terminalLogs += `
[Migraciones Administrador]
${response.data || "Sin salida (Migraciones completadas)"}
`;
        this.$message.success("Migraciones de administrador ejecutadas.");
        this.goToArtisanMigrateTenant();
      }).catch((error) => {
        this.terminalLogs += `
[ERROR Migraciones Administrador]
${error.response ? error.response.data.message : error.message}
`;
        this.$message.error("Error al migrar la base de datos principal.");
        this.loading_submit = false;
      });
    },
    goToArtisanMigrateTenant() {
      this.terminalLogs += `
Iniciando migraciones de Tenancy para todos los clientes (Multi-tenant)...
`;
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/artisan/migrate/tenant`).then((response) => {
        this.terminalLogs += `
[Migraciones Multi-tenant]
${response.data || "Sin salida (Migraciones completadas)"}
`;
        this.$message.success("Migraciones de Tenancy completadas.");
        this.goToPostUpdateCaches();
      }).catch((error) => {
        this.terminalLogs += `
[ERROR Migraciones Tenancy]
${error.response ? error.response.data.message : error.message}
`;
        this.$message.error("Error al migrar base de datos de Tenants.");
        this.loading_submit = false;
      });
    },
    goToPostUpdateCaches() {
      this.currentStep = 4;
      this.terminalLogs += `
Cacheando configuración (php artisan config:cache)...
`;
      this.loading_submit = true;
      this.$http.get(`/${this.resource}/artisan/config-cache`).then((response) => {
        this.terminalLogs += `
[Config Cache]
${response.data || "Configuration cached successfully."}
`;
        return this.$http.get(`/${this.resource}/artisan/cache-clear`);
      }).then((response) => {
        this.terminalLogs += `
[Cache Clear]
${response.data || "Application cache cleared."}
`;
        return this.$http.get(`/${this.resource}/artisan/clear`);
      }).then((response) => {
        this.terminalLogs += `
[Optimize Clear]
${response.data}
`;
        this.finishUpdate();
      }).catch((error) => {
        const msg = error.response && error.response.data && error.response.data.message ? error.response.data.message : error.message;
        this.terminalLogs += `
[ERROR Caché]
${msg}
`;
        this.$message.error("Error al procesar cachés del sistema.");
        this.loading_submit = false;
      });
    },
    finishUpdate() {
      this.terminalLogs += `
[ACTUALIZACIÓN COMPLETADA CON ÉXITO]
El sistema se encuentra actualizado, optimizado y listo para operar.
`;
      this.$message.success("Actualización finalizada correctamente.");
      this.updateCompleted = true;
      this.getVersion();
      this.loading_submit = false;
    },
    restartProcess() {
      this.currentStep = 0;
      this.preCheck.done = false;
      this.preCheck.data = {};
      this.terminalLogs = "";
      this.loading_submit = false;
      this.updateCompleted = false;
    }
  }
};
var _sfc_render$R = function render25() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-git-branch", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M7 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M7 8l0 8" } }), _c("path", { attrs: { "d": "M9 18h6a2 2 0 0 0 2 -2v-5" } }), _c("path", { attrs: { "d": "M14 14l3 -3l3 3" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right d-flex align-items-center h-100 pe-3" }, [_c("span", [_c("span", { staticClass: "text-muted" }, [_vm._v("Versión actual:")]), _c("strong", [_vm._v(_vm._s(_vm.version || "Cargando..."))])])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-lg-7" }, [_c("div", { staticClass: "card mb-0 update-wizard-card" }, [_c("div", { staticClass: "card-body p-4" }, [_c("nav", { staticClass: "update-stepper", attrs: { "aria-label": "Progreso de actualización" } }, _vm._l(_vm.wizardSteps, function(step, index) {
    return _c("div", { key: step.key, staticClass: "update-stepper__item", class: {
      "is-active": _vm.currentStep === index,
      "is-done": _vm.currentStep > index
    } }, [_c("div", { staticClass: "update-stepper__indicator" }, [_vm.currentStep > index ? _c("i", { staticClass: "el-icon-check" }) : _c("i", { class: step.icon })]), _c("span", { staticClass: "update-stepper__label" }, [_vm._v(_vm._s(step.title))])]);
  }), 0), _c("div", { staticStyle: { "min-height": "380px" } }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.currentStep === 0, expression: "currentStep === 0" }], staticClass: "px-1 py-2" }, [_vm._m(1), _c("p", { staticClass: "text-muted mb-4" }, [_vm._v("Antes de iniciar la actualización, analizamos el entorno para garantizar la seguridad de tu base de datos y archivos.")]), _vm.preCheck.loading ? _c("div", { staticClass: "text-center py-4" }, [_c("i", { staticClass: "el-icon-loading text-primary", staticStyle: { "font-size": "2.5rem", "margin-bottom": "12px" } }), _c("p", { staticClass: "text-muted font-weight-bold" }, [_vm._v("Realizando comprobaciones de seguridad en el contenedor FPM...")])]) : _vm.preCheck.done ? _c("div", { staticClass: "row g-3 mb-4" }, [_c("div", { staticClass: "col-sm-6 col-xl-4" }, [_c("div", { staticClass: "card h-100 text-center shadow-sm", class: _vm.validationCardBorder(_vm.preCheck.data.token_valid) }, [_c("div", { staticClass: "card-body py-3" }, [_c("i", { staticClass: "mb-2 d-block", class: _vm.validationIconClass(_vm.preCheck.data.token_valid ? "ok" : "error"), staticStyle: { "font-size": "2rem" } }), _c("h6", { staticClass: "card-title mb-1" }, [_vm._v("Token GitLab")]), _c("p", { staticClass: "card-text text-muted small mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.token_message))])])])]), _c("div", { staticClass: "col-sm-6 col-xl-4" }, [_c("div", { staticClass: "card h-100 text-center shadow-sm", class: _vm.validationCardBorder(_vm.preCheck.data.git_connected) }, [_c("div", { staticClass: "card-body py-3" }, [_c("i", { staticClass: "mb-2 d-block", class: _vm.validationIconClass(_vm.preCheck.data.git_connected ? "ok" : "error"), staticStyle: { "font-size": "2rem" } }), _c("h6", { staticClass: "card-title mb-1" }, [_vm._v("Conexión Git")]), _c("p", { staticClass: "card-text text-muted small mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.git_message))])])])]), _c("div", { staticClass: "col-sm-6 col-xl-4" }, [_c("div", { staticClass: "card h-100 text-center shadow-sm", class: _vm.validationCardBorder(_vm.preCheck.data.git_writable) }, [_c("div", { staticClass: "card-body py-3" }, [_c("i", { staticClass: "mb-2 d-block", class: _vm.validationIconClass(_vm.preCheck.data.git_writable ? "ok" : "error"), staticStyle: { "font-size": "2rem" } }), _c("h6", { staticClass: "card-title mb-1" }, [_vm._v("Permisos .git (pull)")]), _c("p", { staticClass: "card-text text-muted small mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.git_writable_message))])])])]), _c("div", { staticClass: "col-sm-6 col-xl-4" }, [_c("div", { staticClass: "card h-100 text-center shadow-sm", class: _vm.validationCardBorder(_vm.preCheck.data.has_git_dir, "warning") }, [_c("div", { staticClass: "card-body py-3" }, [_c("i", { staticClass: "mb-2 d-block", class: _vm.validationIconClass(_vm.preCheck.data.has_git_dir ? "ok" : "warning"), staticStyle: { "font-size": "2rem" } }), _c("h6", { staticClass: "card-title mb-1" }, [_vm._v("Repositorio .git")]), _c("p", { staticClass: "card-text text-muted small mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.git_dir_message))])])])]), _c("div", { staticClass: "col-sm-6 col-xl-4" }, [_c("div", { staticClass: "card h-100 text-center shadow-sm", class: _vm.validationCardBorder(!!_vm.preCheck.data.version_resolved, "warning") }, [_c("div", { staticClass: "card-body py-3" }, [_c("i", { staticClass: "mb-2 d-block", class: _vm.validationIconClass(_vm.preCheck.data.version_resolved ? "ok" : "warning"), staticStyle: { "font-size": "2rem" } }), _c("h6", { staticClass: "card-title mb-1" }, [_vm._v("Versión detectada")]), _c("p", { staticClass: "card-text text-muted small mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.version_message))])])])])]) : _vm._e(), _vm.preCheck.done && (!_vm.preCheck.data.token_valid || !_vm.preCheck.data.git_connected || !_vm.preCheck.data.git_writable) ? _c("div", { staticClass: "mt-3" }, [_c("el-alert", { attrs: { "title": "No se cumplen todos los requisitos", "type": "error", "show-icon": "", "closable": false } }, [_c("p", { staticClass: "mb-0 small" }, [_vm._v("Revisa token GitLab, conexión remota y permisos de escritura en .git.")]), _vm.preCheck.data.setup_command ? _c("pre", { staticClass: "bg-light p-2 rounded small mt-2 mb-0" }, [_vm._v(_vm._s(_vm.preCheck.data.setup_command))]) : _vm._e()])], 1) : _vm._e(), _c("div", { staticClass: "text-right mt-4 pt-2" }, [!_vm.preCheck.done ? _c("el-button", { attrs: { "type": "primary", "loading": _vm.preCheck.loading }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.runPreChecks();
  } } }, [_vm._v(" Comenzar Comprobaciones ")]) : _c("el-button", { attrs: { "type": "success", "disabled": !_vm.preCheck.data.token_valid || !_vm.preCheck.data.git_connected || !_vm.preCheck.data.git_writable }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.goToBranches();
  } } }, [_vm._v(" Siguiente: Seleccionar Rama "), _c("i", { staticClass: "el-icon-arrow-right" })])], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.currentStep === 1, expression: "currentStep === 1" }], staticClass: "px-1 py-2" }, [_vm._m(2), _c("p", { staticClass: "text-muted mb-4" }, [_vm._v("Solo se listan ramas protegidas en GitLab (producción y clientes). Las de prueba no aparecen. Si este servidor ya está en otra rama, también se muestra la actual para poder actualizarla in situ.")]), _vm.branchesData.loading ? _c("div", { staticClass: "text-center py-4" }, [_c("i", { staticClass: "el-icon-loading text-primary", staticStyle: { "font-size": "2.5rem", "margin-bottom": "12px" } }), _c("p", { staticClass: "text-muted" }, [_vm._v("Cargando ramas del repositorio remoto...")])]) : _c("div", { staticClass: "row align-items-center" }, [_c("div", { staticClass: "col-12 col-md-6 mb-3 mb-md-0" }, [_c("label", { staticClass: "font-weight-bold text-muted d-block mb-2" }, [_vm._v("Rama del Repositorio")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Selecciona una rama" }, model: { value: _vm.branchesData.selected, callback: function($$v) {
    _vm.$set(_vm.branchesData, "selected", $$v);
  }, expression: "branchesData.selected" } }, _vm._l(_vm.branchesData.list, function(item) {
    return _c("el-option", { key: item, attrs: { "label": item, "value": item } }, [_c("span", { staticStyle: { "float": "left" } }, [_vm._v(_vm._s(item))]), item === _vm.branchesData.current ? _c("span", { staticStyle: { "float": "right", "color": "#8492a6", "font-size": "13px" } }, [_vm._v("(Actual)")]) : _vm._e()]);
  }), 1)], 1), _c("div", { staticClass: "col-12 col-md-6" }, [_c("div", { staticClass: "alert alert-info mb-0 h-100" }, [_vm._m(3), _c("p", { staticClass: "text-muted mb-0 small" }, [_vm._v("Tu servidor se encuentra apuntando actualmente a la rama: "), _c("strong", [_vm._v(_vm._s(_vm.branchesData.current))]), _vm._v(".")])])])]), _c("div", { staticClass: "card mt-4" }, [_c("div", { staticClass: "card-body py-3" }, [_c("el-checkbox", { model: { value: _vm.exec_migration, callback: function($$v) {
    _vm.exec_migration = $$v;
  }, expression: "exec_migration" } }, [_vm._v(" Ejecutar migraciones de base de datos (administrador y tenants) ")]), _c("p", { staticClass: "text-muted mb-0 mt-2 small" }, [_vm._v(" Desmarca esta opción si solo deseas actualizar código y limpiar cachés, sin modificar el esquema de la base de datos. ")])], 1)]), _c("div", { staticClass: "mt-5 pt-2 d-flex justify-content-between" }, [_c("el-button", { attrs: { "type": "info", "plain": "" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.currentStep = 0;
  } } }, [_c("i", { staticClass: "el-icon-arrow-left" }), _vm._v(" Regresar ")]), _c("el-button", { attrs: { "type": "success", "disabled": !_vm.branchesData.selected }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.confirmAndStartUpdate();
  } } }, [_vm._v(" Actualizar Sistema "), _c("i", { staticClass: "el-icon-arrow-right" })])], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.currentStep >= 2, expression: "currentStep >= 2" }], staticClass: "px-1 py-2" }, [_c("div", { staticClass: "update-step-title" }, [_c("i", { class: _vm.getStepIcon() }), _c("span", [_vm._v(_vm._s(_vm.getStepTitle()))])]), _c("p", { staticClass: "text-muted mb-4" }, [_vm._v(_vm._s(_vm.getStepDesc()))]), _c("div", { staticClass: "terminal-console" }, [_vm._m(4), _c("div", { staticClass: "terminal-line info" }, [_vm._v("Inicializando consola de logs de actualización...")]), _vm.terminalLogs ? _c("div", { staticClass: "terminal-line info", domProps: { "innerHTML": _vm._s(_vm.formattedTerminalLogs) } }) : _vm._e(), _vm.loading_submit ? _c("div", { staticClass: "terminal-line cmd" }, [_vm._v("Ejecutando proceso en segundo plano... "), _c("i", { staticClass: "el-icon-loading" })]) : _vm._e()]), _vm.updateCompleted ? _c("div", { staticClass: "alert alert-success mt-4" }, [_vm._m(5), _c("ul", { staticClass: "mb-0 ps-3 small" }, [_c("li", [_vm._v("Accede a la aplicación en el navegador y confirma que carga sin errores 500.")]), _vm._m(6), _c("li", [_vm._v("Prueba un tenant y funciones críticas (login, emisión de comprobante).")]), _c("li", [_vm._v("Versión reportada: "), _c("strong", [_vm._v(_vm._s(_vm.version || "—"))])])])]) : _vm._e(), _c("div", { staticClass: "mt-4 pt-3 d-flex justify-content-between align-items-center" }, [_c("div", [_vm.currentStep >= 2 && !_vm.loading_submit ? _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.restartProcess();
  } } }, [_vm._v(" Terminar y Reiniciar ")]) : _vm._e()], 1)])])])])])]), _c("div", { staticClass: "col-12 col-lg-5" }, [_c("div", { staticClass: "card mb-0" }, [_vm._m(7), _c("div", { staticClass: "card-body changelog-content update-changelog-body", domProps: { "innerHTML": _vm._s(_vm.changelog) } })])])])]);
};
var _sfc_staticRenderFns$R = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Actualización del sistema")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "update-step-title" }, [_c("i", { staticClass: "el-icon-odometer" }), _c("span", [_vm._v("Paso 1: Pre-Validaciones del Servidor")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "update-step-title" }, [_c("i", { staticClass: "el-icon-share" }), _c("span", [_vm._v("Paso 2: Selección y Cambio de Rama")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex align-items-center mb-2 fw-bold" }, [_c("i", { staticClass: "el-icon-info me-2" }), _vm._v(" Rama Actual en Host ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "terminal-header" }, [_c("div", { staticClass: "terminal-dots" }, [_c("span", { staticClass: "terminal-dot dot-red" }), _c("span", { staticClass: "terminal-dot dot-yellow" }), _c("span", { staticClass: "terminal-dot dot-green" })]), _c("div", [_vm._v("Log del Servidor: auto-update")]), _c("div", { staticStyle: { "font-size": "1.1em", "color": "#cbd5e1" } }, [_c("i", { staticClass: "el-icon-monitor" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex align-items-center gap-2 mb-2 fw-bold" }, [_c("i", { staticClass: "el-icon-circle-check" }), _c("span", [_vm._v("Validación post-actualización")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("li", [_vm._v("Revisa "), _c("code", [_vm._v("storage/logs/laravel.log")]), _vm._v(" en busca de excepciones recientes.")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex align-items-center gap-2" }, [_c("i", { staticClass: "el-icon-document" }), _c("h3", { staticClass: "my-0" }, [_vm._v("Registro de Cambios (Changelog)")])]);
}];
var __component__$R = /* @__PURE__ */ normalizeComponent(
  _sfc_main$R,
  _sfc_render$R,
  _sfc_staticRenderFns$R,
  false,
  null,
  null,
  null,
  null
);
const SystemUpdateIndex = __component__$R.exports;
const _sfc_main$Q = {
  props: ["storageSize", "discUsed", "lastZip", "clients"],
  data() {
    return {
      resource: "backup",
      errors: {},
      form: {},
      loading_submit: false,
      loading_upload: false,
      loading_tray: false,
      newLastZip: "",
      formBackups: {
        type: "todos",
        hostname_id: null,
        includes_files: true
      },
      tray: [],
      in_progress: 0,
      poll: null
    };
  },
  computed: {
    diskAvailable() {
      const lines = (this.discUsed || "").trim().split("\n");
      const value = lines[lines.length - 1].trim();
      return value && !/^avail/i.test(value) ? value : "—";
    }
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
    initForm() {
      this.form = {
        host: null,
        port: null,
        username: null,
        password: null
      };
      this.newLastZip = this.lastZip;
    },
    /**
     * El backup ya no se genera dentro del request: se encola y el avance se
     * sigue desde la bandeja.
     */
    generate() {
      this.loading_submit = true;
      this.errors = {};
      this.$http.post(`/${this.resource}/generate`, this.formBackups).then((response) => {
        this.$message.success(response.data.message);
        this.getTray();
        this.startPolling();
      }).catch((error) => {
        const status = error.response.status;
        if (status === 422) {
          this.errors = error.response.data;
        } else if (status === 409) {
          this.$message.warning(error.response.data.message);
        } else {
          this.$message.error(error.response.data.message || "Ocurrió un error inesperado");
        }
      }).then(() => this.loading_submit = false);
    },
    getTray(silent = false) {
      if (!silent)
        this.loading_tray = true;
      return this.$http.get(`/${this.resource}/tray`).then((response) => {
        this.tray = response.data.data;
        this.in_progress = response.data.in_progress;
        if (this.in_progress > 0) {
          this.startPolling();
        } else {
          this.stopPolling();
        }
      }).catch(() => this.$message.error("No se pudo cargar la bandeja de descargas")).then(() => this.loading_tray = false);
    },
    startPolling() {
      if (this.poll)
        return;
      this.poll = setInterval(() => this.getTray(true), 5e3);
    },
    stopPolling() {
      if (!this.poll)
        return;
      clearInterval(this.poll);
      this.poll = null;
    },
    handleCommand(command) {
      switch (command.action) {
        case "download":
          this.downloadTray(command.row);
          break;
        case "delete":
          this.deleteTray(command.row);
          break;
      }
    },
    canDelete(row) {
      return row.status !== "IN_PROCESS" && row.status !== "PENDING";
    },
    downloadTray(row) {
      window.open(`/${this.resource}/tray/${row.id}/download`, "_blank");
    },
    deleteTray(row) {
      this.$confirm(`¿Eliminar el backup de ${row.client_name || row.database}? Se borrará el archivo del servidor.`, "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.$http.delete(`/${this.resource}/tray/${row.id}`).then((response) => {
          this.$message.success(response.data.message);
          this.getTray();
        }).catch(() => this.$message.error("No se pudo eliminar el registro"));
      }).catch(() => {
      });
    },
    scopeLabel(scope) {
      return {
        todos: "Todos",
        individual: "Individual"
      }[scope] || scope || "—";
    },
    statusLabel(status) {
      return {
        PENDING: "Pendiente",
        IN_PROCESS: "Procesando",
        FINISHED: "Listo",
        FAILED: "Fallido"
      }[status] || status;
    },
    statusBadge(status) {
      return {
        PENDING: "badge-secondary",
        IN_PROCESS: "badge-warning",
        FINISHED: "badge-success",
        FAILED: "badge-danger"
      }[status] || "badge-secondary";
    },
    formatSize(bytes) {
      if (!bytes)
        return "—";
      const units = ["B", "KB", "MB", "GB", "TB"];
      let i = 0;
      let size = bytes;
      while (size >= 1024 && i < units.length - 1) {
        size = size / 1024;
        i++;
      }
      return `${size.toFixed(1)} ${units[i]}`;
    },
    uploadFtp() {
      this.loading_upload = true;
      this.sendFtp();
    },
    sendFtp() {
      this.errors = {};
      this.$http.post(`${this.resource}/upload`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.loading_upload = false;
          this.initForm();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.loading_upload = false;
      });
    }
  }
};
var _sfc_render$Q = function render26() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cloud-download", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 18a3.5 3.5 0 0 0 0 -7h-1a5 4.5 0 0 0 -11 -2a4.6 4.4 0 0 0 -2.1 8.4" } }), _c("path", { attrs: { "d": "M12 13l0 9" } }), _c("path", { attrs: { "d": "M9 19l3 3l3 -3" } })])])]), _vm._m(0)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-xl-8 d-flex flex-column" }, [_c("div", { staticClass: "card flex-grow-1" }, [_vm._m(1), _c("form", { staticClass: "card-body d-flex flex-column", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.generate.apply(null, arguments);
  } } }, [_c("div", { staticClass: "stat-tiles" }, [_c("div", { staticClass: "stat-tile" }, [_c("span", { staticClass: "stat-tile__label" }, [_vm._v("Disponible en disco")]), _c("span", { staticClass: "stat-tile__value" }, [_vm._v(_vm._s(_vm.diskAvailable))])]), _c("div", { staticClass: "stat-tile" }, [_c("span", { staticClass: "stat-tile__label" }, [_vm._v("Ocupado por archivos de facturación")]), _c("span", { staticClass: "stat-tile__value" }, [_vm._v(_vm._s(_vm.storageSize || "—"))])])]), _c("label", { staticClass: "control-label d-block mt-0 mb-2" }, [_vm._v("Clientes a respaldar")]), _c("el-radio-group", { attrs: { "size": "small" }, model: { value: _vm.formBackups.type, callback: function($$v) {
    _vm.$set(_vm.formBackups, "type", $$v);
  }, expression: "formBackups.type" } }, [_c("el-radio-button", { attrs: { "label": "todos" } }, [_vm._v("Todos los clientes")]), _c("el-radio-button", { attrs: { "label": "individual" } }, [_vm._v("Un cliente")])], 1), _vm.formBackups.type === "individual" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-7 form-group mb-0", class: { "has-danger": _vm.errors.hostname_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Cliente")]), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "filterable": "", "placeholder": "Selecciona un cliente" }, model: { value: _vm.formBackups.hostname_id, callback: function($$v) {
    _vm.$set(_vm.formBackups, "hostname_id", $$v);
  }, expression: "formBackups.hostname_id" } }, _vm._l(_vm.clients, function(cl) {
    return _c("el-option", { key: cl.hostname_id, attrs: { "label": cl.name, "value": cl.hostname_id } });
  }), 1), _vm.errors.hostname_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.hostname_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "mt-4" }, [_c("el-switch", { attrs: { "active-text": "Incluir archivos" }, model: { value: _vm.formBackups.includes_files, callback: function($$v) {
    _vm.$set(_vm.formBackups, "includes_files", $$v);
  }, expression: "formBackups.includes_files" } }), _c("small", { staticClass: "d-block text-muted mt-1" }, [_vm._v("XML, CDR y PDF de cada empresa. Sin ellos solo se respalda la base de datos.")])], 1), _c("div", { staticClass: "d-flex flex-wrap align-items-center justify-content-end gap-2 mt-auto pt-4" }, [_c("small", { staticClass: "text-muted me-auto" }, [_vm._v("Se genera en segundo plano: el avance se ve en la bandeja de descargas.")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Generar backup")])], 1)], 1)])]), _c("div", { staticClass: "col-12 col-xl-4 d-flex flex-column" }, [_c("div", { staticClass: "card flex-grow-1" }, [_vm._m(2), _c("div", { staticClass: "card-body d-flex flex-column" }, [_vm.newLastZip ? _c("form", { staticClass: "d-flex flex-column flex-grow-1", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.uploadFtp.apply(null, arguments);
  } } }, [_c("div", { staticClass: "file-chip" }, [_c("span", { staticClass: "file-chip__icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-zip", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 20.735a2 2 0 0 1 -1 -1.735v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-1" } }), _c("path", { attrs: { "d": "M11 17a2 2 0 0 1 2 2v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-2a2 2 0 0 1 2 -2z" } }), _c("path", { attrs: { "d": "M11 5l-1 0" } }), _c("path", { attrs: { "d": "M13 7l-1 0" } }), _c("path", { attrs: { "d": "M11 9l-1 0" } }), _c("path", { attrs: { "d": "M13 11l-1 0" } }), _c("path", { attrs: { "d": "M11 13l-1 0" } }), _c("path", { attrs: { "d": "M13 15l-1 0" } })])]), _c("span", { staticClass: "file-chip__body" }, [_c("span", { staticClass: "file-chip__name", attrs: { "title": _vm.newLastZip.name } }, [_vm._v(_vm._s(_vm.newLastZip.name))]), _c("span", { staticClass: "file-chip__meta" }, [_vm._v("Último backup · " + _vm._s(_vm.newLastZip.date))])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-8 form-group", class: { "has-danger": _vm.errors.host } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Host/IP")]), _c("el-input", { model: { value: _vm.form.host, callback: function($$v) {
    _vm.$set(_vm.form, "host", $$v);
  }, expression: "form.host" } }), _vm.errors.host ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.host[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-4 form-group", class: { "has-danger": _vm.errors.port } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Puerto")]), _c("el-input", { attrs: { "placeholder": "21" }, model: { value: _vm.form.port, callback: function($$v) {
    _vm.$set(_vm.form, "port", $$v);
  }, expression: "form.port" } }), _vm.errors.port ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.port[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.username } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Usuario")]), _c("el-input", { model: { value: _vm.form.username, callback: function($$v) {
    _vm.$set(_vm.form, "username", $$v);
  }, expression: "form.username" } }), _vm.errors.username ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.username[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { attrs: { "type": "password", "show-password": "", "autocomplete": "new-password" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "d-flex flex-wrap align-items-center justify-content-end gap-2 mt-auto pt-4" }, [_c("small", { staticClass: "text-muted me-auto" }, [_vm._v("Por seguridad, los datos FTP no se guardan.")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_upload } }, [_vm._v("Enviar")])], 1)]) : _c("div", { staticClass: "empty-state flex-grow-1" }, [_c("svg", { staticClass: "empty-state__icon icon icon-tabler icons-tabler-outline icon-tabler-cloud-upload", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" } }), _c("path", { attrs: { "d": "M9 15l3 -3l3 3" } }), _c("path", { attrs: { "d": "M12 12l0 9" } })]), _c("span", { staticClass: "empty-state__title" }, [_vm._v("Todavía no hay un backup para enviar")]), _c("span", { staticClass: "empty-state__text" }, [_vm._v("Cuando generes uno, desde aquí podrás subirlo a tu servidor FTP.")])])])])]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex flex-wrap justify-content-between align-items-center gap-2" }, [_c("div", { staticClass: "d-flex flex-wrap align-items-baseline gap-2" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Bandeja de descargas")]), _vm.in_progress > 0 ? _c("small", { staticClass: "text-muted" }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" " + _vm._s(_vm.in_progress) + " en proceso ")]) : _vm._e()]), _c("el-button", { attrs: { "size": "small", "icon": "el-icon-refresh", "loading": _vm.loading_tray }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.getTray();
  } } }, [_vm._v("Actualizar")])], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_tray && !_vm.tray.length, expression: "loading_tray && !tray.length" }], staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table mb-0" }, [_vm._m(3), _c("tbody", [_vm._l(_vm.tray, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_c("span", { staticClass: "d-block fw-semibold" }, [_vm._v(_vm._s(row.client_name || row.database))]), row.database ? _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.database))]) : _vm._e()]), _c("td", [_vm._v(_vm._s(_vm.scopeLabel(row.scope)))]), _c("td", [row.status === "FAILED" ? _c("el-tooltip", { attrs: { "content": row.error_message || "Error desconocido", "placement": "top" } }, [_c("span", { staticClass: "badge badge-danger" }, [_vm._v("Fallido")])]) : _c("span", { staticClass: "badge", class: _vm.statusBadge(row.status) }, [_vm._v(_vm._s(_vm.statusLabel(row.status)))])], 1), _c("td", { staticClass: "text-nowrap" }, [_vm._v(_vm._s(row.created_at))]), _c("td", { staticClass: "text-nowrap" }, [_vm._v(_vm._s(row.date_end || "—"))]), _c("td", { staticClass: "text-end text-nowrap" }, [_vm._v(_vm._s(_vm.formatSize(row.size)))]), _c("td", { staticClass: "text-end" }, [row.downloadable || _vm.canDelete(row) ? _c("el-dropdown", { attrs: { "trigger": "click", "placement": "bottom-end" }, on: { "command": _vm.handleCommand } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text", "size": "small" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [row.downloadable ? _c("el-dropdown-item", { attrs: { "command": { action: "download", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-download me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 11l5 5l5 -5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Descargar ")]) : _vm._e(), _vm.canDelete(row) ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", attrs: { "command": { action: "delete", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()], 1)], 1) : _vm._e()], 1)]);
  }), !_vm.loading_tray && !_vm.tray.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": "7" } }, [_vm._v("Todavía no se generó ningún backup")])]) : _vm._e()], 2)])])])])]), _vm._m(4)])]);
};
var _sfc_staticRenderFns$Q = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Backup")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Generar backup")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Enviar por FTP")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Tipo")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Solicitado")]), _c("th", [_vm._v("Finalizado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Tamaño")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Cómo restaurar un backup")])]), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row g-4" }, [_c("div", { staticClass: "col-12" }, [_c("h4", { staticClass: "step-heading" }, [_c("span", { staticClass: "step-heading__number" }, [_vm._v("1")]), _vm._v(" Base de datos")]), _c("p", { staticClass: "mb-2" }, [_vm._v("Descomprime el .zip y ejecuta:")]), _c("pre", { staticClass: "command-block" }, [_vm._v("gunzip < [archivo].sql.gz | mysql -u [usuario] -p [base_de_datos]")])]), _c("div", { staticClass: "col-12" }, [_c("h4", { staticClass: "step-heading" }, [_c("span", { staticClass: "step-heading__number" }, [_vm._v("2")]), _vm._v(" Archivos")]), _c("p", { staticClass: "mb-2" }, [_vm._v("Copia cada carpeta del .zip dentro de la carpeta del cliente:")]), _c("pre", { staticClass: "command-block" }, [_vm._v("cp -r [ruta_del_zip]/signed storage/app/tenancy/tenants/tenancy_[subdominio]\ncp -r [ruta_del_zip]/unsigned storage/app/tenancy/tenants/tenancy_[subdominio]\ncp -r [ruta_del_zip]/cdr storage/app/tenancy/tenants/tenancy_[subdominio]\ncp -r [ruta_del_zip]/pdf storage/app/tenancy/tenants/tenancy_[subdominio]")]), _c("small", { staticClass: "d-block text-muted mt-2" }, [_vm._v("Repite el comando con cada carpeta que traiga el .zip.")])])])])])]);
}];
var __component__$Q = /* @__PURE__ */ normalizeComponent(
  _sfc_main$Q,
  _sfc_render$Q,
  _sfc_staticRenderFns$Q,
  false,
  null,
  null,
  null,
  null
);
const SystemBackupIndex = __component__$Q.exports;
const _sfc_main$P = {
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      form: {
        gateway: ""
      }
    };
  },
  async created() {
    this.initForm();
    await this.$http.get(`/${this.resource}/record`).then((response) => {
      const data = response.data;
      this.form.token_public_culqui = data.token_public_culqui;
      this.form.token_private_culqui = data.token_private_culqui;
      this.form.username_izipay = data.username_izipay;
      this.form.password_izipay = data.password_izipay;
      this.form.publickey_izipay = data.publickey_izipay;
      this.form.sha256key_izipay = data.sha256key_izipay;
      this.form.public_key_mp = data.public_key_mp;
      this.form.access_token_mp = data.access_token_mp;
      if (data.enabled_izipay) {
        this.form.gateway = "izipay";
      } else if (data.enabled_culqi) {
        this.form.gateway = "culqi";
      } else if (data.enabled_mp) {
        this.form.gateway = "mercadopago";
      } else {
        this.form.gateway = "";
      }
    });
  },
  methods: {
    openMercadoPago() {
      window.open("https://www.mercadopago.com.pe/developers/panel/app");
    },
    openCulqi() {
      window.open("https://www.culqi.com");
    },
    initForm() {
      this.errors = {};
      this.form = {
        gateway: "",
        token_public_culqui: null,
        token_private_culqui: null,
        username_izipay: null,
        password_izipay: null,
        publickey_izipay: null,
        sha256key_izipay: null,
        public_key_mp: null,
        access_token_mp: null
      };
    },
    submit() {
      this.loading_submit = true;
      const payload = {
        ...this.form,
        enabled_culqi: this.form.gateway === "culqi",
        enabled_izipay: this.form.gateway === "izipay",
        enabled_mp: this.form.gateway === "mercadopago"
      };
      this.$http.post(`/${this.resource}`, payload).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$P = function render27() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.gateway } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Método de pago "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Solo se puede tener una pasarela activa a la vez. La seleccionada será la única disponible en el registro. ")]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Selecciona un método de pago" }, model: { value: _vm.form.gateway, callback: function($$v) {
    _vm.$set(_vm.form, "gateway", $$v);
  }, expression: "form.gateway" } }, [_c("el-option", { attrs: { "label": "Ninguno", "value": "" } }), _c("el-option", { attrs: { "label": "Culqi", "value": "culqi" } }), _c("el-option", { attrs: { "label": "Izipay", "value": "izipay" } }), _c("el-option", { attrs: { "label": "Mercado Pago", "value": "mercadopago" } })], 1), _vm.errors.gateway ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.gateway[0]) } }) : _vm._e()], 1)]), _vm.form.gateway === "culqi" ? [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_public_culqui } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Token Público "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Token Público. "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openCulqi.apply(null, arguments);
  } } }, [_vm._v("Culqi")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.token_public_culqui, callback: function($$v) {
    _vm.$set(_vm.form, "token_public_culqui", $$v);
  }, expression: "form.token_public_culqui" } }), _vm.errors.token_public_culqui ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_public_culqui[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_private_culqui } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Token Privado "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Token Privado. "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openCulqi.apply(null, arguments);
  } } }, [_vm._v("Culqi")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.token_private_culqui, callback: function($$v) {
    _vm.$set(_vm.form, "token_private_culqui", $$v);
  }, expression: "form.token_private_culqui" } }), _vm.errors.token_private_culqui ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_private_culqui[0]) } }) : _vm._e()], 1)])] : _vm.form.gateway === "izipay" ? [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.username_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Usuario")]), _c("el-input", { model: { value: _vm.form.username_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "username_izipay", $$v);
  }, expression: "form.username_izipay" } }), _vm.errors.username_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.username_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña")]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "password_izipay", $$v);
  }, expression: "form.password_izipay" } }), _vm.errors.password_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.publickey_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Public Key")]), _c("el-input", { model: { value: _vm.form.publickey_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "publickey_izipay", $$v);
  }, expression: "form.publickey_izipay" } }), _vm.errors.publickey_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.publickey_izipay[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sha256key_izipay } }, [_c("label", { staticClass: "control-label" }, [_vm._v("SHA256 Key")]), _c("el-input", { model: { value: _vm.form.sha256key_izipay, callback: function($$v) {
    _vm.$set(_vm.form, "sha256key_izipay", $$v);
  }, expression: "form.sha256key_izipay" } }), _vm.errors.sha256key_izipay ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.sha256key_izipay[0]) } }) : _vm._e()], 1)])] : _vm.form.gateway === "mercadopago" ? [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.public_key_mp } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Public Key "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Public Key de tus credenciales. "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openMercadoPago.apply(null, arguments);
  } } }, [_vm._v("Mercado Pago")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.public_key_mp, callback: function($$v) {
    _vm.$set(_vm.form, "public_key_mp", $$v);
  }, expression: "form.public_key_mp" } }), _vm.errors.public_key_mp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.public_key_mp[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.access_token_mp } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Access Token "), _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Access Token de tus credenciales. "), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openMercadoPago.apply(null, arguments);
  } } }, [_vm._v("Mercado Pago")])]), _c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.access_token_mp, callback: function($$v) {
    _vm.$set(_vm.form, "access_token_mp", $$v);
  }, expression: "form.access_token_mp" } }), _vm.errors.access_token_mp ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.access_token_mp[0]) } }) : _vm._e()], 1)])] : _vm._e()], 2)]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$P = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Pasarela de pago")])]);
}];
var __component__$P = /* @__PURE__ */ normalizeComponent(
  _sfc_main$P,
  _sfc_render$P,
  _sfc_staticRenderFns$P,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationPaymentGateway = __component__$P.exports;
const _sfc_main$O = {
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      form: {}
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/apkurl`).then((response) => {
      this.form.apk_url = response.data.apk_url;
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        apk_url: null
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$O = function render28() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.apk_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL ")]), _c("el-input", { model: { value: _vm.form.apk_url, callback: function($$v) {
    _vm.$set(_vm.form, "apk_url", $$v);
  }, expression: "form.apk_url" } }), _vm.errors.apk_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.apk_url[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$O = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("URL de descarga de Aplicación móvil")])]);
}];
var __component__$O = /* @__PURE__ */ normalizeComponent(
  _sfc_main$O,
  _sfc_render$O,
  _sfc_staticRenderFns$O,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationApkUrl = __component__$O.exports;
const _sfc_main$N = {
  data() {
    return {
      loading_submit: false,
      // headers: headers_token,
      resource: "configurations",
      errors: {},
      form: {},
      showApisuKey: false,
      testing_apisu: false,
      apisuResult: null
    };
  },
  async created() {
    await this.initForm();
    await this.$http.get(`/${this.resource}/apiruc`).then((response) => {
      this.form.url_apiruc = response.data.url_apiruc;
      this.form.token_apiruc = response.data.token_apiruc;
      this.form.apisu_url = response.data.apisu_url;
      this.form.apisu_key = response.data.apisu_key;
      if (this.form.token_apiruc == "false") {
        this.form.token_false = true;
      }
    });
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        url_apiruc: null,
        token_apiruc: null,
        token_false: false,
        apisu_url: null,
        apisu_key: null
      };
    },
    testApisu() {
      this.testing_apisu = true;
      this.apisuResult = null;
      this.$http.post(`/${this.resource}/apisu/test`, { apisu_url: this.form.apisu_url, apisu_key: this.form.apisu_key }).then((response) => {
        this.apisuResult = response.data;
      }).catch(() => {
        this.apisuResult = { success: false, message: "No se pudo hacer la prueba." };
      }).then(() => {
        this.testing_apisu = false;
      });
    },
    submit() {
      this.loading_submit = true;
      if (this.form.token_false == true) {
        this.form.token_apiruc = "false";
      }
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    }
  }
};
var _sfc_render$N = function render29() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_false } }, [_c("el-checkbox", { model: { value: _vm.form.token_false, callback: function($$v) {
    _vm.$set(_vm.form, "token_false", $$v);
  }, expression: "form.token_false" } }, [_vm._v("Usar consulta interna")]), _c("br"), _vm.errors.token_false ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_false[0]) } }) : _vm._e()], 1)]), _vm.form.token_false == false ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.url_apiruc } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL ")]), _c("el-input", { model: { value: _vm.form.url_apiruc, callback: function($$v) {
    _vm.$set(_vm.form, "url_apiruc", $$v);
  }, expression: "form.url_apiruc" } }), _vm.errors.url_apiruc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.url_apiruc[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.token_false == false ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.token_apiruc } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { model: { value: _vm.form.token_apiruc, callback: function($$v) {
    _vm.$set(_vm.form, "token_apiruc", $$v);
  }, expression: "form.token_apiruc" } }), _vm.errors.token_apiruc ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.token_apiruc[0]) } }) : _vm._e()], 1)]) : _vm._e()]), _c("hr"), _c("h4", { staticClass: "mb-1" }, [_vm._v("API SUNAT propia (apisu)")]), _c("p", { staticClass: "text-muted small mb-3" }, [_vm._v(" Es la API principal de consulta RUC/DNI y tipo de cambio. El token se crea en el panel de apisu (Tokens de API). Si lo dejas vacío se usa el del archivo .env del servidor. ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.apisu_url } }, [_c("label", { staticClass: "control-label" }, [_vm._v("URL")]), _c("el-input", { attrs: { "placeholder": "https://apisu.hotelbuendia.net" }, model: { value: _vm.form.apisu_url, callback: function($$v) {
    _vm.$set(_vm.form, "apisu_url", $$v);
  }, expression: "form.apisu_url" } }), _vm.errors.apisu_url ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.apisu_url[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.apisu_key } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { attrs: { "type": _vm.showApisuKey ? "text" : "password", "placeholder": "sk_..." }, model: { value: _vm.form.apisu_key, callback: function($$v) {
    _vm.$set(_vm.form, "apisu_key", $$v);
  }, expression: "form.apisu_key" } }, [_c("el-button", { attrs: { "slot": "append" }, on: { "click": function($event) {
    _vm.showApisuKey = !_vm.showApisuKey;
  } }, slot: "append" }, [_vm._v(_vm._s(_vm.showApisuKey ? "Ocultar" : "Ver"))])], 1), _vm.errors.apisu_key ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.apisu_key[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.testing_apisu }, on: { "click": _vm.testApisu } }, [_vm._v("Probar conexión")]), _vm.apisuResult ? _c("span", { staticClass: "ml-2 small", class: _vm.apisuResult.success ? "text-success" : "text-danger" }, [_vm._v(" " + _vm._s(_vm.apisuResult.message) + " ")]) : _vm._e()], 1)])]), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$N = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Consulta RUC/DNIe")])]);
}];
var __component__$N = /* @__PURE__ */ normalizeComponent(
  _sfc_main$N,
  _sfc_render$N,
  _sfc_staticRenderFns$N,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationTokenRucDni = __component__$N.exports;
const _sfc_main$M = {
  props: [
    "memory_bytes",
    "memory_write",
    "backtrack_limit",
    "all_config"
  ],
  data() {
    return {};
  },
  created() {
  },
  methods: {}
};
var _sfc_render$M = function render30() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row justify-content-center" }, [_c("div", { staticClass: "col-12" }, [_c("table", { staticClass: "table table-responsive" }, [_vm._m(1), _c("tbody", [_c("tr", [_c("td", [_vm._v(" Memoria en bytes ")]), _c("td", [_c("strong", [_vm._v(_vm._s(_vm.memory_bytes))])])]), _c("tr", [_c("td", [_vm._v(" Memoria en el archivo ")]), _c("td", [_c("strong", [_vm._v(_vm._s(_vm.memory_write))])])]), _c("tr", [_c("td", [_vm._v(" pcre.backtrack_limit ")]), _c("td", [_c("strong", [_vm._v(_vm._s(_vm.backtrack_limit))])])]), _vm._l(_vm.all_config, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(" " + _vm._s(index) + " ")]), _c("td", [_c("strong", [_vm._v(_vm._s(row))])])]);
  })], 2)])])])])])]);
};
var _sfc_staticRenderFns$M = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Datos de PHP")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v(" Indicador ")]), _c("th", [_vm._v(" Valor ")])])]);
}];
var __component__$M = /* @__PURE__ */ normalizeComponent(
  _sfc_main$M,
  _sfc_render$M,
  _sfc_staticRenderFns$M,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationPhpInfo = __component__$M.exports;
function generateChart(chartId, chartType) {
  return {
    render: function render78(createElement) {
      return createElement("div", {
        style: this.styles,
        class: this.cssClasses
      }, [createElement("canvas", {
        attrs: {
          id: this.chartId,
          width: this.width,
          height: this.height
        },
        ref: "canvas"
      })]);
    },
    props: {
      chartId: {
        default: chartId,
        type: String
      },
      width: {
        default: 400,
        type: Number
      },
      height: {
        default: 400,
        type: Number
      },
      cssClasses: {
        type: String,
        default: ""
      },
      styles: {
        type: Object
      },
      plugins: {
        type: Array,
        default: function _default2() {
          return [];
        }
      }
    },
    data: function data() {
      return {
        _chart: null,
        _plugins: this.plugins
      };
    },
    methods: {
      addPlugin: function addPlugin(plugin) {
        this.$data._plugins.push(plugin);
      },
      generateLegend: function generateLegend() {
        if (this.$data._chart) {
          return this.$data._chart.generateLegend();
        }
      },
      renderChart: function renderChart(data, options) {
        if (this.$data._chart)
          this.$data._chart.destroy();
        if (!this.$refs.canvas)
          throw new Error("Please remove the <template></template> tags from your chart component. See https://vue-chartjs.org/guide/#vue-single-file-components");
        this.$data._chart = new Chart(this.$refs.canvas.getContext("2d"), {
          type: chartType,
          data,
          options,
          plugins: this.$data._plugins
        });
      }
    },
    beforeDestroy: function beforeDestroy() {
      if (this.$data._chart) {
        this.$data._chart.destroy();
      }
    }
  };
}
var Line = generateChart("line-chart", "line");
const lineChartOptions = {
  legend: {
    display: false
  },
  responsive: true,
  maintainAspectRatio: false,
  elements: {
    line: {
      tension: 0
    }
  },
  scales: {
    yAxes: [
      {
        gridLines: {
          display: true,
          lineWidth: 1,
          color: "rgba(0,0,0,0.1)",
          drawBorder: false
        },
        ticks: {
          beginAtZero: true
          // stepSize: 5,
          // min: 50,
          // max: 70,
          // padding: 20
        }
      }
    ],
    xAxes: [
      {
        gridLines: {
          display: true,
          lineWidth: 1,
          color: "rgba(0,0,0,0.1)",
          drawBorder: false
        }
      }
    ]
  }
};
const _sfc_main$L = {
  extends: Line,
  props: ["data"],
  data() {
    return {
      options: lineChartOptions
    };
  },
  mounted() {
    this.renderChart(this.data, this.options);
  }
};
const _sfc_render$L = null;
const _sfc_staticRenderFns$L = null;
var __component__$L = /* @__PURE__ */ normalizeComponent(
  _sfc_main$L,
  _sfc_render$L,
  _sfc_staticRenderFns$L,
  false,
  null,
  null,
  null,
  null
);
const ChartLine = __component__$L.exports;
const _sfc_main$K = {
  components: { ChartLine },
  data() {
    return {
      loaded: false,
      dataCpu: {
        labels: null,
        datasets: [
          {
            // label: 'Data One',
            // backgroundColor: '#f87979',
            data: null
          }
        ]
      },
      dataMemory: {
        labels: null,
        datasets: [
          {
            // label: 'Data One',
            // backgroundColor: '#f87979',
            data: null
          }
        ]
      }
    };
  },
  async mounted() {
    this.loaded = false;
    await this.$http.get(`/status/history`).then((response) => {
      let line = response.data;
      this.dataCpu.labels = line.labels;
      this.dataCpu.datasets[0].data = line.cpu;
      this.dataMemory.labels = line.labels;
      this.dataMemory.datasets[0].data = line.memory;
    });
    this.loaded = true;
  },
  created() {
  },
  methods: {}
};
var _sfc_render$K = function render31() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "mb-0" }, [_vm._v("CPU %")]), _c("div", { staticClass: "row justify-content-center" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "chart-data-selector ready" }, [_c("div", { staticClass: "chart-data-selector-items" }, [_vm.loaded ? _c("chart-line", { attrs: { "data": _vm.dataCpu } }) : _vm._e()], 1)])])]), _c("p", { staticClass: "mb-0" }, [_vm._v("RAM GB")]), _c("div", { staticClass: "row justify-content-center" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "chart-data-selector ready" }, [_c("div", { staticClass: "chart-data-selector-items" }, [_vm.loaded ? _c("chart-line", { attrs: { "data": _vm.dataMemory } }) : _vm._e()], 1)])])])])]);
};
var _sfc_staticRenderFns$K = [];
var __component__$K = /* @__PURE__ */ normalizeComponent(
  _sfc_main$K,
  _sfc_render$K,
  _sfc_staticRenderFns$K,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationServerStatus = __component__$K.exports;
const UploadBgImage_vue_vue_type_style_index_0_scoped_6b18e91f_lang = "";
const _sfc_main$J = {
  props: {
    type: {
      type: String,
      required: true
    },
    config: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      imageUrl: "",
      loading: false,
      btnText: "",
      helpText: ""
    };
  },
  mounted() {
    if (this.type === "bg") {
      this.imageUrl = this.config.image;
      this.helpText = "Se recomienda una imagen de 1000x1000px con fondo transparente en formato PNG o SVG (máximo 2 MB)";
    } else {
      this.imageUrl = this.config.logo || "/logo/tulogo.png";
      this.helpText = "Se recomienda una imagen de 600x300px con fondo transparente en formato PNG o SVG (máximo 2 MB)";
    }
    if (this.type === "bg") {
      this.btnText = "Cambiar imagen de fondo";
    } else {
      this.btnText = "Cambiar logo";
    }
  },
  methods: {
    onShowFilePicker() {
      this.$refs.inputFile.click();
    },
    onGeneratePreview(event) {
      const files = event.target.files;
      if (files.length > 0) {
        const image = files[0];
        const payload = new FormData();
        payload.append("image", image);
        payload.append("type", this.type);
        this.loading = true;
        this.$http.post("/configurations/bg", payload).then((response) => {
          const fileReader = new FileReader();
          fileReader.addEventListener("load", () => {
            this.imageUrl = fileReader.result;
          });
          fileReader.readAsDataURL(image);
          this.$message({
            message: response.data.message,
            type: "success"
          });
        }).catch((error) => {
          const data = error.response && error.response.data;
          const errors = data && (data.errors || typeof data.message === "object" && data.message || data);
          const message = errors && errors.image && errors.image[0];
          const serverMessage = data && typeof data.message === "string" && data.message;
          this.$message.error(message || serverMessage || "No se pudo cargar la imagen. Inténtelo nuevamente.");
        }).finally(() => {
          this.loading = false;
          this.$refs.inputFile.value = "";
        });
      }
    }
  }
};
var _sfc_render$J = function render32() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "image-container", staticStyle: { "max-height": "150px" } }, [_c("img", { staticClass: "img-fluid img-thumbnail img-thumbnail-system w-100", attrs: { "src": _vm.imageUrl, "alt": "Vista previa" } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "change-btn", attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.onShowFilePicker } }, [_vm._v(_vm._s(_vm.btnText))])], 1)]), _c("input", { ref: "inputFile", staticClass: "hidden", attrs: { "type": "file", "accept": ".jpg,.jpeg,.png,.gif,.svg,.webp" }, on: { "change": _vm.onGeneratePreview } }), _c("small", { staticClass: "form-control-feedback text-muted mt-2 d-block" }, [_vm._v(_vm._s(_vm.helpText))])]);
};
var _sfc_staticRenderFns$J = [];
var __component__$J = /* @__PURE__ */ normalizeComponent(
  _sfc_main$J,
  _sfc_render$J,
  _sfc_staticRenderFns$J,
  false,
  null,
  "6b18e91f",
  null,
  null
);
const ImageBgUpload = __component__$J.exports;
const FaviconUpload_vue_vue_type_style_index_0_scoped_2b5c1356_lang = "";
const allowedExtensions = ["ico", "png", "jpg", "jpeg", "svg"];
const _sfc_main$I = {
  props: {
    initialUrl: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      faviconUrl: this.initialUrl,
      loading: false
    };
  },
  methods: {
    openPicker() {
      this.$refs.file.click();
    },
    upload(event) {
      const file = event.target.files[0];
      if (!file)
        return;
      const extension = file.name.split(".").pop().toLowerCase();
      if (!allowedExtensions.includes(extension)) {
        this.$message.error("Selecciona un archivo ICO, PNG, JPG o SVG.");
        event.target.value = "";
        return;
      }
      const payload = new FormData();
      payload.append("favicon", file);
      this.loading = true;
      this.$http.post("/configurations/favicon", payload).then(({ data }) => {
        this.faviconUrl = data.favicon_url;
        this.$message.success(data.message);
      }).catch((error) => this.axiosError(error)).finally(() => {
        this.loading = false;
        event.target.value = "";
      });
    }
  }
};
var _sfc_render$I = function render33() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "favicon-upload" }, [_c("div", { staticClass: "favicon-preview-wrapper" }, [_c("div", { staticClass: "favicon-preview", attrs: { "aria-live": "polite" } }, [_vm.faviconUrl ? _c("img", { attrs: { "src": _vm.faviconUrl, "alt": "Vista previa del favicon" } }) : _c("span", { attrs: { "aria-label": "Sin favicon configurado" } }, [_vm._v("Sin favicon")]), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "change-btn", attrs: { "type": "primary", "size": "small", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.openPicker } }, [_vm._v(" " + _vm._s(_vm.faviconUrl ? "Cambiar Favicon" : "Subir Favicon") + " ")])], 1)]), _c("input", { ref: "file", staticClass: "d-none", attrs: { "type": "file", "accept": ".ico,.png,.jpg,.jpeg,.svg,image/x-icon,image/png,image/jpeg,image/svg+xml" }, on: { "change": _vm.upload } }), _c("small", { staticClass: "favicon-help form-control-feedback text-muted mt-2 d-block" }, [_vm._v(" Se recomienda una imagen .ico, .png o .svg de 32x32px o 64x64px con fondo transparente. ")])])]);
};
var _sfc_staticRenderFns$I = [];
var __component__$I = /* @__PURE__ */ normalizeComponent(
  _sfc_main$I,
  _sfc_render$I,
  _sfc_staticRenderFns$I,
  false,
  null,
  "2b5c1356",
  null,
  null
);
const FaviconUpload = __component__$I.exports;
const login_vue_vue_type_style_index_0_lang = "";
const _sfc_main$H = {
  components: {
    ImageBgUpload,
    FaviconUpload
  },
  props: ["configuration"],
  data() {
    return {
      loading: false,
      form: {
        position_form: "",
        show_logo_in_form: "",
        position_logo: "",
        show_socials: "",
        use_login_global: false,
        padding_in_form: false,
        facebook: "",
        twitter: "",
        instagram: "",
        linkedin: "",
        tiktok: "",
        login_bg_color: "rgb(248, 248, 248)"
      },
      errors: {}
    };
  },
  mounted() {
    this.form.position_form = this.configuration.login.position_form;
    this.form.show_logo_in_form = this.configuration.login.show_logo_in_form;
    this.form.position_logo = this.configuration.login.position_logo;
    this.form.padding_in_form = this.configuration.login.padding_in_form || false;
    this.form.show_socials = this.configuration.login.show_socials;
    this.form.use_login_global = this.configuration.use_login_global;
    this.form.facebook = this.configuration.login.facebook;
    this.form.twitter = this.configuration.login.twitter;
    this.form.instagram = this.configuration.login.instagram;
    this.form.linkedin = this.configuration.login.linkedin;
    this.form.tiktok = this.configuration.login.tiktok;
    this.form.login_bg_color = this.configuration.login_bg_color || "rgb(248, 248, 248)";
  },
  watch: {
    "form.position_logo": function(newValue) {
      this.form.show_logo_in_form = newValue === "on-form";
    }
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {};
    },
    onSubmit() {
      delete this.form.type;
      delete this.form.image;
      this.loading = true;
      this.$http.post("configurations/login", this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    }
  }
};
var _sfc_render$H = function render34() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group mb-4" }, [_c("label", [_vm._v("Usar configuración personalizada")]), _c("el-switch", { model: { value: _vm.form.use_login_global, callback: function($$v) {
    _vm.$set(_vm.form, "use_login_global", $$v);
  }, expression: "form.use_login_global" } })], 1), _vm.form.use_login_global ? [_c("div", { staticClass: "col-12 form-group row pb-5" }, [_c("div", { staticClass: "col-6 col-md-6" }, [_c("h4", { staticClass: "mt-2" }, [_vm._v("Apariencia del Login")]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Posición del formulario")]), _c("el-select", { model: { value: _vm.form.position_form, callback: function($$v) {
    _vm.$set(_vm.form, "position_form", $$v);
  }, expression: "form.position_form" } }, [_c("el-option", { key: "left", attrs: { "value": "left", "label": "Izquierda" } }), _c("el-option", { key: "right", attrs: { "value": "right", "label": "Derecha" } })], 1), _vm.errors.position_form ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.position_form[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Color de fondo de la imagen")]), _c("el-color-picker", { staticClass: "col-12 px-0", attrs: { "show-alpha": "", "predefine": ["rgb(248, 248, 248)", "#ffffff", "#f0f0f0", "#e6e6e6", "#d9d9d9", "#cccccc"] }, model: { value: _vm.form.login_bg_color, callback: function($$v) {
    _vm.$set(_vm.form, "login_bg_color", $$v);
  }, expression: "form.login_bg_color" } })], 1), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Quitar marco a la imagen")]), _c("el-switch", { model: { value: _vm.form.padding_in_form, callback: function($$v) {
    _vm.$set(_vm.form, "padding_in_form", $$v);
  }, expression: "form.padding_in_form" } })], 1)]), _c("div", { staticClass: "col-6 col-md-6" }, [_c("ImageBgUpload", { attrs: { "type": "bg", "config": _vm.configuration.login } })], 1)]), _c("div", { staticClass: "col-12 row pb-5" }, [_c("div", { staticClass: "col-6 col-md-6" }, [_c("h4", { staticClass: "mt-2" }, [_vm._v("Marca y Logo")]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Posición del logo")]), _c("el-select", { model: { value: _vm.form.position_logo, callback: function($$v) {
    _vm.$set(_vm.form, "position_logo", $$v);
  }, expression: "form.position_logo" } }, [_c("el-option", { key: "on-form", attrs: { "value": "on-form", "label": "Encima del formulario" } }), _c("el-option", { key: "top-left", attrs: { "value": "top-left", "label": "Superior izquierda" } }), _c("el-option", { key: "bottom-left", attrs: { "value": "bottom-left", "label": "Inferior izquierda" } }), _c("el-option", { key: "top-right", attrs: { "value": "top-right", "label": "Superior derecha" } }), _c("el-option", { key: "bottom-right", attrs: { "value": "bottom-right", "label": "Inferior derecha" } }), _c("el-option", { key: "none", attrs: { "value": "none", "label": "Ocultar" } })], 1), _vm.errors.position_logo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.position_logo[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-md-6" }, [_c("ImageBgUpload", { attrs: { "type": "logo", "config": _vm.configuration.login } })], 1), _c("div", { staticClass: "col-12 mt-3" }, [_c("h4", { staticClass: "mt-2" }, [_vm._v("Favicon")]), _c("FaviconUpload", { attrs: { "initial-url": _vm.configuration.favicon_url } })], 1)]), _c("div", { staticClass: "col-12 pb-4" }, [_c("h4", { staticClass: "mt-2" }, [_vm._v("Redes Sociales y Enlaces Externos")]), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Mostrar botones de redes sociales")]), _c("el-switch", { model: { value: _vm.form.show_socials, callback: function($$v) {
    _vm.$set(_vm.form, "show_socials", $$v);
  }, expression: "form.show_socials" } })], 1), _vm.form.show_socials ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12 col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Facebook")]), _c("el-input", { model: { value: _vm.form.facebook, callback: function($$v) {
    _vm.$set(_vm.form, "facebook", $$v);
  }, expression: "form.facebook" } })], 1), _c("div", { staticClass: "form-group col-12 col-md-6" }, [_vm._m(1), _c("el-input", { model: { value: _vm.form.twitter, callback: function($$v) {
    _vm.$set(_vm.form, "twitter", $$v);
  }, expression: "form.twitter" } })], 1), _c("div", { staticClass: "form-group col-12 col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Instagram")]), _c("el-input", { model: { value: _vm.form.instagram, callback: function($$v) {
    _vm.$set(_vm.form, "instagram", $$v);
  }, expression: "form.instagram" } })], 1), _c("div", { staticClass: "form-group col-12 col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Linkedin")]), _c("el-input", { model: { value: _vm.form.linkedin, callback: function($$v) {
    _vm.$set(_vm.form, "linkedin", $$v);
  }, expression: "form.linkedin" } })], 1), _c("div", { staticClass: "form-group col-12 col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v("TikTok")]), _c("el-input", { model: { value: _vm.form.tiktok, callback: function($$v) {
    _vm.$set(_vm.form, "tiktok", $$v);
  }, expression: "form.tiktok" } })], 1)]) : _vm._e()])] : _vm._e(), _c("div", { staticClass: "text-end mt-3 col-12" }, [_c("el-button", { attrs: { "loading": _vm.loading, "disabled": _vm.loading, "type": "primary" }, on: { "click": _vm.onSubmit } }, [_vm._v("Guardar")])], 1)], 2)])])]);
};
var _sfc_staticRenderFns$H = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración global para el login de los clientes")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("X "), _c("small", [_vm._v("(Twitter)")])]);
}];
var __component__$H = /* @__PURE__ */ normalizeComponent(
  _sfc_main$H,
  _sfc_render$H,
  _sfc_staticRenderFns$H,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationLogin = __component__$H.exports;
const _sfc_main$G = {
  props: {
    plans: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      loading_submit: false,
      resource: "configurations",
      errors: {},
      urlCopied: false,
      docsUrlCopied: false,
      docsAppUrlCopied: false,
      loadedPlans: [],
      loading_sync: false,
      syncMode: "rules",
      syncStatus: {
        last_synced_commit: null,
        last_synced_date: null,
        pending_count: 0,
        pending_commits: [],
        has_openai: false,
        openai_model: null
      },
      form: {
        enable_guest_register: true,
        validate_ruc_register: true,
        regex_password_client: false,
        guest_register_plan_id: null,
        enable_help_center: true,
        enable_public_docs: true,
        enable_global_discount_all_tenants: false
      }
    };
  },
  computed: {
    registerUrl() {
      return window.location.origin + "/register";
    },
    publicDocsUrl() {
      return window.location.origin + "/docs/admin";
    },
    publicDocsAppUrl() {
      return window.location.origin + "/docs/app";
    },
    allPlans() {
      return this.plans.length > 0 ? this.plans : this.loadedPlans;
    }
  },
  async created() {
    this.initForm();
    this.loadPlans();
    this.loadConfiguration();
    this.loadSyncStatus();
  },
  methods: {
    copyUrl() {
      this.copyText(this.registerUrl, "register");
    },
    copyPublicDocsUrl() {
      this.copyText(this.publicDocsUrl, "docs");
    },
    copyPublicDocsAppUrl() {
      this.copyText(this.publicDocsAppUrl, "docs-app");
    },
    copyText(urlToCopy, kind) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(urlToCopy).then(() => {
          this.handleCopySuccess(kind);
        }).catch((err) => {
          console.error("Error al copiar:", err);
          this.fallbackCopy(urlToCopy, kind);
        });
      } else {
        this.fallbackCopy(urlToCopy, kind);
      }
    },
    fallbackCopy(text, kind) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand("copy");
        if (successful) {
          this.handleCopySuccess(kind);
        } else {
          this.$message.error("No se pudo copiar la URL");
        }
      } catch (err) {
        console.error("Error en fallback copy:", err);
        this.$message.error("Error al copiar al portapapeles");
      }
      document.body.removeChild(textArea);
    },
    handleCopySuccess(kind) {
      if (kind === "docs" || kind === "docs-app") {
        if (kind === "docs-app") {
          this.docsAppUrlCopied = true;
        } else {
          this.docsUrlCopied = true;
        }
        this.$message.success("¡URL copiada al portapapeles!");
        setTimeout(() => {
          this.docsUrlCopied = false;
          this.docsAppUrlCopied = false;
        }, 3e3);
        return;
      }
      this.urlCopied = true;
      this.$message.success("¡URL copiada al portapapeles!");
      setTimeout(() => {
        this.urlCopied = false;
      }, 3e3);
    },
    loadPlans() {
      if (this.plans.length === 0) {
        this.$http.get("/plans/records").then((response) => {
          this.loadedPlans = response.data.data || [];
        }).catch((error) => {
          console.error("Error loading plans:", error);
          this.loadedPlans = [];
        });
      }
    },
    loadConfiguration() {
      this.$http.get(`/${this.resource}/get-other-configuration`).then((response) => {
        const data = response.data;
        this.form.enable_guest_register = data.enable_guest_register;
        this.form.validate_ruc_register = data.validate_ruc_register;
        this.form.regex_password_client = data.regex_password_client;
        this.form.guest_register_plan_id = data.guest_register_plan_id;
        this.form.enable_help_center = data.enable_help_center;
        this.form.enable_public_docs = data.enable_public_docs !== void 0 ? data.enable_public_docs : true;
        this.form.enable_global_discount_all_tenants = data.enable_global_discount_all_tenants !== void 0 ? !!data.enable_global_discount_all_tenants : false;
      }).catch((error) => {
        console.error("Error loading configuration:", error);
      });
    },
    initForm() {
      this.errors = {};
      this.form = {
        enable_guest_register: true,
        validate_ruc_register: true,
        regex_password_client: false,
        guest_register_plan_id: null,
        enable_help_center: true,
        enable_public_docs: true,
        enable_global_discount_all_tenants: false
      };
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/other-configuration`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    loadSyncStatus() {
      this.$http.get(`/${this.resource}/docs-novedades/status`).then((response) => {
        this.syncStatus = response.data;
      }).catch((err) => {
        console.error("Error cargando estado de sincronización:", err);
      });
    },
    executeSync() {
      this.loading_sync = true;
      this.$http.post(`/${this.resource}/docs-novedades/sync`, {
        mode: this.syncMode,
        limit: 50
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.loadSyncStatus();
        } else {
          this.$message.error(response.data.message || "Error al sincronizar");
        }
      }).catch((error) => {
        this.$message.error("Ocurrió un error al procesar la sincronización");
        console.error(error);
      }).finally(() => {
        this.loading_sync = false;
      });
    }
  }
};
var _sfc_render$G = function render35() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar Registro de invitados "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Permitir a los clientes registrarse sin necesidad de un usuario administrador que los cree (se necesita configurar el correo previamente).", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_guest_register } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enable_guest_register, callback: function($$v) {
    _vm.$set(_vm.form, "enable_guest_register", $$v);
  }, expression: "form.enable_guest_register" } }), _vm.errors.enable_guest_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_guest_register[0]) } }) : _vm._e()], 1)]), _vm.form.enable_guest_register ? _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Validar RUC en el registro "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si está activo, el RUC deberá existir en SUNAT (validación obligatoria). Si está desactivado, se permite registrar con un RUC ficticio.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.validate_ruc_register } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.validate_ruc_register, callback: function($$v) {
    _vm.$set(_vm.form, "validate_ruc_register", $$v);
  }, expression: "form.validate_ruc_register" } }), _vm.errors.validate_ruc_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.validate_ruc_register[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.enable_guest_register ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-0 position-relative" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL de registro "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Enlace simplificado para compartir con potenciales clientes. Redirige al formulario de registro.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "readonly": "" }, model: { value: _vm.registerUrl, callback: function($$v) {
    _vm.registerUrl = $$v;
  }, expression: "registerUrl" } }), _c("span", { staticClass: "url-copy-icon", on: { "click": _vm.copyUrl } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])]), _vm.urlCopied ? _c("small", { staticClass: "text-success" }, [_vm._v("¡URL copiada al portapapeles!")]) : _vm._e()], 1)]) : _vm._e(), _vm.form.enable_guest_register ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.guest_register_plan_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Plan por defecto para nuevos registrados "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Selecciona qué plan se asignará automáticamente a los nuevos usuarios que se registren.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione un plan" }, on: { "change": _vm.submit }, model: { value: _vm.form.guest_register_plan_id, callback: function($$v) {
    _vm.$set(_vm.form, "guest_register_plan_id", $$v);
  }, expression: "form.guest_register_plan_id" } }, _vm._l(_vm.allPlans, function(plan) {
    return _c("el-option", { key: plan.id, attrs: { "label": plan.name + " - S/" + plan.pricing + " (" + plan.limit_documents + " docs / " + plan.limit_users + " usuarios)", "value": plan.id } });
  }), 1), _vm.errors.guest_register_plan_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.guest_register_plan_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar contraseña segura "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se solicitará una contraseña segura (cumplir patrón) al registrar cliente", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.regex_password_client } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.regex_password_client, callback: function($$v) {
    _vm.$set(_vm.form, "regex_password_client", $$v);
  }, expression: "form.regex_password_client" } }), _vm.errors.regex_password_client ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.regex_password_client[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar descuento global en todos los clientes "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Si está activo, el descuento global estará disponible para todos los clientes (existentes y nuevos), sin necesidad de activarlo individualmente en cada empresa.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_global_discount_all_tenants } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enable_global_discount_all_tenants, callback: function($$v) {
    _vm.$set(_vm.form, "enable_global_discount_all_tenants", $$v);
  }, expression: "form.enable_global_discount_all_tenants" } }), _vm.errors.enable_global_discount_all_tenants ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_global_discount_all_tenants[0]) } }) : _vm._e()], 1)])])])])]), _c("div", { staticClass: "card mt-4" }, [_vm._m(1), _c("div", { staticClass: "card-body" }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Centro de ayuda "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Habilitar el botón del manual en el panel reseller.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_help_center } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enable_help_center, callback: function($$v) {
    _vm.$set(_vm.form, "enable_help_center", $$v);
  }, expression: "form.enable_help_center" } }), _vm.errors.enable_help_center ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_help_center[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Documentación pública "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Sitio público en /docs para compartir el manual sin iniciar sesión. No afecta el centro de ayuda del panel.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enable_public_docs } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enable_public_docs, callback: function($$v) {
    _vm.$set(_vm.form, "enable_public_docs", $$v);
  }, expression: "form.enable_public_docs" } }), _vm.errors.enable_public_docs ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enable_public_docs[0]) } }) : _vm._e()], 1)]), _vm.form.enable_public_docs ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-0 position-relative" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL del manual admin ")]), _c("el-input", { attrs: { "value": _vm.publicDocsUrl, "readonly": "" } }), _c("span", { staticClass: "url-copy-icon", on: { "click": _vm.copyPublicDocsUrl } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])]), _vm.docsUrlCopied ? _c("small", { staticClass: "text-success" }, [_vm._v("¡URL copiada al portapapeles!")]) : _vm._e()], 1)]) : _vm._e(), _vm.form.enable_public_docs ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-0 position-relative" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" URL del manual app ")]), _c("el-input", { attrs: { "value": _vm.publicDocsAppUrl, "readonly": "" } }), _c("span", { staticClass: "url-copy-icon", on: { "click": _vm.copyPublicDocsAppUrl } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])]), _vm.docsAppUrlCopied ? _c("small", { staticClass: "text-success" }, [_vm._v("¡URL copiada al portapapeles!")]) : _vm._e()], 1)]) : _vm._e()])])])]), _vm.form.enable_public_docs ? _c("div", { staticClass: "card mt-4" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex justify-content-between align-items-center" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Sincronización de Novedades de Documentación")]), _vm.syncStatus.pending_count > 0 ? _c("span", { staticClass: "badge badge-light" }, [_vm._v(" " + _vm._s(_vm.syncStatus.pending_count) + " commits pendientes ")]) : _vm.syncStatus.last_synced_commit ? _c("span", { staticClass: "badge badge-success" }, [_vm._v(" Al día ")]) : _vm._e()]), _c("div", { staticClass: "card-body" }, [_vm._m(2), _c("div", { staticClass: "row align-items-center" }, [_c("div", { staticClass: "col-md-4 mb-2 mb-md-0" }, [_c("label", { staticClass: "control-label small d-block mb-1" }, [_vm._v("Método de redacción")]), _c("el-radio-group", { attrs: { "size": "small" }, model: { value: _vm.syncMode, callback: function($$v) {
    _vm.syncMode = $$v;
  }, expression: "syncMode" } }, [_c("el-radio-button", { attrs: { "label": "rules" } }, [_vm._v("Reglas Fijas")]), _c("el-radio-button", { attrs: { "label": "ai", "disabled": !_vm.syncStatus.has_openai } }, [_vm._v(" Con IA " + _vm._s(!_vm.syncStatus.has_openai ? "(Falta API Key)" : "") + " ")])], 1)], 1), _c("div", { staticClass: "col-md-5 mb-2 mb-md-0" }, [_c("div", { staticClass: "small text-muted" }, [_c("div", [_c("strong", [_vm._v("Última sincronización:")]), _vm._v(" " + _vm._s(_vm.syncStatus.last_synced_date || "Nunca"))]), _vm.syncStatus.last_synced_commit ? _c("div", [_c("strong", [_vm._v("Último commit:")]), _vm._v(" "), _c("code", [_vm._v(_vm._s(_vm.syncStatus.last_synced_commit))])]) : _vm._e()])]), _c("div", { staticClass: "col-md-3 text-md-right" }, [_c("el-button", { attrs: { "type": "primary", "size": "medium", "icon": "el-icon-refresh", "loading": _vm.loading_sync }, on: { "click": _vm.executeSync } }, [_vm._v(" Sincronizar Novedades ")])], 1)]), _vm.syncStatus.pending_commits && _vm.syncStatus.pending_commits.length > 0 ? _c("div", { staticClass: "mt-3 pt-3 border-top" }, [_c("span", { staticClass: "text-muted small font-weight-bold d-block mb-2" }, [_vm._v("Próximos cambios detectados a incorporar:")]), _c("ul", { staticClass: "list-unstyled mb-0 small" }, _vm._l(_vm.syncStatus.pending_commits.slice(0, 5), function(c) {
    return _c("li", { key: c.hash, staticClass: "text-truncate mb-1" }, [_c("code", { staticClass: "text-primary mr-1" }, [_vm._v("[" + _vm._s(c.hash) + "]")]), _c("span", { staticClass: "badge badge-secondary mr-1" }, [_vm._v(_vm._s(c.date))]), _c("span", [_vm._v(_vm._s(c.subject))])]);
  }), 0)]) : _vm._e()])]) : _vm._e()]);
};
var _sfc_staticRenderFns$G = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Otras configuraciones")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Centro de ayuda y Documentación pública")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted small mb-3" }, [_vm._v(" Extrae automáticamente los commits recientes del sistema (omitiendo merges, builds de assets y tareas de mantenimiento) y actualiza la sección de "), _c("strong", [_vm._v("Línea de tiempo (cronologia.md)")]), _vm._v(" en la documentación pública. ")]);
}];
var __component__$G = /* @__PURE__ */ normalizeComponent(
  _sfc_main$G,
  _sfc_render$G,
  _sfc_staticRenderFns$G,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationOtherConfiguration = __component__$G.exports;
const EmojiPicker_vue_vue_type_style_index_0_scoped_cb0ccdde_lang = "";
const CATALOG_URL = "/json/emojis.json";
const MAX_RENDERED = 300;
const TOKEN_DECAY = 0.85;
const SCORE = {
  exactLabel: 100,
  labelWord: 60,
  labelPrefix: 40,
  labelIncludes: 25,
  exactTag: 15,
  tagIncludes: 6
};
const stripAccents = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function scoreToken(item, token, weight) {
  let base = 0;
  if (item.label === token) {
    base = SCORE.exactLabel;
  } else if (item.words.indexOf(token) !== -1) {
    base = SCORE.labelWord;
  } else if (item.label.indexOf(token) === 0) {
    base = SCORE.labelPrefix;
  } else if (item.label.indexOf(token) !== -1) {
    base = SCORE.labelIncludes;
  } else if (item.tagList.indexOf(token) !== -1) {
    base = SCORE.exactTag;
  } else if (item.tags.indexOf(token) !== -1) {
    base = SCORE.tagIncludes;
  }
  return base * weight;
}
let catalogPromise = null;
function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(CATALOG_URL, { headers: { Accept: "application/json" } }).then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    }).then((payload) => {
      const emojis = (Array.isArray(payload.emojis) ? payload.emojis : []).map((item) => {
        const label = stripAccents(item.l.toLowerCase());
        const tags = stripAccents((item.t || "").toLowerCase());
        return {
          u: item.u,
          l: item.l,
          g: item.g,
          label,
          tags,
          words: label.split(" "),
          tagList: tags ? tags.split(" ") : []
        };
      });
      return {
        groups: Array.isArray(payload.groups) ? payload.groups : [],
        emojis
      };
    }).catch((err) => {
      catalogPromise = null;
      throw err;
    });
  }
  return catalogPromise;
}
const _sfc_main$F = {
  name: "EmojiPicker",
  props: {
    emoji: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      error: "",
      query: "",
      debouncedQuery: "",
      group: "",
      groups: [],
      emojis: [],
      debounceTimer: null
    };
  },
  computed: {
    triggerLabel() {
      if (!this.emoji) {
        return "Elegir emoji";
      }
      const match = this.emojis.find((item) => item.u === this.emoji);
      return match ? match.l : "Emoji seleccionado";
    },
    searchTokens() {
      const raw = stripAccents(this.debouncedQuery.toLowerCase()).trim();
      if (!raw) {
        return [];
      }
      return raw.split(/\s+/).filter(Boolean);
    },
    results() {
      let list = this.emojis;
      if (this.group !== "" && this.group !== null) {
        list = list.filter((item) => item.g === this.group);
      }
      const tokens = this.searchTokens;
      if (!tokens.length) {
        return list;
      }
      const scored = [];
      for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        let total = 0;
        let matched = 0;
        for (let t = 0; t < tokens.length; t += 1) {
          const value = scoreToken(item, tokens[t], Math.pow(TOKEN_DECAY, t));
          if (value > 0) {
            matched += 1;
            total += value;
          }
        }
        if (matched > 0) {
          scored.push({ item, total, matched });
        }
      }
      scored.sort((a, b) => b.total - a.total || b.matched - a.matched || a.item.l.length - b.item.l.length || a.item.l.localeCompare(b.item.l));
      return scored.map((entry) => entry.item);
    },
    visibleResults() {
      return this.results.slice(0, MAX_RENDERED);
    }
  },
  watch: {
    query(value) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.debouncedQuery = value || "";
      }, 150);
    }
  },
  mounted() {
    if (this.emoji) {
      this.fetchEmojis();
    }
  },
  beforeDestroy() {
    clearTimeout(this.debounceTimer);
  },
  methods: {
    open() {
      this.visible = true;
      this.fetchEmojis();
    },
    onOpened() {
      const input = this.$refs.search;
      if (input && typeof input.focus === "function") {
        input.focus();
      }
    },
    fetchEmojis() {
      if (this.emojis.length || this.loading) {
        return;
      }
      this.loading = true;
      this.error = "";
      loadCatalog().then((payload) => {
        this.groups = payload.groups;
        this.emojis = payload.emojis;
      }).catch(() => {
        this.error = "No se pudo cargar el catálogo de emojis. Recarga la página e inténtalo de nuevo.";
      }).finally(() => {
        this.loading = false;
      });
    },
    choose(item) {
      this.$emit("select", item.u);
      this.visible = false;
    }
  }
};
var _sfc_render$F = function render36() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "emoji-picker el-input--small" }, [_c("button", { staticClass: "emp-trigger el-input__inner", class: { "is-empty": !_vm.emoji }, attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.open.apply(null, arguments);
  } } }, [_vm.emoji ? _c("span", { staticClass: "emp-trigger__emoji" }, [_vm._v(_vm._s(_vm.emoji))]) : _vm._e(), _c("span", { staticClass: "emp-trigger__label" }, [_vm._v(_vm._s(_vm.triggerLabel))]), _c("i", { staticClass: "el-icon-arrow-down emp-trigger__caret" })]), _c("el-dialog", { attrs: { "title": "Elegir emoji", "visible": _vm.visible, "width": "760px", "append-to-body": "", "custom-class": "emp-dialog" }, on: { "update:visible": function($event) {
    _vm.visible = $event;
  }, "opened": _vm.onOpened } }, [_c("div", { staticClass: "row mb-3 mt-2" }, [_c("div", { staticClass: "col-md-7" }, [_c("el-input", { ref: "search", attrs: { "clearable": "", "placeholder": "Buscar: regalo, fuego, corazón, camión, fiesta…", "prefix-icon": "el-icon-search" }, model: { value: _vm.query, callback: function($$v) {
    _vm.query = $$v;
  }, expression: "query" } })], 1), _c("div", { staticClass: "col-md-5 mt-2 mt-md-0" }, [_c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Todas las categorías", "clearable": "" }, model: { value: _vm.group, callback: function($$v) {
    _vm.group = $$v;
  }, expression: "group" } }, _vm._l(_vm.groups, function(item) {
    return _c("el-option", { key: item.g, attrs: { "label": item.n, "value": item.g } });
  }), 1)], 1)]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "emp-body", attrs: { "element-loading-text": "Cargando emojis…" } }, [_vm.error ? _c("p", { staticClass: "text-danger mb-0 py-4 text-center" }, [_vm._v(" " + _vm._s(_vm.error) + " ")]) : !_vm.loading && !_vm.results.length ? _c("p", { staticClass: "text-muted mb-0 py-4 text-center" }, [_vm._v(" No se encontraron emojis para “" + _vm._s(_vm.query) + "”. ")]) : _c("div", { staticClass: "emp-grid" }, _vm._l(_vm.visibleResults, function(item) {
    return _c("button", { key: item.u, staticClass: "emp-cell", class: { "is-active": item.u === _vm.emoji }, attrs: { "type": "button", "title": item.l }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.choose(item);
    } } }, [_vm._v(_vm._s(item.u))]);
  }), 0)]), _c("div", { staticClass: "d-flex justify-content-between align-items-center", attrs: { "slot": "footer" }, slot: "footer" }, [_c("small", { staticClass: "text-muted" }, [!_vm.loading && !_vm.error ? [_vm._v(" Mostrando " + _vm._s(_vm.visibleResults.length) + " de " + _vm._s(_vm.results.length) + " emojis ")] : _vm._e()], 2), _c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.visible = false;
  } } }, [_vm._v("Cerrar")])], 1)])], 1);
};
var _sfc_staticRenderFns$F = [];
var __component__$F = /* @__PURE__ */ normalizeComponent(
  _sfc_main$F,
  _sfc_render$F,
  _sfc_staticRenderFns$F,
  false,
  null,
  "cb0ccdde",
  null,
  null
);
const EmojiPicker = __component__$F.exports;
const ads_configuration_vue_vue_type_style_index_0_lang = "";
const ads_configuration_vue_vue_type_style_index_1_scoped_b65ed5e5_lang = "";
const ads_configuration_vue_vue_type_style_index_2_lang = "";
function defaultAdsToolbar() {
  return {
    enabled: false,
    text: "",
    link: null,
    background_color: "#3d6bf5",
    text_color: "#ffffff",
    dismissible: true
  };
}
function defaultAdsNotification() {
  return {
    enabled: false,
    position: "bottom-right",
    theme: "light",
    duration: 8,
    icon_type: "none",
    icon: "",
    icon_svg: "",
    emoji: "",
    title: "",
    description: "",
    link: null
  };
}
function relativeLuminance(hex) {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) {
    return null;
  }
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(full.substr(offset, 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
const _sfc_main$E = {
  components: {
    TablerIconPicker,
    EmojiPicker
  },
  data() {
    return {
      headers: headers_token,
      resource: "configurations",
      demo: null,
      positions: [
        { value: "top-left", v: "top", h: "left", label: "Arriba izquierda" },
        { value: "top-right", v: "top", h: "right", label: "Arriba derecha" },
        { value: "bottom-left", v: "bottom", h: "left", label: "Abajo izquierda" },
        { value: "bottom-right", v: "bottom", h: "right", label: "Abajo derecha" }
      ],
      iconTypes: [
        { value: "none", label: "Ninguno" },
        { value: "tabler", label: "Ícono" },
        { value: "emoji", label: "Emoji" }
      ],
      themes: [
        { value: "light", label: "Claro" },
        { value: "dark", label: "Oscuro" }
      ],
      colorPresets: [
        { label: "Azul", bg: "#3d6bf5", fg: "#ffffff" },
        { label: "Verde", bg: "#00c666", fg: "#ffffff" },
        { label: "Naranja", bg: "#ff8400", fg: "#ffffff" },
        { label: "Rojo", bg: "#ff0066", fg: "#ffffff" },
        { label: "Oscuro", bg: "#3a4658", fg: "#ffffff" },
        { label: "Claro", bg: "#e7edfc", fg: "#3a4658" }
      ],
      form: {
        tenant_show_ads: false,
        tenant_image_ads: null,
        tenant_ads_link: null,
        tenant_ads_toolbar: defaultAdsToolbar(),
        tenant_ads_notification: defaultAdsNotification()
      }
    };
  },
  computed: {
    adsImageUrl() {
      return this.form.tenant_image_ads ? `/storage/uploads/system_ads/${this.form.tenant_image_ads}` : null;
    },
    toolbarStyle() {
      return {
        backgroundColor: this.form.tenant_ads_toolbar.background_color,
        color: this.form.tenant_ads_toolbar.text_color
      };
    },
    contrastRatio() {
      const bg = relativeLuminance(this.form.tenant_ads_toolbar.background_color);
      const fg = relativeLuminance(this.form.tenant_ads_toolbar.text_color);
      if (bg === null || fg === null) {
        return "—";
      }
      const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
      return ratio.toFixed(1);
    },
    contrastLevel() {
      const ratio = parseFloat(this.contrastRatio);
      if (isNaN(ratio))
        return "warn";
      if (ratio >= 4.5)
        return "pass";
      if (ratio >= 3)
        return "warn";
      return "fail";
    },
    contrastMessage() {
      const levels = {
        pass: "el texto se lee bien",
        warn: "el texto se lee justo; considera otro color",
        fail: "el texto casi no se lee"
      };
      return levels[this.contrastLevel];
    },
    notificationForever: {
      get() {
        return this.form.tenant_ads_notification.duration === 0;
      },
      set(value) {
        this.form.tenant_ads_notification.duration = value ? 0 : 8;
        this.submit();
      }
    },
    durationHint() {
      return this.notificationForever ? "Se queda hasta que el usuario la cierre con la ×." : "Se cierra sola después de estos segundos (entre 3 y 300).";
    },
    themeHint() {
      const hints = {
        light: "Fondo blanco con texto oscuro.",
        dark: "Fondo oscuro con texto claro."
      };
      return hints[this.form.tenant_ads_notification.theme] || hints.light;
    },
    notificationIconSvg() {
      const inner = this.form.tenant_ads_notification.icon_svg;
      if (this.form.tenant_ads_notification.icon_type !== "tabler" || !inner) {
        return "";
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>";
    }
  },
  created() {
    this.loadConfiguration();
  },
  methods: {
    selectPosition(value) {
      this.form.tenant_ads_notification.position = value;
      this.submit();
    },
    selectIconType(value) {
      this.form.tenant_ads_notification.icon_type = value;
      this.submit();
    },
    selectTheme(value) {
      this.form.tenant_ads_notification.theme = value;
      this.submit();
    },
    setDuration(value) {
      const seconds = Math.round(Number(value));
      this.form.tenant_ads_notification.duration = Number.isFinite(seconds) && seconds > 0 ? Math.min(300, Math.max(3, seconds)) : 8;
      this.submit();
    },
    selectEmoji(emoji) {
      this.form.tenant_ads_notification.emoji = emoji;
      this.submit();
    },
    applyNotificationIcon(payload) {
      this.form.tenant_ads_notification.icon = payload.icon;
      this.form.tenant_ads_notification.icon_svg = payload.svg;
      this.submit();
    },
    applyColorPreset(preset) {
      this.form.tenant_ads_toolbar.background_color = preset.bg;
      this.form.tenant_ads_toolbar.text_color = preset.fg;
      this.submit();
    },
    loadConfiguration() {
      this.$http.get(`/${this.resource}/get-other-configuration`).then((response) => {
        const data = response.data;
        this.form.tenant_show_ads = data.tenant_show_ads;
        this.form.tenant_image_ads = data.tenant_image_ads;
        this.form.tenant_ads_link = data.tenant_ads_link;
        this.form.tenant_ads_toolbar = Object.assign(defaultAdsToolbar(), data.tenant_ads_toolbar || {});
        this.form.tenant_ads_notification = Object.assign(defaultAdsNotification(), data.tenant_ads_notification || {});
      }).catch((error) => {
        console.error("Error loading configuration:", error);
      });
    },
    successUpload(response) {
      if (response.success) {
        this.$message.success(response.message);
        this.form.tenant_image_ads = response.name;
      } else {
        this.$message.error(response.message || "Error al subir el archivo");
      }
    },
    errorUpload() {
      this.$message.error("Error al subir el archivo");
    },
    submit() {
      this.$http.post(`/${this.resource}/other-configuration`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          if (response.data.tenant_ads_link !== void 0) {
            this.form.tenant_ads_link = response.data.tenant_ads_link;
          }
          if (response.data.tenant_ads_toolbar) {
            this.form.tenant_ads_toolbar = Object.assign(defaultAdsToolbar(), response.data.tenant_ads_toolbar);
          }
          if (response.data.tenant_ads_notification) {
            this.form.tenant_ads_notification = Object.assign(defaultAdsNotification(), response.data.tenant_ads_notification);
          }
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error);
      });
    }
  }
};
var _sfc_render$E = function render37() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body ads-config" }, [_c("p", { staticClass: "ads-intro" }, [_vm._v(" Configura los mensajes que verán los clientes al entrar al sistema. Puedes activar más de uno, pero conviene mostrar un solo mensaje a la vez para no saturar la pantalla. ")]), _c("div", { staticClass: "ads-stack" }, [_c("section", { staticClass: "ads-card", class: { "is-on": _vm.form.tenant_show_ads } }, [_c("div", { staticClass: "ads-card__head" }, [_c("div", { staticClass: "ads-card__icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-photo", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "19", "height": "19", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _vm._m(1), _c("div", { staticClass: "ads-switch-wrap" }, [_c("span", { staticClass: "ads-switch-state" }, [_vm._v(_vm._s(_vm.form.tenant_show_ads ? "Activada" : "Desactivada"))]), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.tenant_show_ads, callback: function($$v) {
    _vm.$set(_vm.form, "tenant_show_ads", $$v);
  }, expression: "form.tenant_show_ads" } })], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.tenant_show_ads, expression: "form.tenant_show_ads" }], staticClass: "ads-card__body" }, [_c("div", { staticClass: "ads-grid" }, [_c("div", { staticClass: "ads-col-form" }, [_c("div", { staticClass: "ads-group" }, [_c("span", { staticClass: "ads-group__label" }, [_vm._v("Imagen")]), !_vm.form.tenant_image_ads ? _c("el-upload", { staticClass: "ads-drop-upload", attrs: { "drag": "", "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "accept": "image/png,image/jpeg,image/gif,image/webp", "action": "/configurations/upload-tenant-ads" } }, [_c("div", { staticClass: "ads-drop" }, [_c("div", { staticClass: "ads-drop__ico" }, [_c("svg", { attrs: { "width": "26", "height": "26", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6" } }, [_c("path", { attrs: { "d": "M12 16V4m0 0L8 8m4-4l4 4" } }), _c("path", { attrs: { "d": "M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" } })])]), _c("strong", [_vm._v("Arrastra la imagen o haz clic para elegirla")]), _c("small", [_vm._v("JPG, PNG, GIF o WEBP · hasta 2 MB")])])]) : _c("div", { staticClass: "ads-file" }, [_c("img", { staticClass: "ads-file__thumb", attrs: { "src": _vm.adsImageUrl, "alt": "Miniatura de la imagen cargada" } }), _c("div", { staticClass: "ads-file__meta" }, [_c("strong", { domProps: { "textContent": _vm._s(_vm.form.tenant_image_ads) } }), _c("span", [_vm._v("Imagen cargada")])]), _c("el-upload", { attrs: { "headers": _vm.headers, "on-success": _vm.successUpload, "on-error": _vm.errorUpload, "show-file-list": false, "accept": "image/png,image/jpeg,image/gif,image/webp", "action": "/configurations/upload-tenant-ads" } }, [_c("button", { staticClass: "ads-icon-btn", attrs: { "type": "button", "title": "Reemplazar imagen" } }, [_c("svg", { attrs: { "width": "17", "height": "17", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.8" } }, [_c("path", { attrs: { "d": "M20 11a8 8 0 10-2.3 5.7M20 6v5h-5" } })])])])], 1)], 1), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "form-group" }, [_vm._m(2), _c("el-input", { attrs: { "type": "text", "placeholder": "https://ejemplo.com/promocion" }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_link, callback: function($$v) {
    _vm.$set(_vm.form, "tenant_ads_link", $$v);
  }, expression: "form.tenant_ads_link" } })], 1)]), _c("aside", { staticClass: "ads-col-preview" }, [_c("div", { staticClass: "ads-preview__head" }, [_c("span", [_vm._v("Vista previa")]), _c("button", { staticClass: "ads-link-btn", attrs: { "type": "button", "disabled": !_vm.adsImageUrl }, on: { "click": function($event) {
    _vm.demo = "modal";
  } } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2" } }, [_c("path", { attrs: { "d": "M5 3l14 9-14 9z" } })]), _vm._v(" Probar en pantalla ")])]), _c("div", { staticClass: "ads-frame" }, [_vm._m(3), _c("div", { staticClass: "ads-stage" }, [_vm._m(4), _c("div", { staticClass: "pv-modal" }, [_c("div", { staticClass: "box" }, [_c("span", { staticClass: "x" }, [_vm._v("×")]), _vm.adsImageUrl ? _c("img", { attrs: { "src": _vm.adsImageUrl, "alt": "Imagen de la campaña" } }) : _c("div", { staticClass: "pv-modal__empty" }, [_vm._v("Sin imagen")])])])])]), _c("p", { staticClass: "ads-hint" }, [_vm._v("Los usuarios pueden cerrarlo con la × o con la tecla Esc.")])])])])]), _c("section", { staticClass: "ads-card", class: { "is-on": _vm.form.tenant_ads_toolbar.enabled } }, [_c("div", { staticClass: "ads-card__head" }, [_c("div", { staticClass: "ads-card__icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-layout-navbar", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "19", "height": "19", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12" } }), _c("path", { attrs: { "d": "M4 9l16 0" } })])]), _vm._m(5), _c("div", { staticClass: "ads-switch-wrap" }, [_c("span", { staticClass: "ads-switch-state" }, [_vm._v(_vm._s(_vm.form.tenant_ads_toolbar.enabled ? "Activada" : "Desactivada"))]), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_toolbar.enabled, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_toolbar, "enabled", $$v);
  }, expression: "form.tenant_ads_toolbar.enabled" } })], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.tenant_ads_toolbar.enabled, expression: "form.tenant_ads_toolbar.enabled" }], staticClass: "ads-card__body" }, [_c("div", { staticClass: "ads-grid" }, [_c("div", { staticClass: "ads-col-form" }, [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "text", "maxlength": "255", "placeholder": "Aprovecha 20% de descuento en tu renovación" }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_toolbar.text, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_toolbar, "text", $$v);
  }, expression: "form.tenant_ads_toolbar.text" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_vm._m(6), _c("el-input", { attrs: { "type": "text", "placeholder": "https://ejemplo.com/promocion" }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_toolbar.link, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_toolbar, "link", $$v);
  }, expression: "form.tenant_ads_toolbar.link" } })], 1), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "ads-group" }, [_c("span", { staticClass: "ads-group__label" }, [_vm._v("Colores")]), _c("div", { staticClass: "ads-color-row" }, [_c("label", { staticClass: "ads-color" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.tenant_ads_toolbar.background_color, expression: "form.tenant_ads_toolbar.background_color" }], attrs: { "type": "color" }, domProps: { "value": _vm.form.tenant_ads_toolbar.background_color }, on: { "change": _vm.submit, "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form.tenant_ads_toolbar, "background_color", $event.target.value);
  } } }), _c("span", { staticClass: "ads-color__txt" }, [_c("span", [_vm._v("Fondo")]), _c("em", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_toolbar.background_color.toUpperCase()) } })])]), _c("label", { staticClass: "ads-color" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.form.tenant_ads_toolbar.text_color, expression: "form.tenant_ads_toolbar.text_color" }], attrs: { "type": "color" }, domProps: { "value": _vm.form.tenant_ads_toolbar.text_color }, on: { "change": _vm.submit, "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.$set(_vm.form.tenant_ads_toolbar, "text_color", $event.target.value);
  } } }), _c("span", { staticClass: "ads-color__txt" }, [_c("span", [_vm._v("Texto")]), _c("em", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_toolbar.text_color.toUpperCase()) } })])])]), _c("div", { staticClass: "ads-swatches" }, _vm._l(_vm.colorPresets, function(pair, index) {
    return _c("button", { key: "sw-" + index, staticClass: "ads-sw", style: { background: pair.bg }, attrs: { "type": "button", "title": pair.label }, on: { "click": function($event) {
      return _vm.applyColorPreset(pair);
    } } });
  }), 0), _c("div", { staticClass: "ads-contrast", attrs: { "data-level": _vm.contrastLevel } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2" } }, [_c("path", { attrs: { "d": "M20 6L9 17l-5-5" } })]), _c("span", [_vm._v("Contraste "), _c("b", [_vm._v(_vm._s(_vm.contrastRatio) + ":1")]), _vm._v(" · " + _vm._s(_vm.contrastMessage))])])]), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "ads-sub" }, [_vm._m(7), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_toolbar.dismissible, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_toolbar, "dismissible", $$v);
  }, expression: "form.tenant_ads_toolbar.dismissible" } })], 1)]), _c("aside", { staticClass: "ads-col-preview" }, [_c("div", { staticClass: "ads-preview__head" }, [_c("span", [_vm._v("Vista previa")]), _c("button", { staticClass: "ads-link-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.demo = "toolbar";
  } } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2" } }, [_c("path", { attrs: { "d": "M5 3l14 9-14 9z" } })]), _vm._v(" Probar en pantalla ")])]), _c("div", { staticClass: "ads-frame" }, [_vm._m(8), _c("div", { staticClass: "ads-stage" }, [_c("div", { staticClass: "pv-bar", style: _vm.toolbarStyle }, [_c("span", { staticClass: "t", domProps: { "textContent": _vm._s(_vm.form.tenant_ads_toolbar.text || "Mensaje de la barra") } }), _vm.form.tenant_ads_toolbar.dismissible ? _c("span", { staticClass: "x" }, [_vm._v("×")]) : _vm._e()]), _vm._m(9)])])])])])]), _c("section", { staticClass: "ads-card", class: { "is-on": _vm.form.tenant_ads_notification.enabled } }, [_c("div", { staticClass: "ads-card__head" }, [_c("div", { staticClass: "ads-card__icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-bell", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "19", "height": "19", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" } }), _c("path", { attrs: { "d": "M9 17v1a3 3 0 0 0 6 0v-1" } })])]), _vm._m(10), _c("div", { staticClass: "ads-switch-wrap" }, [_c("span", { staticClass: "ads-switch-state" }, [_vm._v(_vm._s(_vm.form.tenant_ads_notification.enabled ? "Activada" : "Desactivada"))]), _c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_notification.enabled, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_notification, "enabled", $$v);
  }, expression: "form.tenant_ads_notification.enabled" } })], 1)]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.tenant_ads_notification.enabled, expression: "form.tenant_ads_notification.enabled" }], staticClass: "ads-card__body" }, [_c("div", { staticClass: "ads-grid" }, [_c("div", { staticClass: "ads-col-form" }, [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Título ")]), _c("el-input", { attrs: { "type": "text", "maxlength": "120", "placeholder": "Nuevo: guías de remisión electrónicas" }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_notification.title, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_notification, "title", $$v);
  }, expression: "form.tenant_ads_notification.title" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Descripción ")]), _c("el-input", { attrs: { "type": "textarea", "rows": "2", "maxlength": "300", "placeholder": "Ya puedes emitirlas desde el módulo de Ventas." }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_notification.description, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_notification, "description", $$v);
  }, expression: "form.tenant_ads_notification.description" } })], 1), _c("div", { staticClass: "form-group mb-0" }, [_vm._m(11), _c("el-input", { attrs: { "type": "text", "placeholder": "https://ejemplo.com/novedades" }, on: { "change": _vm.submit }, model: { value: _vm.form.tenant_ads_notification.link, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_notification, "link", $$v);
  }, expression: "form.tenant_ads_notification.link" } })], 1), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "ads-row-2" }, [_c("div", { staticClass: "ads-group" }, [_c("span", { staticClass: "ads-group__label" }, [_vm._v("Posición en pantalla")]), _c("div", { staticClass: "ads-pos-grid" }, _vm._l(_vm.positions, function(option) {
    return _c("button", { key: option.value, staticClass: "ads-pos", attrs: { "type": "button", "data-v": option.v, "data-h": option.h, "aria-pressed": String(_vm.form.tenant_ads_notification.position === option.value), "title": option.label }, on: { "click": function($event) {
      return _vm.selectPosition(option.value);
    } } }, [_c("i")]);
  }), 0)]), _c("div", { staticClass: "ads-group" }, [_c("span", { staticClass: "ads-group__label" }, [_vm._v("Ícono")]), _c("div", { staticClass: "ads-seg" }, _vm._l(_vm.iconTypes, function(option) {
    return _c("button", { key: option.value, attrs: { "type": "button", "aria-pressed": String(_vm.form.tenant_ads_notification.icon_type === option.value) }, domProps: { "textContent": _vm._s(option.label) }, on: { "click": function($event) {
      return _vm.selectIconType(option.value);
    } } });
  }), 0), _vm.form.tenant_ads_notification.icon_type === "tabler" ? _c("div", [_c("tabler-icon-picker", { attrs: { "icon": _vm.form.tenant_ads_notification.icon, "svg": _vm.form.tenant_ads_notification.icon_svg }, on: { "select": _vm.applyNotificationIcon } })], 1) : _vm._e(), _vm.form.tenant_ads_notification.icon_type === "emoji" ? _c("div", [_c("emoji-picker", { attrs: { "emoji": _vm.form.tenant_ads_notification.emoji }, on: { "select": _vm.selectEmoji } })], 1) : _vm._e()])]), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "ads-group" }, [_c("span", { staticClass: "ads-group__label" }, [_vm._v("Tema")]), _c("div", { staticClass: "ads-seg" }, _vm._l(_vm.themes, function(option) {
    return _c("button", { key: option.value, attrs: { "type": "button", "aria-pressed": String(_vm.form.tenant_ads_notification.theme === option.value) }, domProps: { "textContent": _vm._s(option.label) }, on: { "click": function($event) {
      return _vm.selectTheme(option.value);
    } } });
  }), 0), _c("p", { staticClass: "ads-hint", domProps: { "textContent": _vm._s(_vm.themeHint) } })]), _c("div", { staticClass: "ads-divider" }), _c("div", { staticClass: "ads-sub" }, [_c("span", { staticClass: "ads-sub__txt" }, [_c("strong", [_vm._v("Permanece en pantalla")]), _c("span", { domProps: { "textContent": _vm._s(_vm.durationHint) } })]), _c("span", { staticClass: "ads-sub__controls" }, [!_vm.notificationForever ? _c("el-input-number", { attrs: { "size": "small", "controls-position": "right", "step-strictly": "", "min": 3, "max": 300, "step": 1 }, on: { "change": _vm.setDuration }, model: { value: _vm.form.tenant_ads_notification.duration, callback: function($$v) {
    _vm.$set(_vm.form.tenant_ads_notification, "duration", $$v);
  }, expression: "form.tenant_ads_notification.duration" } }) : _vm._e(), _c("el-switch", { model: { value: _vm.notificationForever, callback: function($$v) {
    _vm.notificationForever = $$v;
  }, expression: "notificationForever" } })], 1)])]), _c("aside", { staticClass: "ads-col-preview" }, [_c("div", { staticClass: "ads-preview__head" }, [_c("span", [_vm._v("Vista previa")]), _c("button", { staticClass: "ads-link-btn", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.demo = "notification";
  } } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2" } }, [_c("path", { attrs: { "d": "M5 3l14 9-14 9z" } })]), _vm._v(" Probar en pantalla ")])]), _c("div", { staticClass: "ads-frame" }, [_vm._m(12), _c("div", { staticClass: "ads-stage" }, [_vm._m(13), _c("div", { staticClass: "pv-toast", class: ["pv-toast--" + _vm.form.tenant_ads_notification.position, "pv-toast--" + _vm.form.tenant_ads_notification.theme] }, [_vm.notificationIconSvg ? _c("span", { staticClass: "ic", domProps: { "innerHTML": _vm._s(_vm.notificationIconSvg) } }) : _vm.form.tenant_ads_notification.icon_type === "emoji" && _vm.form.tenant_ads_notification.emoji ? _c("span", { staticClass: "ic ic--emoji", domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.emoji) } }) : _vm._e(), _c("span", { staticClass: "tx" }, [_c("strong", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.title || "Título de la notificación") } }), _vm.form.tenant_ads_notification.description ? _c("em", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.description) } }) : _vm._e()])])])])])])])])]), _vm.demo === "toolbar" ? _c("div", { staticClass: "ads-demo-bar", style: _vm.toolbarStyle }, [_c("span", { staticClass: "t", domProps: { "textContent": _vm._s(_vm.form.tenant_ads_toolbar.text || "Mensaje de la barra") } }), _c("button", { attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.demo = null;
  } } }, [_vm._v("×")])]) : _vm._e(), _vm.demo === "modal" ? _c("div", { staticClass: "ads-demo-modal", on: { "click": function($event) {
    if ($event.target !== $event.currentTarget)
      return null;
    _vm.demo = null;
  } } }, [_c("div", { staticClass: "box" }, [_c("button", { staticClass: "x", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.demo = null;
  } } }, [_vm._v("×")]), _vm.adsImageUrl ? _c("img", { attrs: { "src": _vm.adsImageUrl, "alt": "Imagen de la campaña" } }) : _vm._e()])]) : _vm._e(), _vm.demo === "notification" ? _c("div", { staticClass: "ads-demo-toast", class: ["ads-demo-toast--" + _vm.form.tenant_ads_notification.position, "ads-demo-toast--" + _vm.form.tenant_ads_notification.theme] }, [_vm.notificationIconSvg ? _c("span", { staticClass: "ic", domProps: { "innerHTML": _vm._s(_vm.notificationIconSvg) } }) : _vm.form.tenant_ads_notification.icon_type === "emoji" && _vm.form.tenant_ads_notification.emoji ? _c("span", { staticClass: "ic ic--emoji", domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.emoji) } }) : _vm._e(), _c("span", { staticClass: "tx" }, [_c("strong", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.title || "Título de la notificación") } }), _vm.form.tenant_ads_notification.description ? _c("em", { domProps: { "textContent": _vm._s(_vm.form.tenant_ads_notification.description) } }) : _vm._e()]), _c("button", { staticClass: "x", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.demo = null;
  } } }, [_vm._v("×")])]) : _vm._e()])]);
};
var _sfc_staticRenderFns$E = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Publicidad")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-card__title" }, [_c("h4", { staticClass: "m-0" }, [_vm._v("Modal con imagen")]), _c("p", [_vm._v("Ocupa toda la pantalla al ingresar. Úsalo para campañas visuales que necesitan atención completa.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Enlace al hacer clic "), _c("em", [_vm._v("· opcional")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-frame__bar" }, [_c("i"), _c("i"), _c("i"), _c("span", { staticClass: "url" }, [_vm._v("app.tuempresa.com")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-skeleton" }, [_c("i"), _c("i"), _c("i"), _c("div", { staticClass: "blocks" }, [_c("i"), _c("i")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-card__title" }, [_c("h4", { staticClass: "m-0" }, [_vm._v("Barra superior")]), _c("p", [_vm._v("Una franja fija sobre el contenido. Sirve para avisos cortos que acompañan al usuario mientras navega.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Enlace de la barra "), _c("em", [_vm._v("· opcional")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "ads-sub__txt" }, [_c("strong", [_vm._v("Permitir cerrar la barra")]), _c("span", [_vm._v("Si se desactiva, la barra no tendrá botón de cierre y se mostrará siempre.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-frame__bar" }, [_c("i"), _c("i"), _c("i"), _c("span", { staticClass: "url" }, [_vm._v("app.tuempresa.com")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-skeleton", staticStyle: { "padding-top": "56px" } }, [_c("i"), _c("i"), _c("i"), _c("div", { staticClass: "blocks" }, [_c("i"), _c("i")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-card__title" }, [_c("h4", { staticClass: "m-0" }, [_vm._v("Notificación")]), _c("p", [_vm._v("Un aviso pequeño en una esquina. Es la opción menos invasiva: no bloquea el trabajo del usuario.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v(" Enlace de la notificación "), _c("em", [_vm._v("· opcional")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-frame__bar" }, [_c("i"), _c("i"), _c("i"), _c("span", { staticClass: "url" }, [_vm._v("app.tuempresa.com")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ads-skeleton" }, [_c("i"), _c("i"), _c("i"), _c("div", { staticClass: "blocks" }, [_c("i"), _c("i")])]);
}];
var __component__$E = /* @__PURE__ */ normalizeComponent(
  _sfc_main$E,
  _sfc_render$E,
  _sfc_staticRenderFns$E,
  false,
  null,
  "b65ed5e5",
  null,
  null
);
const SystemAdsConfiguration = __component__$E.exports;
const emailConfiguration_vue_vue_type_style_index_0_lang = "";
const PROVIDER_PRESETS = {
  gmail: {
    label: "Google / Gmail Workspace",
    sublabel: "smtp.gmail.com:587 (TLS)",
    mail_host: "smtp.gmail.com",
    mail_port: "587",
    mail_encryption: "tls",
    tip: "Gmail requiere una contraseña de aplicación de 16 caracteres generada desde su cuenta de Google (con verificación en 2 pasos activada). No use su contraseña normal.",
    linkText: "Generar contraseña de aplicación en Google",
    linkUrl: "https://myaccount.google.com/apppasswords",
    placeholderUsername: "usuario@gmail.com o usuario@tudominio.com"
  },
  outlook: {
    label: "Microsoft Outlook / Office 365",
    sublabel: "smtp.office365.com:587 (TLS)",
    mail_host: "smtp.office365.com",
    mail_port: "587",
    mail_encryption: "tls",
    tip: 'Microsoft Outlook / 365 requiere habilitar "SMTP autenticado" en el Centro de Administración de M365 o usar una contraseña de aplicación si tiene 2FA.',
    linkText: "Seguridad y contraseñas de cuenta Microsoft",
    linkUrl: "https://account.live.com/proofs/manage/additional",
    placeholderUsername: "usuario@outlook.com o usuario@tudominio.com"
  },
  yahoo: {
    label: "Yahoo Mail",
    sublabel: "smtp.mail.yahoo.com:465 (SSL)",
    mail_host: "smtp.mail.yahoo.com",
    mail_port: "465",
    mail_encryption: "ssl",
    tip: "Yahoo requiere generar una contraseña de aplicación de un solo uso desde la configuración de seguridad.",
    linkText: "Seguridad de cuenta Yahoo",
    linkUrl: "https://login.yahoo.com/account/security",
    placeholderUsername: "usuario@yahoo.com"
  },
  mailgun: {
    label: "Mailgun",
    sublabel: "smtp.mailgun.org:587 (TLS)",
    mail_host: "smtp.mailgun.org",
    mail_port: "587",
    mail_encryption: "tls",
    tip: "Utilice las credenciales SMTP asignadas a su dominio verificado en el panel de Mailgun (Domain > SMTP credentials).",
    linkText: "Panel de control de Mailgun",
    linkUrl: "https://app.mailgun.com/",
    placeholderUsername: "postmaster@mg.tudominio.com"
  },
  sendgrid: {
    label: "SendGrid",
    sublabel: "smtp.sendgrid.net:587 (TLS)",
    mail_host: "smtp.sendgrid.net",
    mail_port: "587",
    mail_encryption: "tls",
    defaultUsername: "apikey",
    tip: 'En SendGrid el usuario SMTP siempre es la palabra fija "apikey" y la contraseña es su clave API.',
    linkText: "Claves API en SendGrid",
    linkUrl: "https://app.sendgrid.com/settings/api_keys",
    placeholderUsername: "apikey"
  },
  cpanel_ssl: {
    label: "cPanel / Hosting Propio (SSL Seguro)",
    sublabel: "mail.tudominio.com:465 (SSL)",
    mail_host: "mail.tudominio.com",
    mail_port: "465",
    mail_encryption: "ssl",
    tip: 'cPanel (SSL Seguro): Reemplace "mail.tudominio.com" por el servidor de su hosting. Utilice su dirección de correo corporativo completa como usuario.',
    linkText: null,
    linkUrl: null,
    placeholderUsername: "facturacion@tudominio.com"
  },
  cpanel_tls: {
    label: "cPanel / Hosting Propio (TLS)",
    sublabel: "mail.tudominio.com:587 (TLS)",
    mail_host: "mail.tudominio.com",
    mail_port: "587",
    mail_encryption: "tls",
    tip: 'cPanel (STARTTLS): Reemplace "mail.tudominio.com" por el servidor de su hosting con puerto 587. El usuario debe ser su correo completo.',
    linkText: null,
    linkUrl: null,
    placeholderUsername: "facturacion@tudominio.com"
  },
  custom: {
    label: "Personalizado / Otro servidor SMTP",
    sublabel: "Configuración manual",
    mail_host: "",
    mail_port: "",
    mail_encryption: "tls",
    tip: "Servidor SMTP personalizado: Ingrese manualmente el host, puerto, encriptación y credenciales provistas por su proveedor.",
    linkText: null,
    linkUrl: null,
    placeholderUsername: "usuario@dominio.com"
  }
};
const _sfc_main$D = {
  props: ["configuration"],
  created() {
    this.initForm();
    this.buildConsultationIntegration();
  },
  data() {
    return {
      loading_submit: false,
      loading_test: false,
      resource: "configurations",
      errors: {},
      consultationUrl: "",
      consultationApiUrl: "",
      consultationEmbedCode: "",
      providerOptions: PROVIDER_PRESETS,
      form: {
        mail_provider: "",
        mail_host: "",
        mail_port: "",
        mail_username: "",
        mail_password: "",
        mail_encryption: ""
      }
    };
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
      var _a;
      return ((_a = this.selectedProviderInfo) == null ? void 0 : _a.mail_host) || "smtp.tudominio.com";
    },
    currentPlaceholderUsername() {
      var _a;
      return ((_a = this.selectedProviderInfo) == null ? void 0 : _a.placeholderUsername) || "Enter username / correo";
    }
  },
  methods: {
    initForm() {
      var _a, _b, _c, _d, _e;
      let provider = this.configuration && this.configuration.mail_provider ? this.configuration.mail_provider : "";
      if (!provider && this.configuration && this.configuration.mail_host) {
        const host = (this.configuration.mail_host || "").toLowerCase();
        if (host.includes("gmail.com")) {
          provider = "gmail";
        } else if (host.includes("office365.com") || host.includes("outlook.com")) {
          provider = "outlook";
        } else if (host.includes("yahoo.com")) {
          provider = "yahoo";
        } else if (host.includes("mailgun.org")) {
          provider = "mailgun";
        } else if (host.includes("sendgrid.net")) {
          provider = "sendgrid";
        } else if (host.startsWith("mail.") && (this.configuration.mail_port == "465" || this.configuration.mail_encryption === "ssl")) {
          provider = "cpanel_ssl";
        } else if (host.startsWith("mail.") && (this.configuration.mail_port == "587" || this.configuration.mail_encryption === "tls")) {
          provider = "cpanel_tls";
        } else {
          provider = "custom";
        }
      }
      this.form = {
        mail_provider: provider,
        mail_host: ((_a = this.configuration) == null ? void 0 : _a.mail_host) || "",
        mail_port: ((_b = this.configuration) == null ? void 0 : _b.mail_port) || "",
        mail_username: ((_c = this.configuration) == null ? void 0 : _c.mail_username) || "",
        mail_password: ((_d = this.configuration) == null ? void 0 : _d.mail_password) || "",
        mail_encryption: ((_e = this.configuration) == null ? void 0 : _e.mail_encryption) || ""
      };
    },
    onProviderChange(providerKey) {
      const preset = this.providerOptions[providerKey];
      if (!preset)
        return;
      if (providerKey !== "custom") {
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
        "<!-- Consulta de comprobantes — copie y pegue esta línea donde quiera mostrar el formulario -->",
        '<script src="' + origin + "/consultas/embed.js?tenant=" + slug + '"><\/script>'
      ].join("\n");
    },
    openLocalDocs() {
      globalThis.open("/docs/admin/panel-admin/configuracion/notificaciones#configuracion-de-correo-smtp", "_blank", "noopener");
    },
    copyConsultationCode(text) {
      if (navigator.clipboard && globalThis.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => this.$message.success("Código copiado al portapapeles")).catch(() => this.fallbackCopy(text));
      } else {
        this.fallbackCopy(text);
      }
    },
    fallbackCopy(text) {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        this.$message.success("Código copiado al portapapeles");
      } catch (error) {
        console.error(error);
        this.$message.error("No se pudo copiar automáticamente. Seleccione el texto manualmente.");
      }
      el.remove();
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`${this.resource}/emails`, this.form).then((response) => {
        if (response.data.success) {
          return this.$message.success("Configuración guardada correctamente");
        }
      }).catch((error) => {
        var _a, _b;
        this.errors = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.errors) || {};
        this.$message.error("Error al guardar la configuración");
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    testEmail() {
      this.loading_test = true;
      this.$http.post(`${this.resource}/emails/test`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message || "Error al enviar correo de prueba");
        }
      }).catch((error) => {
        var _a, _b;
        const message = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al enviar correo de prueba";
        this.$message.error(message);
      }).finally(() => {
        this.loading_test = false;
      });
    }
  }
};
var _sfc_render$D = function render38() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex justify-content-between align-items-center" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de correo")]), _c("div", { staticClass: "d-flex align-items-center" }, [_c("button", { staticClass: "btn btn-sm btn-outline-secondary mr-2", attrs: { "type": "button" }, on: { "click": _vm.openLocalDocs } }, [_vm._v(" Ver guía en Docs ")])])]), _c("form", { staticClass: "card-body px-3 py-3", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "email-provider-card mb-4 p-3 rounded border" }, [_c("div", { staticClass: "form-group mb-0" }, [_c("label", { staticClass: "control-label font-weight-bold d-flex justify-content-between align-items-center mb-1", attrs: { "for": "mail_provider" } }, [_c("span", [_vm._v("Email provider / Proveedor de correo")]), _vm.currentProviderBadge ? _c("span", { staticClass: "badge badge-info", staticStyle: { "font-size": "11px" } }, [_vm._v(" " + _vm._s(_vm.currentProviderBadge) + " ")]) : _vm._e()]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "id": "mail_provider", "placeholder": "Seleccione un proveedor para autocompletar..." }, on: { "change": _vm.onProviderChange }, model: { value: _vm.form.mail_provider, callback: function($$v) {
    _vm.$set(_vm.form, "mail_provider", $$v);
  }, expression: "form.mail_provider" } }, _vm._l(_vm.providerOptions, function(provider, key) {
    return _c("el-option", { key, attrs: { "label": provider.label, "value": key } }, [_c("span", { staticStyle: { "float": "left" } }, [_vm._v(_vm._s(provider.label))]), _c("span", { staticStyle: { "float": "right", "color": "#8492a6", "font-size": "12px", "margin-left": "15px" } }, [_vm._v(_vm._s(provider.sublabel))])]);
  }), 1)], 1), _vm.selectedProviderInfo ? _c("div", { staticClass: "provider-tip-container mt-2 pt-2 border-top" }, [_c("p", { staticClass: "provider-tip-text mb-1 text-muted", staticStyle: { "font-size": "12.5px", "line-height": "1.45" } }, [_c("i", { staticClass: "el-icon-info text-primary mr-1" }), _vm._v(" " + _vm._s(_vm.selectedProviderInfo.tip) + " ")]), _vm.selectedProviderInfo.linkUrl ? _c("div", { staticClass: "mt-1" }, [_c("a", { staticClass: "text-primary font-weight-semibold", staticStyle: { "font-size": "12px", "text-decoration": "underline" }, attrs: { "href": _vm.selectedProviderInfo.linkUrl, "target": "_blank", "rel": "noopener noreferrer" } }, [_c("i", { staticClass: "el-icon-link" }), _vm._v(" " + _vm._s(_vm.selectedProviderInfo.linkText) + " ")])]) : _vm._e()]) : _vm._e()]), _vm._m(0), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "mail_host" } }, [_vm._v("Dirección del host de correo (SMTP host)")]), _c("el-input", { attrs: { "id": "mail_host", "placeholder": _vm.currentPlaceholderHost }, model: { value: _vm.form.mail_host, callback: function($$v) {
    _vm.$set(_vm.form, "mail_host", $$v);
  }, expression: "form.mail_host" } })], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "mail_port" } }, [_vm._v("Puerto (Port)")]), _c("el-input", { attrs: { "id": "mail_port", "placeholder": "587" }, model: { value: _vm.form.mail_port, callback: function($$v) {
    _vm.$set(_vm.form, "mail_port", $$v);
  }, expression: "form.mail_port" } })], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "mail_encryption" } }, [_vm._v("Encriptación (Encryption)")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "id": "mail_encryption" }, model: { value: _vm.form.mail_encryption, callback: function($$v) {
    _vm.$set(_vm.form, "mail_encryption", $$v);
  }, expression: "form.mail_encryption" } }, [_c("el-option", { attrs: { "label": "TLS", "value": "tls" } }), _c("el-option", { attrs: { "label": "SSL", "value": "ssl" } }), _c("el-option", { attrs: { "label": "Ninguna", "value": "" } })], 1)], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "mail_username" } }, [_vm._v("Nombre de usuario (Username)")]), _c("el-input", { attrs: { "id": "mail_username", "placeholder": _vm.currentPlaceholderUsername }, model: { value: _vm.form.mail_username, callback: function($$v) {
    _vm.$set(_vm.form, "mail_username", $$v);
  }, expression: "form.mail_username" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "mail_password" } }, [_vm._v("Contraseña (Password)")]), _c("el-input", { attrs: { "id": "mail_password", "type": "password", "show-password": "", "placeholder": "Contraseña o contraseña de aplicación" }, model: { value: _vm.form.mail_password, callback: function($$v) {
    _vm.$set(_vm.form, "mail_password", $$v);
  }, expression: "form.mail_password" } })], 1)]), _c("div", { staticClass: "col-md-6 d-flex align-items-center mt-2" }, [_c("button", { staticClass: "btn btn-sm btn-outline-success", attrs: { "type": "button", "disabled": _vm.loading_submit || _vm.loading_test }, on: { "click": _vm.testEmail } }, [_c("i", { staticClass: "el-icon-message mr-1" }), _vm.loading_test ? _c("span", [_vm._v("Probando conexión...")]) : _c("span", [_vm._v("Hacer prueba de envío")])])]), _c("div", { staticClass: "col-md-6 text-right text-end mt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v(" Guardar configuración ")])], 1)])])]), _c("div", { staticClass: "card mt-3" }, [_vm._m(1), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "mb-4 pb-3 border-bottom" }, [_c("system-public-search-configuration", { attrs: { "load-url": "/configurations/public-search", "save-url": "/configurations/public-search" } })], 1), _c("p", { staticClass: "text-muted mb-3" }, [_vm._v(" Copia este script y pégalo en la web del cliente para mostrar el buscador de comprobantes. ")]), _c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "control-label", attrs: { "for": "consultation_embed_code" } }, [_vm._v("Script de integración")]), _c("div", { staticClass: "bg-dark text-light rounded p-3 position-relative border", staticStyle: { "border-color": "#111827 !important", "box-shadow": "0 6px 16px rgba(2,6,23,.24)" } }, [_c("pre", { staticClass: "mb-0 text-break", staticStyle: { "white-space": "pre-wrap", "word-break": "break-word", "font-size": "12px", "color": "#f8fafc" }, attrs: { "id": "consultation_embed_code" } }, [_vm._v(_vm._s(_vm.consultationEmbedCode))]), _c("el-button", { staticClass: "position-absolute", staticStyle: { "top": "10px", "right": "10px" }, attrs: { "size": "mini", "type": "primary", "icon": "el-icon-document-copy" }, on: { "click": function($event) {
    return _vm.copyConsultationCode(_vm.consultationEmbedCode);
  } } }, [_vm._v("Copiar")])], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Este es el código que el cliente debe pegar en su web para mostrar el buscador embebido. ")])]), _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-6 mb-3 mb-md-0" }, [_c("div", { staticClass: "form-group mb-0 position-relative" }, [_c("label", { staticClass: "control-label", attrs: { "for": "consultation_url" } }, [_vm._v("URL pública")]), _c("el-input", { staticClass: "url-input", attrs: { "id": "consultation_url", "readonly": "" }, model: { value: _vm.consultationUrl, callback: function($$v) {
    _vm.consultationUrl = $$v;
  }, expression: "consultationUrl" } }), _c("span", { staticClass: "url-copy-icon", on: { "click": function($event) {
    return _vm.copyConsultationCode(_vm.consultationUrl);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])]), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" URL por cliente (tenant): incluye el dominio del cliente en la ruta del widget. ")])], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-0 position-relative" }, [_c("label", { staticClass: "control-label", attrs: { "for": "consultation_api_url" } }, [_vm._v("API pública")]), _c("el-input", { staticClass: "url-input", attrs: { "id": "consultation_api_url", "readonly": "" }, model: { value: _vm.consultationApiUrl, callback: function($$v) {
    _vm.consultationApiUrl = $$v;
  }, expression: "consultationApiUrl" } }), _c("span", { staticClass: "url-copy-icon", on: { "click": function($event) {
    return _vm.copyConsultationCode(_vm.consultationApiUrl);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })])]), _vm._m(2)], 1)])]), _c("small", { staticClass: "text-muted d-block mt-3" }, [_vm._v(" El script detecta automáticamente el dominio principal y muestra el formulario dentro de un iframe. ")])])])]);
};
var _sfc_staticRenderFns$D = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "smtp-section-header mb-3 pb-1 border-bottom" }, [_c("h6", { staticClass: "text-uppercase font-weight-bold text-muted mb-0", staticStyle: { "letter-spacing": "0.5px", "font-size": "11.5px" } }, [_vm._v(" SENDING (SMTP) ")]), _c("small", { staticClass: "text-muted" }, [_vm._v("Servidor y cuenta utilizados para enviar correo electrónico.")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Buscador de documentos embebido")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Consumir con "), _c("strong", [_vm._v("POST")]), _vm._v(" enviando los datos en JSON. ")]);
}];
var __component__$D = /* @__PURE__ */ normalizeComponent(
  _sfc_main$D,
  _sfc_render$D,
  _sfc_staticRenderFns$D,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationEmail = __component__$D.exports;
const whatsAppNotifyConfiguration_vue_vue_type_style_index_0_scoped_1906bb2a_lang = "";
const POLL_INTERVAL_MS = 5e3;
const _sfc_main$C = {
  props: ["configuration"],
  data() {
    var _a, _b, _c, _d, _e, _f, _g;
    return {
      form: {
        instance: ((_a = this.configuration) == null ? void 0 : _a.notify_wa_instance) || null,
        connection_state: ((_b = this.configuration) == null ? void 0 : _b.notify_wa_connection_state) || "disconnected",
        connected_phone: ((_c = this.configuration) == null ? void 0 : _c.notify_wa_connected_phone) || null,
        profile_name: ((_d = this.configuration) == null ? void 0 : _d.notify_wa_profile_name) || null,
        enabled: ((_e = this.configuration) == null ? void 0 : _e.notify_wa_enabled) ?? false,
        api_token: ((_f = this.configuration) == null ? void 0 : _f.notify_wa_api_token) || null
      },
      instanceName: "",
      qrImage: null,
      reconnecting: false,
      lastState: ((_g = this.configuration) == null ? void 0 : _g.notify_wa_connection_state) || null,
      loading: false,
      loading_restart: false,
      loading_disconnect: false,
      loading_check: false,
      loading_renew: false,
      loading_regenerate: false,
      loading_send: false,
      tokenVisible: false,
      showExamples: false,
      activeExample: "text",
      sendDialogVisible: false,
      sendForm: {
        countryCode: "51",
        localNumber: "",
        message: "",
        file: null,
        filename: null
      },
      countryCodes: [
        { code: "51", flag: "🇵🇪", name: "Perú" },
        { code: "57", flag: "🇨🇴", name: "Colombia" },
        { code: "52", flag: "🇲🇽", name: "México" },
        { code: "56", flag: "🇨🇱", name: "Chile" },
        { code: "593", flag: "🇪🇨", name: "Ecuador" },
        { code: "591", flag: "🇧🇴", name: "Bolivia" },
        { code: "54", flag: "🇦🇷", name: "Argentina" },
        { code: "58", flag: "🇻🇪", name: "Venezuela" },
        { code: "507", flag: "🇵🇦", name: "Panamá" },
        { code: "595", flag: "🇵🇾", name: "Paraguay" },
        { code: "598", flag: "🇺🇾", name: "Uruguay" },
        { code: "506", flag: "🇨🇷", name: "Costa Rica" },
        { code: "1", flag: "🇩🇴", name: "Rep. Dominicana" },
        { code: "34", flag: "🇪🇸", name: "España" }
      ],
      pollTimer: null
    };
  },
  computed: {
    step() {
      if (!this.form.instance)
        return "input";
      if (this.form.connection_state === "open")
        return "connected";
      if (this.reconnecting)
        return "qr";
      return "disconnected";
    },
    canStart() {
      return /^[A-Za-z0-9_\-]{3,40}$/.test(this.instanceName);
    },
    connectedPhoneFormatted() {
      return this.form.connected_phone ? `+${this.form.connected_phone}` : "—";
    },
    apiBaseUrl() {
      return window.location.origin;
    },
    maskedApiToken() {
      const t = this.form.api_token;
      if (!t)
        return "<token>";
      if (this.tokenVisible)
        return t;
      if (t.length <= 8)
        return "•".repeat(t.length);
      return t.slice(0, 4) + "•".repeat(Math.max(t.length - 8, 4)) + t.slice(-4);
    },
    textExample() {
      return {
        url: `${this.apiBaseUrl}/api/whatsapp-notify/text`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.maskedApiToken}`
        },
        body: {
          number: "51999999999",
          message: "Hola, este es un mensaje de prueba"
        },
        response: {
          success: true,
          data: {
            key: { remoteJid: "51999999999@s.whatsapp.net", fromMe: true, id: "3EB0C767D26A1D712F1A" },
            message: { conversation: "Hola, este es un mensaje de prueba" },
            messageTimestamp: "1733950893",
            status: "PENDING"
          }
        }
      };
    },
    mediaExample() {
      return {
        url: `${this.apiBaseUrl}/api/whatsapp-notify/media`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.maskedApiToken}`
        },
        body: {
          number: "51999999999",
          media: "https://midominio.com/imagenes/promo.jpg",
          media_type: "image",
          caption: "Mira nuestra promoción de este mes"
        },
        response: {
          success: true,
          data: {
            key: { remoteJid: "51999999999@s.whatsapp.net", fromMe: true, id: "3EB0C767D26A1D712F1B" },
            messageTimestamp: "1733950893",
            status: "PENDING"
          }
        }
      };
    },
    pdfExample() {
      return {
        url: `${this.apiBaseUrl}/api/whatsapp-notify/pdf`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.maskedApiToken}`
        },
        body: {
          number: "51999999999",
          file: "JVBERi0xLjQKJcOkw7zDtsO...(base64 del PDF)",
          filename: "factura-001.pdf",
          message: "Aquí tienes tu comprobante"
        },
        response: {
          success: true,
          data: {
            key: { remoteJid: "51999999999@s.whatsapp.net", fromMe: true, id: "3EB0C767D26A1D712F1C" },
            messageTimestamp: "1733950893",
            status: "PENDING"
          }
        }
      };
    },
    currentExample() {
      if (this.activeExample === "media")
        return this.mediaExample;
      if (this.activeExample === "pdf")
        return this.pdfExample;
      return this.textExample;
    },
    canSendMessage() {
      const validNumber = /^\d{6,13}$/.test(this.sendForm.localNumber);
      const hasContent = !!this.sendForm.message.trim() || !!this.sendForm.file;
      return validNumber && hasContent;
    }
  },
  mounted() {
    if (this.step === "qr") {
      this.refreshQr();
      this.startPolling();
    } else if (this.step === "connected") {
      this.checkState();
      this.startPolling(15e3);
    }
  },
  beforeDestroy() {
    this.stopPolling();
  },
  methods: {
    async onToggleEnabled(value) {
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/toggle-enabled", { enabled: value });
        this.form.enabled = data.enabled;
        this.$message({ message: data.message, type: data.enabled ? "success" : "warning" });
      } catch (e) {
        this.form.enabled = !value;
        this.$message({ message: "No se pudo cambiar el estado", type: "error" });
      }
    },
    async startConnection() {
      this.loading = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/connect", {
          instance_name: this.instanceName
        });
        if (data.success) {
          this.form.instance = data.instance_name;
          this.form.connection_state = "connecting";
          this.form.enabled = true;
          this.reconnecting = true;
          await this.$nextTick();
          this.refreshQr();
          this.startPolling();
        } else {
          this.$message({ message: data.message || "No se pudo iniciar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al iniciar la conexión", type: "error" });
      } finally {
        this.loading = false;
      }
    },
    async refreshQr(attempts = 4) {
      this.loading = true;
      try {
        for (let i = 0; i < attempts; i++) {
          const { data } = await this.$http.get("/configurations/whatsapp-notify/qr");
          if (data.success && data.qr) {
            this.qrImage = data.qr;
            return;
          }
          if (i < attempts - 1) {
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
        this.$message({ message: 'Evolution no devolvió un QR todavía. Pulsa "Refrescar QR" en unos segundos.', type: "warning" });
      } catch (e) {
        this.$message({ message: "Error al refrescar QR", type: "error" });
      } finally {
        this.loading = false;
      }
    },
    startPolling(interval) {
      this.stopPolling();
      this.pollTimer = setInterval(() => this.checkState(), interval || POLL_INTERVAL_MS);
    },
    stopPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
    },
    async checkState() {
      try {
        const { data } = await this.$http.get("/configurations/whatsapp-notify/state");
        if (!data.success)
          return;
        this.lastState = data.state;
        if (data.connected_phone)
          this.form.connected_phone = data.connected_phone;
        if (data.profile_name)
          this.form.profile_name = data.profile_name;
        if (data.api_token)
          this.form.api_token = data.api_token;
        if (data.connected && this.form.connection_state !== "open") {
          this.form.connection_state = "open";
          this.reconnecting = false;
          this.qrImage = null;
          this.stopPolling();
          this.startPolling(15e3);
          this.$message({ message: "WhatsApp conectado correctamente", type: "success" });
        } else if (!data.connected && this.form.connection_state === "open") {
          this.form.connection_state = data.state || "close";
        }
      } catch (e) {
      }
    },
    async startReconnect() {
      this.reconnecting = true;
      this.qrImage = null;
      await this.$nextTick();
      await this.refreshQr();
      this.startPolling();
    },
    cancelReconnect() {
      this.reconnecting = false;
      this.qrImage = null;
      this.stopPolling();
    },
    async checkStateManual() {
      this.loading_check = true;
      try {
        const { data } = await this.$http.get("/configurations/whatsapp-notify/state");
        if (data.success) {
          this.lastState = data.state;
          if (data.connected_phone)
            this.form.connected_phone = data.connected_phone;
          if (data.profile_name)
            this.form.profile_name = data.profile_name;
          if (data.api_token)
            this.form.api_token = data.api_token;
          this.$message({
            message: data.connected ? `Conectado (${data.state})` : `Estado: ${data.state}`,
            type: data.connected ? "success" : "warning"
          });
        } else {
          this.$message({ message: data.message || "No se pudo consultar estado", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al consultar estado", type: "error" });
      } finally {
        this.loading_check = false;
      }
    },
    confirmRenew() {
      this.$confirm(
        "Renovar la instancia elimina la actual y crea una nueva con el mismo nombre. Tendrás que volver a escanear el QR. ¿Continuar?",
        "Renovar instancia",
        { confirmButtonText: "Sí, renovar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.renew()).catch(() => {
      });
    },
    async renew() {
      this.loading_renew = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/renew");
        if (data.success) {
          this.form.connection_state = "connecting";
          this.form.connected_phone = null;
          this.form.profile_name = null;
          this.qrImage = null;
          this.lastState = "connecting";
          this.reconnecting = true;
          this.$message({ message: data.message, type: "success" });
          await this.$nextTick();
          this.refreshQr();
          this.startPolling();
        } else {
          this.$message({ message: data.message || "No se pudo renovar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al renovar instancia", type: "error" });
      } finally {
        this.loading_renew = false;
      }
    },
    async restart() {
      this.loading_restart = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/restart");
        this.$message({
          message: data.message || "Reinicio solicitado",
          type: data.success ? "success" : "warning"
        });
      } catch (e) {
        this.$message({ message: "Error al reiniciar", type: "error" });
      } finally {
        this.loading_restart = false;
      }
    },
    confirmDisconnect() {
      this.$confirm(
        "Esto desconectará el número actual y eliminará la instancia en Evolution. Tendrás que escanear un nuevo QR para reconectar. ¿Continuar?",
        "Desconectar",
        { confirmButtonText: "Sí, desconectar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.disconnect()).catch(() => {
      });
    },
    async disconnect() {
      this.loading_disconnect = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/disconnect");
        if (data.success) {
          this.form.instance = null;
          this.form.connection_state = "disconnected";
          this.form.connected_phone = null;
          this.form.profile_name = null;
          this.form.enabled = false;
          this.instanceName = "";
          this.qrImage = null;
          this.lastState = null;
          this.stopPolling();
          this.$message({ message: data.message, type: "success" });
        } else {
          this.$message({ message: data.message || "No se pudo desconectar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al desconectar", type: "error" });
      } finally {
        this.loading_disconnect = false;
      }
    },
    prettyJson(obj) {
      return JSON.stringify(obj, null, 2);
    },
    async copyText(text) {
      if (!text)
        return;
      try {
        await navigator.clipboard.writeText(text);
        this.$message({ message: "Copiado al portapapeles", type: "success" });
      } catch (e) {
        this.$message({ message: "No se pudo copiar", type: "error" });
      }
    },
    confirmRegenerateToken() {
      this.$confirm(
        "El token actual dejará de funcionar de inmediato. Cualquier servicio externo que lo use deberá actualizarlo. ¿Continuar?",
        "Regenerar token",
        { confirmButtonText: "Sí, regenerar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.regenerateToken()).catch(() => {
      });
    },
    async regenerateToken() {
      this.loading_regenerate = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/regenerate-token");
        if (data.success) {
          this.form.api_token = data.api_token;
          this.tokenVisible = true;
          this.$message({ message: data.message, type: "success" });
        } else {
          this.$message({ message: data.message || "No se pudo regenerar el token", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al regenerar el token", type: "error" });
      } finally {
        this.loading_regenerate = false;
      }
    },
    openSendDialog() {
      this.resetSendForm();
      this.sendDialogVisible = true;
    },
    resetSendForm() {
      var _a;
      this.sendForm = {
        countryCode: ((_a = this.sendForm) == null ? void 0 : _a.countryCode) || "51",
        localNumber: "",
        message: "",
        file: null,
        filename: null
      };
      if (this.$refs.pdfInput)
        this.$refs.pdfInput.value = "";
    },
    onPdfSelected(event) {
      const file = event.target.files[0];
      if (!file)
        return;
      if (file.type !== "application/pdf") {
        this.$message({ message: "Solo se permiten archivos PDF.", type: "error" });
        event.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        this.sendForm.file = reader.result.split(",")[1];
        this.sendForm.filename = file.name;
      };
      reader.onerror = () => {
        this.$message({ message: "No se pudo leer el archivo.", type: "error" });
      };
      reader.readAsDataURL(file);
    },
    removePdf() {
      this.sendForm.file = null;
      this.sendForm.filename = null;
      if (this.$refs.pdfInput)
        this.$refs.pdfInput.value = "";
    },
    async sendMessage() {
      this.loading_send = true;
      try {
        const { data } = await this.$http.post("/configurations/whatsapp-notify/send", {
          number: `${this.sendForm.countryCode}${this.sendForm.localNumber}`,
          message: this.sendForm.message.trim() || null,
          file: this.sendForm.file,
          filename: this.sendForm.filename
        });
        if (data.success) {
          this.$message({ message: data.message, type: "success" });
          this.sendDialogVisible = false;
        } else {
          this.$message({ message: data.message || "No se pudo enviar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al enviar el mensaje", type: "error" });
      } finally {
        this.loading_send = false;
      }
    }
  }
};
var _sfc_render$C = function render39() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_vm._m(1), _vm.step === "input" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-7 form-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la instancia")]), _c("el-input", { attrs: { "placeholder": "ej. superadmin-notificaciones" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.startConnection.apply(null, arguments);
  } }, model: { value: _vm.instanceName, callback: function($$v) {
    _vm.instanceName = $$v;
  }, expression: "instanceName" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("3 a 40 caracteres. Sin espacios ni símbolos especiales.")])], 1), _c("div", { staticClass: "col-md-5 d-flex align-items-center" }, [_c("el-button", { attrs: { "loading": _vm.loading, "disabled": !_vm.canStart, "type": "primary" }, on: { "click": _vm.startConnection } }, [_vm._v(" Conectar ")])], 1)]) : _vm.step === "disconnected" ? _c("div", [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "warning", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("Instancia desconectada")]), _vm._v(" Tu instancia "), _c("strong", [_vm._v(_vm._s(_vm.form.instance))]), _vm._v(" está en estado "), _c("code", [_vm._v(_vm._s(_vm.lastState || "desconocido"))]), _vm._v(". Vuelve a escanear el QR para reconectar, o renueva la instancia si reconectar no funciona. ")]), _c("div", { staticClass: "action-row" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading, "icon": "el-icon-link" }, on: { "click": _vm.startReconnect } }, [_vm._v(" Reconectar ")]), _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" Desconectar ")])], 1)], 1) : _vm.step === "qr" ? _c("div", { staticClass: "text-center" }, [_vm._m(2), _vm.qrImage ? _c("div", { staticClass: "my-3" }, [_c("img", { staticStyle: { "max-width": "280px", "border": "1px solid #eee", "padding": "8px", "background": "white" }, attrs: { "src": _vm.qrImage, "alt": "QR de WhatsApp" } })]) : _c("div", { staticClass: "my-3 py-4 text-muted" }, [_vm._v("Generando código QR…")]), _c("p", { staticClass: "text-muted small" }, [_vm._v("Esperando escaneo… "), _vm.lastState ? _c("span", [_vm._v("(" + _vm._s(_vm.lastState) + ")")]) : _vm._e()]), _c("div", [_c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.cancelReconnect } }, [_vm._v("Volver")]), _c("el-button", { attrs: { "size": "small", "loading": _vm.loading, "icon": "el-icon-refresh" }, on: { "click": _vm.refreshQr } }, [_vm._v(" Refrescar QR ")])], 1)]) : _vm.step === "connected" ? _c("div", [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "success", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("WhatsApp conectado correctamente")])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "field-box" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número conectado")]), _c("div", { staticClass: "metric-value" }, [_vm._v(_vm._s(_vm.connectedPhoneFormatted))])])]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "field-box" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("div", [_c("el-tag", { attrs: { "type": _vm.lastState === "open" ? "success" : "warning", "size": "medium" } }, [_vm._v(" " + _vm._s(_vm.lastState || "desconocido") + " ")])], 1)])])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("label", { staticClass: "control-label me-3 mb-0" }, [_vm._v("Usar este número para notificaciones")]), _c("el-switch", { on: { "change": _vm.onToggleEnabled }, model: { value: _vm.form.enabled, callback: function($$v) {
    _vm.$set(_vm.form, "enabled", $$v);
  }, expression: "form.enabled" } })], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Si lo desactivas, las notificaciones se enviarán solo por email hasta que lo vuelvas a activar. ")])])]), _c("div", { staticClass: "action-row mt-3" }, [_c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-position" }, on: { "click": _vm.openSendDialog } }, [_vm._v(" Enviar mensaje ")]), _c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), _c("el-button", { attrs: { "size": "small", "loading": _vm.loading_restart, "icon": "el-icon-refresh" }, on: { "click": _vm.restart } }, [_vm._v(" Reiniciar conexión ")]), _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" Desconectar ")])], 1), _c("el-dialog", { attrs: { "title": "Enviar mensaje", "visible": _vm.sendDialogVisible, "width": "480px" }, on: { "update:visible": function($event) {
    _vm.sendDialogVisible = $event;
  }, "close": _vm.resetSendForm } }, [_c("div", { staticClass: "form-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de destino")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-select", { staticClass: "phone-country-select", model: { value: _vm.sendForm.countryCode, callback: function($$v) {
    _vm.$set(_vm.sendForm, "countryCode", $$v);
  }, expression: "sendForm.countryCode" } }, _vm._l(_vm.countryCodes, function(c) {
    return _c("el-option", { key: c.code, attrs: { "value": c.code, "label": `${c.flag} +${c.code}` } });
  }), 1), _c("el-input", { attrs: { "placeholder": "987654321" }, on: { "input": function($event) {
    _vm.sendForm.localNumber = _vm.sendForm.localNumber.replace(/\D/g, "");
  } }, model: { value: _vm.sendForm.localNumber, callback: function($$v) {
    _vm.$set(_vm.sendForm, "localNumber", $$v);
  }, expression: "sendForm.localNumber" } })], 1)]), _c("div", { staticClass: "form-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Mensaje")]), _c("el-input", { attrs: { "type": "textarea", "rows": 4, "placeholder": "Escribe el mensaje (opcional si adjuntas un PDF)" }, model: { value: _vm.sendForm.message, callback: function($$v) {
    _vm.$set(_vm.sendForm, "message", $$v);
  }, expression: "sendForm.message" } })], 1), _c("div", { staticClass: "form-field" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Adjuntar PDF (opcional)")]), !_vm.sendForm.file ? _c("div", { staticClass: "pdf-upload" }, [_c("input", { ref: "pdfInput", attrs: { "type": "file", "accept": "application/pdf" }, on: { "change": _vm.onPdfSelected } })]) : _c("div", { staticClass: "pdf-selected" }, [_c("i", { staticClass: "el-icon-document" }), _c("span", [_vm._v(_vm._s(_vm.sendForm.filename))]), _c("el-button", { attrs: { "type": "text", "icon": "el-icon-close" }, on: { "click": _vm.removePdf } })], 1)]), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.sendDialogVisible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_send, "disabled": !_vm.canSendMessage }, on: { "click": _vm.sendMessage } }, [_vm._v(" Enviar ")])], 1)]), _c("hr", { staticClass: "my-4" }), _c("h4", { staticClass: "mb-2" }, [_vm._v("API para servicios externos")]), _vm._m(3), _c("div", { staticClass: "form-field mb-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de API")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-input", { attrs: { "value": _vm.form.api_token, "type": _vm.tokenVisible ? "text" : "password", "readonly": "" } }, [_c("template", { slot: "suffix" }, [_c("i", { staticClass: "el-icon-view", staticStyle: { "cursor": "pointer", "padding": "0 8px" }, on: { "click": function($event) {
    _vm.tokenVisible = !_vm.tokenVisible;
  } } })])], 2), _c("el-button", { attrs: { "icon": "el-icon-document-copy" }, on: { "click": function($event) {
    return _vm.copyText(_vm.form.api_token);
  } } }), _c("el-button", { attrs: { "type": "warning", "plain": "", "loading": _vm.loading_regenerate }, on: { "click": _vm.confirmRegenerateToken } }, [_vm._v(" Regenerar ")])], 1)]), _c("div", { staticClass: "examples-toggle", on: { "click": function($event) {
    _vm.showExamples = !_vm.showExamples;
  } } }, [_c("i", { class: _vm.showExamples ? "el-icon-arrow-down" : "el-icon-arrow-right" }), _vm._v(" Ejemplos de payload ")]), _vm.showExamples ? _c("div", { staticClass: "examples-panel" }, [_c("el-tabs", { model: { value: _vm.activeExample, callback: function($$v) {
    _vm.activeExample = $$v;
  }, expression: "activeExample" } }, [_c("el-tab-pane", { attrs: { "label": "Enviar texto", "name": "text" } }), _c("el-tab-pane", { attrs: { "label": "Enviar media", "name": "media" } }), _c("el-tab-pane", { attrs: { "label": "Enviar PDF", "name": "pdf" } })], 1), _c("div", { staticClass: "code-block-group" }, [_c("div", { staticClass: "code-block" }, [_c("div", { staticClass: "code-block-label" }, [_c("span", [_vm._v("URL")]), _c("i", { staticClass: "el-icon-document-copy copy-icon", on: { "click": function($event) {
    return _vm.copyText(_vm.currentExample.url);
  } } })]), _c("pre", [_vm._v(_vm._s(_vm.currentExample.url))])]), _c("div", { staticClass: "code-block" }, [_vm._m(4), _c("pre", [_vm._v(_vm._s(_vm.currentExample.method))])]), _c("div", { staticClass: "code-block" }, [_vm._m(5), _c("pre", [_vm._v(_vm._s(_vm.prettyJson(_vm.currentExample.headers)))])]), _c("div", { staticClass: "code-block" }, [_c("div", { staticClass: "code-block-label" }, [_c("span", [_vm._v("Body")]), _c("i", { staticClass: "el-icon-document-copy copy-icon", on: { "click": function($event) {
    _vm.copyText(_vm.prettyJson(_vm.currentExample.body));
  } } })]), _c("pre", [_vm._v(_vm._s(_vm.prettyJson(_vm.currentExample.body)))])]), _c("div", { staticClass: "code-block" }, [_vm._m(6), _c("pre", [_vm._v(_vm._s(_vm.prettyJson(_vm.currentExample.response)))])])])], 1) : _vm._e()], 1) : _vm._e()])]);
};
var _sfc_staticRenderFns$C = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Número de WhatsApp (notificaciones)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", { staticClass: "text-muted d-block mb-3" }, [_vm._v(" Conecta un número de WhatsApp para el superadmin escaneando un código QR. Se usa únicamente para "), _c("strong", [_vm._v("enviar")]), _vm._v(" notificaciones (recordatorios de pago a los tenants) — no responde mensajes. ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted" }, [_vm._v(" Escanea el código QR desde WhatsApp: "), _c("strong", [_vm._v("Dispositivos vinculados → Vincular un dispositivo")]), _vm._v(". ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("small", { staticClass: "text-muted d-block mb-3" }, [_vm._v(" Cualquier servicio externo puede mandar mensajes por este número autenticándose con el token de abajo (header "), _c("code", [_vm._v("Authorization: Bearer <token>")]), _vm._v("). ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "code-block-label" }, [_c("span", [_vm._v("Method")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "code-block-label" }, [_c("span", [_vm._v("Headers")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "code-block-label" }, [_c("span", [_vm._v("Response")])]);
}];
var __component__$C = /* @__PURE__ */ normalizeComponent(
  _sfc_main$C,
  _sfc_render$C,
  _sfc_staticRenderFns$C,
  false,
  null,
  "1906bb2a",
  null,
  null
);
const SystemWhatsAppNotifyConfiguration = __component__$C.exports;
const public_search_background_vue_vue_type_style_index_0_scoped_334103b3_lang = "";
const _sfc_main$B = {
  props: {
    loadUrl: {
      type: String,
      required: true
    },
    saveUrl: {
      type: String,
      required: true
    },
    scopeLabel: {
      type: String,
      default: "Buscador de comprobantes"
    }
  },
  data() {
    return {
      loading: false,
      enabled: false,
      suggestedColors: ["#f0f2f7", "#e9f5ff", "#fef3e8", "#f3f7ec", "#f4ecff", "#ffeef1", "#f8fafc", "#edf2ff"],
      previewUrl: "",
      fileToUpload: null,
      removeCurrentImage: false,
      statusMessage: "",
      statusClass: "",
      form: {
        background_color: "#e4e8f0",
        background_image_url: null
      }
    };
  },
  async mounted() {
    await this.loadBackground();
  },
  methods: {
    askConfirmation(message, title = "Confirmar acción", confirmText = "Sí, continuar") {
      return this.$confirm(message, title, {
        confirmButtonText: confirmText,
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => true).catch(() => false);
    },
    async confirmSaveBackground() {
      const confirmed = await this.askConfirmation(
        "Se guardarán los cambios de personalización del buscador. ¿Deseas continuar?",
        "Guardar cambios",
        "Sí, guardar"
      );
      if (!confirmed) {
        return;
      }
      await this.saveBackground();
    },
    async confirmRemoveImage() {
      const confirmed = await this.askConfirmation(
        "Se eliminará la imagen de fondo actual. ¿Deseas continuar?",
        "Quitar imagen",
        "Sí, quitar"
      );
      if (!confirmed) {
        return;
      }
      await this.removeImage();
    },
    async confirmResetToDefault() {
      const confirmed = await this.askConfirmation(
        "Esta acción restablecerá color e imagen del buscador a valores predeterminados. ¿Deseas continuar?",
        "Restablecer personalización",
        "Sí, restablecer"
      );
      if (!confirmed) {
        return;
      }
      await this.resetToDefault();
    },
    normalizeHexColor(value) {
      if (!value || typeof value !== "string") {
        return "";
      }
      const color = value.trim();
      const hexMatch = color.match(/^#([0-9a-fA-F]{6})$/);
      if (hexMatch) {
        return `#${hexMatch[1].toLowerCase()}`;
      }
      const shortHexMatch = color.match(/^#([0-9a-fA-F]{3})$/);
      if (shortHexMatch) {
        const expanded = shortHexMatch[1].split("").map((char) => `${char}${char}`).join("");
        return `#${expanded.toLowerCase()}`;
      }
      const rgbMatch = color.match(/^rgba?\(([^)]+)\)$/i);
      if (!rgbMatch) {
        return "";
      }
      const parts = rgbMatch[1].split(",").map((part) => part.trim());
      if (parts.length < 3) {
        return "";
      }
      const [r, g, b] = parts.slice(0, 3).map(Number);
      if ([r, g, b].some((part) => Number.isNaN(part))) {
        return "";
      }
      const toHex = (num) => Math.max(0, Math.min(255, num)).toString(16).padStart(2, "0");
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    },
    setStatus(message, type = "") {
      this.statusMessage = message;
      this.statusClass = type;
    },
    async loadBackground() {
      try {
        const response = await this.$http.get(this.loadUrl);
        const data = response.data || {};
        const normalizedColor = this.normalizeHexColor(data.background_color || "");
        this.form.background_color = normalizedColor || "#e4e8f0";
        this.form.background_image_url = data.background_image_url || null;
        this.previewUrl = this.form.background_image_url || "";
        this.enabled = !!(normalizedColor || data.background_image_url);
      } catch (error) {
        console.error(error);
        this.setStatus("No se pudo cargar la configuración actual.", "text-danger");
      }
    },
    async onToggleEnabled(nextValue) {
      if (nextValue) {
        return;
      }
      const confirmed = await this.askConfirmation(
        "Al desactivar la personalización se eliminarán el color y la imagen configurados. ¿Deseas continuar?",
        "Desactivar personalización",
        "Sí, desactivar"
      );
      if (!confirmed) {
        this.enabled = true;
        this.setStatus("La personalización se mantiene activa.", "text-info");
        return;
      }
      await this.resetToDefault(false);
      this.setStatus("Personalización desactivada y restablecida.", "text-success");
    },
    selectSuggestedColor(color) {
      this.form.background_color = this.normalizeHexColor(color) || "#e4e8f0";
      this.enabled = true;
      this.setStatus("Color sugerido seleccionado. Presiona Guardar para aplicar.", "text-info");
    },
    onColorPicking(color) {
      const normalized = this.normalizeHexColor(color || "");
      if (!normalized) {
        return;
      }
      this.form.background_color = normalized;
      this.enabled = true;
      this.setStatus("Color seleccionado. Presiona Guardar para aplicar.", "text-info");
    },
    onColorConfirmed(color) {
      const normalized = this.normalizeHexColor(color || this.form.background_color || "");
      if (!normalized) {
        return;
      }
      this.form.background_color = normalized;
      this.enabled = true;
      this.setStatus("Color actualizado. Presiona Guardar para aplicar.", "text-info");
    },
    onImageChange(event) {
      const file = event.target.files && event.target.files[0] ? event.target.files[0] : null;
      if (!file) {
        return;
      }
      this.fileToUpload = file;
      this.removeCurrentImage = false;
      this.previewUrl = URL.createObjectURL(file);
      this.enabled = true;
      this.setStatus("Imagen seleccionada. Presiona Guardar para aplicar.", "text-info");
    },
    async saveBackground() {
      this.loading = true;
      const normalizedColor = this.enabled ? this.normalizeHexColor(this.form.background_color || "") || "#e4e8f0" : "";
      this.form.background_color = normalizedColor || "#e4e8f0";
      try {
        let response;
        if (this.fileToUpload || this.removeCurrentImage) {
          const payload = new FormData();
          payload.append("background_color", normalizedColor);
          if (this.fileToUpload) {
            payload.append("background_image", this.fileToUpload);
          }
          if (this.removeCurrentImage) {
            payload.append("remove_background_image", "1");
          }
          response = await this.$http.post(this.saveUrl, payload);
        } else {
          response = await this.$http.post(this.saveUrl, {
            background_color: normalizedColor || null
          });
        }
        const data = response.data || {};
        this.form.background_color = this.normalizeHexColor(data.background_color || this.form.background_color) || "#e4e8f0";
        this.form.background_image_url = data.background_image_url || null;
        this.previewUrl = this.form.background_image_url || "";
        this.fileToUpload = null;
        this.removeCurrentImage = false;
        this.setStatus("Configuración guardada correctamente.", "text-success");
      } catch (error) {
        console.error(error);
        this.setStatus("No se pudo guardar la configuración.", "text-danger");
      } finally {
        this.loading = false;
        if (this.$refs.imageInput) {
          this.$refs.imageInput.value = "";
        }
      }
    },
    async removeImage() {
      this.removeCurrentImage = true;
      this.fileToUpload = null;
      this.previewUrl = "";
      this.form.background_image_url = null;
      await this.saveBackground();
    },
    async resetToDefault(showMessage = true) {
      this.form.background_color = "#e4e8f0";
      this.previewUrl = "";
      this.form.background_image_url = null;
      this.fileToUpload = null;
      this.removeCurrentImage = true;
      if (showMessage) {
        this.setStatus("Configuración preparada para restablecer.", "text-info");
      }
      await this.saveBackground();
    }
  }
};
var _sfc_render$B = function render40() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card mb-0 public-search-background-card" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex align-items-center justify-content-between" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Personalizar")]), _c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.onToggleEnabled }, model: { value: _vm.enabled, callback: function($$v) {
    _vm.enabled = $$v;
  }, expression: "enabled" } })], 1), _vm.enabled ? _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "mb-4" }, [_c("div", { staticClass: "control-label mb-2" }, [_vm._v("Color de fondo")]), _c("div", { staticClass: "suggested-colors-grid mb-3" }, _vm._l(_vm.suggestedColors, function(color) {
    return _c("button", { key: color, staticClass: "suggested-color-btn", class: { active: _vm.form.background_color === color }, style: { backgroundColor: color }, attrs: { "type": "button", "aria-label": "Seleccionar color " + color }, on: { "click": function($event) {
      return _vm.selectSuggestedColor(color);
    } } });
  }), 0), _c("div", { staticClass: "row align-items-center g-3" }, [_c("div", { staticClass: "col-12 col-md-7" }, [_c("el-color-picker", { staticClass: "w-100", attrs: { "value": _vm.form.background_color }, on: { "active-change": _vm.onColorPicking, "change": _vm.onColorConfirmed } })], 1), _vm._m(0)])]), _c("div", { staticClass: "mb-4 pt-1" }, [_c("div", { staticClass: "row g-3 align-items-stretch public-search-media-row" }, [_c("div", { staticClass: "col-12 col-md-4 col-lg-3" }, [_c("div", { staticClass: "control-label mb-2" }, [_vm._v("Imagen de fondo")]), _c("label", { staticClass: "public-search-file-square mb-0" }, [_c("input", { ref: "imageInput", staticClass: "public-search-file-input", attrs: { "type": "file", "accept": "image/png,image/jpeg,image/webp" }, on: { "change": _vm.onImageChange } }), _c("span", { staticClass: "public-search-file-title" }, [_vm._v("Seleccionar archivo")]), _c("small", { staticClass: "public-search-file-hint" }, [_vm._v(_vm._s(_vm.fileToUpload ? _vm.fileToUpload.name : "PNG, JPG o WEBP"))])])]), _c("div", { staticClass: "col-12 col-md-8 col-lg-9" }, [_c("div", { staticClass: "control-label mb-2" }, [_vm._v("Vista previa")]), _c("div", { staticClass: "public-search-background-preview" }, [_vm.previewUrl ? _c("img", { attrs: { "src": _vm.previewUrl, "alt": "Vista previa del fondo" } }) : _c("span", [_vm._v("Sin imagen seleccionada")])])])]), _c("small", { staticClass: "form-control-feedback text-muted d-block mt-2" }, [_vm._v("Máximo 4 MB.")])]), _c("div", { staticClass: "public-search-background-actions-row" }, [_c("div", { staticClass: "control-label d-block mb-2" }, [_vm._v("Acciones")]), _c("div", { staticClass: "row g-2" }, [_c("div", { staticClass: "col-12 col-md-4" }, [_c("el-button", { staticClass: "w-100", attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.confirmSaveBackground } }, [_vm._v("Guardar")])], 1), _c("div", { staticClass: "col-12 col-md-4" }, [_c("el-button", { staticClass: "w-100", attrs: { "disabled": _vm.loading || !_vm.form.background_image_url }, on: { "click": _vm.confirmRemoveImage } }, [_vm._v("Quitar imagen")])], 1), _c("div", { staticClass: "col-12 col-md-4" }, [_c("el-button", { staticClass: "w-100", attrs: { "disabled": _vm.loading }, on: { "click": _vm.confirmResetToDefault } }, [_vm._v("Restablecer")])], 1)]), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Los cambios se aplican a este buscador embebido. ")])]), _c("small", { staticClass: "form-control-feedback d-block", class: _vm.statusClass }, [_vm._v(_vm._s(_vm.statusMessage))])]) : _c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "mb-0 text-muted" }, [_vm._v("Activa esta opción para configurar el fondo del buscador embebido.")])])]);
};
var _sfc_staticRenderFns$B = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-12 col-md-5" }, [_c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Puedes elegir un color sugerido o ajustar uno personalizado. ")])]);
}];
var __component__$B = /* @__PURE__ */ normalizeComponent(
  _sfc_main$B,
  _sfc_render$B,
  _sfc_staticRenderFns$B,
  false,
  null,
  "334103b3",
  null,
  null
);
const PublicSearchBackgroundConfiguration = __component__$B.exports;
const _sfc_main$A = {
  mixins: [searchDebounce],
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "reports/report-login-lockout",
      errors: {},
      form: {},
      showTable: false,
      search: {
        column: null,
        value: null,
        record_id: null,
        system_activity_log_type_id: "login_lockout"
      },
      columns: [],
      records: [],
      pagination: {}
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
  },
  methods: {
    clickDownload(type) {
      const query = queryString.stringify({
        ...this.search
      });
      window.open(`/${this.resource}/report/${type}/?${query}`, "_blank");
    },
    customIndex(index) {
      return this.pagination.per_page * (this.pagination.current_page - 1) + index + 1;
    },
    getRecords() {
      this.loading_submit = true;
      this.search.record_id = this.recordId;
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
        this.pagination = response.data.meta;
        this.pagination.per_page = parseInt(
          response.data.meta.per_page
        );
      }).catch((error) => {
      }).then(() => {
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        page: this.pagination.current_page,
        limit: this.limit,
        ...this.search
      });
    },
    changeClearInput() {
      this.search.value = "";
      this.getRecords();
    },
    async create() {
      this.records = [];
      this.titleDialog = "Cuentas bloquedas";
      await this.$http.get(`/${this.resource}/columns`).then((response) => {
        this.columns = response.data;
        this.search.column = _.head(Object.keys(this.columns));
      });
      await this.getRecords();
    },
    close() {
      this.showTable = false;
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$A = function render41() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "85%", "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2" }, [_c("div", { staticClass: "d-flex" }, [_c("div", { staticStyle: { "width": "100px" } }, [_vm._v(" Filtrar por: ")]), _c("el-select", { attrs: { "placeholder": "Seleccionar" }, on: { "change": _vm.changeClearInput }, model: { value: _vm.search.column, callback: function($$v) {
    _vm.$set(_vm.search, "column", $$v);
  }, expression: "search.column" } }, _vm._l(_vm.columns, function(label, key) {
    return _c("el-option", { key, attrs: { "value": key, "label": label } });
  }), 1)], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4 col-sm-12 pb-2" }, [_vm.search.column === "date_of_issue" || _vm.search.column === "date_of_due" || _vm.search.column === "date_of_payment" || _vm.search.column === "date" || _vm.search.column === "delivery_date" ? [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, on: { "change": _vm.getRecords }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })] : [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar", "prefix-icon": "el-icon-search" }, on: { "input": function($event) {
    return _vm.searchDebounced("getRecords", $event);
  } }, model: { value: _vm.search.value, callback: function($$v) {
    _vm.$set(_vm.search, "value", $$v);
  }, expression: "search.value" } })]], 2)])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", { staticStyle: { "width": "100%" }, attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", { staticClass: "text-center" }, [_vm._v("Fecha y Hora")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Transacción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ip")]), _c("th", { staticClass: "text-center" }, [_vm._v("Ubicación")]), _c("th", [_vm._v("Dispositivo")]), _c("th", [_vm._v("Tipo dispositivo")]), _c("th", [_vm._v("Plataforma")]), _c("th", [_vm._v("Navegador")])])]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(_vm.customIndex(index)))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.date_time))]), _c("td", [_vm._v(_vm._s(row.request_email))]), _c("td", { staticClass: "text-justify" }, [_vm._v(_vm._s(row.system_activity_log_type_description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.ip))]), _c("td", { staticClass: "text-center" }, [row.location ? [_c("el-popover", { attrs: { "placement": "right", "width": "300", "trigger": "click" } }, [_c("div", [_c("p", [_c("b", [_vm._v("País: ")]), _vm._v(" " + _vm._s(row.location.country_code) + " - " + _vm._s(row.location.country_name))]), _c("p", [_c("b", [_vm._v("Región: ")]), _vm._v(" " + _vm._s(row.location.region_code) + " - " + _vm._s(row.location.region_name))]), _c("p", [_c("b", [_vm._v("Ciudad: ")]), _vm._v(" " + _vm._s(row.location.city_name))]), _c("p", [_c("b", [_vm._v("Zona horaria: ")]), _vm._v(" " + _vm._s(row.location.timezone))])]), _c("el-button", { attrs: { "slot": "reference" }, slot: "reference" }, [_c("i", { staticClass: "fa fa-eye" })])], 1)] : _vm._e()], 2), _c("td", [_vm._v(_vm._s(row.device_name))]), _c("td", [_vm._v(_vm._s(row.device_type_description))]), _c("td", [_vm._v(_vm._s(row.platform_description))]), _c("td", [_vm._v(_vm._s(row.browser_description))])]);
  }), 0)]), _c("div", [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.getRecords, "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  } } })], 1)])])])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$A = [];
var __component__$A = /* @__PURE__ */ normalizeComponent(
  _sfc_main$A,
  _sfc_render$A,
  _sfc_staticRenderFns$A,
  false,
  null,
  null,
  null,
  null
);
const RecordForm$1 = __component__$A.exports;
const _sfc_main$z = {
  components: { RecordForm: RecordForm$1 },
  data() {
    return {
      showDialog: false,
      resource: "report-login-lockout",
      recordId: null,
      record: {},
      records: []
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getClients();
    });
    this.getClients();
  },
  methods: {
    getClients() {
      this.$http.get(`/reports/clients`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId) {
      this.recordId = recordId;
      this.showDialog = true;
    }
  }
};
var _sfc_render$z = function render42() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.hostname))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_vm._v(" Visualizar")])])]);
  }), 0)])])]), _c("record-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$z = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Clientes - Cuentas Bloqueadas")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Dominio")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("RUC")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__$z = /* @__PURE__ */ normalizeComponent(
  _sfc_main$z,
  _sfc_render$z,
  _sfc_staticRenderFns$z,
  false,
  null,
  null,
  null,
  null
);
const SystemReportLoginLockout = __component__$z.exports;
const _sfc_main$y = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "reports/user-not-change-password",
      errors: {},
      form: {},
      showTable: false,
      search: {
        record_id: null
      },
      columns: [],
      records: [],
      pagination: {}
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
  },
  async mounted() {
  },
  methods: {
    clickDownload(type) {
      const query = queryString.stringify({
        ...this.search
      });
      window.open(`/${this.resource}/report/${type}/?${query}`, "_blank");
    },
    getRecords() {
      this.loading_submit = true;
      this.search.record_id = this.recordId;
      return this.$http.get(`/${this.resource}/records?${this.getQueryParameters()}`).then((response) => {
        this.records = response.data.data;
      }).catch((error) => {
      }).then(() => {
        this.loading_submit = false;
      });
    },
    getQueryParameters() {
      return queryString.stringify({
        ...this.search
      });
    },
    changeClearInput() {
      this.getRecords();
    },
    async create() {
      this.records = [];
      this.titleDialog = "Usuarios con contraseña desactualizada";
      await this.getRecords();
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$y = function render43() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "85%", "title": _vm.titleDialog, "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "show-close": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }] }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 col-lg-12 col-xl-12" }, [_c("div", { staticClass: "row" })]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", { staticStyle: { "width": "100%" }, attrs: { "slot": "heading" }, slot: "heading" }, [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Email")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Perfil")]), _c("th", [_vm._v("Sucursal")])])]), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.type))]), _c("td", [_vm._v(_vm._s(row.establishment_description))])]);
  }), 0)])])])])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cerrar")])], 1)]);
};
var _sfc_staticRenderFns$y = [];
var __component__$y = /* @__PURE__ */ normalizeComponent(
  _sfc_main$y,
  _sfc_render$y,
  _sfc_staticRenderFns$y,
  false,
  null,
  null,
  null,
  null
);
const RecordForm = __component__$y.exports;
const _sfc_main$x = {
  components: { RecordForm },
  data() {
    return {
      showDialog: false,
      resource: "user-not-change-password",
      recordId: null,
      record: {},
      records: []
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getClients();
    });
    this.getClients();
  },
  methods: {
    getClients() {
      this.$http.get(`/reports/clients`).then((response) => {
        this.records = response.data.data;
      });
    },
    clickCreate(recordId) {
      this.recordId = recordId;
      this.showDialog = true;
    }
  }
};
var _sfc_render$x = function render44() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.hostname))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.number))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_vm._v(" Visualizar")])])]);
  }), 0)])])]), _c("record-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$x = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Clientes - Usuarios con contraseña desactualizada")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Dominio")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("RUC")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Acciones")])])]);
}];
var __component__$x = /* @__PURE__ */ normalizeComponent(
  _sfc_main$x,
  _sfc_render$x,
  _sfc_staticRenderFns$x,
  false,
  null,
  null,
  null,
  null
);
const SystemUserNotChangePassword = __component__$x.exports;
const form_vue_vue_type_style_index_0_lang = "";
const _sfc_main$w = {
  mixins: [nrusModules],
  props: ["showDialog", "recordId", "plan_documents"],
  data() {
    return {
      loading_submit: false,
      titleDialog: null,
      resource: "plans",
      documents_unlimited: null,
      users_unlimited: null,
      limit_users: null,
      limit_documents: null,
      errors: {},
      errorLDocument: {},
      errorLUser: {},
      form: {},
      collapse: 1,
      business: null,
      applyingBusinessModules: false,
      nrus_sales_warned: false,
      modules: [],
      apps: [],
      business_turns: [],
      defaultProps: {
        children: "childrens",
        label: "description"
      },
      defaultAppsProps: {
        children: "childrens",
        label: "description"
      }
    };
  },
  computed: {
    visibleBusinessTurns() {
      return this.business_turns.filter((turn) => turn.active || turn.id === this.business);
    }
  },
  created() {
    this.initForm();
    this.$http.get(`/${this.resource}/tables`).then((response) => {
      this.modules = response.data.modules;
      this.apps = response.data.apps;
      this.business_turns = response.data.business_turns || [];
    });
  },
  methods: {
    notEmpty(value) {
      return !_.isEmpty(value);
    },
    initForm() {
      this.limit_users = null;
      this.limit_documents = null;
      this.documents_unlimited = false;
      this.users_unlimited = false;
      this.errors = {};
      this.errorLDocument = {};
      this.errorLUser = {};
      this.nrusBlockedSelected = false;
      this.nrus_sales_warned = false;
      this.form = {
        id: null,
        name: null,
        test_days: null,
        test_days_enabled: false,
        pricing: null,
        is_popular: false,
        limit_users: null,
        limit_documents: null,
        plan_documents: [],
        establishments_limit: 0,
        establishments_unlimited: true,
        sales_limit: 0,
        sales_unlimited: true,
        include_sale_notes_sales_limit: false,
        include_sale_notes_limit_documents: false,
        whatsapp_messages_limit: 0,
        whatsapp_messages_unlimited: true,
        nrus: false,
        module_permissions: null
      };
      this.business = null;
      setTimeout(() => {
        if (this.$refs.tree)
          this.$refs.tree.setCheckedKeys([]);
        if (this.$refs.Apptree)
          this.$refs.Apptree.setCheckedKeys([]);
      }, 100);
    },
    create() {
      this.titleDialog = this.recordId ? "Editar plan" : "Nuevo plan";
      if (this.recordId) {
        this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          this.setData(response.data.data);
        });
      }
    },
    permissionsAreNrus(permissions) {
      if (!permissions)
        return false;
      if (permissions.nrus !== void 0 && permissions.nrus !== null)
        return !!permissions.nrus;
      return Number(permissions.business) === 6;
    },
    changeNrus() {
      if (this.form.nrus)
        this.applyNrusLimits(true);
      this.refreshNrusBlocked();
    },
    normalizeNrusSalesLimit() {
      if (!this.form.nrus || this.form.sales_unlimited)
        return;
      const salesLimit = Number(this.form.sales_limit);
      if (isNaN(salesLimit) || salesLimit <= 8e3) {
        this.nrus_sales_warned = false;
        return;
      }
      this.form.sales_limit = 8e3;
      if (this.nrus_sales_warned)
        return;
      this.nrus_sales_warned = true;
      this.$message.warning("El límite de ventas mensual para NRUS es S/ 8000.");
    },
    applyNrusLimits(showMessages = false) {
      const messages = [];
      const salesLimit = Number(this.form.sales_limit);
      const establishmentsLimit = Number(this.form.establishments_limit);
      const wasEstablishmentsUnlimited = this.form.establishments_unlimited;
      if (!isNaN(salesLimit) && salesLimit > 8e3) {
        this.form.sales_limit = 8e3;
        messages.push("las ventas mensuales se ajustaron a S/ 8000");
      }
      if (wasEstablishmentsUnlimited || isNaN(establishmentsLimit) || establishmentsLimit !== 1) {
        this.form.establishments_unlimited = false;
        this.form.establishments_limit = 1;
        if (wasEstablishmentsUnlimited || isNaN(establishmentsLimit) || establishmentsLimit > 1) {
          messages.push("las sucursales se ajustaron a 1");
        }
      }
      this.form.sales_unlimited = false;
      if (showMessages && messages.length) {
        this.$message.warning(`Para NRUS, ${messages.join(" y ")}.`);
      }
    },
    validateInputs() {
      if (!this.form.establishments_unlimited) {
        if (isNaN(this.form.establishments_limit))
          return this.getResponseValidations(false, "Límite de sucursales no es un número válido.");
      }
      if (!this.form.sales_unlimited) {
        if (isNaN(this.form.sales_limit))
          return this.getResponseValidations(false, "Límite de ventas no es un número válido.");
        if (this.form.nrus)
          this.applyNrusLimits();
        if (this.form.nrus && Number(this.form.sales_limit) > 8e3)
          return this.getResponseValidations(false, "El límite de ventas mensual para NRUS no puede ser mayor a 8000.");
      }
      if (!this.form.whatsapp_messages_unlimited) {
        if (isNaN(this.form.whatsapp_messages_limit))
          return this.getResponseValidations(false, "Límite de mensajes de WhatsApp no es un número válido.");
      }
      return this.getResponseValidations();
    },
    submit() {
      if (this.validateLUsers().limit_users || this.validateLDocuments().limit_documents)
        return;
      const validate_inputs = this.validateInputs();
      if (!validate_inputs.success)
        return this.$message.error(validate_inputs.message);
      const modulesAndLevelsSelecteds = this.$refs.tree.getCheckedNodes();
      const appsAndLevelsSelecteds = this.$refs.Apptree.getCheckedNodes();
      const selModules = [];
      modulesAndLevelsSelecteds.map((m) => {
        if (m.is_parent) {
          selModules.push(m.id);
        }
      });
      const selApps = [];
      appsAndLevelsSelecteds.map((m) => {
        if (m.is_parent) {
          selApps.push(m.id);
        }
      });
      const selLevels = [];
      modulesAndLevelsSelecteds.filter((l) => {
        if (!l.is_parent) {
          const idArray = l.id.split("-");
          selLevels.push(idArray[1]);
        }
      });
      appsAndLevelsSelecteds.filter((l) => {
        if (!l.is_parent) {
          const idArray = l.id.split("-");
          selLevels.push(idArray[1]);
        }
      });
      this.form.module_permissions = {
        business: this.business,
        nrus: !!this.form.nrus,
        modules: selModules,
        apps: selApps,
        levels: selLevels
      };
      this.transform();
      this.loading_submit = true;
      this.$http.post(`${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error.response);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    setData(data) {
      this.form = data;
      this.form.plan_documents = Object.values(data.plan_documents);
      this.users_unlimited = data.limit_users == 0 ? true : false;
      this.documents_unlimited = data.limit_documents == 0 ? true : false;
      this.form.test_days_enabled = !!(data.test_days_enabled || data.test_days > 0);
      this.form.test_days = this.form.test_days_enabled ? data.test_days : null;
      this.limit_users = this.users_unlimited ? "∞" : data.limit_users;
      this.limit_documents = this.documents_unlimited ? "∞" : data.limit_documents;
      const preSelecteds = [];
      const preAppSelecteds = [];
      this.$set(this.form, "nrus", this.permissionsAreNrus(this.form.module_permissions));
      if (this.form.module_permissions) {
        const permissions = this.form.module_permissions;
        this.business = Number(permissions.business) === 6 ? null : permissions.business;
        const preSelectedsModules = this.form.module_permissions.modules || [];
        const preSelectedsApps = this.form.module_permissions.apps || [];
        const preSelectedsLevels = this.form.module_permissions.levels || [];
        this.modules.map((m) => {
          if (preSelectedsModules.includes(m.id)) {
            preSelecteds.push(m.id);
          }
          m.childrens.map((c) => {
            const idArray = c.id.split("-");
            if (preSelectedsLevels.includes(parseInt(idArray[1])) || preSelectedsLevels.includes(idArray[1])) {
              preSelecteds.push(c.id);
            }
          });
        });
        this.apps.map((m) => {
          if (preSelectedsApps.includes(m.id)) {
            preAppSelecteds.push(m.id);
          }
          m.childrens.map((c) => {
            const idArray = c.id.split("-");
            if (preSelectedsLevels.includes(parseInt(idArray[1])) || preSelectedsLevels.includes(idArray[1])) {
              preAppSelecteds.push(c.id);
            }
          });
        });
      }
      this.applyingBusinessModules = true;
      setTimeout(() => {
        if (this.$refs.tree)
          this.$refs.tree.setCheckedKeys(preSelecteds);
        if (this.$refs.Apptree)
          this.$refs.Apptree.setCheckedKeys(preAppSelecteds);
        this.applyingBusinessModules = false;
        this.refreshNrusBlocked();
      }, 500);
    },
    transform() {
      if (this.users_unlimited) {
        this.form.limit_users = 0;
      } else {
        this.form.limit_users = this.limit_users;
      }
      if (this.documents_unlimited) {
        this.form.limit_documents = 0;
      } else {
        this.form.limit_documents = this.limit_documents;
      }
      if (!this.form.test_days_enabled) {
        this.form.test_days = null;
      }
    },
    validateLDocuments() {
      this.errorLDocument = {};
      if (!this.documents_unlimited) {
        if (this.limit_documents < 1)
          this.$set(this.errorLDocument, "limit_documents", ["limite de documentos debe ser mayor a cero"]);
      }
      return this.errorLDocument;
    },
    validateLUsers() {
      this.errorLUser = {};
      if (!this.users_unlimited) {
        if (this.limit_users < 1)
          this.$set(this.errorLUser, "limit_users", ["limite de usuarios debe ser mayor a cero"]);
      }
      return this.errorLUser;
    },
    setUnlimitDocuments() {
      this.limit_documents = this.documents_unlimited ? "∞" : null;
      this.form.limit_documents = this.limit_documents == "∞" ? 0 : this.limit_documents;
    },
    setUnlimitUsers() {
      this.limit_users = this.users_unlimited ? "∞" : null;
      this.form.limit_users = this.limit_users == "∞" ? 0 : this.limit_users;
    },
    setTestDays() {
      if (!this.form.test_days_enabled) {
        this.form.test_days = null;
      }
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    FixChildren(currentObj, treeStatus) {
      this.markCustomBusiness();
      let element = this.$refs.tree;
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParent(currentObj, element);
          this.FixSameValueToChild(currentObj, true, element);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChild(currentObj, false, element);
          }
        }
      }
      this.refreshNrusBlocked();
    },
    FixAppChildren(currentObj, treeStatus) {
      this.markCustomBusiness();
      let element = this.$refs.Apptree;
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParent(currentObj, element);
          this.FixSameValueToChild(currentObj, true, element);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChild(currentObj, false, element);
          }
        }
      }
      this.refreshNrusBlocked();
    },
    markCustomBusiness() {
      if (this.applyingBusinessModules || this.business === 0)
        return;
      this.business = 0;
    },
    FixSameValueToChild(treeList, isSelected, element) {
      if (treeList !== void 0 && element !== void 0) {
        element.setChecked(treeList.id, isSelected);
        if (treeList.childrens !== void 0) {
          for (let i = 0; i < treeList.childrens.length; i++) {
            this.FixSameValueToChild(treeList.childrens[i], isSelected, element);
          }
        }
      }
    },
    SelectParent(currentObj, element) {
      if (currentObj !== void 0) {
        let currentNode = element.getNode(currentObj);
        if (currentNode.parent.key !== void 0) {
          element.setChecked(currentNode.parent, true);
          this.SelectParent(currentNode.parent, element);
        }
      }
    },
    changeModules() {
      if (this.business === 0)
        return;
      this.applyingBusinessModules = true;
      const group = {
        modules: [],
        levels: [],
        apps: []
      };
      if (this.business === 5) {
        group.modules = this.getIds(this.modules);
        group.apps = this.getIds(this.apps);
      } else {
        const turn = this.business_turns.find((t) => t.id === this.business);
        if (turn) {
          group.modules = turn.modules || [];
          group.levels = turn.levels || [];
          group.apps = [...turn.apps || [], ...turn.app_levels || []];
        }
      }
      this.$nextTick(() => {
        if (this.$refs.tree) {
          this.$refs.tree.setCheckedKeys([...group.modules, ...group.levels]);
        }
        if (this.$refs.Apptree) {
          this.$refs.Apptree.setCheckedKeys(group.apps);
        }
        this.applyingBusinessModules = false;
        this.refreshNrusBlocked();
      });
    },
    getIds(modules) {
      const preSelecteds = [];
      modules.map((m) => {
        preSelecteds.push(m.id);
        m.childrens.map((c) => {
          preSelecteds.push(c.id);
        });
      });
      return preSelecteds;
    }
  }
};
var _sfc_render$w = function render45() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "maxlength": 11 }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.test_days } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dias de prueba")]), _c("el-input", { attrs: { "disabled": !_vm.form.test_days_enabled }, model: { value: _vm.form.test_days, callback: function($$v) {
    _vm.$set(_vm.form, "test_days", $$v);
  }, expression: "form.test_days" } }), _c("el-checkbox", { on: { "change": _vm.setTestDays }, model: { value: _vm.form.test_days_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "test_days_enabled", $$v);
  }, expression: "form.test_days_enabled" } }, [_vm._v("Días de prueba")]), _c("br"), _vm.errors.test_days ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.test_days[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.pricing } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio")]), _c("el-input", { model: { value: _vm.form.pricing, callback: function($$v) {
    _vm.$set(_vm.form, "pricing", $$v);
  }, expression: "form.pricing" } }), _vm.errors.pricing ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.pricing[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.limit_users || _vm.errorLUser.limit_users } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Límite de usuarios")]), _c("el-input", { attrs: { "disabled": _vm.users_unlimited }, on: { "input": _vm.validateLUsers }, model: { value: _vm.limit_users, callback: function($$v) {
    _vm.limit_users = $$v;
  }, expression: "limit_users" } }), _c("el-checkbox", { on: { "change": _vm.setUnlimitUsers }, model: { value: _vm.users_unlimited, callback: function($$v) {
    _vm.users_unlimited = $$v;
  }, expression: "users_unlimited" } }, [_vm._v("Ilimitado")]), _c("br"), _vm.errors.limit_users ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.limit_users[0]) } }) : _vm._e(), _vm.errorLUser.limit_users ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errorLUser.limit_users[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.limit_documents || _vm.errorLDocument.limit_documents } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Límite de documentos")]), _c("el-input", { attrs: { "disabled": _vm.documents_unlimited }, on: { "input": _vm.validateLDocuments }, model: { value: _vm.limit_documents, callback: function($$v) {
    _vm.limit_documents = $$v;
  }, expression: "limit_documents" } }), _c("el-checkbox", { on: { "change": _vm.setUnlimitDocuments }, model: { value: _vm.documents_unlimited, callback: function($$v) {
    _vm.documents_unlimited = $$v;
  }, expression: "documents_unlimited" } }, [_vm._v("Ilimitado")]), _c("br"), _c("el-checkbox", { model: { value: _vm.form.include_sale_notes_limit_documents, callback: function($$v) {
    _vm.$set(_vm.form, "include_sale_notes_limit_documents", $$v);
  }, expression: "form.include_sale_notes_limit_documents" } }, [_vm._v("Incluir notas de venta")]), _c("br"), _vm.errors.limit_documents ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.limit_documents[0]) } }) : _vm._e(), _vm.errorLDocument.limit_documents ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errorLDocument.limit_documents[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.establishments_limit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Límite de sucursales")]), _vm.form.establishments_unlimited ? [_c("el-input", { attrs: { "value": "∞", "disabled": "" } })] : [_c("el-input", { attrs: { "disabled": _vm.form.nrus }, model: { value: _vm.form.establishments_limit, callback: function($$v) {
    _vm.$set(_vm.form, "establishments_limit", $$v);
  }, expression: "form.establishments_limit" } })], _c("el-checkbox", { attrs: { "disabled": _vm.form.nrus }, model: { value: _vm.form.establishments_unlimited, callback: function($$v) {
    _vm.$set(_vm.form, "establishments_unlimited", $$v);
  }, expression: "form.establishments_unlimited" } }, [_vm._v("Ilimitado")]), _c("br"), _vm.errors.establishments_limit ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.establishments_limit[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.sales_limit } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Límite de ventas mensual "), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.form.include_sale_notes_sales_limit ? "Disponible para CPE y Nota de venta" : "Disponible para CPE", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _vm.form.sales_unlimited ? [_c("el-input", { attrs: { "value": "∞", "disabled": "" } })] : [_c("el-input", { on: { "input": _vm.normalizeNrusSalesLimit }, model: { value: _vm.form.sales_limit, callback: function($$v) {
    _vm.$set(_vm.form, "sales_limit", $$v);
  }, expression: "form.sales_limit" } })], _c("el-checkbox", { attrs: { "disabled": _vm.form.nrus }, model: { value: _vm.form.sales_unlimited, callback: function($$v) {
    _vm.$set(_vm.form, "sales_unlimited", $$v);
  }, expression: "form.sales_unlimited" } }, [_vm._v("Ilimitado")]), _c("br"), _c("el-checkbox", { model: { value: _vm.form.include_sale_notes_sales_limit, callback: function($$v) {
    _vm.$set(_vm.form, "include_sale_notes_sales_limit", $$v);
  }, expression: "form.include_sale_notes_sales_limit" } }, [_vm._v("Incluir notas de venta")]), _c("br"), _vm.errors.sales_limit ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.sales_limit[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.whatsapp_messages_limit } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Límite de mensajes de WhatsApp (Ciclo Facturación)")]), _vm.form.whatsapp_messages_unlimited ? [_c("el-input", { attrs: { "value": "∞", "disabled": "" } })] : [_c("el-input", { model: { value: _vm.form.whatsapp_messages_limit, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_messages_limit", $$v);
  }, expression: "form.whatsapp_messages_limit" } })], _c("el-checkbox", { model: { value: _vm.form.whatsapp_messages_unlimited, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_messages_unlimited", $$v);
  }, expression: "form.whatsapp_messages_unlimited" } }, [_vm._v("Ilimitado")]), _c("br"), _vm.errors.whatsapp_messages_limit ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.whatsapp_messages_limit[0]) } }) : _vm._e()], 2)]), _c("div", { staticClass: "col-md-6 d-flex align-items-center" }, [_c("div", { staticClass: "form-group" }, [_c("el-switch", { on: { "change": _vm.changeNrus }, model: { value: _vm.form.nrus, callback: function($$v) {
    _vm.$set(_vm.form, "nrus", $$v);
  }, expression: "form.nrus" } }), _c("span", { staticClass: "ms-2" }, [_vm._v(" Régimen NRUS "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Fija el plan en 1 sucursal y hasta S/ 8000 de ventas al mes. No limita los módulos.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)], 1)])]), _c("el-collapse", { staticClass: "mt-3", model: { value: _vm.collapse, callback: function($$v) {
    _vm.collapse = $$v;
  }, expression: "collapse" } }, [_c("el-collapse-item", { attrs: { "name": "1", "title": "Módulos predeterminados sugeridos (Opcional)" } }, [_c("div", { staticClass: "row" }, [_c("span", [_vm._v("Giro de negocio "), _c("small", [_vm._v("(opcional)")])]), _c("div", { staticClass: "col-12" }, [_c("el-radio-group", { on: { "change": _vm.changeModules }, model: { value: _vm.business, callback: function($$v) {
    _vm.business = $$v;
  }, expression: "business" } }, [_vm.business === 0 ? _c("el-radio", { attrs: { "label": 0 } }, [_vm._v("Personalizado")]) : _vm._e(), _c("el-radio", { attrs: { "label": 5 } }, [_vm._v("Completo")]), _vm._l(_vm.visibleBusinessTurns, function(turn) {
    return _c("el-radio", { key: turn.id, attrs: { "label": turn.id } }, [_vm._v(" " + _vm._s(turn.name) + " "), turn.description ? _c("el-tooltip", { staticClass: "item", attrs: { "content": turn.description, "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e()], 1);
  })], 2)], 1), _c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v(" Habilitar módulos ")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "tree", attrs: { "check-strictly": true, "data": _vm.modules, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixChildren }, scopedSlots: _vm._u([{ key: "default", fn: function({ node, data }) {
    return _c("span", { staticClass: "nrus-tree-node" }, [_c("span", [_vm._v(_vm._s(node.label))]), _vm.nrusTag(data) ? _c("el-tooltip", { attrs: { "content": _vm.nrusTag(data).tooltip, "effect": "dark", "placement": "right" } }, [_c("el-tag", { staticClass: "ms-2", attrs: { "type": _vm.nrusTag(data).type, "size": "mini" } }, [_vm._v(" " + _vm._s(_vm.nrusTag(data).text) + " ")])], 1) : _vm._e()], 1);
  } }]) })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v(" Habilitar apps ")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "Apptree", attrs: { "check-strictly": true, "data": _vm.apps, "props": _vm.defaultAppsProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixAppChildren }, scopedSlots: _vm._u([{ key: "default", fn: function({ node, data }) {
    return _c("span", { staticClass: "nrus-tree-node" }, [_c("span", [_vm._v(_vm._s(node.label))]), _vm.nrusTag(data) ? _c("el-tooltip", { attrs: { "content": _vm.nrusTag(data).tooltip, "effect": "dark", "placement": "right" } }, [_c("el-tag", { staticClass: "ms-2", attrs: { "type": _vm.nrusTag(data).type, "size": "mini" } }, [_vm._v(" " + _vm._s(_vm.nrusTag(data).text) + " ")])], 1) : _vm._e()], 1);
  } }]) })], 1)]), _vm.form.nrus && _vm.nrusBlockedSelected ? _c("div", { staticClass: "col-12 mt-2" }, [_c("el-alert", { attrs: { "type": "warning", "closable": false, "show-icon": "", "title": "Los módulos «No Recomendado» no están probados con NRUS", "description": "Puedes activarlos, pero bajo tu responsabilidad: pueden no funcionar con el régimen." } })], 1) : _vm._e()])])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$w = [];
var __component__$w = /* @__PURE__ */ normalizeComponent(
  _sfc_main$w,
  _sfc_render$w,
  _sfc_staticRenderFns$w,
  false,
  null,
  null,
  null,
  null
);
const SystemPlansForm = __component__$w.exports;
const index_vue_vue_type_style_index_0_lang = "";
const _sfc_main$v = {
  mixins: [deletable],
  components: { PlansForm: SystemPlansForm },
  data() {
    return {
      showDialog: false,
      resource: "plans",
      recordId: null,
      records: [],
      plan_documents: [],
      aux: [],
      loadingStatusPlanId: null,
      loadingPopularPlanId: null
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getData();
    });
    this.getData();
    this.getPlanDocuments();
  },
  methods: {
    getPlanDocuments() {
      this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.plan_documents = response.data.plan_documents;
      });
    },
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.data;
      });
    },
    getDescriptions(plan_documents) {
      let descriptions = [];
      Object.values(plan_documents).forEach((itm, i) => {
        descriptions.push(this.plan_documents[itm - 1]);
      });
      return descriptions;
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.$eventHub.$emit("reloadData")
      );
    },
    setPlanStatus(row, isActive) {
      if (this.loadingStatusPlanId !== null)
        return;
      this.loadingStatusPlanId = row.id;
      this.$http.patch("/" + this.resource + "/status/" + row.id, { is_active: isActive }).then((response) => {
        if (response.data.success) {
          row.is_active = response.data.is_active;
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error(error.response && error.response.data.message || "No se pudo cambiar el estado del plan");
      }).then(() => {
        this.loadingStatusPlanId = null;
      });
    },
    markAsPopular(row) {
      if (row.is_popular || this.loadingPopularPlanId)
        return;
      this.loadingPopularPlanId = row.id;
      this.$http.post(`/${this.resource}/popular/${row.id}`).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.records = this.records.map((plan) => ({
            ...plan,
            is_popular: plan.id === row.id
          }));
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        console.log(error.response);
      }).then(() => {
        this.loadingPopularPlanId = null;
      });
    }
  }
};
var _sfc_render$v = function render46() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" } }), _c("path", { attrs: { "d": "M17 17h-11v-14h-2" } }), _c("path", { attrs: { "d": "M6 5l14 1l-1 7h-13" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "pricing-table row no-gutters mt-3 mb-3 d-flex justify-content-center mx-0" }, [_vm._l(_vm.records, function(row, index) {
    return [_c("div", { key: row.id, staticClass: "col-lg-3 col-sm-6 text-center pb-4", staticStyle: { "padding": "10px" } }, [_c("div", { staticClass: "plan most-popular h-100 d-flex flex-column plan-card" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("h3", { staticClass: "text-start fw-semibold" }, [_vm._v(_vm._s(row.name))]), row.is_popular ? _c("span", { staticClass: "tag-popular d-flex align-items-center ms-2" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-bolt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" } })]), _vm._v(" Popular ")]) : _c("button", { staticClass: "tag-popular tag-popular-ghost d-flex align-items-center ms-2", attrs: { "type": "button", "disabled": _vm.loadingPopularPlanId === row.id }, on: { "click": function($event) {
      $event.stopPropagation();
      $event.preventDefault();
      return _vm.markAsPopular(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-bolt", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" } })]), _vm._v(" Marcar popular ")])]), _c("div", [_c("span", { staticClass: "d-flex justify-content-start fw-bold mt-3" }, [_vm._v(" S/ "), _c("h1", { staticClass: "m-0", staticStyle: { "font-size": "3rem !important" } }, [_vm._v(_vm._s(row.pricing))])]), _c("p", { staticClass: "text-start mb-4 mt-0 text-muted" }, [_vm._v("Servicio facturado mensualmente")])]), _c("div", { staticClass: "price-content pt-3" }, [_vm._m(1, true), row.limit_users === 0 ? _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Usuarios ilimitados ")]) : _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" " + _vm._s(row.limit_users) + " usuarios ")]), row.limit_documents === 0 ? _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Comprobantes ilimitados ")]) : _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" " + _vm._s(row.limit_documents) + " comprobantes ")]), row.establishments_unlimited ? _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Sucursales ilimitados ")]) : _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" " + _vm._s(row.establishments_limit) + " sucursales ")]), row.sales_unlimited ? _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Ventas ilimitadas ")]) : _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Total ventas mensuales S/" + _vm._s(row.sales_limit) + " ")]), row.whatsapp_messages_unlimited ? _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Mensajes de WhatsApp ilimitados ")]) : _c("p", { staticClass: "key-features" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" " + _vm._s(row.whatsapp_messages_limit) + " mensajes de WhatsApp ")])]), _c("div", { staticClass: "plan-footer mt-auto" }, [_c("div", { staticClass: "plan-visibility", attrs: { "aria-busy": _vm.loadingStatusPlanId === row.id } }, [_c("div", { staticClass: "plan-visibility-copy" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("span", { staticClass: "plan-visibility-title" }, [_vm._v("Visible en listados")]), _c("el-tooltip", { attrs: { "content": "Solo oculta el plan de los listados. No afecta a los clientes que ya tienen este plan.", "placement": "top", "effect": "dark" } }, [_c("button", { staticClass: "plan-visibility-info text-muted", attrs: { "type": "button", "aria-label": "Información sobre la visibilidad del plan" } }, [_c("i", { staticClass: "fa fa-info-circle", attrs: { "aria-hidden": "true" } })])])], 1)]), _c("div", { staticClass: "plan-visibility-control" }, [_vm.loadingStatusPlanId === row.id ? _c("i", { staticClass: "fa fa-spinner fa-spin text-muted", attrs: { "aria-hidden": "true" } }) : _vm._e(), _c("el-switch", { attrs: { "value": row.is_active, "disabled": _vm.loadingStatusPlanId !== null, "aria-label": (row.is_active ? "Ocultar " : "Mostrar ") + row.name + " en los listados" }, on: { "change": function($event) {
      return _vm.setPlanStatus(row, $event);
    } } })], 1)]), !row.locked ? _c("div", { staticClass: "plan-actions d-flex" }, [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar plan ")]), _c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-primary", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar plan ")])]) : _vm._e()])])])];
  })], 2), _c("system-plans-form", { attrs: { "showDialog": _vm.showDialog, "plan_documents": _vm.plan_documents, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$v = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Planes")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-start mb-2" }, [_c("strong", [_vm._v("Características:")])]);
}];
var __component__$v = /* @__PURE__ */ normalizeComponent(
  _sfc_main$v,
  _sfc_render$v,
  _sfc_staticRenderFns$v,
  false,
  null,
  null,
  null,
  null
);
const SystemPlansIndex = __component__$v.exports;
const _sfc_main$u = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      resource: "business-turns",
      loading: false,
      loading_submit: false,
      titleDialog: null,
      errors: {},
      form: {},
      modules: [],
      apps: [],
      defaultProps: {
        children: "childrens",
        label: "description",
        disabled: "disabled"
      }
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        description: null,
        modules: [],
        levels: [],
        apps: [],
        app_levels: [],
        active: true,
        locked: false
      };
    },
    async create() {
      this.initForm();
      this.titleDialog = this.recordId ? "Editar giro de negocio" : "Nuevo giro de negocio";
      this.loading = true;
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.modules = response.data.modules;
        this.apps = response.data.apps;
      });
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/record/${this.recordId}`).then((response) => {
          const record = response.data;
          this.form = {
            id: record.id,
            name: record.name,
            description: record.description,
            modules: record.modules || [],
            levels: record.levels || [],
            apps: record.apps || [],
            app_levels: record.app_levels || [],
            active: !!record.active,
            locked: !!record.locked
          };
          this.titleDialog = record.locked ? `Giro de negocio: ${record.name}` : `Editar giro de negocio: ${record.name}`;
        });
        if (this.form.locked) {
          this.disableTree(this.modules);
          this.disableTree(this.apps);
        }
      }
      this.loading = false;
      this.$nextTick(() => {
        if (this.$refs.tree) {
          this.$refs.tree.setCheckedKeys([...this.form.modules, ...this.form.levels]);
        }
        if (this.$refs.Apptree) {
          this.$refs.Apptree.setCheckedKeys([...this.form.apps, ...this.form.app_levels]);
        }
      });
    },
    /**
     * Marca los nodos como no seleccionables (giros de solo lectura).
     */
    disableTree(nodes) {
      nodes.forEach((node) => {
        this.$set(node, "disabled", true);
        if (node.childrens)
          this.disableTree(node.childrens);
      });
    },
    /**
     * Separa las claves marcadas del arbol: los ids numericos son modulos
     * y las claves "modulo-nivel" son niveles.
     */
    splitCheckedKeys(tree) {
      const keys = tree ? tree.getCheckedKeys() : [];
      const ids = [];
      const levels = [];
      keys.forEach((key) => {
        if (typeof key === "string" && key.includes("-")) {
          levels.push(key);
        } else {
          ids.push(parseInt(key));
        }
      });
      return { ids, levels };
    },
    FixChildren(currentObj, treeStatus) {
      this.syncTree(currentObj, treeStatus, this.$refs.tree);
    },
    FixAppChildren(currentObj, treeStatus) {
      this.syncTree(currentObj, treeStatus, this.$refs.Apptree);
    },
    syncTree(currentObj, treeStatus, element) {
      if (currentObj === void 0)
        return;
      const selected = treeStatus.checkedKeys.indexOf(currentObj.id);
      if (selected !== -1) {
        this.SelectParent(currentObj, element);
        this.FixSameValueToChild(currentObj, true, element);
      } else if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
        this.FixSameValueToChild(currentObj, false, element);
      }
    },
    FixSameValueToChild(treeList, isSelected, element) {
      if (treeList !== void 0 && element !== void 0) {
        element.setChecked(treeList.id, isSelected);
        if (treeList.childrens !== void 0) {
          for (let i = 0; i < treeList.childrens.length; i++) {
            this.FixSameValueToChild(treeList.childrens[i], isSelected, element);
          }
        }
      }
    },
    SelectParent(currentObj, element) {
      if (currentObj !== void 0) {
        const currentNode = element.getNode(currentObj);
        if (currentNode.parent.key !== void 0) {
          element.setChecked(currentNode.parent, true);
          this.SelectParent(currentNode.parent, element);
        }
      }
    },
    submit() {
      if (this.form.locked)
        return;
      const modulesTree = this.splitCheckedKeys(this.$refs.tree);
      const appsTree = this.splitCheckedKeys(this.$refs.Apptree);
      if (!modulesTree.ids.length && !appsTree.ids.length) {
        return this.$message.error("Debe seleccionar al menos un módulo o una app");
      }
      this.form.modules = modulesTree.ids;
      this.form.levels = modulesTree.levels;
      this.form.apps = appsTree.ids;
      this.form.app_levels = appsTree.levels;
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || error.response.data;
        } else {
          this.$message.error("Error al guardar el giro de negocio");
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.$emit("close");
      this.initForm();
    }
  }
};
var _sfc_render$u = function render47() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog, "width": "900px" }, on: { "close": _vm.close, "open": _vm.create } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "form-body" }, [_vm.form.locked ? _c("el-alert", { staticClass: "mb-3", attrs: { "type": "warning", "closable": false, "show-icon": "", "title": "Giro de negocio de solo lectura", "description": "Este giro de negocio tiene módulos fijos y no se pueden editar. Sí puedes activarlo o desactivarlo desde el listado." } }) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "disabled": _vm.form.locked, "maxlength": 100 }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-7" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción "), _c("small", [_vm._v("(opcional)")])]), _c("el-input", { attrs: { "disabled": _vm.form.locked, "maxlength": 255 }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v("Habilitar módulos")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "tree", attrs: { "check-strictly": true, "data": _vm.modules, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixChildren } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("span", [_vm._v("Habilitar apps")]), _c("div", { staticClass: "form-group tree-container-admin" }, [_c("el-tree", { ref: "Apptree", attrs: { "check-strictly": true, "data": _vm.apps, "props": _vm.defaultProps, "accordion": "", "highlight-current": "", "node-key": "id", "show-checkbox": "" }, on: { "check": _vm.FixAppChildren } })], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("el-checkbox", { attrs: { "disabled": _vm.form.locked }, model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }, [_vm._v(" Activo (visible al crear o editar una empresa) ")])], 1)])], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v(_vm._s(_vm.form.locked ? "Cerrar" : "Cancelar"))]), !_vm.form.locked ? _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")]) : _vm._e()], 1)]);
};
var _sfc_staticRenderFns$u = [];
var __component__$u = /* @__PURE__ */ normalizeComponent(
  _sfc_main$u,
  _sfc_render$u,
  _sfc_staticRenderFns$u,
  false,
  null,
  null,
  null,
  null
);
const BusinessTurnsForm = __component__$u.exports;
const _sfc_main$t = {
  components: { BusinessTurnsForm },
  mixins: [deletable],
  data() {
    return {
      resource: "business-turns",
      records: [],
      loading: false,
      showDialog: false,
      recordId: null
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => this.getRecords());
    this.getRecords();
  },
  methods: {
    getRecords() {
      this.loading = true;
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data;
      }).catch(() => {
        this.$message.error("No se pudieron cargar los giros de negocio");
      }).then(() => {
        this.loading = false;
      });
    },
    clickCreate(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    onCloseForm() {
      this.showDialog = false;
      this.recordId = null;
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(() => this.getRecords());
    },
    changeActive(row, value) {
      const previousValue = !value;
      this.$set(row, "loading_active", true);
      this.$http.post(`/${this.resource}/change-active`, {
        id: row.id,
        active: value
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          row.active = previousValue;
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        row.active = previousValue;
        this.$message.error("No se pudo actualizar el estado del giro de negocio");
      }).then(() => {
        this.$set(row, "loading_active", false);
      });
    }
  }
};
var _sfc_render$t = function render48() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-briefcase", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -9" } }), _c("path", { attrs: { "d": "M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2" } }), _c("path", { attrs: { "d": "M12 12l0 .01" } }), _c("path", { attrs: { "d": "M3 13a20 20 0 0 0 18 0" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo")])])]), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.records, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(" " + _vm._s(row.name) + " "), row.locked ? _c("el-tag", { staticClass: "ms-1", attrs: { "type": "warning", "size": "mini" } }, [_vm._v("Solo lectura")]) : row.is_default ? _c("el-tag", { staticClass: "ms-1", attrs: { "type": "info", "size": "mini" } }, [_vm._v("Predeterminado")]) : _vm._e()], 1), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s((row.modules || []).length))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s((row.apps || []).length))]), _c("td", { staticClass: "text-center" }, [_c("el-switch", { attrs: { "disabled": row.loading_active === true }, on: { "change": function($event) {
      return _vm.changeActive(row, $event);
    } }, model: { value: row.active, callback: function($$v) {
      _vm.$set(row, "active", $$v);
    }, expression: "row.active" } })], 1), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-info btn-sm me-1", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCreate(row.id);
    } } }, [row.locked ? _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]) : _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" " + _vm._s(row.locked ? "Ver" : "Editar") + " ")]), !row.is_default ? _c("button", { staticClass: "btn btn-danger btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()])]);
  }), !_vm.loading && !_vm.records.length ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "7" } }, [_vm._v(" Aún no hay giros de negocio registrados. ")])]) : _vm._e()], 2)])])])]), _c("business-turns-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  }, "close": _vm.onCloseForm } })], 1);
};
var _sfc_staticRenderFns$t = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Giro de Negocio")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-center" }, [_vm._v("Módulos")]), _c("th", { staticClass: "text-center" }, [_vm._v("Apps")]), _c("th", { staticClass: "text-center" }, [_vm._v("Activo")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__$t = /* @__PURE__ */ normalizeComponent(
  _sfc_main$t,
  _sfc_render$t,
  _sfc_staticRenderFns$t,
  false,
  null,
  null,
  null,
  null
);
const SystemBusinessTurnsIndex = __component__$t.exports;
const _sfc_main$s = {
  mixins: [deletable],
  data() {
    return {
      resource: "waha-servers",
      records: [],
      loading: false,
      loading_submit: false,
      showDialog: false,
      errors: {},
      form: this.emptyForm()
    };
  },
  computed: {
    hasDefault() {
      return this.records.some((r) => r.is_default);
    }
  },
  created() {
    this.$eventHub.$on("reloadData", () => this.fetch());
    this.fetch();
  },
  methods: {
    emptyForm() {
      return { id: null, name: "", url: "", api_key: "", engine: "NOWEB", active: true, notes: null };
    },
    fieldError(field) {
      return this.errors[field] ? this.errors[field][0] : null;
    },
    fetch() {
      this.loading = true;
      this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data;
      }).finally(() => {
        this.loading = false;
      });
    },
    clickCreate() {
      this.errors = {};
      this.form = this.emptyForm();
      this.showDialog = true;
    },
    clickEdit(row) {
      this.errors = {};
      this.form = { ...row };
      this.showDialog = true;
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.showDialog = false;
          this.fetch();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || {};
        } else {
          this.$message.error("Error al guardar el servidor");
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    clickDelete(row) {
      this.destroy(`/${this.resource}/${row.id}`).then(() => this.fetch());
    },
    setDefault(row) {
      this.$http.post(`/${this.resource}/${row.id}/set-default`).then((response) => {
        this.$message({ message: response.data.message, type: response.data.success ? "success" : "error" });
        this.fetch();
      }).catch(() => {
        this.$message.error("Error al marcar como predeterminado");
      });
    }
  }
};
var _sfc_render$s = function render49() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin d-flex justify-content-between align-items-center" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Servidores WAHA")]), _c("button", { staticClass: "btn btn-light btn-sm", attrs: { "type": "button" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreate();
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo servidor")])]), _c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Cada servidor WAHA corre un único motor de conexión (NOWEB, GOWS, WEBJS o WPP). Registra aquí los servidores disponibles para que los tenants elijan a cuál conectarse cuando el proveedor activo sea WAHA. ")]), _c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticStyle: { "width": "100%" }, attrs: { "data": _vm.records } }, [_c("el-table-column", { attrs: { "prop": "name", "label": "Nombre" } }), _c("el-table-column", { attrs: { "prop": "key", "label": "Clave", "width": "140" } }), _c("el-table-column", { attrs: { "prop": "engine", "label": "Motor", "width": "100" } }), _c("el-table-column", { attrs: { "prop": "url", "label": "URL" } }), _c("el-table-column", { attrs: { "label": "Activo", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-tag", { attrs: { "type": scope.row.active ? "success" : "info", "size": "mini" } }, [_vm._v(" " + _vm._s(scope.row.active ? "Sí" : "No") + " ")])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Predeterminado", "width": "170" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [scope.row.is_default ? _c("el-tag", { attrs: { "type": "warning", "size": "mini" } }, [_vm._v("Predeterminado")]) : _c("el-button", { attrs: { "type": "text", "size": "mini" }, on: { "click": function($event) {
      return _vm.setDefault(scope.row);
    } } }, [_vm._v("Marcar predeterminado")])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Acciones", "width": "140" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_c("el-button", { attrs: { "type": "text", "size": "mini" }, on: { "click": function($event) {
      return _vm.clickEdit(scope.row);
    } } }, [_vm._v("Editar")]), _c("el-button", { staticClass: "text-danger", attrs: { "type": "text", "size": "mini" }, on: { "click": function($event) {
      return _vm.clickDelete(scope.row);
    } } }, [_vm._v("Eliminar")])];
  } }]) })], 1), !_vm.loading && !_vm.records.length ? _c("p", { staticClass: "text-muted mt-3" }, [_vm._v(" Aún no hay servidores WAHA registrados. ")]) : _vm._e(), !_vm.loading && _vm.records.length && !_vm.hasDefault ? _c("p", { staticClass: "text-muted mt-3" }, [_vm._v(" ⚠ No hay ningún servidor marcado como predeterminado — las conexiones nuevas con WAHA fallarán hasta que marques uno. ")]) : _vm._e()], 1), _c("el-dialog", { attrs: { "title": _vm.form.id ? "Editar servidor WAHA" : "Nuevo servidor WAHA", "visible": _vm.showDialog, "width": "520px" }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  } } }, [_c("el-form", { attrs: { "label-position": "top" }, nativeOn: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("el-form-item", { attrs: { "label": "Nombre", "error": _vm.fieldError("name") } }, [_c("el-input", { attrs: { "placeholder": "ej. WAHA Europa NOWEB" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } })], 1), _c("el-form-item", { attrs: { "label": "URL del servidor", "error": _vm.fieldError("url") } }, [_c("el-input", { attrs: { "placeholder": "https://waha.midominio.com" }, model: { value: _vm.form.url, callback: function($$v) {
    _vm.$set(_vm.form, "url", $$v);
  }, expression: "form.url" } })], 1), _c("el-form-item", { attrs: { "label": "API Key", "error": _vm.fieldError("api_key") } }, [_c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.api_key, callback: function($$v) {
    _vm.$set(_vm.form, "api_key", $$v);
  }, expression: "form.api_key" } })], 1), _c("el-form-item", { attrs: { "label": "Motor", "error": _vm.fieldError("engine") } }, [_c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.engine, callback: function($$v) {
    _vm.$set(_vm.form, "engine", $$v);
  }, expression: "form.engine" } }, [_c("el-option", { attrs: { "label": "NOWEB (Baileys)", "value": "NOWEB" } }), _c("el-option", { attrs: { "label": "GOWS", "value": "GOWS" } }), _c("el-option", { attrs: { "label": "WEBJS", "value": "WEBJS" } }), _c("el-option", { attrs: { "label": "WPP", "value": "WPP" } })], 1)], 1), _c("el-form-item", { attrs: { "label": "Notas (opcional)" } }, [_c("el-input", { model: { value: _vm.form.notes, callback: function($$v) {
    _vm.$set(_vm.form, "notes", $$v);
  }, expression: "form.notes" } })], 1), _c("el-form-item", [_c("el-switch", { attrs: { "active-text": "Activo" }, model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } })], 1)], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showDialog = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns$s = [];
var __component__$s = /* @__PURE__ */ normalizeComponent(
  _sfc_main$s,
  _sfc_render$s,
  _sfc_staticRenderFns$s,
  false,
  null,
  null,
  null,
  null
);
const SystemWahaServersIndex = __component__$s.exports;
const _sfc_main$r = {
  created() {
    this.fetch();
  },
  data() {
    return {
      resource: "configurations",
      loading_submit: false,
      form: {
        whatsapp_provider: "evolution"
      }
    };
  },
  methods: {
    async fetch() {
      try {
        const { data } = await this.$http.get(`${this.resource}/whatsapp-provider`);
        this.form.whatsapp_provider = data.whatsapp_provider || "evolution";
      } catch (e) {
      }
    },
    async submit() {
      this.loading_submit = true;
      try {
        const { data } = await this.$http.post(`${this.resource}/whatsapp-provider`, this.form);
        this.$message({ message: data.message || "Guardado", type: data.success ? "success" : "error" });
      } catch (e) {
        this.$message.error("Error al guardar");
      } finally {
        this.loading_submit = false;
      }
    }
  }
};
var _sfc_render$r = function render50() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Define qué proveedor usan las conexiones nuevas de WhatsApp (bot conversacional y envío de comprobantes) en toda la instalación. Cambiarlo no afecta a los tenants ya conectados con el proveedor anterior. ")]), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Proveedor")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.form.whatsapp_provider, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_provider", $$v);
  }, expression: "form.whatsapp_provider" } }, [_c("el-option", { attrs: { "label": "Evolution API", "value": "evolution" } }), _c("el-option", { attrs: { "label": "WAHA", "value": "waha" } })], 1)], 1), _vm.form.whatsapp_provider === "waha" ? _c("div", { staticClass: "alert alert-light border mt-2 mb-3" }, [_vm._v(' WAHA requiere registrar manualmente sus servidores (uno por motor: NOWEB, GOWS, WEBJS, WPP) antes de que un tenant pueda conectarse — ver la sección "Servidores WAHA" más abajo. ')]) : _vm._e(), _c("div", { staticClass: "text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)])])]);
};
var _sfc_staticRenderFns$r = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Proveedor de conexión WhatsApp")])]);
}];
var __component__$r = /* @__PURE__ */ normalizeComponent(
  _sfc_main$r,
  _sfc_render$r,
  _sfc_staticRenderFns$r,
  false,
  null,
  null,
  null,
  null
);
const SystemWhatsappProviderConfiguration = __component__$r.exports;
const cronOrderPayments_vue_vue_type_style_index_0_scoped_7e0768a0_lang = "";
const cronOrderPayments_vue_vue_type_style_index_1_lang = "";
const _sfc_main$q = {
  props: ["configuration"],
  data() {
    return {
      form: {
        active_cron: false,
        hour_generate_payment_order: "",
        day_before_due: "",
        send_notification_cron: false,
        qr_api_msg: ""
      },
      resource: "configurations",
      loading_submit: false,
      variablesDisponibles: {
        nombre: "Nombre del cliente",
        plan: "Nombre del plan",
        precios: "Precio del plan",
        fecha_vencimiento: "Fecha de vencimiento"
      }
    };
  },
  computed: {
    conteoVariables() {
      const counts = {};
      const texto = this.form.qr_api_msg || "";
      Object.keys(this.variablesDisponibles).forEach((key) => {
        const token = "{{" + key + "}}";
        const regex = new RegExp(this.escapeRegExp(token), "g");
        const matches = texto.match(regex);
        counts[key] = matches ? matches.length : 0;
      });
      return counts;
    }
  },
  methods: {
    /**
     * Carga el mensaje plano y lo convierte en HTML con tags atómicos.
     */
    loadMessage(text) {
      if (!text)
        return "";
      const allowedVariables = Object.keys(this.variablesDisponibles);
      text = text.replace(/@variable_(\w+)/g, "{{$1}}");
      let html = text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (match, variable) => {
        const v = variable.trim();
        if (allowedVariables.includes(v)) {
          return `<span class="variable-tag" contenteditable="false">{{${v}}}</span>`;
        }
        return match;
      });
      return html.replace(/\n/g, "<br>");
    },
    /**
     * Sincroniza el contenido del editor HTML hacia el modelo de datos plano.
     */
    syncMessage() {
      const el = this.$refs.editor;
      if (!el)
        return;
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = el.innerHTML;
      this.form.qr_api_msg = tempDiv.innerText;
    },
    onInput() {
      this.syncMessage();
    },
    /**
     * Maneja el pegado de texto para asegurar que solo entre texto plano.
     */
    onPaste(e) {
      const text = (e.originalEvent || e).clipboardData.getData("text/plain");
      document.execCommand("insertText", false, text);
      this.syncMessage();
    },
    /**
     * Inserta una variable como un span atómico en la posición actual del cursor.
     */
    insertarVariable(key) {
      const el = this.$refs.editor;
      if (!el)
        return;
      el.focus();
      const selection = window.getSelection();
      if (!selection.rangeCount)
        return;
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const span = document.createElement("span");
      span.className = "variable-tag";
      span.contentEditable = "false";
      span.innerText = `{{${key}}}`;
      range.insertNode(span);
      range.setStartAfter(span);
      range.setEndAfter(span);
      selection.removeAllRanges();
      selection.addRange(range);
      this.syncMessage();
    },
    submit() {
      this.syncMessage();
      this.loading_submit = true;
      this.$http.post(`${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          return this.$message.success("Configuración guardada correctamente");
        }
      }).catch((error) => {
        this.$message.error("Error al guardar la configuración");
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    manualSubmit() {
      try {
        this.syncMessage();
        this.loading_submit = true;
        const payload = { ...this.form };
        const csrfToken = document.head.querySelector('meta[name="csrf-token"]');
        const axiosConfig = csrfToken ? { headers: { "X-CSRF-TOKEN": csrfToken.content } } : {};
        this.$http.post(`${this.resource}`, payload, axiosConfig).then((response) => {
          if (response && response.data && response.data.success) {
            this.$message.success("Configuración de CRON guardada correctamente");
            setTimeout(() => {
              window.location.reload();
            }, 1200);
          } else {
            const msg = response && response.data ? response.data.message : "Error al guardar";
            this.$message.error(msg);
          }
        }).catch((err) => {
          console.error("Error al guardar:", err);
          this.$message.error("Error al guardar la configuración");
        }).finally(() => {
          this.loading_submit = false;
        });
      } catch (e) {
        console.error(e);
        this.loading_submit = false;
      }
    },
    escapeRegExp(string) {
      return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  },
  mounted() {
    this.$nextTick(() => {
      if (this.$refs.editor) {
        this.$refs.editor.innerHTML = this.loadMessage(this.form.qr_api_msg);
      }
      document.execCommand("defaultParagraphSeparator", false, "br");
    });
  },
  created() {
    if (this.configuration) {
      this.form.day_before_due = this.configuration.day_before_due || 3;
      this.form.hour_generate_payment_order = this.configuration.hour_generate_payment_order || "09:00:00";
      this.form.active_cron = Boolean(this.configuration.active_cron);
      this.form.send_notification_cron = Boolean(this.configuration.send_notification_cron);
      this.form.qr_api_msg = this.configuration.qr_api_msg || "";
    }
  }
};
var _sfc_render$q = function render51() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("form", { staticClass: "row card-body px-0", attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.submit }, model: { value: _vm.form.active_cron, callback: function($$v) {
    _vm.$set(_vm.form, "active_cron", $$v);
  }, expression: "form.active_cron" } }, [_vm._v(" Activar tareas automáticas CRON ")]), _vm._m(1)], 1), _vm.form.active_cron ? _c("div", { staticClass: "col-md-12 container" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group position-relative form-days-cron" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Dias antes del vencimiento ")]), _c("el-input", { attrs: { "type": "number", "min": 1, "max": 25, "placeholder": "Ingrese su dia" }, model: { value: _vm.form.day_before_due, callback: function($$v) {
    _vm.$set(_vm.form, "day_before_due", $$v);
  }, expression: "form.day_before_due" } }), _c("span", { staticClass: "day-span-cron" }, [_vm._v("Dias")])], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Hora para generar la orden ")]), _c("el-time-select", { staticClass: "w-100", attrs: { "picker-options": {
    start: "00:00",
    end: "23:59",
    step: "01:00"
    // ← salto de 1 hora
  }, "placeholder": "Ingrese su hora" }, model: { value: _vm.form.hour_generate_payment_order, callback: function($$v) {
    _vm.$set(_vm.form, "hour_generate_payment_order", $$v);
  }, expression: "form.hour_generate_payment_order" } })], 1)]), _c("div", { staticClass: "col-md-12 mt-2" }, [_c("el-switch", { on: { "change": _vm.submit }, model: { value: _vm.form.send_notification_cron, callback: function($$v) {
    _vm.$set(_vm.form, "send_notification_cron", $$v);
  }, expression: "form.send_notification_cron" } }), _c("span", [_vm._v(" Habilitar notificaciones: ")])], 1), _vm.form.send_notification_cron ? _c("div", [_c("span", { staticStyle: { "opacity": "0.4" } }, [_vm._v(" Luego de haberse generado las ordenes, las notificaciones se enviarán automáticamente por WhatsApp y Email (debe configurar previamente ambos servicios). ")]), _c("div", { staticClass: "mt-2" }, [_c("h4", [_vm._v(" Plantilla de mensaje ")]), _vm._m(2), _c("div", { staticClass: "editor-container message-editor-container" }, [_c("div", { ref: "editor", staticClass: "atomic-editor", attrs: { "contenteditable": "true", "spellcheck": "false", "placeholder": "Escribe aquí tu mensaje. Las variables se resaltarán automáticamente..." }, on: { "input": _vm.onInput, "paste": function($event) {
    $event.preventDefault();
    return _vm.onPaste.apply(null, arguments);
  } } })]), _c("div", { staticClass: "mt-3" }, [_c("nav", { staticStyle: { "opacity": "1" } }, [_c("span", { staticClass: "text-secondary small d-block mb-2" }, [_vm._v("Variables disponibles (haz clic para insertar):")]), _c("div", { staticClass: "d-flex align-items-center flex-wrap gap-2 variables-container" }, _vm._l(_vm.variablesDisponibles, function(label, key) {
    return _c("el-tooltip", { key, attrs: { "content": label, "placement": "bottom", "effect": "light" } }, [_c("el-button", { staticClass: "variable-btn", attrs: { "size": "mini", "type": "primary", "plain": "" }, on: { "click": function($event) {
      return _vm.insertarVariable(key);
    } } }, [_c("span", { domProps: { "textContent": _vm._s("{{" + key + "}}") } }), _vm.conteoVariables[key] > 0 ? _c("span", { staticClass: "variable-badge" }, [_vm._v(" " + _vm._s(_vm.conteoVariables[key]) + " ")]) : _vm._e()])], 1);
  }), 1)])])])]) : _vm._e(), _c("div", { staticClass: "col-md-12 text-end pt-2" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_submit }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.manualSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar Configuración")])], 1)])]) : _vm._e()])])]);
};
var _sfc_staticRenderFns$q = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de tareas automáticas ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "ms-2" }, [_c("span", { staticStyle: { "opacity": "0.4" } }, [_vm._v(" Habilita el sistema para generar y enviar recordatorios de pagos de pago automáticamente. ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticStyle: { "opacity": "0.7" } }, [_c("span", { staticStyle: { "border-bottom": "2px solid #409eff !important", "opacity": "1 !important", "padding-bottom": "1px", "font-weight": "500" } }, [_vm._v("Personaliza el mensaje que recibirán los clientes.")]), _vm._v(" Usa variables para datos dinámicos.")]);
}];
var __component__$q = /* @__PURE__ */ normalizeComponent(
  _sfc_main$q,
  _sfc_render$q,
  _sfc_staticRenderFns$q,
  false,
  null,
  "7e0768a0",
  null,
  null
);
const SystemConfigurationCronOrderPayments = __component__$q.exports;
const _sfc_main$p = {
  props: ["showDialogOrder", "clients", "recordId"],
  data() {
    return {
      form: {},
      resource: "payment-orders",
      loading_submit: false
    };
  },
  methods: {
    open() {
      this.initForm();
      if (this.recordId) {
        this.form.client_id = this.recordId;
      }
    },
    close() {
      this.$emit("update:showDialogOrder", false);
    },
    initForm() {
      this.form = {
        client_id: null,
        amount: null,
        description: null,
        date_of_due: hooks().format("YYYY-MM-DD")
      };
    },
    submit() {
      this.$http.post(`/${this.resource}/create`, this.form).then((response) => {
        console.log(response.data);
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$emit("refresh-records");
          this.close();
        } else {
          this.$message.warning(response.data.message);
        }
      });
    }
  }
};
var _sfc_render$p = function render52() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Crear Orden de Pago Manual", "visible": _vm.showDialogOrder }, on: { "open": _vm.open, "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Empresa")]), _c("el-select", { attrs: { "filterable": "", "clearable": "", "placeholder": "Seleccione una empresa" }, model: { value: _vm.form.client_id, callback: function($$v) {
    _vm.$set(_vm.form, "client_id", $$v);
  }, expression: "form.client_id" } }, _vm._l(_vm.clients.filter((c) => c.name !== "Todos" && c.id !== "all"), function(client) {
    return _c("el-option", { key: client.id, attrs: { "label": client.name, "value": client.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de vencimiento")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "value-format": "yyyy-MM-dd", "default-time": "00:00:00", "placeholder": "Elija la fecha de vencimiento de la orden" }, model: { value: _vm.form.date_of_due, callback: function($$v) {
    _vm.$set(_vm.form, "date_of_due", $$v);
  }, expression: "form.date_of_due" } })], 1)]), _c("div", { staticClass: "col-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto")]), _c("el-input", { attrs: { "type": "text", "placeholder": "Ingrese el monto" }, model: { value: _vm.form.amount, callback: function($$v) {
    _vm.$set(_vm.form, "amount", $$v);
  }, expression: "form.amount" } })], 1)]), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Concepto")]), _c("el-input", { attrs: { "type": "text", "placeholder": "Ingrese el concepto" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } })], 1)]), _c("div", { staticClass: "sub-title text-muted my-3" }, [_c("small", [_vm._v("Recuerda que las órdenes manuales le ayudaran a dar seguimiento de pagos como cotizaciones u otros de forma interna. Estas NO generan bloqueos automáticos en las cuentas de tus clientes.")])])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit }, on: { "click": function($event) {
    _vm.form.notify = false;
  } } }, [_vm._v("Crear orden")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit }, on: { "click": function($event) {
    _vm.form.notify = true;
  } } }, [_vm._v("Crear y notificar Orden")])], 1)]);
};
var _sfc_staticRenderFns$p = [];
var __component__$p = /* @__PURE__ */ normalizeComponent(
  _sfc_main$p,
  _sfc_render$p,
  _sfc_staticRenderFns$p,
  false,
  null,
  null,
  null,
  null
);
const CreateOrder = __component__$p.exports;
const _sfc_main$o = {
  props: ["showDialogEditClient", "client", "resource"],
  data() {
    return {
      plans: [],
      periods: [],
      form: {},
      errors: {},
      loading_submit: false
    };
  },
  methods: {
    open() {
      this.initForm();
      this.form = this.client;
      this.getTables();
    },
    close() {
      this.errors = {};
      this.loading_submit = false;
      this.$emit("update:showDialogEditClient", false);
    },
    initForm() {
      this.form = {
        client_id: null,
        price: null,
        phone_ws: null,
        contact_email: null,
        plan_id: null,
        plan_period_id: null,
        start_billing_cycle: null
      };
    },
    getTables() {
      this.$http.get(`/payment-orders/client/tables`).then(({ data }) => {
        this.plans = data.plans;
        this.periods = data.periods;
      });
    },
    submit() {
      this.loading_submit = true;
      this.$http.post(`/payment-orders/updateClient/${this.client.id}`, this.form).then((response) => {
        if (response.data.success) {
          this.$emit("refresh-records");
          this.close();
          this.$notify({
            title: "Éxito",
            message: "Se actualizó correctamente",
            type: "success"
          });
        } else {
          this.$notify({
            title: "Error",
            message: "Ocurrió un error al actualizar",
            type: "error"
          });
          this.loading_submit = false;
        }
      }).catch((error) => {
        this.loading_submit = false;
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$notify({
            title: "Error",
            message: "Ocurrió un error al actualizar",
            type: "error"
          });
        }
      });
    }
  }
};
var _sfc_render$o = function render53() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Actualizar Información de Contacto y del Servicio", "visible": _vm.showDialogEditClient, "close-on-click-modal": false }, on: { "open": _vm.open, "close": _vm.close } }, [_c("div", { staticClass: "sub-title text-muted" }, [_c("small", [_vm._v("Estos datos son utilizados para la generación de las órdenes automáticas, además del envío de notificaciones por correo y WhatsApp. Esto no modifica los datos de la cuenta de la empresa creada.")])]), _c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre ")]), _c("el-input", { attrs: { "type": "text" }, model: { value: _vm.form.client_name, callback: function($$v) {
    _vm.$set(_vm.form, "client_name", $$v);
  }, expression: "form.client_name" } })], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Correo ")]), _c("el-input", { attrs: { "type": "text" }, model: { value: _vm.form.contact_email, callback: function($$v) {
    _vm.$set(_vm.form, "contact_email", $$v);
  }, expression: "form.contact_email" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group position-relative form-whatsapp" }, [_c("span", { staticClass: "number-code-country text-muted" }, [_vm._v("+51")]), _c("label", { staticClass: "control-label" }, [_vm._v(" Whatsapp ")]), _c("el-input", { attrs: { "type": "text" }, model: { value: _vm.form.phone_ws, callback: function($$v) {
    _vm.$set(_vm.form, "phone_ws", $$v);
  }, expression: "form.phone_ws" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Plan ")]), _c("el-select", { attrs: { "placeholder": "Seleccione un plan" }, model: { value: _vm.form.plan_id, callback: function($$v) {
    _vm.$set(_vm.form, "plan_id", $$v);
  }, expression: "form.plan_id" } }, _vm._l(_vm.plans, function(plan) {
    return _c("el-option", { key: plan.id, attrs: { "label": plan.name, "value": plan.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de activación ")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "clearable": "", "value-format": "yyyy-MM-dd", "default-time": "00:00:00" }, model: { value: _vm.form.start_billing_cycle, callback: function($$v) {
    _vm.$set(_vm.form, "start_billing_cycle", $$v);
  }, expression: "form.start_billing_cycle" } }), _vm.errors.start_billing_cycle ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(
    _vm.errors.start_billing_cycle[0]
  ) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Precio ")]), _c("el-input", { attrs: { "type": "text" }, model: { value: _vm.form.price, callback: function($$v) {
    _vm.$set(_vm.form, "price", $$v);
  }, expression: "form.price" } })], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Periodos ")]), _c("el-select", { attrs: { "placeholder": "Seleccione un periodo" }, model: { value: _vm.form.plan_period_id, callback: function($$v) {
    _vm.$set(_vm.form, "plan_period_id", $$v);
  }, expression: "form.plan_period_id" } }, _vm._l(_vm.periods, function(period) {
    return _c("el-option", { key: period.id, attrs: { "label": period.name, "value": period.id } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Fecha de finalización ")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "clearable": "", "value-format": "yyyy-MM-dd", "default-time": "00:00:00", "placeholder": "Elija la fecha de finalización del servicio" }, model: { value: _vm.form.ending_billing_cycle, callback: function($$v) {
    _vm.$set(_vm.form, "ending_billing_cycle", $$v);
  }, expression: "form.ending_billing_cycle" } })], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$o = [];
var __component__$o = /* @__PURE__ */ normalizeComponent(
  _sfc_main$o,
  _sfc_render$o,
  _sfc_staticRenderFns$o,
  false,
  null,
  null,
  null,
  null
);
const EditClient = __component__$o.exports;
const index_vue_vue_type_style_index_0_scoped_bc6bf690_lang = "";
const _sfc_main$n = {
  data() {
    return {
      showDialog: false,
      resource: "payment-orders",
      clients: [],
      clientPlans: [],
      records: [],
      filters: {},
      status: [],
      payments_records: [],
      showDialogOrder: false,
      showDialogPayment: false,
      showDialogEditClient: false,
      recordId: null,
      check_active_cron: false,
      isFiltersVisible: false,
      originalFilters: {}
    };
  },
  components: {
    CreateOrder,
    EditClient
  },
  async created() {
    await this.getTables();
    this.initFilters();
    await this.getRecords();
    if (!this.check_active_cron) {
      this.$notify({
        title: "Información",
        message: "Debe habilitar el cron desde configuraciones para que este modulo funcione correctamente",
        type: "warning"
      });
    }
  },
  computed: {
    getClient() {
      return this.clientPlans.find((client) => client.id === this.filters.client_id) || {};
    },
    sortedPayments() {
      const order = [2, 1, 3, 4];
      return this.payments_records.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    },
    filtersChanged() {
      return JSON.stringify(this.filters) !== JSON.stringify(this.originalFilters);
    },
    sortedClientPays() {
      var _a;
      if (!((_a = this.getClient) == null ? void 0 : _a.pays))
        return [];
      const order = [2, 1, 3, 4];
      return this.getClient.pays.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
  },
  methods: {
    initForm() {
      this.form = {};
    },
    initFilters() {
      this.filters = {};
      this.originalFilters = { ...this.filters };
    },
    toggleFilters() {
      this.isFiltersVisible = !this.isFiltersVisible;
    },
    reload() {
      this.getTables();
      this.getRecords();
    },
    viewButtonCancel(record) {
      return record.order_state_id != 4 || record.order_state_id == 1;
    },
    viewButtonPay(record) {
      return record.order_state_id == 1 || record.order_state_id == 3;
    },
    getClassState(state_order_id) {
      switch (state_order_id) {
        case 1:
          return "badge badge-warning";
        case 2:
          return "badge badge-success";
        case 3:
          return "badge badge-danger";
        case 4:
          return "badge badge-dark";
      }
    },
    getClassStatePay(state_order_id) {
      switch (state_order_id) {
        case 1:
          return "var(--warning)";
        case 2:
          return "var(--success)";
        case 3:
          return "var(--danger)";
        case 4:
          return "var(--muted)";
      }
    },
    getTextClassPay(state_order_id) {
      switch (state_order_id) {
        case 1:
          return "text-warning";
        case 2:
          return "text-success";
        case 3:
          return "text-danger";
        case 4:
          return "text-secondary";
      }
    },
    async getTables() {
      await this.$http.get(`/${this.resource}/tables`).then((response) => {
        this.clients = response.data.clients;
        this.clientPlans = response.data.clientPlans;
        this.status = response.data.status;
        this.check_active_cron = response.data.active_cron;
      });
    },
    async getRecords() {
      await this.$http.get(`/${this.resource}/records`, { params: this.filters }).then((response) => {
        this.records = response.data.data.map((record) => {
          if (record.amount !== null && record.amount !== void 0) {
            record.amount = parseFloat(record.amount).toFixed(2);
          }
          return record;
        });
        this.payments_records = response.data.pays;
      });
    },
    actionsPaymentOrder(action, id) {
      this.$http.get(`/${this.resource}/${action}/${id}`).then((response) => {
        if (response.data.success) {
          this.$message({
            message: response.data.message,
            type: "success"
          });
          this.reload();
        } else {
          this.$message({
            message: response.data.message,
            type: "error"
          });
        }
      });
    },
    updateTable(id) {
      let it = this.records.find((item) => item.id === id);
      let form = {
        id,
        price: it.amount,
        date_of_due: it.due_date
      };
      this.$http.post(`/${this.resource}/updateTable`, form).then((response) => {
        if (response.data.success) {
          this.$message({
            message: response.data.message,
            type: "success"
          });
          this.reload();
        }
      });
    },
    searchRemoteCustomers(query) {
      if (query.length < 3) {
        return;
      }
      this.$http.get(`/clients/search`, { params: { query } }).then((response) => {
        this.clients = response.data.clients;
      });
    },
    getIconPay(id) {
      switch (id) {
        case 1:
          return `
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon icon-tabler icons-tabler-filled icon-tabler-clock-hour-4 icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M17 3.34a10 10 0 1 1 -15 8.66l.005 -.324a10 10 0 0 1 14.995 -8.336m-5 2.66a1 1 0 0 0 -1 1v5.026l.009 .105l.02 .107l.04 .129l.048 .102l.046 .078l.042 .06l.069 .08l.088 .083l.083 .062l3 2a1 1 0 1 0 1.11 -1.664l-2.555 -1.704v-4.464a1 1 0 0 0 -.883 -.993z" /></svg>`;
        case 2:
          return `
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon icon-tabler icons-tabler-filled icon-tabler-circle-check icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-1.293 5.953a1 1 0 0 0 -1.32 -.083l-.094 .083l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.403 1.403l.083 .094l2 2l.094 .083a1 1 0 0 0 1.226 0l.094 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z" /></svg>`;
        case 3:
          return `
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" class="icon icon-tabler icons-tabler-filled icon-tabler-alert-triangle icon-transparent"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 1.67c.955 0 1.845 .467 2.39 1.247l.105 .16l8.114 13.548a2.914 2.914 0 0 1 -2.307 4.363l-.195 .008h-16.225a2.914 2.914 0 0 1 -2.582 -4.2l.099 -.185l8.11 -13.538a2.914 2.914 0 0 1 2.491 -1.403zm.01 13.33l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007zm-.01 -7a1 1 0 0 0 -.993 .883l-.007 .117v4l.007 .117a1 1 0 0 0 1.986 0l.007 -.117v-4l-.007 -.117a1 1 0 0 0 -.993 -.883z" /></svg>`;
        case 4:
          return `
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-ban icon-transparent-ban"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M5.7 5.7l12.6 12.6" /></svg>`;
        default:
          return "";
      }
    },
    onCopyLink() {
      this.$message.success("Link de pago copiado al portapapeles");
    },
    onErrorLink() {
      this.$message.error("No se pudo copiar el link de pago");
    },
    formatDecimal(record) {
      if (record.amount === "" || record.amount === null || record.amount === void 0)
        return;
      const val = parseFloat(record.amount);
      if (!isNaN(val)) {
        record.amount = val.toFixed(2);
      } else {
        record.amount = "0.00";
      }
    }
  }
};
var _sfc_render$n = function render54() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/payment-orders" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-credit-card", staticStyle: { "margin-top": "-3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M3 10l18 0" } }), _c("path", { attrs: { "d": "M7 15l.01 0" } }), _c("path", { attrs: { "d": "M11 15l2 0" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.showDialogOrder = true;
  } } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nueva Orden")])])]), _c("div", { staticClass: "col-md-12 container" }, [_c("div", { staticClass: "row" }, [_vm._l(_vm.sortedPayments, function(pay) {
    return [_c("div", { staticClass: "col-12 col-sm-6 col-lg-3 mb-3 mb-md-2" }, [_c("div", { staticClass: "status-container p-3 d-flex align-items-center justify-content-between", style: { backgroundColor: _vm.getClassStatePay(pay.id) } }, [_c("div", [_c("span", { staticClass: "status-price" }, [_vm._v("S/ " + _vm._s(parseFloat(pay.total).toFixed(2)))]), _c("p", { staticClass: "m-0" }, [_vm._v(_vm._s(pay.name))])]), _c("div", { domProps: { "innerHTML": _vm._s(_vm.getIconPay(pay.id)) } })])])];
  })], 2)]), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body mx-2" }, [_c("div", { staticClass: "btn-filter-content mb-3 d-flex" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isFiltersVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleFilters } }, [_vm._v(" " + _vm._s(_vm.isFiltersVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _vm.isFiltersVisible ? _c("el-button", { attrs: { "type": "secondary", "icon": "el-icon-search" }, on: { "click": function($event) {
    return _vm.getRecords();
  } } }, [_vm._v(" Aplicar filtros ")]) : _vm._e(), _vm.filtersChanged ? _c("el-button", { attrs: { "type": "secondary", "icon": "el-icon-refresh" }, on: { "click": function($event) {
    _vm.initFilters();
    _vm.getRecords();
  } } }, [_vm._v(" Limpiar filtros ")]) : _vm._e()], 1), _vm.isFiltersVisible ? _c("div", { staticClass: "filter-section" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Buscar cliente")]), _c("el-select", { attrs: { "filterable": "", "remote": "", "remote-method": _vm.searchRemoteCustomers }, model: { value: _vm.filters.client_id, callback: function($$v) {
    _vm.$set(_vm.filters, "client_id", $$v);
  }, expression: "filters.client_id" } }, _vm._l(_vm.clients, function(client) {
    return _c("el-option", { key: client.id, attrs: { "label": client.name, "value": client.id } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("el-select", { model: { value: _vm.filters.order_state_id, callback: function($$v) {
    _vm.$set(_vm.filters, "order_state_id", $$v);
  }, expression: "filters.order_state_id" } }, _vm._l(_vm.status, function(state) {
    return _c("el-option", { key: state.id, attrs: { "label": state.name, "value": state.id } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de inicio")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "type": "date", "placeholder": "Fecha de inicio" }, model: { value: _vm.filters.date_start, callback: function($$v) {
    _vm.$set(_vm.filters, "date_start", $$v);
  }, expression: "filters.date_start" } })], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de fin")]), _c("el-date-picker", { staticClass: "w-100", attrs: { "type": "date", "placeholder": "Fecha de fin" }, model: { value: _vm.filters.date_end, callback: function($$v) {
    _vm.$set(_vm.filters, "date_end", $$v);
  }, expression: "filters.date_end" } })], 1)])]) : _vm._e(), _vm.filters.client_id ? _c("div", { staticClass: "col-md-12 mt-3 card-filters-client px-0" }, [_c("header", { staticClass: "card-filters-header p-3" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 text-center position-relative" }, [_c("strong", { staticClass: "client-name" }, [_vm._v(" " + _vm._s(_vm.getClient.name) + " (" + _vm._s(_vm.getClient.number) + ") ")]), _c("div", { staticClass: "container-edit-delete d-flex" }, [_c("button", { staticClass: "btn btn-light btn-sm me-2 d-flex align-items-center justify-content-center", attrs: { "type": "button", "title": "Editar cliente" }, on: { "click": function($event) {
    _vm.showDialogEditClient = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-light btn-sm d-flex align-items-center justify-content-center", attrs: { "type": "button", "title": "Nueva orden" }, on: { "click": function($event) {
    _vm.showDialogOrder = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })])])])])]), _c("div", { staticClass: "row mt-3 d-flex justify-content-center" }, [_vm.getClient.client_name || _vm.getClient.contact_email ? _c("div", { staticClass: "col-md-4 text-center" }, [_c("span", [_vm._v(" " + _vm._s(_vm.getClient.client_name) + " ")]), _c("br"), _c("strong", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.getClient.contact_email) + " ")])]) : _vm._e(), _vm.getClient.phone_ws ? _c("div", { staticClass: "col-md-4 text-center" }, [_c("span", [_vm._v(" WHATSAPP ")]), _c("br"), _c("strong", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.getClient.phone_ws) + " ")])]) : _vm._e(), _vm.getClient.created_at || _vm.getClient.diff_time_creation ? _c("div", { staticClass: "col-md-4 text-center" }, [_c("span", [_vm._v(" CREADO " + _vm._s(_vm.getClient.created_at) + " ")]), _c("br"), _c("strong", { staticClass: "text-center" }, [_vm._v(" " + _vm._s(_vm.getClient.diff_time_creation) + " ")])]) : _vm._e()])]), _c("article", [_c("div", { staticClass: "col-md-12 container border-bottom-filters" }, [_c("div", { staticClass: "row row-cols-4" }, [_vm._l(_vm.sortedClientPays, function(pay) {
    return [_c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(pay.name) + " ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay", class: _vm.getTextClassPay(pay.id) }, [_vm._v(" S/ " + _vm._s(parseFloat(pay.total).toFixed(2)) + " ")])])];
  })], 2)]), _c("div", { staticClass: "col-md-12 container" }, [_c("div", { staticClass: "row row-cols-5" }, [_c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" PLAN ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay" }, [_vm._v(" " + _vm._s(_vm.getClient.plan.name) + " ")])]), _c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" PRECIO ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay" }, [_vm._v(" S/ " + _vm._s(parseFloat(_vm.getClient.plan.price).toFixed(2)) + " ")])]), _c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" PERIODO ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay" }, [_vm._v(" " + _vm._s(_vm.getClient.plan.period) + " ")])]), _c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" SERVICIO ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay", class: _vm.getClient.plan.active ? "text-success" : "text-danger" }, [_vm._v(" " + _vm._s(_vm.getClient.plan.active ? "Activo" : "Inactivo") + " ")])]), _c("div", { staticClass: "col text-center p-3" }, [_c("span", { staticClass: "text-muted" }, [_vm._v(" Vence " + _vm._s(_vm.getClient.plan.date_of_ending) + " ")]), _c("br"), _c("strong", { staticClass: "text-center price-pay" }, [_vm._v(" " + _vm._s(_vm.getClient.plan.diff_date_of_ending) + " ")])])])])])]) : _vm._e(), _c("div", { staticClass: "table-responsive mt-4" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.records, function(record) {
    return _c("tr", { key: record.id }, [_c("td", { staticClass: "text-start fw-bold" }, [_c("span", [_vm._v(" #" + _vm._s(record.order) + " ")]), _c("br"), record.created_by === "Manual" ? [_c("span", { staticClass: "text-center badge badge-info badge-pill" }, [_vm._v(" " + _vm._s(record.created_by) + " ")])] : [_c("span", { staticClass: "text-center badge badge-pill badge-secondary" }, [_vm._v(" " + _vm._s(record.created_by) + " ")])]], 2), _c("td", { staticClass: "client-column" }, [_vm._v(" " + _vm._s(record.client) + " "), _c("br"), _c("span", { staticClass: "description-text text-muted" }, [_vm._v(" " + _vm._s(record.description) + " ")])]), _c("td", { staticClass: "amount-column" }, [_c("el-input", { attrs: { "disabled": record.order_state_id == 4 || record.order_state_id == 2, "size": "small", "type": "number", "step": "0.01", "min": "0" }, on: { "blur": function($event) {
      return _vm.formatDecimal(record);
    }, "change": function($event) {
      return _vm.updateTable(record.id);
    } }, model: { value: record.amount, callback: function($$v) {
      _vm.$set(record, "amount", $$v);
    }, expression: "record.amount" } })], 1), _c("td", { staticClass: "datetime-column" }, [_c("el-date-picker", { attrs: { "disabled": record.order_state_id == 4 || record.order_state_id == 2, "value-format": "yyyy-MM-dd", "default-time": "00:00:00", "placeholder": "Elija la fecha de vencimiento de la orden" }, on: { "change": function($event) {
      return _vm.updateTable(record.id);
    } }, model: { value: record.due_date, callback: function($$v) {
      _vm.$set(record, "due_date", $$v);
    }, expression: "record.due_date" } })], 1), _c("td", [_c("span", { staticClass: "badge badge-pill text-center", class: [_vm.getClassState(record.order_state_id)] }, [_vm._v(" " + _vm._s(record.order_state) + " ")]), _c("br"), record.date_of_payment ? _c("span", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(record.date_of_payment) + " ")]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [record.notifications >= 1 ? _c("span", { staticClass: "text-center badge badge-info badge-pill" }, [_vm._v(" " + _vm._s(record.notifications) + " ")]) : _vm._e(), _c("br"), record.diff_notification ? _c("span", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(record.diff_notification))]) : _vm._e()]), _c("td", { staticClass: "text-center" }, [record.url_view ? _c("el-button", { directives: [{ name: "clipboard", rawName: "v-clipboard:copy", value: record.url_view, expression: "record.url_view", arg: "copy" }, { name: "clipboard", rawName: "v-clipboard:success", value: _vm.onCopyLink, expression: "onCopyLink", arg: "success" }, { name: "clipboard", rawName: "v-clipboard:error", value: _vm.onErrorLink, expression: "onErrorLink", arg: "error" }], staticClass: "copy-link-btn", attrs: { "type": "text", "size": "small", "title": "Copiar link de pago" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-link", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 15l6 -6" } }), _c("path", { attrs: { "d": "M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" } }), _c("path", { attrs: { "d": "M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" } })])]) : _vm._e()], 1), _c("td", { staticClass: "text-end" }, [!(record.order_state_id == 4 || record.order_state_id == 2) ? [_c("el-dropdown", { attrs: { "trigger": "click", "size": "small" } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text", "size": "small" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.actionsPaymentOrder("notify", record.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-mail me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" } }), _c("path", { attrs: { "d": "M3 7l9 6l9 -6" } })]), _vm._v(" Notificar ")]), _vm.viewButtonPay(record) ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.actionsPaymentOrder("pays", record.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3" } }), _c("path", { attrs: { "d": "M7 9m0 1a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z" } }), _c("path", { attrs: { "d": "M12 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } })]), _vm._v(" Pagar ")]) : _vm._e(), _vm.viewButtonCancel(record) ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.actionsPaymentOrder("cancel", record.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-ban me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M5.7 5.7l12.6 12.6" } })]), _vm._v(" Anular ")]) : _vm._e()], 1)], 1)] : [_vm._m(2, true)]], 2)]);
  }), 0)])])])]), _c("create-order", { attrs: { "showDialogOrder": _vm.showDialogOrder, "clients": _vm.clients, "resource": _vm.resource, "recordId": _vm.getClient.id }, on: { "update:showDialogOrder": function($event) {
    _vm.showDialogOrder = $event;
  }, "update:show-dialog-order": function($event) {
    _vm.showDialogOrder = $event;
  }, "refresh-records": function($event) {
    return _vm.reload();
  } } }), _c("edit-client", { attrs: { "showDialogEditClient": _vm.showDialogEditClient, "client": _vm.getClient }, on: { "update:showDialogEditClient": function($event) {
    _vm.showDialogEditClient = $event;
  }, "update:show-dialog-edit-client": function($event) {
    _vm.showDialogEditClient = $event;
  }, "refresh-records": function($event) {
    return _vm.reload();
  } } })], 1);
};
var _sfc_staticRenderFns$n = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Administración de pagos")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "text-start" }, [_vm._v(" ID de orden ")]), _c("th", { staticClass: "client-column" }, [_vm._v(" Cliente ")]), _c("th", { staticClass: "amount-column" }, [_vm._v(" Monto ")]), _c("th", { staticClass: "datetime-column" }, [_vm._v(" Fecha de vencimiento ")]), _c("th", [_vm._v(" Estado ")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Notificaciones ")]), _c("th", { staticClass: "text-center" }, [_vm._v(" Link de pago ")]), _c("th", { staticClass: "text-end" }, [_vm._v(" Acciones ")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "text-muted small d-inline-flex align-items-center text-center" }, [_vm._v(" Sin"), _c("br"), _vm._v(" acciones ")]);
}];
var __component__$n = /* @__PURE__ */ normalizeComponent(
  _sfc_main$n,
  _sfc_render$n,
  _sfc_staticRenderFns$n,
  false,
  null,
  "bc6bf690",
  null,
  null
);
const SystemPaymentsIndex = __component__$n.exports;
const paymentView_vue_vue_type_style_index_0_scoped_0f4b2eaf_lang = "";
const _sfc_main$m = {
  props: {
    payment_order: {
      type: Object,
      required: true
    },
    client: {
      type: Object,
      required: true
    },
    plan: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      paid: false,
      form: {
        amount: 0,
        currency: "PEN",
        orderId: "",
        description: "",
        customer: {
          name: "",
          email: "",
          phone: "",
          lastName: ""
        }
      }
    };
  },
  computed: {
    stateClass() {
      switch (this.payment_order.state_id) {
        case 1:
          return "state-warning";
        case 2:
          return "state-success";
        case 3:
          return "state-danger";
        case 4:
          return "state-dark";
        default:
          return "state-warning";
      }
    }
  },
  created() {
    this.form.amount = this.payment_order.amount * 100;
    this.form.currency = "PEN";
    this.form.orderId = this.payment_order.order;
    this.form.description = this.payment_order.description;
    this.form.customer.name = this.client.client_name || this.client.name;
    this.form.customer.email = this.client.contact_email;
  },
  methods: {
    formatMoney(value) {
      const val = parseFloat(value);
      return isNaN(val) ? "0.00" : val.toFixed(2);
    },
    async submit(data) {
      let response = await this.$http.post(
        "/payment-orders/payment-view/pays",
        {
          uuid: this.payment_order.uuid,
          status: data.status
        }
      );
      console.log(response);
      this.paid = response.data.paid;
    }
  }
};
var _sfc_render$m = function render55() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "payment-page" }, [_c("div", { staticClass: "payment-card" }, [_c("header", { staticClass: "payment-header" }, [_c("div", { staticClass: "brand" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-credit-card", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" } }), _c("path", { attrs: { "d": "M3 10l18 0" } }), _c("path", { attrs: { "d": "M7 15l.01 0" } }), _c("path", { attrs: { "d": "M11 15l2 0" } })]), _c("span", [_vm._v("Orden de pago")])]), _c("span", { staticClass: "badge-state", class: _vm.stateClass }, [_vm._v(_vm._s(_vm.payment_order.state))])]), _c("section", { staticClass: "amount-section" }, [_c("span", { staticClass: "amount-label" }, [_vm._v("Total a pagar")]), _c("span", { staticClass: "amount-value" }, [_vm._v(_vm._s(_vm.payment_order.currency) + " " + _vm._s(_vm.formatMoney(_vm.payment_order.amount)))]), _c("span", { staticClass: "order-number" }, [_vm._v("Orden #" + _vm._s(_vm.payment_order.order))])]), _c("section", { staticClass: "info-block" }, [_c("h4", { staticClass: "info-title" }, [_vm._v("Detalle del pago")]), _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Concepto")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.payment_order.description))])]), _vm.payment_order.due_date ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Fecha de vencimiento")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.payment_order.due_date))])]) : _vm._e(), _vm.payment_order.is_paid && _vm.payment_order.date_of_payment ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Fecha de pago")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.payment_order.date_of_payment))])]) : _vm._e()]), _vm.plan ? _c("section", { staticClass: "info-block" }, [_c("h4", { staticClass: "info-title" }, [_vm._v("Servicio contratado")]), _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Plan")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.plan.name))])]), _vm.plan.period ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Periodo")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.plan.period))])]) : _vm._e(), _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Precio del plan")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.payment_order.currency) + " " + _vm._s(_vm.formatMoney(_vm.plan.price)))])]), _vm.plan.date_of_ending ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Vence el")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.plan.date_of_ending))])]) : _vm._e(), _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Estado del servicio")]), _c("span", { staticClass: "info-value", class: _vm.plan.active ? "text-success" : "text-danger" }, [_vm._v(" " + _vm._s(_vm.plan.active ? "Activo" : "Inactivo") + " ")])])]) : _vm._e(), _c("section", { staticClass: "info-block" }, [_c("h4", { staticClass: "info-title" }, [_vm._v("Cliente")]), _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Empresa")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.client.name))])]), _vm.client.number ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("RUC / Nº")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.client.number))])]) : _vm._e(), _vm.client.client_name ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Contacto")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.client.client_name))])]) : _vm._e(), _vm.client.contact_email ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("Correo")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.client.contact_email))])]) : _vm._e(), _vm.client.phone_ws ? _c("div", { staticClass: "info-row" }, [_c("span", { staticClass: "info-label" }, [_vm._v("WhatsApp")]), _c("span", { staticClass: "info-value" }, [_vm._v(_vm._s(_vm.client.phone_ws))])]) : _vm._e()]), _c("footer", { staticClass: "payment-footer" }, [_vm.payment_order.is_paid || _vm.paid ? [_c("div", { staticClass: "paid-message" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-1.293 5.953a1 1 0 0 0 -1.32 -.083l-.094 .083l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.403 1.403l.083 .094l2 2l.094 .083a1 1 0 0 0 1.226 0l.094 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z" } })]), _vm._v(" Esta orden ya fue pagada ")])] : [_c("checkout-admin", { attrs: { "form": _vm.form }, on: { "submit": _vm.submit } }), _c("p", { staticClass: "footer-note" }, [_vm._v("Pago seguro")])]], 2)])]);
};
var _sfc_staticRenderFns$m = [];
var __component__$m = /* @__PURE__ */ normalizeComponent(
  _sfc_main$m,
  _sfc_render$m,
  _sfc_staticRenderFns$m,
  false,
  null,
  "0f4b2eaf",
  null,
  null
);
const SystemPaymentViewIndex = __component__$m.exports;
const index_vue_vue_type_style_index_0_scoped_813c0a11_lang = "";
const index_vue_vue_type_style_index_1_lang = "";
const _sfc_main$l = {
  data() {
    return {
      resource: "admin-reseller/administrators",
      records: [],
      showDialog: false,
      loadingSubmit: false,
      isFiltersVisible: true,
      searchQuery: "",
      clientSearch: "",
      showOnlySelectedClients: false,
      errors: {},
      form: {},
      activeTab: "general",
      moduleOptions: [],
      assignableClients: [],
      auth_user_id: null
    };
  },
  computed: {
    filteredRecords() {
      if (!this.searchQuery)
        return this.records;
      const query = this.searchQuery.toLowerCase();
      return this.records.filter(
        (row) => (row.name || "").toLowerCase().includes(query) || (row.email || "").toLowerCase().includes(query)
      );
    },
    /** Edición: el usuario escribió algo en password (truthy, p. ej. string no vacío). */
    hasPasswordChangeInEdit() {
      return !!(this.form.id && this.form.password);
    },
    showPasswordConfirmation() {
      return !this.form.id || !!this.form.password;
    },
    passwordMismatch() {
      if (!this.showPasswordConfirmation)
        return false;
      const p = this.form.password != null ? String(this.form.password) : "";
      const c = this.form.password_confirmation != null ? String(this.form.password_confirmation) : "";
      if (c === "")
        return false;
      return p !== c;
    },
    isSaveDisabled() {
      const c = this.form.password_confirmation != null ? String(this.form.password_confirmation) : "";
      const p = this.form.password != null ? String(this.form.password) : "";
      if (!this.form.id) {
        if (c === "")
          return true;
        if (p !== c)
          return true;
        return false;
      }
      if (!this.hasPasswordChangeInEdit)
        return false;
      if (c === "")
        return true;
      if (p !== c)
        return true;
      return false;
    },
    allModulesSelected: {
      get() {
        const selected = this.form.module_permissions || [];
        return this.moduleOptions.length > 0 && this.moduleOptions.every((opt) => selected.includes(opt.key));
      },
      set(value) {
        this.form.module_permissions = value ? this.moduleOptions.map((opt) => opt.key) : [];
      }
    },
    selectedClientsCount() {
      return Array.isArray(this.form.client_ids) ? this.form.client_ids.length : 0;
    },
    allClientsSelected() {
      const total = this.assignableClients.length;
      if (!total)
        return false;
      return this.selectedClientsCount === total;
    },
    filteredClients() {
      const query = (this.clientSearch || "").trim().toLowerCase();
      const selected = this.form.client_ids || [];
      return this.assignableClients.filter((c) => {
        if (this.showOnlySelectedClients && selected.length && !selected.includes(c.id))
          return false;
        if (!query)
          return true;
        return String(c.number || "").toLowerCase().includes(query) || String(c.name || "").toLowerCase().includes(query);
      });
    }
  },
  watch: {
    "form.is_master"(val) {
      if (!val)
        return;
      this.allModulesSelected = true;
      this.form.can_create_clients = true;
      this.selectAllClients();
    },
    "form.password"(val) {
      if (!this.form.id)
        return;
      if (val == null || val === "") {
        this.form.password_confirmation = "";
      }
    }
  },
  created() {
    this.initForm();
    this.getData();
  },
  methods: {
    initForm() {
      this.errors = {};
      this.activeTab = "general";
      this.clientSearch = "";
      this.showOnlySelectedClients = false;
      this.form = {
        id: null,
        name: null,
        email: null,
        password: "",
        password_confirmation: "",
        status: true,
        module_permissions: [],
        client_ids: [],
        can_create_clients: false,
        is_master: false
      };
    },
    handleDialogClosed() {
      this.initForm();
    },
    isCurrentUser(row) {
      return !!(row && row.id === this.auth_user_id);
    },
    hasAllModules(row) {
      if (row.is_master)
        return true;
      const total = this.moduleOptions.length;
      if (!total)
        return false;
      return (row.module_permissions || []).length >= total;
    },
    hasAllCompanies(row) {
      if (row.is_master)
        return true;
      const total = this.assignableClients.length;
      if (!total)
        return false;
      const n = Array.isArray(row.assigned_client_ids) ? row.assigned_client_ids.length : 0;
      return n >= total;
    },
    moduleCountLabel(row) {
      const n = (row.module_permissions || []).length;
      return `${n} módulo${n === 1 ? "" : "s"}`;
    },
    companiesCountLabel(row) {
      const n = Array.isArray(row.assigned_client_ids) ? row.assigned_client_ids.length : 0;
      return `${n} empresa${n === 1 ? "" : "s"}`;
    },
    toggleFilters() {
      this.isFiltersVisible = !this.isFiltersVisible;
    },
    clearFilters() {
      this.searchQuery = "";
    },
    normalizePermissions(item) {
      const p = item.module_permissions;
      if (Array.isArray(p)) {
        return [...p];
      }
      if (p && typeof p === "object") {
        return Object.values(p);
      }
      return [];
    },
    buildModuleOptions(definitions) {
      if (!definitions || typeof definitions !== "object") {
        return [];
      }
      return Object.keys(definitions).map((key) => ({
        key,
        label: definitions[key]
      }));
    },
    getData() {
      this.$http.get(`/${this.resource}/records`).then((response) => {
        if (response.data.module_definitions) {
          this.moduleOptions = this.buildModuleOptions(response.data.module_definitions);
        }
        if (response.data.assignable_clients) {
          this.assignableClients = response.data.assignable_clients;
        }
        if (response.data.auth_user_id) {
          this.auth_user_id = response.data.auth_user_id;
        }
        this.records = (response.data.data || []).map((item) => ({
          ...item,
          status: !!item.status,
          is_master: !!(item.is_master === true || item.is_master === 1),
          module_permissions: this.normalizePermissions(item),
          can_create_clients: !!item.can_create_clients,
          assigned_client_ids: Array.isArray(item.assigned_client_ids) ? item.assigned_client_ids : []
        }));
      });
    },
    openCreate() {
      this.initForm();
      this.showDialog = true;
    },
    openEdit(row) {
      this.initForm();
      this.form = {
        id: row.id,
        name: row.name,
        email: row.email,
        password: "",
        password_confirmation: "",
        status: !!row.status,
        module_permissions: this.normalizePermissions(row),
        client_ids: [...row.assigned_client_ids || []],
        can_create_clients: !!row.can_create_clients,
        is_master: !!row.is_master
      };
      this.showDialog = true;
    },
    selectAllClients() {
      this.form.client_ids = this.assignableClients.map((client) => client.id);
    },
    clearClients() {
      this.form.client_ids = [];
      this.showOnlySelectedClients = false;
    },
    submit() {
      this.errors = {};
      const rawPassword = this.form.password;
      const hasPassword = rawPassword != null && rawPassword !== "";
      const needsMinLength = hasPassword;
      if (needsMinLength && String(rawPassword).length < 6) {
        this.errors = {
          password: ["La contraseña debe tener al menos 6 caracteres."]
        };
        return;
      }
      if (this.showPasswordConfirmation) {
        const p = rawPassword != null ? String(rawPassword) : "";
        const c = this.form.password_confirmation != null ? String(this.form.password_confirmation) : "";
        if (p !== c) {
          this.errors = {
            password_confirmation: ["Las contraseñas no coinciden"]
          };
          return;
        }
      }
      this.loadingSubmit = true;
      const payload = {
        name: this.form.name,
        email: this.form.email,
        password: this.form.password || void 0,
        status: this.form.status,
        module_permissions: this.form.module_permissions || [],
        client_ids: this.form.client_ids || [],
        can_create_clients: !!this.form.can_create_clients,
        is_master: !!this.form.is_master
      };
      const sendConfirmation = !this.form.id || this.hasPasswordChangeInEdit;
      if (this.showPasswordConfirmation && sendConfirmation) {
        payload.password_confirmation = this.form.password_confirmation;
      }
      const request = this.form.id ? this.$http.put(`/${this.resource}/${this.form.id}`, payload) : this.$http.post(`/${this.resource}`, payload);
      request.then((response) => {
        this.$message.success(response.data.message);
        this.showDialog = false;
        this.getData();
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          const d2 = error.response.data;
          this.errors = d2 && d2.errors ? d2.errors : d2 || {};
          return;
        }
        const d = error.response && error.response.data;
        const msg = d && (d.message || (typeof d === "string" ? d : "")) || "No se pudo guardar el registro.";
        this.$message.error(msg);
      }).finally(() => {
        this.loadingSubmit = false;
      });
    },
    changeStatus(row) {
      this.$http.put(`/${this.resource}/${row.id}`, {
        name: row.name,
        email: row.email,
        status: row.status,
        module_permissions: row.module_permissions || [],
        client_ids: row.assigned_client_ids || [],
        can_create_clients: !!row.can_create_clients
      }).then((response) => {
        this.$message.success(response.data.message);
      }).catch((error) => {
        row.status = !row.status;
        const d = error.response && error.response.data;
        const msg = d && d.message || "No se pudo actualizar el estado.";
        this.$message.error(msg);
      });
    },
    changeCreateClientPermission(row) {
      this.$http.put(`/${this.resource}/${row.id}`, {
        name: row.name,
        email: row.email,
        status: !!row.status,
        module_permissions: row.module_permissions || [],
        client_ids: row.assigned_client_ids || [],
        can_create_clients: !!row.can_create_clients
      }).then(() => {
        this.$message.success("Permiso actualizado correctamente.");
      }).catch((error) => {
        row.can_create_clients = !row.can_create_clients;
        const d = error.response && error.response.data;
        const msg = d && d.message || "No se pudo actualizar el permiso.";
        this.$message.error(msg);
      });
    },
    remove(row) {
      this.$confirm(`Se eliminará el administrador ${row.name}.`, "Confirmación", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => this.$http.delete(`/${this.resource}/${row.id}`)).then((response) => {
        this.$message.success(response.data.message);
        this.getData();
      }).catch((error) => {
        if (!error || !error.response) {
          return;
        }
        if (error.response.status === 403) {
          const msg = error.response.data && error.response.data.message || "No autorizado: no se puede eliminar al usuario maestro.";
          this.$message.error(msg);
        }
      });
    }
  }
};
var _sfc_render$l = function render56() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2 mb-3 primary-buton", attrs: { "type": "button" }, on: { "click": _vm.openCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo Administrador ")])])]), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body mx-2" }, [_c("div", { staticClass: "btn-filter-content mb-3 d-flex" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isFiltersVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleFilters } }, [_vm._v(" " + _vm._s(_vm.isFiltersVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _vm.searchQuery ? _c("el-button", { attrs: { "type": "secondary" }, on: { "click": _vm.clearFilters } }, [_vm._v("Limpiar Filtros")]) : _vm._e()], 1), _vm.isFiltersVisible ? _c("div", { staticClass: "filter-section mb-3" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-4 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label mb-1" }, [_vm._v("Buscar:")]), _c("el-input", { attrs: { "placeholder": "Nombre o correo", "prefix-icon": "el-icon-search" }, model: { value: _vm.searchQuery, callback: function($$v) {
    _vm.searchQuery = $$v;
  }, expression: "searchQuery" } })], 1)])]) : _vm._e(), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _c("tbody", [_vm._l(_vm.filteredRecords, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm._v(_vm._s(row.email))]), _c("td", { staticClass: "text-center" }, [_vm.hasAllModules(row) ? _c("el-tag", { staticClass: "admin-reseller-master-tag", attrs: { "type": "info", "size": "small" } }, [_vm._v(" TODOS ")]) : _c("span", { staticClass: "text-muted small" }, [_vm._v(_vm._s(_vm.moduleCountLabel(row)))])], 1), _c("td", { staticClass: "text-center" }, [_vm.hasAllCompanies(row) ? _c("el-tag", { staticClass: "admin-reseller-master-tag", attrs: { "type": "info", "size": "small" } }, [_vm._v(" TODAS ")]) : _c("span", { staticClass: "text-muted small" }, [_vm._v(_vm._s(_vm.companiesCountLabel(row)))])], 1), _c("td", { staticClass: "text-center" }, [row.is_master ? _c("el-switch", { attrs: { "value": true, "disabled": "" } }) : _c("el-switch", { on: { "change": function($event) {
      return _vm.changeCreateClientPermission(row);
    } }, model: { value: row.can_create_clients, callback: function($$v) {
      _vm.$set(row, "can_create_clients", $$v);
    }, expression: "row.can_create_clients" } })], 1), _c("td", { staticClass: "text-center" }, [_c("el-switch", { on: { "change": function($event) {
      return _vm.changeStatus(row);
    } }, model: { value: row.status, callback: function($$v) {
      _vm.$set(row, "status", $$v);
    }, expression: "row.status" } })], 1), _c("td", { staticClass: "text-end align-middle" }, [!_vm.isCurrentUser(row) ? _c("el-button", { staticClass: "me-1 mb-0", attrs: { "type": "primary", "size": "small" }, on: { "click": function($event) {
      return _vm.openEdit(row);
    } } }, [_vm._v(" Editar ")]) : _vm._e(), !_vm.isCurrentUser(row) ? _c("el-button", { staticClass: "mb-0", attrs: { "type": "primary", "size": "small" }, on: { "click": function($event) {
      return _vm.remove(row);
    } } }, [_vm._v(" Eliminar ")]) : _vm._e()], 1)]);
  }), _vm.filteredRecords.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center text-muted py-4", attrs: { "colspan": "8" } }, [_vm._v("No hay administradores registrados.")])]) : _vm._e()], 2)])])])]), _c("el-dialog", { attrs: { "title": _vm.form.id ? "Editar Administrador" : "Nuevo Administrador", "visible": _vm.showDialog, "width": "92%", "top": "5vh", "custom-class": "dialog-administrator-form", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "closed": _vm.handleDialogClosed } }, [_c("el-tabs", { staticClass: "administrator-form-tabs", attrs: { "type": "card" }, model: { value: _vm.activeTab, callback: function($$v) {
    _vm.activeTab = $$v;
  }, expression: "activeTab" } }, [_c("el-tab-pane", { attrs: { "label": "General", "name": "general" } }, [_c("div", { staticClass: "row pt-2 px-1" }, [_c("div", { staticClass: "col-12 mb-3" }, [_c("div", { staticClass: "admin-super-box", class: { "is-active": _vm.form.is_master }, on: { "click": function($event) {
    _vm.form.is_master = !_vm.form.is_master;
  } } }, [_c("el-switch", { staticClass: "admin-super-switch", nativeOn: { "click": function($event) {
    $event.stopPropagation();
  } }, model: { value: _vm.form.is_master, callback: function($$v) {
    _vm.$set(_vm.form, "is_master", $$v);
  }, expression: "form.is_master" } }), _c("div", { staticClass: "admin-super-content" }, [_c("div", { staticClass: "admin-super-title" }, [_vm._v("Super Administrador")]), _c("div", { staticClass: "admin-super-text" }, [_vm._v(" Acceso total a todos los módulos y empresas, "), _c("strong", [_vm._v("incluidas las nuevas")]), _vm._v(". ")]), _vm.form.is_master ? _c("span", { staticClass: "admin-super-badge" }, [_c("i", { staticClass: "fas fa-crown" }), _vm._v(" Acceso total activado ")]) : _vm._e()])], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-3", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre")]), _c("el-input", { attrs: { "placeholder": "Nombre completo" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback" }, [_vm._v(_vm._s(_vm.errors.name[0]))]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-3", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Email")]), _c("el-input", { attrs: { "placeholder": "correo@empresa.com" }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback" }, [_vm._v(_vm._s(_vm.errors.email[0]))]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-3", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.form.id ? "Contraseña (opcional)" : "Contraseña"))]), _c("el-input", { attrs: { "show-password": "", "placeholder": "En edición, dejar vacío para no cambiar" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback" }, [_vm._v(_vm._s(_vm.errors.password[0]))]) : _vm._e()], 1), !_vm.form.id || _vm.form.password ? _c("div", { staticClass: "form-group mb-3", class: { "has-danger": _vm.errors.password_confirmation || _vm.passwordMismatch } }, [_c("label", { staticClass: "control-label" }, [_vm._v(_vm._s(_vm.form.id ? "Confirmar nueva contraseña" : "Confirmar contraseña"))]), _c("el-input", { attrs: { "show-password": "", "placeholder": _vm.form.id ? "Repita la nueva contraseña" : "Repita la contraseña" }, model: { value: _vm.form.password_confirmation, callback: function($$v) {
    _vm.$set(_vm.form, "password_confirmation", $$v);
  }, expression: "form.password_confirmation" } }), _vm.errors.password_confirmation ? _c("small", { staticClass: "form-control-feedback text-danger" }, [_vm._v(" " + _vm._s(_vm.errors.password_confirmation[0]) + " ")]) : _vm.passwordMismatch ? _c("small", { staticClass: "form-control-feedback text-danger" }, [_vm._v(" Las contraseñas no coinciden ")]) : _vm._e()], 1) : _vm._e()]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group mb-3" }, [_c("label", { staticClass: "control-label invisible", attrs: { "aria-hidden": "true" } }, [_vm._v(" Permitir crear nuevos clientes ")]), _c("div", { staticClass: "admin-can-create-clients-box d-flex justify-content-between align-items-center flex-nowrap w-100", attrs: { "role": "group", "aria-label": "Permitir crear nuevos clientes" } }, [_c("span", { staticClass: "admin-can-create-clients-box-label text-truncate me-2" }, [_vm._v(" Permitir crear nuevos clientes ")]), _vm.form.is_master ? _c("el-switch", { staticClass: "admin-can-create-clients-switch flex-shrink-0", attrs: { "value": true, "disabled": "" } }) : _c("el-switch", { staticClass: "admin-can-create-clients-switch flex-shrink-0", model: { value: _vm.form.can_create_clients, callback: function($$v) {
    _vm.$set(_vm.form, "can_create_clients", $$v);
  }, expression: "form.can_create_clients" } })], 1), _c("small", { staticClass: "admin-can-create-clients-helper small d-block" }, [_vm._v(" Si está desactivado, no verá el botón para registrar clientes. ")])])])])]), _c("el-tab-pane", { attrs: { "label": "Módulos del sistema", "name": "modules" } }, [_vm.form.is_master ? _c("el-alert", { staticClass: "mb-2", attrs: { "type": "info", "closable": false, "show-icon": "", "title": "Super Administrador: tiene acceso a todos los módulos." } }) : [_c("p", { staticClass: "text-muted small mb-2 px-1" }, [_vm._v("Marque los módulos del panel a los que podrá acceder este administrador.")]), _c("div", { staticClass: "px-1 mb-3" }, [_c("div", { staticClass: "admin-can-create-clients-box d-flex justify-content-between align-items-center flex-nowrap w-100", attrs: { "role": "group", "aria-label": "Activar todos los módulos" } }, [_c("span", { staticClass: "admin-can-create-clients-box-label text-truncate me-2" }, [_vm._v(" Activar todos los módulos ")]), _c("el-switch", { staticClass: "admin-can-create-clients-switch flex-shrink-0", attrs: { "disabled": !_vm.moduleOptions.length }, model: { value: _vm.allModulesSelected, callback: function($$v) {
    _vm.allModulesSelected = $$v;
  }, expression: "allModulesSelected" } })], 1)])], _c("div", { class: { "has-danger": _vm.errors.module_permissions } }, [_c("el-checkbox-group", { staticClass: "row", attrs: { "disabled": _vm.form.is_master }, model: { value: _vm.form.module_permissions, callback: function($$v) {
    _vm.$set(_vm.form, "module_permissions", $$v);
  }, expression: "form.module_permissions" } }, _vm._l(_vm.moduleOptions, function(opt) {
    return _c("div", { key: opt.key, staticClass: "col-md-6 center-el-checkbox mb-2" }, [_c("el-checkbox", { attrs: { "label": opt.key } }, [_vm._v(_vm._s(opt.label))])], 1);
  }), 0), _vm.errors.module_permissions ? _c("small", { staticClass: "form-control-feedback d-block" }, [_vm._v(_vm._s(_vm.errors.module_permissions[0]))]) : _vm._e()], 1)], 2), _c("el-tab-pane", { attrs: { "label": "Clientes asignados", "name": "clients" } }, [_vm.form.is_master ? _c("el-alert", { staticClass: "mb-2", attrs: { "type": "info", "closable": false, "show-icon": "", "title": "Super Administrador: tiene acceso a todas las empresas, incluidas las nuevas." } }) : _c("p", { staticClass: "text-muted small mb-2 px-1" }, [_vm._v(" Seleccione las empresas (clientes) a las que podrá acceder. Se listan todas las registradas en el sistema. Además, siempre podrá ver los clientes que él mismo registre. ")]), !_vm.form.is_master ? _c("div", { staticClass: "form-group mb-0 px-1", class: { "has-danger": _vm.errors.client_ids } }, [_c("div", { staticClass: "admin-clients-picker" }, [_c("div", { staticClass: "admin-clients-picker-toolbar" }, [_c("el-input", { staticClass: "admin-clients-picker-search", attrs: { "size": "small", "clearable": "", "prefix-icon": "el-icon-search", "placeholder": "Buscar por RUC o razón social" }, model: { value: _vm.clientSearch, callback: function($$v) {
    _vm.clientSearch = $$v;
  }, expression: "clientSearch" } }), _c("div", { staticClass: "admin-clients-picker-actions" }, [_c("el-checkbox", { attrs: { "disabled": !_vm.selectedClientsCount }, model: { value: _vm.showOnlySelectedClients, callback: function($$v) {
    _vm.showOnlySelectedClients = $$v;
  }, expression: "showOnlySelectedClients" } }, [_vm._v(" Solo seleccionadas ")]), _c("el-button", { attrs: { "size": "small", "disabled": !_vm.assignableClients.length || _vm.allClientsSelected }, on: { "click": _vm.selectAllClients } }, [_vm._v(" Asignar todas ")]), _c("el-button", { staticClass: "ms-0", attrs: { "size": "small", "disabled": !_vm.selectedClientsCount }, on: { "click": _vm.clearClients } }, [_vm._v(" Quitar todas ")])], 1)], 1), _c("div", { staticClass: "admin-clients-picker-summary" }, [_c("span", [_c("strong", [_vm._v(_vm._s(_vm.selectedClientsCount))]), _vm._v(" de " + _vm._s(_vm.assignableClients.length) + " empresas seleccionadas")]), _vm.clientSearch || _vm.showOnlySelectedClients ? _c("span", [_vm._v(_vm._s(_vm.filteredClients.length) + " en la lista")]) : _vm._e()]), _c("el-checkbox-group", { staticClass: "admin-clients-picker-list", model: { value: _vm.form.client_ids, callback: function($$v) {
    _vm.$set(_vm.form, "client_ids", $$v);
  }, expression: "form.client_ids" } }, [_vm._l(_vm.filteredClients, function(c) {
    return _c("div", { key: c.id, staticClass: "admin-clients-picker-item", class: { "is-selected": _vm.form.client_ids.includes(c.id) } }, [_c("el-checkbox", { attrs: { "label": c.id } }, [_c("span", { staticClass: "admin-clients-picker-number" }, [_vm._v(_vm._s(c.number))]), _c("span", { staticClass: "admin-clients-picker-name", attrs: { "title": c.name } }, [_vm._v(_vm._s(c.name))])])], 1);
  }), !_vm.filteredClients.length ? _c("div", { staticClass: "admin-clients-picker-empty" }, [_vm._v(" " + _vm._s(_vm.assignableClients.length ? "Ninguna empresa coincide con la búsqueda." : "No hay empresas registradas.") + " ")]) : _vm._e()], 2)], 1), _vm.errors.client_ids ? _c("small", { staticClass: "form-control-feedback d-block" }, [_vm._v(_vm._s(_vm.errors.client_ids[0]))]) : _vm._e(), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" “Asignar todas” marca las empresas actuales del listado. Si luego se registran clientes nuevos, deberá asignarlos o volver a usar esta opción. ")])]) : _vm._e()], 1)], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showDialog = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loadingSubmit, "disabled": _vm.isSaveDisabled }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns$l = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-user-shield" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Admin Reseller / Administradores")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Email")]), _c("th", { staticClass: "text-center" }, [_vm._v("Módulos")]), _c("th", { staticClass: "text-center" }, [_vm._v("Empresas")]), _c("th", { staticClass: "text-center" }, [_vm._v("Crear Cliente")]), _c("th", { staticClass: "text-center" }, [_vm._v("Estado")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__$l = /* @__PURE__ */ normalizeComponent(
  _sfc_main$l,
  _sfc_render$l,
  _sfc_staticRenderFns$l,
  false,
  null,
  "813c0a11",
  null,
  null
);
const SystemAdminResellerAdministratorsIndex = __component__$l.exports;
const brandingPanel_vue_vue_type_style_index_0_lang = "";
const brandingPanel_vue_vue_type_style_index_1_scoped_bf10db6f_lang = "";
const _sfc_main$k = {
  name: "SystemBrandingPanel",
  props: {
    appName: {
      type: String,
      required: true
    },
    endpoint: {
      type: String,
      required: true
    },
    initialColors: {
      type: Object,
      required: true
    },
    palettes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    const colors = {};
    Object.keys(this.initialColors).forEach((key) => {
      colors[key] = { ...this.initialColors[key] };
    });
    return {
      loading: false,
      saving: false,
      paletteMode: "light",
      form: { brandName: "" },
      logo: {
        useSystemLogo: true,
        hasCustomLogo: false,
        hasSystemLogo: false,
        serverUrl: "",
        localPreview: "",
        fileName: "",
        file: null,
        saving: false,
        deleting: false,
        initialized: false,
        suppressWatch: false,
        previewError: false
      },
      isDraggingLogo: false,
      colors,
      rules: {
        brandName: [
          { required: true, message: "Ingresa el nombre de la marca", trigger: "blur" },
          { max: 100, message: "El nombre no puede superar los 100 caracteres", trigger: "blur" }
        ]
      }
    };
  },
  computed: {
    visibleColorEntries() {
      return Object.keys(this.colors).filter((key) => this.paletteMode === "dark" ? key.toLowerCase().startsWith("dark") : !key.toLowerCase().startsWith("dark")).map((key) => ({ key, label: this.colors[key].label }));
    },
    logoPreview() {
      return this.logo.localPreview || this.logo.serverUrl;
    },
    presetPalettes() {
      const defaultColors = {};
      Object.keys(this.initialColors).forEach((key) => {
        defaultColors[key] = this.initialColors[key].hex;
      });
      return [
        { name: "Predeterminada", colors: defaultColors },
        ...this.palettes
      ];
    },
    activePaletteName() {
      const active = this.presetPalettes.find(
        (palette) => Object.keys(palette.colors).every(
          (key) => !this.colors[key] || String(this.colors[key].hex || "").toLowerCase() === String(palette.colors[key] || "").toLowerCase()
        )
      );
      return active ? active.name : null;
    },
    hasColorChanges() {
      return Object.keys(this.colors).some((key) => {
        const current = String(this.colors[key].hex || "").toLowerCase();
        const original = String(this.initialColors[key].hex || "").toLowerCase();
        return current !== original;
      });
    }
  },
  watch: {
    "logo.useSystemLogo"(useSystem, previousValue) {
      if (!this.logo.initialized || this.logo.suppressWatch)
        return;
      if (useSystem)
        this.clearLogoSelection();
      this.saveLogo(true, previousValue);
    }
  },
  created() {
    this.loadConfiguration();
  },
  beforeDestroy() {
    this.revokeLocalPreview();
  },
  methods: {
    isValidHex(value) {
      return /^#[0-9a-fA-F]{6}$/.test(value);
    },
    loadConfiguration() {
      this.loading = true;
      this.$http.get(`${this.endpoint}/record`).then((response) => {
        this.form.brandName = response.data.brandName || "";
        Object.keys(this.colors).forEach((key) => {
          if (response.data[key])
            this.colors[key].hex = response.data[key];
        });
        this.logo.useSystemLogo = response.data.useSystemLogo !== false;
        this.logo.hasCustomLogo = !!response.data.hasCustomLogo;
        this.logo.hasSystemLogo = !!response.data.hasSystemLogo;
        this.logo.serverUrl = response.data.logoUrl || "";
        this.logo.previewError = false;
        this.$nextTick(() => {
          this.logo.initialized = true;
        });
      }).catch((error) => this.showError(error, `No se pudo cargar la configuración de ${this.appName}.`)).then(() => {
        this.loading = false;
        if (!this.logo.initialized)
          this.logo.initialized = true;
      });
    },
    saveConfiguration() {
      this.$refs.form.validate((valid) => {
        if (!valid || this.saving)
          return;
        const invalidColor = Object.keys(this.colors).find((key) => !this.isValidHex(this.colors[key].hex));
        if (invalidColor) {
          this.$message.error(`El valor de ${this.colors[invalidColor].label} debe tener el formato #RRGGBB.`);
          return;
        }
        const payload = { brandName: this.form.brandName };
        Object.keys(this.colors).forEach((key) => {
          payload[key] = this.colors[key].hex;
        });
        this.saving = true;
        this.$http.put(this.endpoint, payload).then((response) => {
          const configuration = response.data.configuration || {};
          this.form.brandName = configuration.brandName || this.form.brandName;
          Object.keys(this.colors).forEach((key) => {
            if (configuration[key])
              this.colors[key].hex = configuration[key];
          });
          this.$message.success(response.data.message);
        }).catch((error) => this.showError(error, `No se pudo guardar la configuración de ${this.appName}.`)).then(() => {
          this.saving = false;
        });
      });
    },
    togglePaletteMode() {
      this.paletteMode = this.paletteMode === "light" ? "dark" : "light";
    },
    palettePreview(palette) {
      return ["Primary", "Secondary", "Background", "Text"].filter((key) => palette.colors[key]).map((key) => palette.colors[key]);
    },
    applyPalette(palette) {
      Object.keys(palette.colors).forEach((key) => {
        if (this.colors[key])
          this.colors[key].hex = palette.colors[key];
      });
      this.$message.info(`Se aplicó la paleta "${palette.name}" en ${this.appName}. Guarda la configuración para aplicar el cambio.`);
    },
    resetColors() {
      Object.keys(this.colors).forEach((key) => {
        this.colors[key].hex = this.initialColors[key].hex;
      });
      this.$message.info(`Los colores de ${this.appName} volvieron a sus valores predeterminados. Guarda la configuración para aplicar el cambio.`);
    },
    revokeLocalPreview() {
      if (this.logo.localPreview)
        URL.revokeObjectURL(this.logo.localPreview);
    },
    clearLogoSelection() {
      this.revokeLocalPreview();
      this.isDraggingLogo = false;
      this.logo.localPreview = "";
      this.logo.file = null;
      this.logo.fileName = "";
      this.logo.previewError = false;
      if (this.$refs.logoInput)
        this.$refs.logoInput.value = "";
    },
    showLogoFilePicker() {
      if (!this.loading && !this.logo.saving && !this.logo.deleting && this.$refs.logoInput) {
        this.$refs.logoInput.click();
      }
    },
    onLogoFileChange(event) {
      const file = event.target.files && event.target.files[0];
      if (!file)
        return;
      this.setLogoFile(file);
      event.target.value = "";
    },
    onLogoDragOver(event) {
      event.preventDefault();
      event.stopPropagation();
      if (!this.loading && !this.logo.saving && !this.logo.deleting)
        this.isDraggingLogo = true;
    },
    onLogoDragLeave(event) {
      event.preventDefault();
      event.stopPropagation();
      this.isDraggingLogo = false;
    },
    onLogoDrop(event) {
      event.preventDefault();
      event.stopPropagation();
      this.isDraggingLogo = false;
      if (this.loading || this.logo.saving || this.logo.deleting)
        return;
      const files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length)
        this.setLogoFile(files[0]);
    },
    setLogoFile(file) {
      if (!/\.(svg|png|jpe?g)$/i.test(file.name)) {
        this.$message.error("El logo debe ser un archivo SVG, PNG o JPG.");
        this.clearLogoSelection();
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        this.$message.error("El logo no puede superar los 2MB.");
        this.clearLogoSelection();
        return;
      }
      this.revokeLocalPreview();
      this.logo.file = file;
      this.logo.fileName = file.name;
      this.logo.localPreview = URL.createObjectURL(file);
      this.logo.previewError = false;
    },
    saveLogo(automatic = false, previousValue = null) {
      if (this.logo.saving || this.logo.deleting)
        return;
      const formData = new FormData();
      formData.append("useSystemLogo", this.logo.useSystemLogo ? "1" : "0");
      if (!this.logo.useSystemLogo && this.logo.file)
        formData.append("logo", this.logo.file);
      this.logo.saving = true;
      this.$http.post(`${this.endpoint}/logo`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((response) => {
        this.logo.useSystemLogo = response.data.useSystemLogo !== false;
        this.logo.hasCustomLogo = !!response.data.hasCustomLogo;
        this.logo.hasSystemLogo = !!response.data.hasSystemLogo;
        this.logo.serverUrl = response.data.logoUrl || "";
        this.clearLogoSelection();
        this.$message.success(response.data.message);
      }).catch((error) => {
        if (automatic && previousValue !== null) {
          this.logo.suppressWatch = true;
          this.logo.useSystemLogo = previousValue;
          this.$nextTick(() => {
            this.logo.suppressWatch = false;
          });
        }
        this.showError(error, `No se pudo guardar el logo de ${this.appName}.`);
      }).then(() => {
        this.logo.saving = false;
      });
    },
    deleteLogo() {
      if (this.logo.saving || this.logo.deleting)
        return;
      if (this.logo.file && !this.logo.hasCustomLogo) {
        this.clearLogoSelection();
        this.$message.info("Se canceló la selección del logo.");
        return;
      }
      if (!this.logo.hasCustomLogo)
        return;
      this.$confirm(
        `¿Deseas eliminar el logo personalizado de ${this.appName} y restaurar el predeterminado?`,
        "Confirmar eliminación",
        {
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar",
          type: "warning"
        }
      ).then(() => {
        this.logo.deleting = true;
        this.$http.delete(`${this.endpoint}/logo`).then((response) => {
          this.logo.useSystemLogo = false;
          this.logo.hasCustomLogo = false;
          this.logo.hasSystemLogo = !!response.data.hasSystemLogo;
          this.logo.serverUrl = response.data.logoUrl || "";
          this.clearLogoSelection();
          this.$message.success(response.data.message);
        }).catch((error) => this.showError(error, `No se pudo eliminar el logo de ${this.appName}.`)).then(() => {
          this.logo.deleting = false;
        });
      }).catch(() => {
      });
    },
    showError(error, fallback) {
      const data = error.response && error.response.data;
      let message = data && data.message;
      if (data && data.errors) {
        const firstKey = Object.keys(data.errors)[0];
        message = firstKey ? data.errors[firstKey][0] : message;
      }
      this.$message.error(message || fallback);
    }
  }
};
var _sfc_render$k = function render57() {
  var _vm = this, _c = _vm._self._c;
  return _c("section", { staticClass: "branding-panel card h-100" }, [_c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Configuración de " + _vm._s(_vm.appName))])]), _c("div", { staticClass: "card-body" }, [_c("el-form", { ref: "form", attrs: { "model": _vm.form, "rules": _vm.rules, "label-position": "top" } }, [_c("div", { staticClass: "form-group branding-name-field mb-0" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la marca")]), _c("el-input", { attrs: { "disabled": _vm.loading, "maxlength": "100", "show-word-limit": "", "placeholder": `Ejemplo: ${_vm.appName}.pe` }, model: { value: _vm.form.brandName, callback: function($$v) {
    _vm.$set(_vm.form, "brandName", $$v);
  }, expression: "form.brandName" } })], 1)]), _c("div", { staticClass: "branding-section-head" }, [_c("span", { staticClass: "branding-section-title" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "3", "width": "18", "height": "18", "rx": "4" } }), _c("circle", { attrs: { "cx": "9", "cy": "9", "r": "2" } }), _c("path", { attrs: { "d": "M21 15l-5 -5l-9 9" } })]), _vm._v(" Logo ")])]), _c("div", { staticClass: "logo-origin-row" }, [_c("div", { staticClass: "logo-origin-copy" }, [_c("p", { staticClass: "logo-origin-title" }, [_vm._v("Origen del logo")]), _c("p", { staticClass: "logo-origin-description" }, [_vm._v(" " + _vm._s(_vm.logo.useSystemLogo ? `${_vm.appName} usa el logo del sistema o el predeterminado cuando no existe uno general.` : `El logo personalizado se utilizará únicamente dentro de ${_vm.appName}.`) + " ")]), _vm.logo.useSystemLogo && !_vm.logo.hasSystemLogo ? _c("small", { staticClass: "d-block text-warning mt-1" }, [_vm._v(" No hay un logo general configurado; se está usando el predeterminado. ")]) : _vm._e()]), _c("div", { staticClass: "logo-origin-control" }, [_c("span", { staticClass: "logo-origin-state" }, [_vm._v(_vm._s(_vm.logo.useSystemLogo ? "Sistema" : "Personalizado"))]), _c("el-switch", { attrs: { "disabled": _vm.loading || _vm.logo.saving || _vm.logo.deleting }, model: { value: _vm.logo.useSystemLogo, callback: function($$v) {
    _vm.$set(_vm.logo, "useSystemLogo", $$v);
  }, expression: "logo.useSystemLogo" } }), _vm.logo.saving ? _c("small", { staticClass: "d-block text-muted mt-1 text-end" }, [_c("i", { staticClass: "el-icon-loading me-1" }), _vm._v("Guardando… ")]) : _vm._e()], 1)]), !_vm.logo.useSystemLogo ? _c("div", { staticClass: "form-group mt-3 mb-0" }, [_vm.logo.saving || _vm.logo.deleting ? _c("div", { staticClass: "img-thumbnail w-100 d-flex align-items-center justify-content-center bg-light image-skeleton" }, [_c("i", { staticClass: "el-icon-loading me-2" }), _c("span", [_vm._v("Cargando…")])]) : _c("div", { staticClass: "image-container image-container-fluid" }, [_vm.logoPreview && !_vm.logo.previewError ? _c("div", [_c("img", { staticClass: "img-fluid img-small img-fluid-light img-thumbnail w-100", attrs: { "src": _vm.logoPreview, "alt": `Logo ${_vm.appName}` }, on: { "error": function($event) {
    _vm.logo.previewError = true;
  } } }), _c("div", { staticClass: "overlay" }, [_c("el-button", { staticClass: "btn btn-sm me-2", attrs: { "disabled": _vm.loading }, on: { "click": _vm.showLogoFilePicker } }, [_c("svg", { staticClass: "me-1 upload-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Cambiar ")]), _vm.logo.hasCustomLogo || _vm.logo.file ? _c("el-button", { staticClass: "btn btn-sm delete-logo-btn", attrs: { "type": "danger", "plain": "", "loading": _vm.logo.deleting }, on: { "click": _vm.deleteLogo } }, [_c("svg", { staticClass: "me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar ")]) : _vm._e()], 1)]) : _c("div", { staticClass: "d-flex flex-column justify-content-center align-items-center gap-2 p-2 drop-zone", class: { "drop-zone-active": _vm.isDraggingLogo }, on: { "dragover": _vm.onLogoDragOver, "dragleave": _vm.onLogoDragLeave, "drop": _vm.onLogoDrop } }, [_c("div", { staticClass: "p-2 bg-light rounded" }, [_c("svg", { staticClass: "text-muted", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M15 8h.01" } }), _c("path", { attrs: { "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z" } }), _c("path", { attrs: { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" } }), _c("path", { attrs: { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" } })])]), _vm._m(0), _c("el-button", { staticClass: "btn btn-sm", attrs: { "disabled": _vm.loading }, on: { "click": _vm.showLogoFilePicker } }, [_c("svg", { staticClass: "me-1 upload-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Seleccionar imagen ")])], 1)]), _c("input", { ref: "logoInput", staticClass: "d-none", attrs: { "type": "file", "accept": ".svg,.png,.jpg,.jpeg", "disabled": _vm.loading || _vm.logo.saving || _vm.logo.deleting }, on: { "change": _vm.onLogoFileChange } }), _c("div", { staticClass: "d-flex justify-content-between align-items-center mt-2" }, [_vm.logo.fileName ? _c("small", { staticClass: "text-muted" }, [_vm._v("Seleccionado: " + _vm._s(_vm.logo.fileName))]) : _vm._e()])]) : _vm._e(), !_vm.logo.useSystemLogo && _vm.logo.file ? _c("div", { staticClass: "text-end mt-3" }, [_c("el-button", { attrs: { "type": "primary", "plain": "", "loading": _vm.logo.saving, "disabled": _vm.loading || _vm.saving || _vm.logo.deleting }, on: { "click": function($event) {
    return _vm.saveLogo();
  } } }, [_vm._v(" Guardar logo ")])], 1) : _vm._e(), _c("div", { staticClass: "branding-section-head palette-section-head" }, [_c("span", { staticClass: "branding-section-title" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "13.5", "cy": "6.5", "r": ".5", "fill": "currentColor" } }), _c("circle", { attrs: { "cx": "17.5", "cy": "10.5", "r": ".5", "fill": "currentColor" } }), _c("circle", { attrs: { "cx": "8.5", "cy": "7.5", "r": ".5", "fill": "currentColor" } }), _c("circle", { attrs: { "cx": "6.5", "cy": "12.5", "r": ".5", "fill": "currentColor" } }), _c("path", { attrs: { "d": "M12 2a10 10 0 1 0 0 20c1.4 0 2-1 2-2c0-.5-.2-1-.6-1.4c-.4-.4-.6-.9-.6-1.4c0-1.1.9-2 2-2h2.4c2.3 0 4.2-1.9 4.2-4.2c0-5-4.2-9-9.4-9z" } })]), _vm._v(" Paleta de colores ")]), _c("div", { staticClass: "palette-controls" }, [_vm.hasColorChanges ? _c("button", { staticClass: "btn btn-sm d-flex align-items-center palette-action", attrs: { "type": "button", "disabled": _vm.loading || _vm.saving }, on: { "click": _vm.resetColors } }, [_c("svg", { staticClass: "me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M3 12a9 9 0 1 0 3 -6.7" } }), _c("path", { attrs: { "d": "M3 4v6h6" } })]), _vm._v(" Restablecer colores ")]) : _vm._e(), _c("button", { staticClass: "btn btn-sm d-flex align-items-center palette-action", attrs: { "type": "button" }, on: { "click": _vm.togglePaletteMode } }, [_c("svg", { staticClass: "me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" " + _vm._s(_vm.paletteMode === "light" ? "Claro" : "Oscuro") + " ")])])]), _vm.presetPalettes.length ? _c("div", { staticClass: "palette-presets" }, _vm._l(_vm.presetPalettes, function(palette) {
    return _c("button", { key: palette.name, staticClass: "palette-preset", class: { "is-active": _vm.activePaletteName === palette.name }, attrs: { "type": "button", "disabled": _vm.loading || _vm.saving, "title": `Aplicar paleta ${palette.name}` }, on: { "click": function($event) {
      return _vm.applyPalette(palette);
    } } }, [_c("span", { staticClass: "palette-preset__swatches" }, _vm._l(_vm.palettePreview(palette), function(hex, index) {
      return _c("span", { key: `${palette.name}-${index}`, staticClass: "palette-preset__dot", style: { backgroundColor: hex } });
    }), 0), _c("span", { staticClass: "palette-preset__name" }, [_vm._v(_vm._s(palette.name))])]);
  }), 0) : _vm._e(), _c("div", { staticClass: "row palette-grid" }, _vm._l(_vm.visibleColorEntries, function(entry) {
    return _c("div", { key: entry.key, staticClass: "col-md-6 col-12 mb-2" }, [_c("div", { staticClass: "color-row" }, [_c("label", { staticClass: "color-row__swatch", style: { backgroundColor: _vm.isValidHex(_vm.colors[entry.key].hex) ? _vm.colors[entry.key].hex : "#ffffff" } }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.colors[entry.key].hex, expression: "colors[entry.key].hex" }], attrs: { "type": "color", "disabled": _vm.loading || _vm.saving }, domProps: { "value": _vm.colors[entry.key].hex }, on: { "input": function($event) {
      if ($event.target.composing)
        return;
      _vm.$set(_vm.colors[entry.key], "hex", $event.target.value);
    } } }), _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M12 20h9" } }), _c("path", { attrs: { "d": "M16.5 3.5a2.1 2.1 0 0 1 3 3l-12.5 12.5l-4 1l1 -4z" } })])]), _c("div", { staticClass: "color-row__meta" }, [_c("div", { staticClass: "color-row__title" }, [_vm._v(_vm._s(entry.label))]), _c("div", { staticClass: "color-row__key" }, [_vm._v(_vm._s(entry.key))])]), _c("el-input", { staticClass: "color-row__input", class: { "is-invalid": _vm.colors[entry.key].hex && !_vm.isValidHex(_vm.colors[entry.key].hex) }, attrs: { "maxlength": "7", "placeholder": "#RRGGBB", "disabled": _vm.loading || _vm.saving }, model: { value: _vm.colors[entry.key].hex, callback: function($$v) {
      _vm.$set(_vm.colors[entry.key], "hex", typeof $$v === "string" ? $$v.trim() : $$v);
    }, expression: "colors[entry.key].hex" } })], 1)]);
  }), 0), _c("div", { staticClass: "branding-actions" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.saving, "disabled": _vm.loading }, on: { "click": _vm.saveConfiguration } }, [_vm._v(" Guardar cambios ")])], 1)], 1)]);
};
var _sfc_staticRenderFns$k = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("p", { staticClass: "text-center mb-1" }, [_vm._v("Arrastra una imagen aquí o haz clic para seleccionar")]), _c("p", { staticClass: "text-muted text-center mb-1" }, [_vm._v("SVG, PNG o JPG · Máx. 2 MB")])]);
}];
var __component__$k = /* @__PURE__ */ normalizeComponent(
  _sfc_main$k,
  _sfc_render$k,
  _sfc_staticRenderFns$k,
  false,
  null,
  "bf10db6f",
  null,
  null
);
const BrandingPanel = __component__$k.exports;
const index_vue_vue_type_style_index_0_scoped_03f33c96_lang = "";
const _sfc_main$j = {
  name: "SystemMozoIndex",
  components: { BrandingPanel },
  data() {
    return {
      mozoColors: {
        Primary: { label: "Color Primario", hex: "#32a56a" },
        Secondary: { label: "Color Secundario", hex: "#f58f00" },
        Background: { label: "Background", hex: "#f4f5f6" },
        Text: { label: "Texto", hex: "#1d3a3a" },
        lightText: { label: "Texto Claro", hex: "#a2a5b9" },
        darkPrimary: { label: "Dark Primary", hex: "#222225" },
        darkLightText: { label: "Dark Light Text", hex: "#d0d2dc" }
      },
      vendeyaColors: {
        Primary: { label: "Color Primario", hex: "#ff7d00" },
        Secondary: { label: "Color Secundario", hex: "#d5e8e8" },
        Background: { label: "Background", hex: "#eef5f5" },
        Text: { label: "Texto", hex: "#004850" },
        lightText: { label: "Texto Claro", hex: "#a2a5b9" },
        darkPrimary: { label: "Dark Primary", hex: "#121c22" },
        darkLightText: { label: "Dark Light Text", hex: "#a9a9b2" }
      },
      mozoPalettes: [
        {
          name: "Océano",
          colors: {
            Primary: "#2563eb",
            Secondary: "#22b8cf",
            Background: "#f3f6fb",
            Text: "#16324c",
            lightText: "#9db1c7",
            darkPrimary: "#1c2534",
            darkLightText: "#c9d6e6"
          }
        },
        {
          name: "Terracota",
          colors: {
            Primary: "#d96846",
            Secondary: "#f0a868",
            Background: "#faf5f0",
            Text: "#43302a",
            lightText: "#bba79d",
            darkPrimary: "#2b211d",
            darkLightText: "#ddcec4"
          }
        },
        {
          name: "Uva",
          colors: {
            Primary: "#7a5af8",
            Secondary: "#b197fc",
            Background: "#f6f5fb",
            Text: "#322c4a",
            lightText: "#a8a4c0",
            darkPrimary: "#24213a",
            darkLightText: "#cfccdf"
          }
        }
      ],
      vendeyaPalettes: [
        {
          name: "Coral",
          colors: {
            Primary: "#ef5466",
            Secondary: "#fde3e7",
            Background: "#fdf3f4",
            Text: "#55232c",
            lightText: "#c0a3a9",
            darkPrimary: "#251a1e",
            darkLightText: "#d9c6cb"
          }
        },
        {
          name: "Esmeralda",
          colors: {
            Primary: "#10a37f",
            Secondary: "#d3f2e7",
            Background: "#eef8f4",
            Text: "#0d4a3d",
            lightText: "#9fb8b0",
            darkPrimary: "#14231f",
            darkLightText: "#b9cdc6"
          }
        },
        {
          name: "Índigo",
          colors: {
            Primary: "#4f5be7",
            Secondary: "#dde1fb",
            Background: "#f2f3fc",
            Text: "#272c55",
            lightText: "#a6aac6",
            darkPrimary: "#1b1e33",
            darkLightText: "#c3c6dd"
          }
        }
      ]
    };
  }
};
var _sfc_render$j = function render58() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/dashboard", "aria-label": "Volver al dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" } }), _c("path", { attrs: { "d": "M5 21l0 -10.15" } }), _c("path", { attrs: { "d": "M19 21l0 -10.15" } }), _c("path", { attrs: { "d": "M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" } })])])]), _vm._m(0)]), _c("div", { staticClass: "row mt-3 branding-grid" }, [_c("div", { staticClass: "col-xl-6 col-12 mb-3" }, [_c("branding-panel", { attrs: { "app-name": "Mozo", "endpoint": "/configurations/mozo", "initial-colors": _vm.mozoColors, "palettes": _vm.mozoPalettes } })], 1), _c("div", { staticClass: "col-xl-6 col-12 mb-3" }, [_c("branding-panel", { attrs: { "app-name": "Vendeya", "endpoint": "/configurations/vendeya", "initial-colors": _vm.vendeyaColors, "palettes": _vm.vendeyaPalettes } })], 1)])]);
};
var _sfc_staticRenderFns$j = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Mozo y Vendeya")])])]);
}];
var __component__$j = /* @__PURE__ */ normalizeComponent(
  _sfc_main$j,
  _sfc_render$j,
  _sfc_staticRenderFns$j,
  false,
  null,
  "03f33c96",
  null,
  null
);
const SystemMozoIndex = __component__$j.exports;
const ItemCard_vue_vue_type_style_index_0_scoped_694678e6_lang = "";
const _sfc_main$i = {
  props: {
    item: { type: Object, required: true }
  }
};
var _sfc_render$i = function render59() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mkt-item", class: { "is-blocked": _vm.item.status === "blocked" } }, [_vm.item.image_url ? _c("img", { staticClass: "mkt-item__img", attrs: { "src": _vm.item.image_url, "alt": _vm.item.name, "loading": "lazy" } }) : _c("span", { staticClass: "mkt-item__img mkt-item__img--placeholder" }, [_vm._v(_vm._s(_vm.item.name.charAt(0)))]), _c("div", { staticClass: "mkt-item__body" }, [_c("span", { staticClass: "mkt-item__name", attrs: { "title": _vm.item.name } }, [_vm._v(_vm._s(_vm.item.name))]), _c("span", { staticClass: "mkt-item__code" }, [_vm._v(_vm._s(_vm.item.internal_code || "sin código"))]), _c("div", { staticClass: "mkt-item__tags" }, [_vm.item.reports_count ? _c("span", { staticClass: "badge badge-pill badge-danger", attrs: { "title": _vm.item.reports_count + " denuncia(s)" } }, [_c("i", { staticClass: "fas fa-flag" }), _vm._v(" " + _vm._s(_vm.item.reports_count) + " ")]) : _vm._e(), _vm.item.recommendations_count ? _c("span", { staticClass: "badge badge-pill badge-success", attrs: { "title": _vm.item.recommendations_count + " recomendación(es)" } }, [_c("i", { staticClass: "fas fa-heart" }), _vm._v(" " + _vm._s(_vm.item.recommendations_count) + " ")]) : _vm._e(), _vm.item.status !== "active" ? _c("span", { staticClass: "badge badge-pill", class: _vm.item.status === "blocked" ? "badge-danger" : "badge-secondary", attrs: { "title": _vm.item.blocked_reason || "" } }, [_vm._v(" " + _vm._s(_vm.item.status === "blocked" ? "Bloqueado" : "Inactivo") + " ")]) : _vm._e()])]), _c("div", { staticClass: "mkt-item__action" }, [_vm.item.status === "blocked" ? _c("el-button", { attrs: { "size": "mini", "type": "primary", "plain": "" }, on: { "click": function($event) {
    return _vm.$emit("unblock", _vm.item);
  } } }, [_vm._v(" Desbloquear ")]) : _c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
    return _vm.$emit("block", _vm.item);
  } } }, [_vm._v(" Bloquear ")])], 1)]);
};
var _sfc_staticRenderFns$i = [];
var __component__$i = /* @__PURE__ */ normalizeComponent(
  _sfc_main$i,
  _sfc_render$i,
  _sfc_staticRenderFns$i,
  false,
  null,
  "694678e6",
  null,
  null
);
const ItemCard = __component__$i.exports;
const StoresTab_vue_vue_type_style_index_0_scoped_9153eb30_lang = "";
const StoresTab_vue_vue_type_style_index_1_lang = "";
const PREVIEW_LIMIT = 6;
const _sfc_main$h = {
  components: { ItemCard },
  data() {
    return {
      loading: false,
      isFiltersVisible: false,
      records: [],
      catalogs: {},
      expandedRows: [],
      drawer: { visible: false, loading: false, store: null, items: [], total: 0, q: "", status: "" },
      filters: {},
      originalFilters: {},
      pagination: { current_page: 1, per_page: 20, total: 0 },
      statuses: [
        { value: "pending", label: "Pendientes" },
        { value: "approved", label: "Aprobadas" },
        { value: "rejected", label: "Rechazadas" },
        { value: "disabled", label: "Deshabilitadas" }
      ],
      reasonDialog: { visible: false, loading: false, reason: "", error: null, action: null, store: null, title: "", hint: "" }
    };
  },
  computed: {
    filtersChanged() {
      return JSON.stringify(this.filters) !== JSON.stringify(this.originalFilters);
    }
  },
  created() {
    this.initFilters();
    this.load(1);
  },
  beforeDestroy() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    initFilters() {
      this.filters = { status: null, q: "" };
      this.originalFilters = { ...this.filters };
    },
    load(page = 1) {
      this.loading = true;
      this.$http.get("/marketplace/admin/stores", {
        params: { page, status: this.filters.status, q: this.filters.q }
      }).then(({ data }) => {
        this.records = data.data;
        this.pagination = { current_page: data.current_page, per_page: data.per_page, total: data.total };
        const ids = data.data.map((r) => r.id);
        this.expandedRows = this.expandedRows.filter((id) => ids.indexOf(id) !== -1);
        this.catalogs = {};
        this.expandedRows.forEach((id) => this.fetchPreview(id));
      }).finally(() => {
        this.loading = false;
      });
    },
    isExpanded(storeId) {
      return this.expandedRows.indexOf(storeId) !== -1;
    },
    toggleRow(row) {
      const index = this.expandedRows.indexOf(row.id);
      if (index !== -1) {
        this.expandedRows.splice(index, 1);
        return;
      }
      this.expandedRows.push(row.id);
      if (this.catalogs[row.id] === void 0) {
        this.fetchPreview(row.id);
      }
    },
    fetchPreview(storeId) {
      this.$set(this.catalogs, storeId, "loading");
      this.$http.get(`/marketplace/admin/stores/${storeId}/items`, { params: { limit: PREVIEW_LIMIT } }).then(({ data }) => this.$set(this.catalogs, storeId, { items: data.data, total: data.total })).catch(() => this.$set(this.catalogs, storeId, { items: [], total: 0 }));
    },
    preview(storeId) {
      const value = this.catalogs[storeId];
      return value === void 0 || value === "loading" ? [] : value.items;
    },
    previewTotal(storeId) {
      const value = this.catalogs[storeId];
      return value === void 0 || value === "loading" ? 0 : value.total;
    },
    openCatalog(store2) {
      this.drawer = { visible: true, loading: true, store: store2, items: [], total: 0, q: "", status: "" };
      this.loadCatalog();
    },
    loadCatalog() {
      if (!this.drawer.store) {
        return;
      }
      const storeId = this.drawer.store.id;
      this.drawer.loading = true;
      this.$http.get(`/marketplace/admin/stores/${storeId}/items`, {
        params: { q: this.drawer.q, status: this.drawer.status }
      }).then(({ data }) => {
        if (this.drawer.store && this.drawer.store.id === storeId) {
          this.drawer.items = data.data;
          this.drawer.total = data.total;
        }
      }).finally(() => {
        this.drawer.loading = false;
      });
    },
    searchCatalog() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(this.loadCatalog, 300);
    },
    statusLabel(status) {
      return { pending: "Pendiente", approved: "Aprobada", rejected: "Rechazada", disabled: "Deshabilitada" }[status];
    },
    alertLabel(type) {
      return {
        whatsapp_changed: "Cambió su WhatsApp",
        secret_reset: "Credencial restablecida",
        feed_sweep: "Barrido del catálogo"
      }[type] || "Alerta de seguridad";
    },
    markAlertRead(alert) {
      this.$http.post(`/marketplace/admin/alerts/${alert.id}/read`).then(() => {
        this.$message.success("Alerta marcada como revisada.");
        this.load(this.pagination.current_page);
      }).catch(this.onError);
    },
    askResetSecret(store2) {
      this.$confirm(
        "El dispositivo actual dejará de poder sincronizar y el próximo sync emitirá una credencial nueva. Hazlo solo si la tienda cambió o perdió su equipo.",
        `Restablecer la credencial de «${store2.name}»`,
        { confirmButtonText: "Restablecer", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.$http.post(`/marketplace/admin/stores/${store2.id}/reset-secret`).then(({ data }) => {
          this.$message.success(data.message);
          this.load(this.pagination.current_page);
        }).catch(this.onError);
      }).catch(() => {
      });
    },
    statusClass(status) {
      return {
        pending: "badge-warning",
        approved: "badge-success",
        rejected: "badge-secondary",
        disabled: "badge-danger"
      }[status];
    },
    approve(store2) {
      const action = store2.status === "disabled" ? "enable" : "approve";
      this.$http.post(`/marketplace/admin/stores/${store2.id}/${action}`).then(({ data }) => {
        this.$message.success(data.message);
        this.load(this.pagination.current_page);
        this.$emit("changed");
      }).catch(this.onError);
    },
    askReason(store2, action) {
      this.reasonDialog = {
        visible: true,
        loading: false,
        reason: "",
        error: null,
        action,
        store: store2,
        title: action === "reject" ? `Rechazar «${store2.name}»` : `Deshabilitar «${store2.name}»`,
        hint: action === "reject" ? "La tienda verá este motivo en su app. Es lo único que le dice qué corregir antes de reenviar." : "Sus productos dejarán de ser visibles de inmediato. La tienda verá este motivo en su app."
      };
    },
    submitReason() {
      const { store: store2, action, reason } = this.reasonDialog;
      if (!reason.trim()) {
        this.reasonDialog.error = "El motivo es obligatorio.";
        return;
      }
      this.reasonDialog.error = null;
      this.reasonDialog.loading = true;
      this.$http.post(`/marketplace/admin/stores/${store2.id}/${action}`, { reason }).then(({ data }) => {
        this.$message.success(data.message);
        this.reasonDialog.visible = false;
        this.load(this.pagination.current_page);
        this.$emit("changed");
      }).catch((error) => {
        const message = error.response && error.response.data && error.response.data.message;
        this.reasonDialog.error = typeof message === "object" ? Object.values(message)[0][0] : message || "Ocurrió un error.";
      }).finally(() => {
        this.reasonDialog.loading = false;
      });
    },
    askBlock(item, storeId) {
      this.$prompt("Motivo del bloqueo", `Bloquear «${item.name}»`, {
        confirmButtonText: "Bloquear",
        cancelButtonText: "Cancelar",
        inputPlaceholder: "Ej. contenido inapropiado",
        inputValidator: (v) => v && v.trim() ? true : "El motivo es obligatorio"
      }).then(({ value }) => {
        this.$http.post(`/marketplace/admin/items/${item.id}/block`, { reason: value }).then(({ data }) => {
          this.$message.success(data.message);
          this.afterItemChange(storeId);
        }).catch(this.onError);
      }).catch(() => {
      });
    },
    unblock(item, storeId) {
      this.$http.post(`/marketplace/admin/items/${item.id}/unblock`).then(({ data }) => {
        this.$message.success(data.message);
        this.afterItemChange(storeId);
      }).catch(this.onError);
    },
    afterItemChange(storeId) {
      if (this.drawer.visible && this.drawer.store && this.drawer.store.id === storeId) {
        this.loadCatalog();
      }
      this.load(this.pagination.current_page);
    },
    onError(error) {
      const message = error.response && error.response.data && error.response.data.message;
      this.$message.error(typeof message === "object" ? Object.values(message)[0][0] : message || "Ocurrió un error.");
    }
  }
};
var _sfc_render$h = function render60() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "btn-filter-content mb-3 d-flex" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isFiltersVisible }, attrs: { "type": "secondary" }, on: { "click": function($event) {
    _vm.isFiltersVisible = !_vm.isFiltersVisible;
  } } }, [_vm._v(" " + _vm._s(_vm.isFiltersVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _vm.isFiltersVisible ? _c("el-button", { attrs: { "type": "secondary", "icon": "el-icon-search" }, on: { "click": function($event) {
    return _vm.load(1);
  } } }, [_vm._v(" Aplicar filtros ")]) : _vm._e(), _vm.filtersChanged ? _c("el-button", { attrs: { "type": "secondary", "icon": "el-icon-refresh" }, on: { "click": function($event) {
    _vm.initFilters();
    _vm.load(1);
  } } }, [_vm._v(" Limpiar filtros ")]) : _vm._e()], 1), _vm.isFiltersVisible ? _c("div", { staticClass: "filter-section mb-3" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("el-select", { attrs: { "placeholder": "Todos los estados", "clearable": "" }, on: { "change": function($event) {
    return _vm.load(1);
  } }, model: { value: _vm.filters.status, callback: function($$v) {
    _vm.$set(_vm.filters, "status", $$v);
  }, expression: "filters.status" } }, _vm._l(_vm.statuses, function(s) {
    return _c("el-option", { key: s.value, attrs: { "label": s.label, "value": s.value } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Buscar")]), _c("el-input", { attrs: { "placeholder": "Nombre o RUC", "clearable": "", "prefix-icon": "el-icon-search" }, on: { "clear": function($event) {
    return _vm.load(1);
  } }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.load(1);
  } }, model: { value: _vm.filters.q, callback: function($$v) {
    _vm.$set(_vm.filters, "q", $$v);
  }, expression: "filters.q" } })], 1)])]) : _vm._e(), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", [_vm._l(_vm.records, function(row) {
    return [_c("tr", { key: row.id }, [_c("td", [_c("button", { staticClass: "mkt-expand", class: { "is-open": _vm.isExpanded(row.id) }, attrs: { "type": "button", "title": _vm.isExpanded(row.id) ? "Ocultar catálogo" : "Ver catálogo" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.toggleRow(row);
    } } }, [_c("i", { staticClass: "fas fa-chevron-right" })])]), _c("td", [_c("div", { staticClass: "d-flex align-items-center" }, [row.logo_url ? _c("img", { staticClass: "mkt-logo", attrs: { "src": row.logo_url, "alt": row.name } }) : _c("span", { staticClass: "mkt-logo mkt-logo--placeholder" }, [_vm._v(_vm._s(row.name.charAt(0)))]), _c("div", [_c("strong", [_vm._v(_vm._s(row.name))]), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.tax_id || "Sin RUC"))])])])]), _c("td", [_vm._v(" " + _vm._s(row.whatsapp) + " "), _c("a", { attrs: { "href": "https://wa.me/" + row.whatsapp, "target": "_blank", "rel": "noopener nofollow" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-external-link text-dark", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" } }), _c("path", { attrs: { "d": "M11 13l9 -9" } }), _c("path", { attrs: { "d": "M15 4h5v5" } })])])]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.items_count))]), _c("td", { staticClass: "text-center" }, [row.reports_count ? _c("span", { staticClass: "badge badge-pill badge-danger" }, [_vm._v(" " + _vm._s(row.reports_count) + " ")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]), _c("td", { staticClass: "text-center" }, [row.recommendations_count ? _c("span", { staticClass: "badge badge-pill badge-success" }, [_vm._v(" " + _vm._s(row.recommendations_count) + " ")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]), _c("td", [_c("span", { staticClass: "badge badge-pill", class: _vm.statusClass(row.status) }, [_vm._v(" " + _vm._s(_vm.statusLabel(row.status)) + " ")]), row.status_reason ? _c("el-tooltip", { attrs: { "content": row.status_reason, "placement": "top" } }, [_c("i", { staticClass: "el-icon-info text-muted ms-1" })]) : _vm._e(), row.hidden ? _c("div", [_vm._m(1, true)]) : _vm._e(), _vm._l(row.alerts, function(alert) {
      return _c("div", { key: alert.id }, [_c("el-tooltip", { attrs: { "content": alert.message, "placement": "top" } }, [_c("span", { staticClass: "badge badge-pill badge-warning mt-1 mkt-alert-badge" }, [_c("i", { staticClass: "fas fa-exclamation-triangle" }), _vm._v(" " + _vm._s(_vm.alertLabel(alert.type)) + " ")])])], 1);
    })], 2), _c("td", [_c("small", [_vm._v(_vm._s(row.last_synced_at || "—"))])]), _c("td", { staticClass: "text-end" }, [_c("el-dropdown", { attrs: { "trigger": "click" } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [row.status !== "approved" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.approve(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _vm._v(" " + _vm._s(row.status === "disabled" ? "Habilitar" : "Aprobar") + " ")]) : _vm._e(), row.status === "pending" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.askReason(row, "reject");
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })]), _vm._v(" Rechazar ")]) : _vm._e(), row.status === "approved" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.askReason(row, "disable");
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-minus me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l6 0" } })]), _vm._v(" Deshabilitar ")]) : _vm._e(), _vm._l(row.alerts, function(alert) {
      return _c("el-dropdown-item", { key: alert.id, staticClass: "text-warning option-warning", nativeOn: { "click": function($event) {
        return _vm.markAlertRead(alert);
      } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check me-2 text-warning", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _vm._v(" Revisado: " + _vm._s(_vm.alertLabel(alert.type)) + " ")]);
    }), _c("el-dropdown-item", { attrs: { "disabled": !row.contacts_count } }, [row.contacts_count ? _c("a", { staticClass: "mkt-drop-link", attrs: { "href": "/marketplace/admin/contact-requests?export=1&store_id=" + row.id } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-download me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 11l5 5l5 -5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Contactos (" + _vm._s(row.contacts_count) + ") — CSV ")]) : [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-download me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 11l5 5l5 -5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Contactos (0) — CSV ")]], 2), row.has_secret ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.askResetSecret(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-key me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0" } }), _c("path", { attrs: { "d": "M15 9h.01" } })]), _vm._v(" Restablecer credencial ")]) : _vm._e(), row.public_url ? _c("el-dropdown-item", [_c("a", { staticClass: "mkt-drop-link", attrs: { "href": row.public_url, "target": "_blank", "rel": "noopener" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver página pública ")])]) : _vm._e()], 2)], 1)], 1)]), _vm.isExpanded(row.id) ? _c("tr", { key: row.id + "-catalog", staticClass: "mkt-catalog-row" }, [_c("td", { attrs: { "colspan": "9" } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.catalogs[row.id] === "loading", expression: "catalogs[row.id] === 'loading'" }], staticClass: "mkt-catalog" }, [_vm.preview(row.id).length ? _c("div", { staticClass: "mkt-catalog__grid" }, _vm._l(_vm.preview(row.id), function(item) {
      return _c("item-card", { key: item.id, attrs: { "item": item }, on: { "block": function($event) {
        return _vm.askBlock($event, row.id);
      }, "unblock": function($event) {
        return _vm.unblock($event, row.id);
      } } });
    }), 1) : _vm.catalogs[row.id] !== "loading" ? _c("p", { staticClass: "mkt-catalog__empty" }, [_c("i", { staticClass: "el-icon-box" }), _vm._v(" Esta tienda todavía no ha sincronizado productos. ")]) : _vm._e(), _vm.preview(row.id).length ? _c("div", { staticClass: "mkt-catalog__footer" }, [_c("span", { staticClass: "mkt-catalog__count" }, [_vm.previewTotal(row.id) > _vm.preview(row.id).length ? [_vm._v(" Mostrando " + _vm._s(_vm.preview(row.id).length) + " de " + _vm._s(_vm.previewTotal(row.id)) + " productos ")] : [_vm._v(" " + _vm._s(_vm.previewTotal(row.id)) + " producto" + _vm._s(_vm.previewTotal(row.id) === 1 ? "" : "s") + " ")]], 2), _c("button", { staticClass: "btn btn-sm second-buton", on: { "click": function($event) {
      return _vm.openCatalog(row);
    } } }, [_vm._v(" Ver todo el catálogo "), _c("i", { staticClass: "el-icon-arrow-right" })])]) : _vm._e()])])]) : _vm._e()];
  }), !_vm.records.length && !_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "9" } }, [_vm._v("No hay tiendas todavía")])]) : _vm._e()], 2)])]), _vm.pagination.total > _vm.pagination.per_page ? _c("el-pagination", { staticClass: "mt-3", attrs: { "background": "", "layout": "prev, pager, next", "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total }, on: { "current-change": _vm.load } }) : _vm._e(), _c("el-drawer", { attrs: { "visible": _vm.drawer.visible, "with-header": false, "size": "440px", "direction": "rtl", "custom-class": "mkt-drawer", "modal-class": "mkt-catalog-modal", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.drawer, "visible", $event);
  } } }, [_vm.drawer.store ? _c("div", { staticClass: "mkt-drawer__inner" }, [_c("div", { staticClass: "theme-sidebar-header" }, [_c("div", { staticClass: "mkt-drawer__title" }, [_c("h4", [_vm._v("Catálogo")]), _c("small", [_vm._v(_vm._s(_vm.drawer.store.name))])]), _c("button", { staticClass: "close-theme-sidebar", attrs: { "type": "text" }, on: { "click": function($event) {
    _vm.drawer.visible = false;
  } } }, [_c("i", { staticClass: "el-icon-close" })])]), _c("div", { staticClass: "mkt-drawer__filters" }, [_c("el-input", { attrs: { "placeholder": "Buscar por nombre o código", "clearable": "", "prefix-icon": "el-icon-search", "size": "small" }, on: { "input": _vm.searchCatalog, "clear": _vm.searchCatalog }, model: { value: _vm.drawer.q, callback: function($$v) {
    _vm.$set(_vm.drawer, "q", $$v);
  }, expression: "drawer.q" } }), _c("el-radio-group", { staticClass: "mt-2", attrs: { "size": "mini" }, on: { "change": _vm.loadCatalog }, model: { value: _vm.drawer.status, callback: function($$v) {
    _vm.$set(_vm.drawer, "status", $$v);
  }, expression: "drawer.status" } }, [_c("el-radio-button", { attrs: { "label": "" } }, [_vm._v("Todos")]), _c("el-radio-button", { attrs: { "label": "active" } }, [_vm._v("Activos")]), _c("el-radio-button", { attrs: { "label": "blocked" } }, [_vm._v("Bloqueados")]), _c("el-radio-button", { attrs: { "label": "inactive" } }, [_vm._v("Inactivos")])], 1)], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.drawer.loading, expression: "drawer.loading" }], staticClass: "mkt-drawer__body" }, [_vm.drawer.items.length ? _c("div", { staticClass: "mkt-drawer__list" }, _vm._l(_vm.drawer.items, function(item) {
    return _c("item-card", { key: item.id, attrs: { "item": item }, on: { "block": function($event) {
      return _vm.askBlock($event, _vm.drawer.store.id);
    }, "unblock": function($event) {
      return _vm.unblock($event, _vm.drawer.store.id);
    } } });
  }), 1) : !_vm.drawer.loading ? _c("p", { staticClass: "mkt-catalog__empty" }, [_c("i", { staticClass: "el-icon-search" }), _vm._v(" No hay productos que coincidan. ")]) : _vm._e()]), _c("div", { staticClass: "mkt-drawer__footer" }, [_c("span", [_vm._v(_vm._s(_vm.drawer.total) + " producto" + _vm._s(_vm.drawer.total === 1 ? "" : "s"))]), _vm.drawer.total > _vm.drawer.items.length ? _c("small", { staticClass: "text-warning" }, [_vm._v(" Mostrando los primeros " + _vm._s(_vm.drawer.items.length) + " · refina la búsqueda para ver el resto ")]) : _vm._e()])]) : _vm._e()]), _c("el-dialog", { attrs: { "visible": _vm.reasonDialog.visible, "title": _vm.reasonDialog.title, "width": "460px", "append-to-body": "", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.reasonDialog, "visible", $event);
  } } }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.reasonDialog.error } }, [_c("p", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.reasonDialog.hint))]), _c("label", { staticClass: "control-label" }, [_vm._v("Motivo")]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "maxlength": "500", "show-word-limit": "", "placeholder": "Explica qué debe corregir la tienda" }, model: { value: _vm.reasonDialog.reason, callback: function($$v) {
    _vm.$set(_vm.reasonDialog, "reason", $$v);
  }, expression: "reasonDialog.reason" } }), _vm.reasonDialog.error ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.reasonDialog.error) } }) : _vm._e()], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.reasonDialog.visible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.reasonDialog.loading }, on: { "click": _vm.submitReason } }, [_vm._v("Confirmar")])], 1)])], 1);
};
var _sfc_staticRenderFns$h = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "40px" } }), _c("th", [_vm._v("Tienda")]), _c("th", [_vm._v("WhatsApp")]), _c("th", { staticClass: "text-center" }, [_vm._v("Productos")]), _c("th", { staticClass: "text-center" }, [_vm._v("Denuncias")]), _c("th", { staticClass: "text-center" }, [_vm._v("Recomendaciones")]), _c("th", [_vm._v("Estado")]), _c("th", [_vm._v("Último sync")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "badge badge-pill badge-secondary mt-1", attrs: { "title": "La tienda se ocultó a sí misma desde su app. Volverá al sincronizar." } }, [_c("i", { staticClass: "fas fa-eye-slash" }), _vm._v(" Oculta por la tienda ")]);
}];
var __component__$h = /* @__PURE__ */ normalizeComponent(
  _sfc_main$h,
  _sfc_render$h,
  _sfc_staticRenderFns$h,
  false,
  null,
  "9153eb30",
  null,
  null
);
const StoresTab = __component__$h.exports;
const ReportsTab_vue_vue_type_style_index_0_scoped_d51eaf24_lang = "";
const _sfc_main$g = {
  data() {
    return {
      loading: false,
      status: "open",
      records: [],
      pagination: { current_page: 1, per_page: 20, total: 0 }
    };
  },
  created() {
    this.load(1);
  },
  methods: {
    load(page = 1) {
      this.loading = true;
      this.$http.get("/marketplace/admin/reports", { params: { page, status: this.status } }).then(({ data }) => {
        this.records = data.data;
        this.pagination = { current_page: data.current_page, per_page: data.per_page, total: data.total };
      }).finally(() => {
        this.loading = false;
      });
    },
    blockItem(report) {
      this.$prompt("Motivo del bloqueo", `Bloquear «${report.item.name}»`, {
        confirmButtonText: "Bloquear",
        cancelButtonText: "Cancelar",
        inputValue: report.reason,
        inputValidator: (v) => v && v.trim() ? true : "El motivo es obligatorio"
      }).then(({ value }) => {
        this.$http.post(`/marketplace/admin/items/${report.item.id}/block`, { reason: value }).then(({ data }) => {
          this.$message.success(data.message);
          this.load(this.pagination.current_page);
        }).catch(this.onError);
      }).catch(() => {
      });
    },
    unblockItem(report) {
      this.$http.post(`/marketplace/admin/items/${report.item.id}/unblock`).then(({ data }) => {
        this.$message.success(data.message);
        this.load(this.pagination.current_page);
      }).catch(this.onError);
    },
    disableStore(report) {
      this.$prompt("Motivo", `Deshabilitar «${report.store.name}»`, {
        confirmButtonText: "Deshabilitar",
        cancelButtonText: "Cancelar",
        inputValue: report.reason,
        inputValidator: (v) => v && v.trim() ? true : "El motivo es obligatorio"
      }).then(({ value }) => {
        this.$http.post(`/marketplace/admin/stores/${report.store.id}/disable`, { reason: value }).then(({ data }) => {
          this.$message.success(data.message);
          this.load(this.pagination.current_page);
          this.$emit("changed");
        }).catch(this.onError);
      }).catch(() => {
      });
    },
    dismiss(report) {
      this.$http.post(`/marketplace/admin/reports/${report.id}/dismiss`).then(({ data }) => {
        this.$message.success(data.message);
        this.load(this.pagination.current_page);
      }).catch(this.onError);
    },
    onError(error) {
      const message = error.response && error.response.data && error.response.data.message;
      this.$message.error(typeof message === "object" ? Object.values(message)[0][0] : message || "Ocurrió un error.");
    }
  }
};
var _sfc_render$g = function render61() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "btn-filter-content mb-3 d-flex" }, [_c("el-radio-group", { on: { "change": function($event) {
    return _vm.load(1);
  } }, model: { value: _vm.status, callback: function($$v) {
    _vm.status = $$v;
  }, expression: "status" } }, [_c("el-radio-button", { attrs: { "label": "open" } }, [_vm._v("Abiertas")]), _c("el-radio-button", { attrs: { "label": "dismissed" } }, [_vm._v("Descartadas")])], 1)], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [row.item ? _c("div", { staticClass: "d-flex align-items-center" }, [row.item.image_url ? _c("img", { staticClass: "mkt-thumb", attrs: { "src": row.item.image_url, "alt": "" } }) : _c("span", { staticClass: "mkt-thumb mkt-thumb--placeholder" }, [_vm._v(_vm._s(row.item.name.charAt(0)))]), _c("div", [_c("strong", [_vm._v(_vm._s(row.item.name))]), row.item.status === "blocked" ? _c("span", { staticClass: "badge badge-pill badge-danger ms-1" }, [_vm._v(" Bloqueado ")]) : _vm._e(), _c("br"), _c("small", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(row.item.internal_code || "sin código") + " · " + _vm._s(row.store ? row.store.name : "") + " ")])])]) : row.store ? _c("div", [_c("strong", [_vm._v(_vm._s(row.store.name))]), _c("span", { staticClass: "badge badge-pill badge-secondary ms-1" }, [_vm._v("Tienda")])]) : _vm._e()]), _c("td", [_vm._v(_vm._s(row.reason))]), _c("td", { staticClass: "text-center" }, [_c("span", { staticClass: "badge badge-pill badge-danger" }, [_vm._v(" " + _vm._s(row.item ? row.item.reports_count : row.store ? row.store.reports_count : 0) + " ")])]), _c("td", [_vm._v(_vm._s(row.ip))]), _c("td", [_vm._v(_vm._s(row.created_at))]), _c("td", { staticClass: "text-end" }, [row.status === "open" ? _c("el-dropdown", { attrs: { "trigger": "click" } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [row.item && row.item.status !== "blocked" ? _c("el-dropdown-item", { staticClass: "text-danger option-delete", nativeOn: { "click": function($event) {
      return _vm.blockItem(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-ban me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M5.7 5.7l12.6 12.6" } })]), _vm._v(" Bloquear producto ")]) : _vm._e(), row.item && row.item.status === "blocked" ? _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.unblockItem(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-circle-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _vm._v(" Desbloquear producto ")]) : _vm._e(), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.disableStore(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-x me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M18 6l-12 12" } }), _c("path", { attrs: { "d": "M6 6l12 12" } })]), _vm._v(" Deshabilitar tienda ")]), _c("el-dropdown-item", { attrs: { "divided": "" } }), _c("el-dropdown-item", { nativeOn: { "click": function($event) {
      return _vm.dismiss(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-check me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l5 5l10 -10" } })]), _vm._v(" Descartar ")])], 1)], 1) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])], 1)]);
  }), !_vm.records.length && !_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "6" } }, [_vm._v("No hay denuncias")])]) : _vm._e()], 2)])]), _vm.pagination.total > _vm.pagination.per_page ? _c("el-pagination", { staticClass: "mt-3", attrs: { "background": "", "layout": "prev, pager, next", "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total }, on: { "current-change": _vm.load } }) : _vm._e()], 1);
};
var _sfc_staticRenderFns$g = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Denunciado")]), _c("th", [_vm._v("Motivo")]), _c("th", { staticClass: "text-center" }, [_vm._v("Acumuladas")]), _c("th", [_vm._v("IP")]), _c("th", [_vm._v("Fecha")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__$g = /* @__PURE__ */ normalizeComponent(
  _sfc_main$g,
  _sfc_render$g,
  _sfc_staticRenderFns$g,
  false,
  null,
  "d51eaf24",
  null,
  null
);
const ReportsTab = __component__$g.exports;
const _sfc_main$f = {
  data() {
    return { loading: false, records: [], editing: null, draft: "" };
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      this.loading = true;
      this.$http.get("/marketplace/admin/categories").then(({ data }) => {
        this.records = data.data;
      }).finally(() => {
        this.loading = false;
      });
    },
    edit(row) {
      this.editing = row.id;
      this.draft = row.name;
    },
    // Solo cambia el nombre visible. El slug es la llave con la que el sync
    // resuelve categorías, por eso no se puede editar: cambiarlo crearía
    // una categoría nueva en la siguiente sincronización.
    save(row) {
      if (!this.draft.trim()) {
        this.$message.error("El nombre es obligatorio.");
        return;
      }
      this.$http.patch(`/marketplace/admin/categories/${row.id}`, { name: this.draft }).then(({ data }) => {
        this.$message.success(data.message);
        this.editing = null;
        this.load();
      }).catch(this.onError);
    },
    toggle(row, value) {
      this.$http.patch(`/marketplace/admin/categories/${row.id}`, { is_visible: value }).then(({ data }) => {
        this.$message.success(data.message);
        this.load();
      }).catch(this.onError);
    },
    onError(error) {
      const message = error.response && error.response.data && error.response.data.message;
      this.$message.error(typeof message === "object" ? Object.values(message)[0][0] : message || "Ocurrió un error.");
    }
  }
};
var _sfc_render$f = function render62() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", [_vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm.editing === row.id ? _c("el-input", { attrs: { "maxlength": 120 }, nativeOn: { "keyup": function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      return _vm.save(row);
    } }, model: { value: _vm.draft, callback: function($$v) {
      _vm.draft = $$v;
    }, expression: "draft" } }) : _c("span", [_vm._v(_vm._s(row.name))])], 1), _c("td", [_c("code", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.slug))])]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(row.items_count))]), _c("td", { staticClass: "text-center" }, [_c("el-switch", { attrs: { "value": row.is_visible }, on: { "change": function($event) {
      return _vm.toggle(row, $event);
    } } })], 1), _c("td", { staticClass: "text-end" }, [_vm.editing === row.id ? [_c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
      return _vm.save(row);
    } } }, [_vm._v("Guardar")]), _c("el-button", { on: { "click": function($event) {
      _vm.editing = null;
    } } }, [_vm._v("Cancelar")])] : _c("el-button", { on: { "click": function($event) {
      return _vm.edit(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Renombrar ")])], 2)]);
  }), !_vm.records.length && !_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center text-muted", attrs: { "colspan": "5" } }, [_vm._v("Aún no hay categorías")])]) : _vm._e()], 2)])])]);
};
var _sfc_staticRenderFns$f = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "alert alert-info mb-3", attrs: { "role": "alert" } }, [_c("strong", [_vm._v("La taxonomía se construye sola con lo que envían las tiendas.")]), _vm._v(" No hace falta crear categorías. Solo puedes cambiar el nombre visible y ocultarlas: sus productos siguen publicados bajo «Otros». ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Nombre")]), _c("th", [_vm._v("Slug")]), _c("th", { staticClass: "text-center" }, [_vm._v("Productos")]), _c("th", { staticClass: "text-center" }, [_vm._v("Visible")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]);
}];
var __component__$f = /* @__PURE__ */ normalizeComponent(
  _sfc_main$f,
  _sfc_render$f,
  _sfc_staticRenderFns$f,
  false,
  null,
  null,
  null,
  null
);
const CategoriesTab = __component__$f.exports;
const SettingsTab_vue_vue_type_style_index_0_scoped_d85fab2f_lang = "";
const _sfc_main$e = {
  data() {
    return {
      loading: false,
      saving: false,
      addingReason: false,
      newReason: "",
      termsUrl: null,
      errors: {},
      form: {
        is_enabled: false,
        title: "",
        description: "",
        community_name: "",
        hero_title: "",
        hero_highlight: "",
        whatsapp_greeting: "",
        whatsapp_cart_greeting: "",
        currency_symbol: "S/",
        items_per_page: 24,
        max_items_per_store: 500,
        auto_block_reports: 100,
        ranking_threshold: 10,
        report_reasons: []
      }
    };
  },
  computed: {
    autoBlockHelp() {
      return this.form.auto_block_reports > 0 ? `Un producto se retira solo al llegar a ${this.form.auto_block_reports} denuncias. Solo tú puedes desbloquearlo.` : "Desactivado: ningún producto se bloqueará solo.";
    },
    rankingHelp() {
      return this.form.ranking_threshold > 0 ? `Una tienda muestra su número de recomendaciones y gana posición solo al llegar a ${this.form.ranking_threshold} vecinos distintos. Por debajo no destaca.` : "Sin umbral: el ranking se muestra desde la primera recomendación.";
    }
  },
  created() {
    this.load();
  },
  methods: {
    load() {
      this.loading = true;
      this.$http.get("/marketplace/admin/settings").then(({ data }) => {
        this.form = { ...this.form, ...data.data };
        this.termsUrl = data.terms_url;
      }).finally(() => {
        this.loading = false;
      });
    },
    confirmToggle(value) {
      if (value) {
        this.persist({ is_enabled: true });
        return;
      }
      this.$confirm(
        "Los visitantes verán una página de «no disponible» y las apps recibirán un aviso en lugar de un error. No se pierde ningún dato y puedes volver a encenderlo cuando quieras.",
        "Apagar el marketplace",
        { confirmButtonText: "Apagar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.persist({ is_enabled: false });
      }).catch(() => {
        this.form.is_enabled = true;
      });
    },
    startAddingReason() {
      this.addingReason = true;
      this.$nextTick(() => this.$refs.reasonInput && this.$refs.reasonInput.focus());
    },
    addReason() {
      const value = this.newReason.trim();
      if (value && !this.form.report_reasons.includes(value)) {
        this.form.report_reasons.push(value);
      }
      this.newReason = "";
      this.addingReason = false;
    },
    save() {
      this.saving = true;
      this.persist(this.form).finally(() => {
        this.saving = false;
      });
    },
    persist(payload) {
      this.errors = {};
      return this.$http.put("/marketplace/admin/settings", payload).then(({ data }) => {
        this.$message.success(data.message);
        this.form = { ...this.form, ...data.data };
        this.$emit("changed");
      }).catch((error) => {
        const body = error.response && error.response.data;
        const message = body && body.message;
        if (error.response && error.response.status === 422 && typeof message === "object") {
          this.errors = message;
        } else {
          this.$message.error(
            typeof message === "string" ? message : "Ocurrió un error al guardar"
          );
        }
      });
    }
  }
};
var _sfc_render$e = function render63() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "mkt-switch mb-4", class: { "is-on": _vm.form.is_enabled } }, [_c("div", [_c("strong", [_vm._v("Marketplace " + _vm._s(_vm.form.is_enabled ? "publicado" : "apagado"))]), _c("p", { staticClass: "mb-0 text-muted" }, [_vm.form.is_enabled ? [_vm._v(" El público puede navegar el marketplace y las apps sincronizan con normalidad. ")] : [_vm._v(" Los visitantes ven una página de «no disponible» y las apps reciben un aviso, no un error. "), _c("strong", [_vm._v("No se pierde ningún dato.")])]], 2)]), _c("el-switch", { on: { "change": _vm.confirmToggle }, model: { value: _vm.form.is_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "is_enabled", $$v);
  }, expression: "form.is_enabled" } })], 1), _c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.save.apply(null, arguments);
  } } }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-6 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.community_name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de la comunidad "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se muestra en la cabecera, el titular y el pie del marketplace.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 120, "placeholder": "Ej. Condominio Los Parques de Santa Clara" }, model: { value: _vm.form.community_name, callback: function($$v) {
    _vm.$set(_vm.form, "community_name", $$v);
  }, expression: "form.community_name" } }), _vm.errors.community_name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.community_name[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-6 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.title } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Título (SEO)")]), _c("el-input", { attrs: { "maxlength": 120 }, model: { value: _vm.form.title, callback: function($$v) {
    _vm.$set(_vm.form, "title", $$v);
  }, expression: "form.title" } }), _vm.errors.title ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.title[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12 mb-2", class: { "has-danger": _vm.errors.description } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción (SEO)")]), _c("el-input", { attrs: { "maxlength": 255 }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } }), _vm.errors.description ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.description[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-8 col-md-7 col-sm-12 mb-2", class: { "has-danger": _vm.errors.hero_title } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Titular de la portada "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Deja este campo y el remate vacíos para ocultar el titular de la portada.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 120 }, model: { value: _vm.form.hero_title, callback: function($$v) {
    _vm.$set(_vm.form, "hero_title", $$v);
  }, expression: "form.hero_title" } }), _vm.errors.hero_title ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.hero_title[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-4 col-md-5 col-sm-12 mb-2", class: { "has-danger": _vm.errors.hero_highlight } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Remate destacado "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se pinta en rosa y cursiva, a continuación del titular.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 60 }, model: { value: _vm.form.hero_highlight, callback: function($$v) {
    _vm.$set(_vm.form, "hero_highlight", $$v);
  }, expression: "form.hero_highlight" } }), _vm.errors.hero_highlight ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.hero_highlight[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "mkt-hero-preview" }, [_c("span", [_vm._v(_vm._s(_vm.form.hero_title))]), _vm.form.hero_highlight ? _c("em", [_vm._v(_vm._s(_vm.form.hero_highlight))]) : _vm._e()])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-6 col-md-12 mb-2", class: { "has-danger": _vm.errors.whatsapp_greeting } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Saludo de WhatsApp (un producto) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Se antepone al nombre y código del producto en el mensaje que abre el comprador.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 255 }, model: { value: _vm.form.whatsapp_greeting, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_greeting", $$v);
  }, expression: "form.whatsapp_greeting" } }), _vm.errors.whatsapp_greeting ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.whatsapp_greeting[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-6 col-md-12 mb-2", class: { "has-danger": _vm.errors.whatsapp_cart_greeting } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Saludo del pedido (carrito) "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Encabeza el mensaje del carrito; debajo va la lista de productos con sus cantidades.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 255 }, model: { value: _vm.form.whatsapp_cart_greeting, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_cart_greeting", $$v);
  }, expression: "form.whatsapp_cart_greeting" } }), _vm.errors.whatsapp_cart_greeting ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.whatsapp_cart_greeting[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.items_per_page } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Productos por página")]), _c("el-input-number", { staticClass: "w-100", attrs: { "min": 6, "max": 96, "controls-position": "right" }, model: { value: _vm.form.items_per_page, callback: function($$v) {
    _vm.$set(_vm.form, "items_per_page", $$v);
  }, expression: "form.items_per_page" } }), _vm.errors.items_per_page ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.items_per_page[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.max_items_per_store } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Máximo de productos por tienda "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Un sync que lo supere se rechaza con error 422.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { staticClass: "w-100", attrs: { "min": 1, "max": 5e3, "controls-position": "right" }, model: { value: _vm.form.max_items_per_store, callback: function($$v) {
    _vm.$set(_vm.form, "max_items_per_store", $$v);
  }, expression: "form.max_items_per_store" } }), _vm.errors.max_items_per_store ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.max_items_per_store[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.currency_symbol } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Símbolo de moneda "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Con el que se pintan los precios de las tiendas que los muestran.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "maxlength": 8, "placeholder": "S/" }, model: { value: _vm.form.currency_symbol, callback: function($$v) {
    _vm.$set(_vm.form, "currency_symbol", $$v);
  }, expression: "form.currency_symbol" } }), _vm.errors.currency_symbol ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.currency_symbol[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.auto_block_reports } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Bloqueo automático por denuncias "), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.autoBlockHelp, "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { staticClass: "w-100", attrs: { "min": 0, "max": 1e4, "controls-position": "right" }, model: { value: _vm.form.auto_block_reports, callback: function($$v) {
    _vm.$set(_vm.form, "auto_block_reports", $$v);
  }, expression: "form.auto_block_reports" } }), _vm.errors.auto_block_reports ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.auto_block_reports[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-lg-3 col-md-6 col-sm-12 mb-2", class: { "has-danger": _vm.errors.ranking_threshold } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Umbral del ranking "), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.rankingHelp, "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input-number", { staticClass: "w-100", attrs: { "min": 0, "max": 1e4, "controls-position": "right" }, model: { value: _vm.form.ranking_threshold, callback: function($$v) {
    _vm.$set(_vm.form, "ranking_threshold", $$v);
  }, expression: "form.ranking_threshold" } }), _vm.errors.ranking_threshold ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.ranking_threshold[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12 mb-2" }, [_c("label", { staticClass: "text-muted" }, [_vm._v("Motivos de denuncia")]), _c("div", { staticClass: "mkt-chips" }, [_vm._l(_vm.form.report_reasons, function(reason, i) {
    return _c("el-tag", { key: i, attrs: { "closable": "" }, on: { "close": function($event) {
      return _vm.form.report_reasons.splice(i, 1);
    } } }, [_vm._v(" " + _vm._s(reason) + " ")]);
  }), _vm.addingReason ? _c("el-input", { ref: "reasonInput", staticClass: "mkt-chips__input", attrs: { "maxlength": 60 }, on: { "blur": _vm.addReason }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.addReason.apply(null, arguments);
  } }, model: { value: _vm.newReason, callback: function($$v) {
    _vm.newReason = $$v;
  }, expression: "newReason" } }) : _c("el-button", { attrs: { "icon": "el-icon-plus" }, on: { "click": _vm.startAddingReason } }, [_vm._v("Añadir")])], 2)])]), !_vm.termsUrl ? _c("div", { staticClass: "alert alert-warning mt-2", attrs: { "role": "alert" } }, [_c("strong", [_vm._v("No hay términos y condiciones activos.")]), _vm._v(" El enlace no se mostrará en el marketplace ni en las apps. Actívalos en Configuración → Términos si los necesitas. ")]) : _vm._e(), _c("div", { staticClass: "col-md-12 text-end pt-2 px-0" }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "loading": _vm.saving } }, [_vm._v("Guardar ajustes")])], 1)])]);
};
var _sfc_staticRenderFns$e = [];
var __component__$e = /* @__PURE__ */ normalizeComponent(
  _sfc_main$e,
  _sfc_render$e,
  _sfc_staticRenderFns$e,
  false,
  null,
  "d85fab2f",
  null,
  null
);
const SettingsTab = __component__$e.exports;
const MarketplaceAdmin_vue_vue_type_style_index_0_scoped_86747ff6_lang = "";
const _sfc_main$d = {
  components: { StoresTab, ReportsTab, CategoriesTab, SettingsTab },
  props: {
    summary: { type: Object, required: true }
  },
  data() {
    return {
      tab: "stores",
      // Copia local: la prop llega del Blade y no debe mutarse.
      state: { ...this.summary },
      // Cada tab carga su data solo cuando se abre por primera vez, y a
      // partir de ahí se mantiene montado para no perder filtros.
      loaded: { stores: true, reports: false, categories: false, settings: false }
    };
  },
  computed: {
    stateHelp() {
      return this.state.is_enabled ? "El público puede navegar el marketplace y las apps sincronizan con normalidad. Clic para ir a Ajustes." : "Los visitantes ven una página de «no disponible» y las apps reciben un aviso, no un error. No se pierde ningún dato. Clic para ir a Ajustes y publicarlo.";
    }
  },
  watch: {
    tab(value) {
      this.loaded[value] = true;
    }
  },
  methods: {
    refreshSummary() {
      this.$http.get("/marketplace/admin/settings").then(({ data }) => {
        this.state.is_enabled = !!data.data.is_enabled;
      });
    }
  }
};
var _sfc_render$d = function render64() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", [_c("a", { attrs: { "href": "/marketplace/admin" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-store", staticStyle: { "margin-top": "-3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" } }), _c("path", { attrs: { "d": "M5 21l0 -10.15" } }), _c("path", { attrs: { "d": "M19 21l0 -10.15" } }), _c("path", { attrs: { "d": "M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" } })])])]), _vm._m(0), _c("el-tooltip", { staticClass: "item", attrs: { "content": _vm.stateHelp, "effect": "dark", "placement": "bottom-start" } }, [_c("button", { staticClass: "badge badge-pill mkt-state mt-2", class: _vm.state.is_enabled ? "badge-success" : "badge-warning", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.tab = "settings";
  } } }, [_c("span", { staticClass: "mkt-state__dot" }), _vm._v(" " + _vm._s(_vm.state.is_enabled ? "Publicado" : "Apagado") + " ")])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { attrs: { "href": _vm.state.public_url, "target": "_blank", "rel": "noopener" } }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-eye me-1", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" } }), _c("path", { attrs: { "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" } })]), _vm._v(" Ver el marketplace ")])])])], 1), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body mx-2" }, [_c("el-tabs", { model: { value: _vm.tab, callback: function($$v) {
    _vm.tab = $$v;
  }, expression: "tab" } }, [_c("el-tab-pane", { attrs: { "name": "stores" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Tiendas "), _vm.state.pending ? _c("el-badge", { staticClass: "ms-1", attrs: { "value": _vm.state.pending, "type": "warning" } }) : _vm._e()], 1), _vm.loaded.stores ? _c("stores-tab", { on: { "changed": _vm.refreshSummary } }) : _vm._e()], 1), _c("el-tab-pane", { attrs: { "name": "reports" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v(" Denuncias "), _vm.state.open_reports ? _c("el-badge", { staticClass: "ms-1", attrs: { "value": _vm.state.open_reports, "type": "danger" } }) : _vm._e()], 1), _vm.loaded.reports ? _c("reports-tab", { on: { "changed": _vm.refreshSummary } }) : _vm._e()], 1), _c("el-tab-pane", { attrs: { "label": "Categorías", "name": "categories" } }, [_vm.loaded.categories ? _c("categories-tab") : _vm._e()], 1), _c("el-tab-pane", { attrs: { "label": "Ajustes", "name": "settings" } }, [_vm.loaded.settings ? _c("settings-tab", { on: { "changed": _vm.refreshSummary } }) : _vm._e()], 1)], 1)], 1)])]);
};
var _sfc_staticRenderFns$d = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Marketplace")])])]);
}];
var __component__$d = /* @__PURE__ */ normalizeComponent(
  _sfc_main$d,
  _sfc_render$d,
  _sfc_staticRenderFns$d,
  false,
  null,
  "86747ff6",
  null,
  null
);
const MarketplaceAdmin = __component__$d.exports;
const disabled_vue_vue_type_style_index_0_scoped_c07021d9_lang = "";
const _sfc_main$c = {
  methods: {
    goBack() {
      window.location.href = "/";
    }
  }
};
var _sfc_render$c = function render65() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "container text-center mt-5" }, [_c("div", { staticClass: "row justify-content-center email-verificate" }, [_c("div", { staticClass: "col-md-11" }, [_c("h1", { staticClass: "auth__title" }, [_vm._v("Registro de invitados")]), _c("p", { staticClass: "text-justify mt-3 text-center" }, [_vm._v(" El registro de invitados no está habilitado en este momento. Por favor, contacte al administrador para más información. ")]), _c("el-button", { staticClass: "btn-back", attrs: { "type": "primary" }, on: { "click": _vm.goBack } }, [_vm._v(" Volver al inicio ")])], 1)])]);
};
var _sfc_staticRenderFns$c = [];
var __component__$c = /* @__PURE__ */ normalizeComponent(
  _sfc_main$c,
  _sfc_render$c,
  _sfc_staticRenderFns$c,
  false,
  null,
  "c07021d9",
  null,
  null
);
const SystemGuestRegisterDisabled = __component__$c.exports;
const register_vue_vue_type_style_index_0_scoped_7e413ede_lang = "";
const _sfc_main$b = {
  props: {
    baseUrl: {
      type: String,
      required: true
    },
    plans: {
      type: Array,
      default: () => []
    },
    planDefault: {
      type: [Number, String],
      default: null
    },
    validateRuc: {
      type: Boolean,
      default: true
    }
  },
  mixins: [serviceNumber],
  data() {
    return {
      resource: "register",
      form: {},
      errors: {},
      loading_submit: false,
      button_text: null,
      isRegistered: false,
      rucVerified: false,
      checkoutLoaded: false,
      checkoutType: null,
      step: "form",
      creating: false,
      // Disponibilidad de subdominio
      subdomainStatus: null,
      // null|'checking'|'available'|'taken'|'invalid'
      subdomainMessage: "",
      subdomainTimer: null,
      rucTimer: null,
      // Disponibilidad de RUC (existencia en BD)
      rucStatus: null,
      // null|'checking'|'available'|'taken'
      rucMessage: "",
      rucCheckTimer: null,
      creationResult: null,
      animationDone: false,
      showSuccess: false,
      successData: { name: "", email: "", url: "" },
      copied: false
    };
  },
  computed: {
    // Lista de planes para el select.
    selectablePlans() {
      return this.plans;
    },
    // Plan actualmente seleccionado en el formulario
    selectedPlan() {
      if (!this.form.plan_id)
        return null;
      return this.selectablePlans.find(
        (plan) => String(plan.id) === String(this.form.plan_id)
      ) || null;
    },
    isFree() {
      return this.selectedPlan ? Number(this.selectedPlan.pricing) === 0 : false;
    },
    trialDays() {
      return this.selectedPlan ? Number(this.selectedPlan.test_days || 0) : 0;
    },
    hasTrial() {
      return this.trialDays > 0;
    },
    paymentValid() {
      const p = this.form.payment || {};
      const number = (p.card_number || "").replace(/\s/g, "");
      const holder = (p.card_holder || "").trim();
      const expiry = p.card_expiry || "";
      const cvv = p.card_cvv || "";
      const numberOk = number.length >= 13 && number.length <= 16;
      const holderOk = holder.length > 0;
      const cvvOk = cvv.length >= 3 && cvv.length <= 4;
      let expiryOk = false;
      const match = expiry.match(/^(\d{2})\/(\d{2})$/);
      if (match) {
        const month = parseInt(match[1], 10);
        expiryOk = month >= 1 && month <= 12;
      }
      return numberOk && holderOk && cvvOk && expiryOk;
    },
    cardNumberError() {
      const v = this.form.payment ? this.form.payment.card_number || "" : "";
      if (!v)
        return null;
      const digits = v.replace(/\D/g, "");
      return digits.length < 13 || digits.length > 16 ? "Número de tarjeta incompleto." : null;
    },
    cardExpiryError() {
      const v = this.form.payment ? this.form.payment.card_expiry || "" : "";
      if (!v)
        return null;
      const match = v.match(/^(\d{2})\/(\d{2})$/);
      if (!match)
        return "Formato inválido. Usa MM/AA.";
      const month = parseInt(match[1], 10);
      if (month < 1 || month > 12)
        return "El mes debe estar entre 01 y 12.";
      return null;
    },
    cardCvvError() {
      const v = this.form.payment ? this.form.payment.card_cvv || "" : "";
      if (!v)
        return null;
      return v.length < 3 ? "El CVV debe tener 3 o 4 dígitos." : null;
    },
    requiresPayment() {
      return !!this.selectedPlan && !this.isFree && !this.hasTrial;
    },
    primaryButtonText() {
      if (!this.selectedPlan)
        return "CREAR CUENTA";
      if (this.isFree)
        return "CREAR CUENTA";
      if (this.hasTrial)
        return "EMPEZAR PRUEBA GRATIS";
      return "SIGUIENTE";
    },
    _form() {
      if (this.selectedPlan) {
        return {
          amount: this.selectedPlan.pricing * 100,
          currency: "PEN",
          description: "Pagos de Registro",
          customer: {
            name: "",
            lastName: "",
            email: "",
            phone: null
          }
        };
      }
    }
  },
  created() {
    this.initForm();
    this.$eventHub.$on("guest-register:creation-finished", () => {
      this.onAnimationFinished();
    });
  },
  watch: {
    "form.plan_id"(value) {
      this.$eventHub.$emit("guest-register:plan-selected", value);
    },
    "form.subdomain"(value) {
      this.onSubdomainChange(value);
    },
    "form.number"(value) {
      this.onNumberChange(value);
    }
  },
  methods: {
    onNumberChange(value) {
      const number = (value || "").trim();
      this.onRucExistenceChange(number);
      if (!this.validateRuc)
        return;
      clearTimeout(this.rucTimer);
      this.rucVerified = false;
      this.form.name = null;
      if (this.form.identity_document_type_id === "6" && /^\d{11}$/.test(number)) {
        this.rucTimer = setTimeout(() => {
          this.$eventHub.$emit("enableClickSearch");
        }, 400);
      }
    },
    onRucExistenceChange(number) {
      clearTimeout(this.rucCheckTimer);
      if (!number || !/^\d{8,11}$/.test(number)) {
        this.rucStatus = null;
        this.rucMessage = "";
        return;
      }
      this.rucStatus = "checking";
      this.rucCheckTimer = setTimeout(() => {
        this.checkRuc(number);
      }, 500);
    },
    async checkRuc(number) {
      await this.$http.get(`${this.resource}/check-ruc/${number}`).then((response) => {
        if ((this.form.number || "").trim() !== number)
          return;
        this.rucMessage = response.data.message;
        this.rucStatus = response.data.available ? "available" : "taken";
      }).catch(() => {
        this.rucStatus = null;
        this.rucMessage = "";
      });
    },
    onSubdomainChange(value) {
      clearTimeout(this.subdomainTimer);
      const sub = (value || "").trim().toLowerCase();
      if (!sub) {
        this.subdomainStatus = null;
        this.subdomainMessage = "";
        return;
      }
      if (!/^[a-z0-9]+$/.test(sub)) {
        this.subdomainStatus = "invalid";
        this.subdomainMessage = "Solo se permiten letras y números, sin símbolos.";
        return;
      }
      this.subdomainStatus = "checking";
      this.subdomainTimer = setTimeout(() => {
        this.checkSubdomain(sub);
      }, 500);
    },
    async checkSubdomain(sub) {
      await this.$http.get(`${this.resource}/check-subdomain/${sub}`).then((response) => {
        if ((this.form.subdomain || "").trim().toLowerCase() !== sub)
          return;
        this.subdomainMessage = response.data.message;
        this.subdomainStatus = response.data.available ? "available" : "taken";
      }).catch(() => {
        this.subdomainStatus = null;
        this.subdomainMessage = "";
      });
    },
    formatCardNumber(value) {
      const digits = (value || "").replace(/\D/g, "").slice(0, 16);
      this.form.payment.card_number = digits.replace(/(.{4})/g, "$1 ").trim();
    },
    formatExpiry(value) {
      const digits = (value || "").replace(/\D/g, "").slice(0, 4);
      this.form.payment.card_expiry = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    },
    formatCvv(value) {
      this.form.payment.card_cvv = (value || "").replace(/\D/g, "").slice(0, 4);
    },
    formatCardHolder(value) {
      this.form.payment.card_holder = (value || "").replace(
        /[^a-zA-ZÀ-ÿ\s]/g,
        ""
      );
    },
    async clickResendEmail() {
      this.loading_submit = true;
      const form = {
        user_id: this.form.guest_register.user_id,
        email: this.form.email,
        key: this.form.guest_register.key
      };
      await this.$http.post(`${this.resource}/resend-email`, form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          console.log(error.response);
          this.$message.error(error.response.data.message);
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    handlePrimary() {
      if (this.step === "form" && this.requiresPayment) {
        this.step = "payment";
        return;
      }
      this.eventHubCreatingTenant();
      this.submit();
      return;
    },
    backToForm() {
      this.step = "form";
    },
    onCheckoutLoaded(type) {
      this.checkoutLoaded = true;
      this.checkoutType = type;
    },
    startCreation(data) {
      let paid = data.data.paid;
      let _data = data.data;
      if (!paid && !_data.pending)
        return;
      this.errors = {};
      this.creationResult = null;
      this.animationDone = false;
      this.creating = true;
      this.eventHubCreatingTenant();
      this.submit(_data);
    },
    eventHubCreatingTenant() {
      this.errors = {};
      this.creationResult = null;
      this.animationDone = false;
      this.creating = true;
      const plan = this.selectedPlan;
      this.$eventHub.$emit("guest-register:creating", {
        plan,
        awaitBackend: true,
        account: {
          empresa: this.form.name || "Tu empresa",
          planName: plan ? plan.name : "",
          correo: this.form.email || "",
          url: `${this.form.subdomain || "tu-tienda"}${this.baseUrl}`
        }
      });
    },
    async submit(data = null) {
      this.loading_submit = true;
      this.button_text = "CREANDO CUENTA...";
      if (data && data.success) {
        if (data.pending) {
          this.form.order_state_id = 1;
        } else if (data.paid) {
          this.form.order_state_id = 2;
          this.form.paid = data.paid;
        }
      }
      await this.$http.post(`${this.resource}/register`, this.form).then((response) => {
        if (response.data.success) {
          this.form.guest_register = response.data.guest_register;
          if (response.data.payment_url) {
            this.creationResult = {
              type: "payment",
              url: response.data.payment_url
            };
          } else {
            this.creationResult = { type: "registered" };
            this.successData = {
              name: this.form.name || "Tu empresa",
              email: this.form.email || "",
              url: response.data.redirect_url || `https://${this.form.subdomain || ""}${this.baseUrl}`
            };
            this.creating = false;
            this.showSuccess = true;
            this.$eventHub.$emit(
              "guest-register:creation-complete"
            );
          }
        } else {
          this.abortCreation(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data;
          this.abortCreation(
            "Revisa los datos: hay campos con errores."
          );
        } else {
          this.abortCreation(
            error.response && error.response.data && error.response.data.message || "Ocurrió un error al crear la cuenta."
          );
        }
      }).finally(() => {
        this.loading_submit = false;
      });
    },
    onAnimationFinished() {
      this.animationDone = true;
      this.maybeFinalize();
    },
    maybeFinalize() {
      if (!this.animationDone || !this.creationResult)
        return;
      if (this.creationResult.type === "payment") {
        window.location.href = this.creationResult.url;
        return;
      }
      this.$eventHub.$emit("guest-register:creation-complete");
      this.creating = false;
      this.isRegistered = true;
    },
    abortCreation(message) {
      this.creating = false;
      this.step = "form";
      this.$eventHub.$emit("guest-register:creation-abort");
      if (message)
        this.$message.error(message);
    },
    searchNumber(data) {
      this.form.name = data.name;
    },
    async copyUrl() {
      const url = this.successData.url;
      if (!url)
        return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const input = document.createElement("input");
          input.value = url;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        }
        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 2e3);
      } catch (e) {
        this.$message && this.$message.error("No se pudo copiar el enlace.");
      }
    },
    initForm() {
      this.form = {
        name: null,
        email: null,
        identity_document_type_id: "6",
        number: "",
        password: null,
        subdomain: null,
        plan_id: this.planDefault,
        guest_register: {},
        payment: {
          card_number: null,
          card_holder: null,
          card_expiry: null,
          card_cvv: null
        }
      };
      this.step = "form";
      this.creating = false;
      this.subdomainStatus = null;
      this.subdomainMessage = "";
      this.rucStatus = null;
      this.rucMessage = "";
      this.creationResult = null;
      this.animationDone = false;
      this.successData = { name: "", email: "", url: "" };
      this.copied = false;
      this.errors = {};
    },
    searchNumber(data) {
      if (data && data.name) {
        this.form.name = data.name;
        this.rucVerified = true;
      } else {
        this.form.name = null;
        this.rucVerified = false;
      }
    }
  }
};
var _sfc_render$b = function render66() {
  var _vm = this, _c = _vm._self._c;
  return _c("article", { staticClass: "auth__form side" }, [_c("div", { staticClass: "auth__form-content" }, [_c("div", { staticClass: "d-flex justify-content-center" }, [_c("div", { staticClass: "row" }, [_vm._t("form-logo")], 2)]), _c("form", { class: { "is-processing": _vm.creating }, attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.handlePrimary.apply(null, arguments);
  } } }, [_vm.showSuccess ? _c("div", { staticClass: "row register-success" }, [_c("div", { staticClass: "col-md-12 text-center" }, [_c("div", { staticClass: "register-success__icon" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "48", "height": "48", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 11.08V12a10 10 0 1 1-5.93-9.14" } }), _c("polyline", { attrs: { "points": "22 4 12 14.01 9 11.01" } })])]), _c("h1", { staticClass: "auth__title", staticStyle: { "font-weight": "700" } }, [_vm._v(" ¡Cliente creado con éxito! ")]), _c("p", { staticClass: "register-success__text" }, [_vm._v(" La cuenta "), _c("b", [_vm._v(_vm._s(_vm.successData.name))]), _vm._v(" se creó correctamente. Ya puedes acceder a tu plataforma desde el siguiente enlace: ")])]), _c("div", { staticClass: "col-md-12" }, [_c("span", { staticClass: "register-success__url-label" }, [_vm._v(" Tu enlace de acceso ")]), _c("div", { staticClass: "register-success__url" }, [_c("a", { staticClass: "register-success__url-text", attrs: { "href": _vm.successData.url, "target": "_blank", "rel": "noopener" } }, [_vm._v(" " + _vm._s(_vm.successData.url) + " ")]), _c("button", { staticClass: "register-success__copy", attrs: { "type": "button", "title": _vm.copied ? "Copiado" : "Copiar enlace" }, on: { "click": _vm.copyUrl } }, [!_vm.copied ? _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "9", "y": "9", "width": "13", "height": "13", "rx": "2", "ry": "2" } }), _c("path", { attrs: { "d": "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" } })]) : _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })])])])]), _c("div", { staticClass: "col-md-12 pt-3" }, [_c("a", { staticClass: "register-success__cta", attrs: { "href": _vm.successData.url } }, [_vm._v(" Ir a la plataforma "), _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "5", "y1": "12", "x2": "19", "y2": "12" } }), _c("polyline", { attrs: { "points": "12 5 19 12 12 19" } })])])])]) : _vm.isRegistered ? _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }], staticClass: "row email-verificate" }, [_vm._m(0), _c("div", { staticClass: "col-md-12" }, [_c("p", { staticClass: "text-justify" }, [_c("span", { staticClass: "step-number" }, [_vm._v("1")]), _c("span", { staticClass: "step-text" }, [_vm._v(" Revise su bandeja de entrada en el correo: "), _c("b", [_vm._v(_vm._s(_vm.form.email))]), _vm._v(' y haga clic en el enlace "Verificar Email" para activar su cuenta. ')])]), _vm._m(1), _c("p", { staticClass: "text-justify" }, [_c("span", { staticClass: "step-number" }, [_vm._v("3")]), _c("span", { staticClass: "step-text" }, [_vm._v(" Si el correo indicado es correcto y no recibió el correo de verificación en su bandeja de entrada, verifique su bandeja de spam o "), _c("a", { attrs: { "href": "#" }, on: { "click": _vm.clickResendEmail } }, [_c("b", [_vm._v("Haga clic aquí para volver a enviar el correo de verificación.")])])])]), _vm.errors.key || _vm.errors.user_id || _vm.errors.email ? _c("p", [_c("span", { staticClass: "step-number error-step" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "fill": "currentColor", "viewBox": "0 0 16 16" } }, [_c("path", { attrs: { "d": "M7.938 2.016a.13.13 0 0 1 .125 0l6.857 11.856c.03.052.03.116 0 .168a.13.13 0 0 1-.125.06H1.205a.13.13 0 0 1-.125-.06.145.145 0 0 1 0-.168L7.938 2.016zM8 5c-.535 0-.954.462-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 5zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" } })])]), _c("span", { staticClass: "step-text" }, [_vm.errors.key ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.key[0]) } }) : _vm._e(), _vm.errors.user_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.user_id[0]) } }) : _vm._e(), _vm.errors.email ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()])]) : _vm._e()])]) : _vm.step === "form" ? _c("div", { staticClass: "row" }, [_vm._m(2), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.number } }, [_c("label", { staticClass: "control-label" }, [_vm._v("RUC")]), _c("x-input-service-guest", { staticClass: "form-control form-top", attrs: { "identity_document_type_id": _vm.form.identity_document_type_id }, on: { "search": _vm.searchNumber }, model: { value: _vm.form.number, callback: function($$v) {
    _vm.$set(_vm.form, "number", $$v);
  }, expression: "form.number" } }), _vm.rucStatus === "checking" ? _c("small", { staticClass: "subdomain-feedback is-checking" }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Verificando RUC… ")]) : _vm.rucStatus === "available" ? _c("small", { staticClass: "subdomain-feedback is-available" }, [_c("i", { staticClass: "el-icon-circle-check" }), _vm._v(" " + _vm._s(_vm.rucMessage) + " ")]) : _vm.rucStatus === "taken" ? _c("small", { staticClass: "subdomain-feedback is-taken" }, [_c("i", { staticClass: "el-icon-circle-close" }), _vm._v(" " + _vm._s(_vm.rucMessage) + " ")]) : _vm._e(), _vm.errors.number ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: {
    "has-danger": _vm.errors.name || _vm.errors.uuid
  } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de la empresa ")]), _c("el-input", { staticClass: "form-control form-top", attrs: { "disabled": _vm.validateRuc, "placeholder": _vm.validateRuc ? "Se completará al validar el RUC en SUNAT" : "" }, model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e(), _vm.errors.uuid ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.uuid[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: {
    "has-danger": _vm.errors.subdomain || _vm.errors.uuid
  } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre de subdominio ")]), _c("el-input", { staticClass: "form-control form-top", model: { value: _vm.form.subdomain, callback: function($$v) {
    _vm.$set(_vm.form, "subdomain", $$v);
  }, expression: "form.subdomain" } }, [_c("template", { slot: "append" }, [_vm._v(_vm._s(_vm.baseUrl))])], 2), _vm.subdomainStatus === "checking" ? _c("small", { staticClass: "subdomain-feedback is-checking" }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Verificando disponibilidad… ")]) : _vm.subdomainStatus === "available" ? _c("small", { staticClass: "subdomain-feedback is-available" }, [_c("i", { staticClass: "el-icon-circle-check" }), _vm._v(" " + _vm._s(_vm.subdomainMessage) + " ")]) : _vm.subdomainStatus === "taken" || _vm.subdomainStatus === "invalid" ? _c("small", { staticClass: "subdomain-feedback is-taken" }, [_c("i", { staticClass: "el-icon-circle-close" }), _vm._v(" " + _vm._s(_vm.subdomainMessage) + " ")]) : _vm._e(), _vm.errors.subdomain ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.subdomain[0]) } }) : _vm._e(), _vm.errors.uuid ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.uuid[0]) } }) : _vm._e()], 1)]), _vm.selectablePlans.length ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.plan_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Seleccionar plan ")]), _c("el-select", { staticClass: "plan-select", staticStyle: { "width": "100%" }, attrs: { "placeholder": "Elige un plan...", "filterable": "" }, model: { value: _vm.form.plan_id, callback: function($$v) {
    _vm.$set(_vm.form, "plan_id", $$v);
  }, expression: "form.plan_id" } }, _vm._l(_vm.selectablePlans, function(plan) {
    return _c("el-option", { key: plan.id, attrs: { "label": plan.name, "value": plan.id } }, [_c("span", { staticStyle: { "float": "left" } }, [_vm._v(_vm._s(plan.name))]), _c("span", { staticStyle: { "float": "right", "color": "#8492a6", "font-size": "13px" } }, [_vm._v("S/ " + _vm._s(plan.pricing))])]);
  }), 1), _vm.errors.plan_id ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.plan_id[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Correo de acceso "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Ingresa un correo válido: allí recibirás el aviso y el enlace de activación.", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { staticClass: "form-control form-top", attrs: { "disabled": _vm.form.is_update }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Contraseña ")]), _c("el-input", { staticClass: "form-control form-top", attrs: { "type": "password", "show-password": "" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "invalid-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12 text-end pt-2" }, [_c("button", { staticClass: "btn-signin btn-block mt-0", attrs: { "disabled": _vm.loading_submit || !_vm.form.plan_id || _vm.subdomainStatus !== "available" || _vm.rucStatus === "taken" || _vm.rucStatus === "checking" || _vm.validateRuc && !_vm.rucVerified, "type": "submit" } }, [_vm.loading_submit ? [_vm._v(" " + _vm._s(_vm.button_text) + " ")] : [_vm._v(_vm._s(_vm.primaryButtonText))]], 2)]), _vm._m(3)]) : _vm.step === "payment" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("a", { staticClass: "payment-back", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.backToForm.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-chevron-left" }), _vm._v(" Volver al registro ")])]), _vm._m(4), _vm.selectedPlan ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "payment-summary" }, [_c("div", { staticClass: "payment-summary__info" }, [_c("span", { staticClass: "payment-summary__label" }, [_vm._v(" Plan seleccionado ")]), _c("span", { staticClass: "payment-summary__plan" }, [_vm._v(" " + _vm._s(_vm.selectedPlan.name) + " ")])]), _c("div", { staticClass: "payment-summary__price" }, [_vm._v(" S/ " + _vm._s(_vm.selectedPlan.pricing) + " "), _c("small", [_vm._v("/ mes")])])])]) : _vm._e(), _vm.selectedPlan && _vm.checkoutLoaded && !_vm.checkoutType ? _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "payment-no-method" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "12", "cy": "12", "r": "10" } }), _c("line", { attrs: { "x1": "12", "y1": "8", "x2": "12", "y2": "12" } }), _c("line", { attrs: { "x1": "12", "y1": "16", "x2": "12.01", "y2": "16" } })]), _c("span", [_vm._v(" No hay un método de pago configurado. Por favor contacta al administrador para habilitar una pasarela de pago. ")])])]) : _vm._e(), _vm.selectedPlan ? _c("checkout-admin", { attrs: { "form": _vm._form }, on: { "submit": _vm.startCreation, "loaded": _vm.onCheckoutLoaded } }) : _vm._e()], 1) : _vm._e()])])]);
};
var _sfc_staticRenderFns$b = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12 text-center" }, [_c("h1", { staticClass: "auth__title" }, [_vm._v("Verificación de correo")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-justify" }, [_c("span", { staticClass: "step-number" }, [_vm._v("2")]), _c("span", { staticClass: "step-text" }, [_vm._v(" Si registró mal su correo, escríbanos al whatsapp para que el equipo de soporte lo corrija por usted. ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12 text-center" }, [_c("h1", { staticClass: "auth__title", staticStyle: { "font-weight": "700" } }, [_vm._v(" Regístrate gratis ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12 text-center mt-3" }, [_c("span", { staticStyle: { "font-size": "12px" } }, [_c("strong", [_vm._v("✉ Se requiere confirmar el correo para acceder a la plataforma.")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "col-md-12 text-center" }, [_c("h1", { staticClass: "auth__title", staticStyle: { "font-weight": "700" } }, [_vm._v(" Datos de pago ")])]);
}];
var __component__$b = /* @__PURE__ */ normalizeComponent(
  _sfc_main$b,
  _sfc_render$b,
  _sfc_staticRenderFns$b,
  false,
  null,
  "7e413ede",
  null,
  null
);
const SystemGuestRegister = __component__$b.exports;
const ICONS = {
  rocket: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2 0-2.8a2 2 0 0 0-3 0Z"/><path d="M12 15l-3-3a22 22 0 0 1 8-10c2 0 4 2 4 4a22 22 0 0 1-10 8Z"/><path d="M9 12H4s.5-2.8 2-4 5-1 5-1"/><path d="M12 15v5s2.8-.5 4-2 1-5 1-5"/></svg>`,
  badge: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  user: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
  db: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>`,
  shield: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  server: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>`,
  globe: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/></svg>`,
  store: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9 4 4h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/><path d="M4 10v9h16v-9"/></svg>`,
  box: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8 12 3 3 8l9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`,
  card: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  mail: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  sparkle: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>`
};
const _sfc_main$a = {
  props: {
    plans: {
      type: Array,
      default: () => []
    },
    planDefault: {
      type: [Number, String],
      default: null
    }
  },
  data() {
    return {
      selectedPlanId: this.planDefault,
      modulesOpen: false,
      mode: "plan",
      steps: [],
      stepIndex: -1,
      completedSteps: [],
      account: {},
      creationTimer: null,
      awaitBackend: false,
      holding: false
    };
  },
  computed: {
    allPlans() {
      return this.plans;
    },
    plan() {
      if (this.selectedPlanId === null || this.selectedPlanId === void 0) {
        return null;
      }
      return this.allPlans.find(
        (plan) => String(plan.id) === String(this.selectedPlanId)
      ) || null;
    },
    isPopular() {
      return this.plan && this.planDefault !== null && String(this.plan.id) === String(this.planDefault);
    },
    priceFormatted() {
      if (!this.plan)
        return "";
      const value = Number(this.plan.pricing);
      if (isNaN(value))
        return this.plan.pricing;
      return value % 1 === 0 ? value.toString() : value.toFixed(2);
    },
    trialDays() {
      return this.plan ? Number(this.plan.test_days || 0) : 0;
    },
    hasTrial() {
      return this.trialDays > 0;
    },
    isFree() {
      return this.plan ? Number(this.plan.pricing) === 0 : false;
    },
    features() {
      if (!this.plan)
        return [];
      const list = [];
      list.push(
        this.plan.limit_users === 0 ? "Usuarios ilimitados" : `${this.plan.limit_users} usuarios`
      );
      list.push(
        this.plan.limit_documents === 0 ? "Comprobantes ilimitados" : `${this.plan.limit_documents} comprobantes`
      );
      list.push(
        this.plan.establishments_unlimited ? "Sucursales ilimitados" : `${this.plan.establishments_limit} sucursales`
      );
      list.push(
        this.plan.sales_unlimited ? "Ventas ilimitadas" : `Total ventas mensuales S/${this.plan.sales_limit}`
      );
      return list;
    },
    currentStep() {
      return this.steps[this.stepIndex] || null;
    },
    currentMessage() {
      if (this.holding)
        return "Finalizando los últimos detalles";
      return this.currentStep ? this.currentStep.t : "";
    },
    currentIcon() {
      if (this.holding)
        return ICONS.sparkle;
      const key = this.currentStep ? this.currentStep.ic : "rocket";
      return ICONS[key] || ICONS.rocket;
    },
    visibleCompleted() {
      return this.completedSteps.slice(-5);
    }
  },
  created() {
    this.$eventHub.$on("guest-register:plan-selected", (planId) => {
      this.selectedPlanId = planId;
    });
    this.$eventHub.$on("guest-register:creating", (payload) => {
      this.startCreation(payload || {});
    });
    this.$eventHub.$on("guest-register:creation-abort", () => {
      this.resetCreation();
    });
    this.$eventHub.$on("guest-register:creation-complete", () => {
      clearTimeout(this.creationTimer);
      this.holding = false;
      this.mode = "success";
    });
  },
  beforeDestroy() {
    clearTimeout(this.creationTimer);
  },
  methods: {
    randomDelay() {
      return 3e3 + Math.floor(Math.random() * 2e3);
    },
    buildSteps(plan) {
      const modules = plan && plan.selected_modules || [];
      const intro = [
        { t: "Iniciando tu registro", ic: "rocket" },
        { t: "Validando tu RUC en SUNAT", ic: "badge" },
        { t: "Creando tu cuenta", ic: "user" },
        { t: "Conectando con la base de datos", ic: "db" }
      ];
      const moduleSteps = modules.map((m) => ({
        t: `Activando el módulo ${m.name}`,
        ic: "box"
      }));
      const outro = [
        { t: "Configurando permisos y roles", ic: "shield" },
        { t: "Levantando tus servidores", ic: "server" },
        { t: "Generando tu subdominio seguro", ic: "globe" },
        { t: "Instalando tu tienda y catálogo", ic: "store" },
        { t: "Puliendo cada detalle para ti", ic: "sparkle" },
        { t: "Enviando tu correo de confirmación", ic: "mail" }
      ];
      return [...intro, ...moduleSteps, ...outro];
    },
    startCreation(payload) {
      clearTimeout(this.creationTimer);
      this.account = payload.account || {};
      this.awaitBackend = !!payload.awaitBackend;
      this.holding = false;
      this.steps = this.buildSteps(payload.plan || this.plan);
      this.completedSteps = [];
      this.stepIndex = -1;
      this.mode = "creating";
      this.nextStep();
    },
    resetCreation() {
      clearTimeout(this.creationTimer);
      this.mode = "plan";
      this.stepIndex = -1;
      this.completedSteps = [];
      this.holding = false;
    },
    nextStep() {
      if (this.stepIndex >= 0 && this.steps[this.stepIndex]) {
        this.completedSteps.push({
          id: this.stepIndex,
          t: this.steps[this.stepIndex].t
        });
      }
      this.stepIndex++;
      if (this.stepIndex >= this.steps.length) {
        this.$eventHub.$emit("guest-register:creation-finished");
        if (this.awaitBackend) {
          this.holding = true;
        } else {
          this.creationTimer = setTimeout(() => {
            this.mode = "success";
          }, 700);
        }
        return;
      }
      this.creationTimer = setTimeout(
        () => this.nextStep(),
        this.randomDelay()
      );
    }
  }
};
var _sfc_render$a = function render67() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "plan-panel" }, [_vm.mode === "plan" ? [_vm.plan ? [_vm._m(0), _c("div", { staticClass: "plan-panel__head" }, [_c("h2", { staticClass: "plan-panel__name" }, [_vm._v(_vm._s(_vm.plan.name))]), _vm.isPopular ? _c("span", { staticClass: "plan-panel__badge" }, [_vm._v(" MÁS POPULAR ")]) : _vm._e()]), _vm.hasTrial ? _c("div", { staticClass: "plan-panel__trial" }, [_c("span", { staticClass: "plan-panel__trial-icon" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-gift", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 9a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1l0 -2" } }), _c("path", { attrs: { "d": "M12 8l0 13" } }), _c("path", { attrs: { "d": "M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7" } }), _c("path", { attrs: { "d": "M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5" } })])]), _c("div", { staticClass: "plan-panel__trial-text" }, [_c("strong", [_vm._v(_vm._s(_vm.trialDays) + " días de prueba GRATIS")]), _c("span", [_vm._v("Sin tarjeta · no pagas hoy · cancela cuando quieras")])])]) : _vm._e(), _c("div", { staticClass: "plan-panel__price" }, [_c("span", { staticClass: "plan-panel__currency", class: { "text-success": _vm.isFree } }, [_vm._v("S/")]), _c("span", { staticClass: "plan-panel__amount", class: { "text-success": _vm.isFree } }, [_vm._v(_vm._s(_vm.priceFormatted))]), !_vm.isFree ? _c("span", { staticClass: "plan-panel__period" }, [_vm._v("/ mes")]) : _vm._e()]), _c("p", { staticClass: "plan-panel__price-note" }, [_vm._v(" Facturado mensualmente · IGV incluido · cancela cuando quieras ")]), _c("hr", { staticClass: "plan-panel__divider" }), _c("ul", { staticClass: "plan-panel__features" }, [_vm.hasTrial ? _c("li", { staticClass: "is-highlight" }, [_c("span", { staticClass: "plan-panel__check" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 6 9 17l-5-5" } })])]), _vm._v(" Incluye " + _vm._s(_vm.trialDays) + " días de prueba gratis ")]) : _vm._e(), _vm._l(_vm.features, function(feature, index) {
    return _c("li", { key: index }, [_c("span", { staticClass: "plan-panel__check" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 6 9 17l-5-5" } })])]), _vm._v(" " + _vm._s(feature) + " ")]);
  })], 2), _vm.plan.selected_modules && _vm.plan.selected_modules.length ? _c("div", { staticClass: "plan-panel__modules" }, [_c("button", { staticClass: "plan-panel__modules-toggle", class: { "is-open": _vm.modulesOpen }, attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.modulesOpen = !_vm.modulesOpen;
  } } }, [_c("span", { staticClass: "plan-panel__modules-title" }, [_vm._v(" Módulos incluidos "), _c("span", { staticClass: "plan-panel__modules-count" }, [_vm._v(" " + _vm._s(_vm.plan.selected_modules.length) + " ")])]), _c("svg", { staticClass: "plan-panel__modules-chevron", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "m6 9 6 6 6-6" } })])]), _c("ul", { directives: [{ name: "show", rawName: "v-show", value: _vm.modulesOpen, expression: "modulesOpen" }], staticClass: "plan-panel__modules-list" }, _vm._l(_vm.plan.selected_modules, function(module, index) {
    return _c("li", { key: index, staticClass: "plan-panel__module" }, [_c("span", { staticClass: "plan-panel__module-name" }, [_c("span", { staticClass: "plan-panel__module-dot" }), _vm._v(" " + _vm._s(module.name) + " ")]), module.submodules && module.submodules.length ? _c("span", { staticClass: "plan-panel__submodules" }, _vm._l(module.submodules, function(submodule, subIndex) {
      return _c("span", { key: subIndex, staticClass: "plan-panel__submodule-tag" }, [_vm._v(" " + _vm._s(submodule) + " ")]);
    }), 0) : _vm._e()]);
  }), 0)]) : _vm._e(), _c("p", { staticClass: "plan-panel__footer" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-lock", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" } }), _c("path", { attrs: { "d": "M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" } }), _c("path", { attrs: { "d": "M8 11v-4a4 4 0 1 1 8 0v4" } })]), _vm._v(" Pago y datos protegidos · puedes cambiar de plan luego ")])] : _c("div", { staticClass: "plan-panel__empty" }, [_vm._m(1), _c("p", { staticClass: "plan-panel__empty-text" }, [_vm._v(" Selecciona un plan en el formulario para ver los detalles aquí. ")])])] : _vm.mode === "creating" ? _c("div", { staticClass: "plan-proc" }, [_c("div", { staticClass: "plan-proc__stage" }, [_c("span", { staticClass: "plan-proc__halo" }), _c("span", { key: "ic-" + _vm.stepIndex, staticClass: "plan-proc__icon", domProps: { "innerHTML": _vm._s(_vm.currentIcon) } })]), _c("div", { staticClass: "plan-proc__now" }, [_c("span", { key: "msg-" + _vm.stepIndex, staticClass: "plan-proc__now-text" }, [_vm._v(" " + _vm._s(_vm.currentMessage) + " ")]), _vm._m(2)]), _c("p", { staticClass: "plan-proc__sub" }, [_vm._v(" Estamos preparando todo para ti, no cierres esta ventana. ")]), _c("ul", { staticClass: "plan-proc__log" }, _vm._l(_vm.visibleCompleted, function(item) {
    return _c("li", { key: item.id, staticClass: "plan-proc__log-item" }, [_c("span", { staticClass: "plan-proc__log-check" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 6 9 17l-5-5" } })])]), _vm._v(" " + _vm._s(item.t) + " ")]);
  }), 0)]) : _vm.mode === "success" ? _c("div", { staticClass: "plan-success" }, [_c("div", { staticClass: "plan-success__ring" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "46", "height": "46", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 6 9 17l-5-5" } })])]), _c("h2", { staticClass: "plan-success__title" }, [_vm._v("¡Cuenta creada con éxito!")]), _c("p", { staticClass: "plan-success__text" }, [_vm._v(" Tu cuenta ya está lista. Revisa tu correo para confirmar tu cuenta y empezar a facturar. ")]), _c("div", { staticClass: "plan-success__card" }, [_c("div", { staticClass: "plan-success__row" }, [_c("span", [_vm._v("Empresa")]), _c("b", [_vm._v(_vm._s(_vm.account.empresa))])]), _c("div", { staticClass: "plan-success__row" }, [_c("span", [_vm._v("Plan")]), _c("b", [_vm._v(_vm._s(_vm.account.planName))])]), _c("div", { staticClass: "plan-success__row" }, [_c("span", [_vm._v("Correo de acceso")]), _c("b", [_vm._v(_vm._s(_vm.account.correo))])]), _c("div", { staticClass: "plan-success__row" }, [_c("span", [_vm._v("URL de tu tienda")]), _c("b", { staticClass: "is-url" }, [_vm._v(_vm._s(_vm.account.url))])])])]) : _vm._e()], 2);
};
var _sfc_staticRenderFns$a = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "plan-panel__eyebrow" }, [_c("span", { staticClass: "plan-panel__eyebrow-line" }), _vm._v(" TU PLAN SELECCIONADO ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "plan-panel__eyebrow" }, [_c("span", { staticClass: "plan-panel__eyebrow-line" }), _vm._v(" TU PLAN SELECCIONADO ")]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "plan-proc__dots" }, [_c("i"), _c("i"), _c("i")]);
}];
var __component__$a = /* @__PURE__ */ normalizeComponent(
  _sfc_main$a,
  _sfc_render$a,
  _sfc_staticRenderFns$a,
  false,
  null,
  null,
  null,
  null
);
const SystemGuestRegisterPlanPanel = __component__$a.exports;
const InputServiceGuest_vue_vue_type_style_index_0_scoped_47d6d746_lang = "";
const _sfc_main$9 = {
  name: "ApiPeruDevInputService",
  props: {
    identity_document_type_id: {
      required: true,
      type: String
    },
    value: {
      required: true,
      type: String,
      default: ""
    }
  },
  data() {
    return {
      loading: false,
      resource_base: "register/service",
      resource: null,
      maxLength: 20,
      buttonText: null
    };
  },
  created() {
    this.changeIdentityDocumentTypeId();
  },
  mounted() {
    this.$eventHub.$on("enableClickSearch", () => {
      this.clickSearch();
    });
  },
  watch: {
    identity_document_type_id() {
      this.changeIdentityDocumentTypeId();
    }
  },
  methods: {
    changeIdentityDocumentTypeId() {
      this.buttonText = null;
      if (this.identity_document_type_id === "6") {
        this.maxLength = 11;
        this.buttonText = "SUNAT";
        this.resource = this.resource_base + "/ruc";
      }
      if (this.identity_document_type_id === "1") {
        this.maxLength = 8;
        this.buttonText = "RENIEC";
        this.resource = this.resource_base + "/dni";
      }
      if (this.identity_document_type_id !== "6" && this.identity_document_type_id !== "1") {
        this.maxLength = 20;
      }
    },
    handleInput(value) {
      this.$emit("input", value);
    },
    clickSearch() {
      this.loading = true;
      this.$http.get(`/${this.resource}/${this.value}`).then((response) => {
        let res = response.data;
        if (res.success) {
          let data_return = res.data;
          data_return.nombre_o_razon_social = null;
          data_return.nombre_completo = null;
          data_return.direccion_completa = null;
          data_return.condicion = null;
          data_return.estado = null;
          data_return.ubigeo = [];
          data_return.ubigeo[0] = null;
          data_return.ubigeo[1] = null;
          data_return.ubigeo[2] = null;
          if (data_return.name !== void 0) {
            data_return.nombre_completo = data_return.name;
            data_return.nombre_o_razon_social = data_return.name;
          }
          if (data_return.trade_name !== void 0 && data_return.trade_name !== null) {
            if (data_return.trade_name != "") {
              data_return.nombre_o_razon_social = data_return.trade_name;
            }
          }
          if (data_return.address !== void 0) {
            data_return.direccion_completa = data_return.address;
            data_return.direccion = data_return.address;
          }
          if (data_return.condition !== void 0) {
            data_return.condicion = data_return.condition;
          }
          if (data_return.state !== void 0) {
            data_return.estado = data_return.state;
          }
          if (data_return.department_id !== void 0) {
            data_return.ubigeo[0] = data_return.department_id;
          }
          if (data_return.district_id !== void 0) {
            data_return.ubigeo[2] = data_return.district_id;
          }
          if (data_return.province_id !== void 0) {
            data_return.ubigeo[1] = data_return.province_id;
          }
          this.$emit("search", data_return);
        } else {
          this.$message.error(res.message);
        }
      }).catch((error) => {
        console.log(error.response);
      }).finally(() => {
        this.loading = false;
      });
    }
  }
};
var _sfc_render$9 = function render68() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-input", { attrs: { "value": _vm.value, "maxlength": _vm.maxLength, "show-word-limit": "" }, on: { "input": function($event) {
    return _vm.handleInput($event);
  }, "focus": function($event) {
    return $event.target.select();
  } } }, [_vm.buttonText ? [_c("el-button", { staticClass: "btn-sunat-reniec", attrs: { "slot": "append", "type": "primary", "loading": _vm.loading, "icon": "el-icon-search" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickSearch.apply(null, arguments);
  } }, slot: "append" }, [_vm._v(_vm._s(_vm.buttonText) + " ")])] : _vm._e()], 2);
};
var _sfc_staticRenderFns$9 = [];
var __component__$9 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$9,
  _sfc_render$9,
  _sfc_staticRenderFns$9,
  false,
  null,
  "47d6d746",
  null,
  null
);
const XImportServiceGuest = __component__$9.exports;
const themes_vue_vue_type_style_index_0_scoped_c61a1b6a_lang = "";
const _sfc_main$8 = {
  data() {
    return {
      skins: [],
      loading_delete: false,
      loading_upload: false,
      loading_replace: false,
      loading_revert: false,
      loading_sync: null,
      loading_set_default: false,
      loading_toggle_visibility: null,
      headers: headers_token,
      pendingFile: null,
      showRenameDialog: false,
      conflictFilename: "",
      renameValue: "",
      renameError: "",
      showReplaceDialog: false,
      replacingSkin: null,
      pendingReplaceFile: null,
      loading_force: false,
      showApplyDialog: false,
      applyingSkin: null
    };
  },
  created() {
    this.loadSkins();
  },
  methods: {
    loadSkins(skins = null) {
      if (skins) {
        this.skins = skins;
        return;
      }
      this.$http.get("configurations/system-skins").then((response) => {
        if (response.data.success) {
          this.skins = response.data.skins;
        }
      });
    },
    downloadSkin(skin) {
      const a = document.createElement("a");
      a.href = "/storage/skins/" + skin.filename;
      a.download = skin.filename;
      a.click();
    },
    openApplyDialog(skin) {
      this.applyingSkin = skin;
      this.showApplyDialog = true;
    },
    closeApplyDialog() {
      if (this.loading_set_default || this.loading_force)
        return;
      this.showApplyDialog = false;
      this.applyingSkin = null;
    },
    executeSetDefault() {
      if (!this.applyingSkin)
        return;
      this.loading_set_default = true;
      this.$http.post("configurations/system-skins/set-tenant-default", { skin_id: this.applyingSkin.id }).then((response) => {
        this.loading_set_default = false;
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.skins = response.data.skins;
          const refreshed = this.skins.find((s) => s.id === this.applyingSkin.id);
          if (refreshed)
            this.applyingSkin = refreshed;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.loading_set_default = false;
        this.$message.error("Error al actualizar el tema por defecto");
      });
    },
    executeForce() {
      if (!this.applyingSkin)
        return;
      this.loading_force = true;
      this.$http.post("configurations/system-skins/force", { skin_id: this.applyingSkin.id }).then((response) => {
        this.loading_force = false;
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.skins = response.data.skins;
          const refreshed = this.skins.find((s) => s.id === this.applyingSkin.id);
          if (refreshed)
            this.applyingSkin = refreshed;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.loading_force = false;
        this.$message.error("Error al forzar el tema");
      });
    },
    onFileChange(file) {
      if (!file)
        return;
      this.pendingFile = file.raw;
      this.$http.get("configurations/system-skins/check", { params: { filename: file.name } }).then((response) => {
        if (response.data.exists) {
          this.conflictFilename = file.name;
          this.renameValue = response.data.suggested;
          this.renameError = "";
          this.showRenameDialog = true;
        } else {
          this.submitFile();
        }
      });
    },
    onFileRemove() {
      this.pendingFile = null;
    },
    submitFile(renameTo = null) {
      this.loading_upload = true;
      const formData = new FormData();
      formData.append("file", this.pendingFile);
      if (renameTo)
        formData.append("rename_to", renameTo);
      this.$http.post("configurations/system-skins/upload", formData, {
        headers: { ...this.headers, "Content-Type": "multipart/form-data" }
      }).then((response) => {
        this.loading_upload = false;
        const data = response.data;
        if (data.success) {
          this.$message.success(data.message);
          this.skins = data.skins;
        } else {
          this.$message.error(data.message);
        }
        this.$refs.upload.clearFiles();
        this.pendingFile = null;
      }).catch(() => {
        this.loading_upload = false;
        this.$refs.upload.clearFiles();
        this.pendingFile = null;
        this.$message.error("Error al subir el archivo");
      });
    },
    confirmRename() {
      const name = this.renameValue.trim();
      if (!name) {
        this.renameError = "El nombre no puede estar vacío.";
        return;
      }
      if (!/^[a-zA-Z0-9_\-]+$/.test(name)) {
        this.renameError = "Solo letras, números, guiones y guiones bajos.";
        return;
      }
      this.renameError = "";
      this.showRenameDialog = false;
      this.submitFile(name);
    },
    onRenameDialogClose() {
      this.showRenameDialog = false;
      this.renameError = "";
      this.$refs.upload.clearFiles();
      this.pendingFile = null;
    },
    openReplaceDialog(skin) {
      this.replacingSkin = skin;
      this.pendingReplaceFile = null;
      this.showReplaceDialog = true;
    },
    onReplaceFileChange(file) {
      this.pendingReplaceFile = file ? file.raw : null;
    },
    onReplaceFileRemove() {
      this.pendingReplaceFile = null;
    },
    confirmReplace() {
      if (!this.pendingReplaceFile)
        return;
      this.loading_replace = true;
      const formData = new FormData();
      formData.append("file", this.pendingReplaceFile);
      formData.append("skin_id", this.replacingSkin.id);
      this.$http.post("configurations/system-skins/replace", formData, {
        headers: { ...this.headers, "Content-Type": "multipart/form-data" }
      }).then((response) => {
        this.loading_replace = false;
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.skins = response.data.skins;
          this.showReplaceDialog = false;
          this.$refs.uploadReplace.clearFiles();
          this.pendingReplaceFile = null;
          this.replacingSkin = null;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.loading_replace = false;
        this.$message.error("Error al reemplazar el tema");
      });
    },
    onReplaceDialogClose() {
      this.showReplaceDialog = false;
      this.pendingReplaceFile = null;
      this.replacingSkin = null;
      if (this.$refs.uploadReplace) {
        this.$refs.uploadReplace.clearFiles();
      }
    },
    confirmRevert(skin) {
      this.$confirm(
        `¿Restaurar "${skin.name}" al CSS original? Los tenants volverán a usar "${skin.filename}".`,
        "Restaurar original",
        { confirmButtonText: "Restaurar", cancelButtonText: "Cancelar", type: "info" }
      ).then(() => {
        this.loading_revert = true;
        this.$http.post("configurations/system-skins/revert", { skin_id: skin.id }).then((response) => {
          this.loading_revert = false;
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.skins = response.data.skins;
          } else {
            this.$message.error(response.data.message);
          }
        }).catch(() => {
          this.loading_revert = false;
          this.$message.error("Error al restaurar el tema");
        });
      }).catch(() => {
      });
    },
    // --- Reparar tema por defecto con estado inconsistente ---
    confirmSync(skin) {
      this.$confirm(
        `¿Forzar a todos los tenants a usar el archivo original "${skin.filename}" para el tema "${skin.name}"? Esto repara estados inconsistentes.`,
        "Reparar tema",
        { confirmButtonText: "Reparar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.loading_sync = skin.id;
        this.$http.post("configurations/system-skins/sync", { skin_id: skin.id }).then((response) => {
          this.loading_sync = null;
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.skins = response.data.skins;
          } else {
            this.$message.error(response.data.message);
          }
        }).catch(() => {
          this.loading_sync = null;
          this.$message.error("Error al reparar el tema");
        });
      }).catch(() => {
      });
    },
    toggleSkinVisibility(skin) {
      if (skin.is_visible_to_clients && skin.is_tenant_default) {
        this.$message.warning(`No puedes desactivar "${skin.name}" porque es el tema predeterminado. Asigna otro tema como predeterminado antes de ocultarlo.`);
        return;
      }
      this.loading_toggle_visibility = skin.id;
      this.$http.post("configurations/system-skins/toggle-visibility", { skin_id: skin.id }).then((response) => {
        this.loading_toggle_visibility = null;
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.skins = response.data.skins;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.loading_toggle_visibility = null;
        this.$message.error("Error al cambiar la visibilidad del tema");
      });
    },
    confirmDelete(skin) {
      this.$confirm(`¿Estás seguro de eliminar el tema "${skin.name}"? Se eliminará de todos los tenants.`, "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.deleteSkin(skin);
      }).catch(() => {
      });
    },
    deleteSkin(skin) {
      this.loading_delete = true;
      this.$http.post("configurations/system-skins/delete", { id: skin.id }).then((response) => {
        this.loading_delete = false;
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.skins = response.data.skins;
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.loading_delete = false;
        this.$message.error("Error al eliminar el tema");
      });
    }
  }
};
var _sfc_render$8 = function render69() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "fw-bold text-muted mb-3" }, [_c("span", [_vm._v("Temas disponibles")]), _c("el-tag", { staticClass: "ms-1", attrs: { "type": "primary" } }, [_vm._v(_vm._s(_vm.skins.length))])], 1), !_vm.skins || _vm.skins.length === 0 ? _c("div", { staticClass: "text-center py-4 px-2 text-muted", staticStyle: { "border": "1px dashed #dcdfe6", "border-radius": "4px" } }, [_c("i", { staticClass: "el-icon-picture-outline", staticStyle: { "font-size": "24px", "margin-bottom": "10px" } }), _c("p", { staticStyle: { "margin": "0", "font-size": "14px" } }, [_vm._v("No hay temas cargados aún")])]) : _c("div", [_c("div", { staticClass: "border rounded table-responsive" }, [_c("table", { staticClass: "table table-sm mb-0" }, [_vm._m(1), _c("tbody", _vm._l(_vm.skins, function(skin) {
    return _c("tr", { key: skin.id, staticClass: "skin-row", class: skin.is_tenant_default ? "table-background" : "" }, [_c("td", { staticClass: "align-middle ps-3 py-2 text-center" }, [_c("el-tooltip", { attrs: { "content": skin.is_visible_to_clients && skin.is_tenant_default ? "No se puede desactivar: es el tema predeterminado" : skin.is_visible_to_clients ? "Desactivar plantilla para clientes" : "Activar plantilla para clientes", "placement": "top" } }, [_c("el-switch", { attrs: { "value": skin.is_visible_to_clients, "disabled": skin.is_visible_to_clients && skin.is_tenant_default, "loading": _vm.loading_toggle_visibility === skin.id }, on: { "change": function($event) {
      return _vm.toggleSkinVisibility(skin);
    } } })], 1)], 1), _c("td", { staticClass: "align-middle py-2" }, [_c("div", { staticClass: "d-flex align-items-center gap-1 flex-wrap" }, [_c("span", { staticClass: "fw-bold", staticStyle: { "font-size": "13px" } }, [_vm._v(_vm._s(skin.name))]), _c("small", { staticClass: "text-muted", staticStyle: { "font-size": "11px" } }, [_vm._v(_vm._s(skin.is_default ? "sistema" : "personalizado"))]), skin.is_replaced ? _c("el-tag", { attrs: { "size": "mini", "type": "warning" } }, [_vm._v("reemplazado")]) : _vm._e()], 1), _c("div", { staticClass: "mt-1 text-muted d-flex align-items-center gap-1", staticStyle: { "font-size": "11px" } }, [_c("i", { staticClass: "el-icon-document" }), skin.is_replaced ? [_c("span", { staticStyle: { "text-decoration": "line-through" } }, [_vm._v(_vm._s(skin.filename))]), _c("svg", { staticStyle: { "color": "#e6a23c" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "11", "height": "11", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 12l14 0" } }), _c("path", { attrs: { "d": "M15 16l4 -4" } }), _c("path", { attrs: { "d": "M15 8l4 4" } })]), _c("span", { staticClass: "fw-medium text-warning" }, [_vm._v(_vm._s(skin.active_filename))])] : [_c("span", [_vm._v(_vm._s(skin.filename))])]], 2)]), _c("td", { staticClass: "align-middle py-2" }, [_c("div", { staticClass: "d-flex gap-1 flex-wrap align-items-center" }, [_c("el-tooltip", { attrs: { "content": skin.is_tenant_default ? "Tema predeterminado · Click para forzar a empresas existentes" : "Aplicar tema (predeterminado o forzar)", "placement": "top" } }, [_c("button", { staticClass: "apply-skin-btn", class: { "apply-skin-btn--active": skin.is_tenant_default }, on: { "click": function($event) {
      return _vm.openApplyDialog(skin);
    } } }, [skin.is_tenant_default ? _c("svg", { staticStyle: { "margin-top": "-1px", "display": "inline-block" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "10", "height": "10", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })]) : _c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "10", "height": "10", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245" } })]), _vm._v(" " + _vm._s(skin.is_tenant_default ? "Default" : "Aplicar") + " ")])])], 1)]), _c("td", { staticClass: "align-middle py-2 pe-3" }, [_c("div", { staticClass: "d-flex justify-content-end" }, [_c("el-tooltip", { attrs: { "content": "Descargar", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "plain": "" }, on: { "click": function($event) {
      return _vm.downloadSkin(skin);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-download", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 11l5 5l5 -5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })])])], 1), skin.is_default ? _c("el-tooltip", { attrs: { "content": "Reemplazar", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "plain": "" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.openReplaceDialog(skin);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-upload", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })])])], 1) : _vm._e(), skin.is_replaced ? _c("el-tooltip", { attrs: { "content": "Restaurar original", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "plain": "", "loading": _vm.loading_revert }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.confirmRevert(skin);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrow-back-up", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14l-4 -4l4 -4" } }), _c("path", { attrs: { "d": "M5 10h11a4 4 0 1 1 0 8h-1" } })])])], 1) : _vm._e(), !skin.is_default ? _c("el-tooltip", { attrs: { "content": "Eliminar", "placement": "top" } }, [_c("el-button", { attrs: { "size": "mini", "plain": "", "type": "danger", "loading": _vm.loading_delete }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.confirmDelete(skin);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash text-danger", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])], 1) : _vm._e()], 1)])]);
  }), 0)])]), _c("div", { staticClass: "bg-light px-3 py-2 text-muted d-flex flex-wrap gap-3 mt-2 rounded" }, [_c("span", { staticClass: "d-flex align-items-center gap-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245" } })]), _vm._v(" Aplicar "), _c("small", { staticStyle: { "opacity": ".7" } }, [_vm._v("(predeterminado o forzar a existentes)")])]), _c("span", { staticClass: "d-flex align-items-center gap-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 11l5 5l5 -5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Descargar ")]), _c("span", { staticClass: "d-flex align-items-center gap-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M7 9l5 -5l5 5" } }), _c("path", { attrs: { "d": "M12 4l0 12" } })]), _vm._v(" Reemplazar "), _c("small", { staticStyle: { "opacity": ".7" } }, [_vm._v("(solo sistema)")])]), _c("span", { staticClass: "d-flex align-items-center gap-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14l-4 -4l4 -4" } }), _c("path", { attrs: { "d": "M5 10h11a4 4 0 1 1 0 8h-1" } })]), _vm._v(" Restaurar "), _c("small", { staticStyle: { "opacity": ".7" } }, [_vm._v("(si fue reemplazado)")])]), _c("span", { staticClass: "d-flex align-items-center gap-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar "), _c("small", { staticStyle: { "opacity": ".7" } }, [_vm._v("(solo personalizados)")])])])]), _c("el-divider", [_vm._v("Subir nuevo tema")]), _c("div", [_vm._m(2), _c("el-upload", { ref: "upload", staticStyle: { "width": "100%" }, attrs: { "auto-upload": false, "multiple": false, "on-change": _vm.onFileChange, "on-remove": _vm.onFileRemove, "limit": 1, "drag": "", "accept": ".css", "action": "" } }, [_c("i", { staticClass: "el-icon-upload" }), _c("div", { staticClass: "el-upload__text" }, [_vm._v("Arrastra tu archivo CSS aquí o "), _c("em", [_vm._v("haz clic para subir")])])])], 1), _c("el-dialog", { attrs: { "title": "Nombre de archivo en uso", "visible": _vm.showRenameDialog, "width": "420px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showRenameDialog = $event;
  }, "close": _vm.onRenameDialogClose } }, [_c("div", [_c("el-alert", { staticClass: "mb-3", attrs: { "title": `El archivo "${_vm.conflictFilename}" ya existe en el sistema.`, "type": "warning", "closable": false, "show-icon": "" } }), _c("p", { staticClass: "mb-2", staticStyle: { "font-size": "13px" } }, [_vm._v("Puedes subir el archivo con un nombre diferente:")]), _c("el-input", { attrs: { "placeholder": "Nuevo nombre (sin extensión)" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.confirmRename.apply(null, arguments);
  } }, model: { value: _vm.renameValue, callback: function($$v) {
    _vm.renameValue = $$v;
  }, expression: "renameValue" } }, [_c("template", { slot: "append" }, [_vm._v(".css")])], 2), _vm.renameError ? _c("p", { staticClass: "mt-1", staticStyle: { "font-size": "12px", "color": "#f56c6c" } }, [_vm._v(_vm._s(_vm.renameError))]) : _vm._e()], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": _vm.onRenameDialogClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_upload }, on: { "click": _vm.confirmRename } }, [_vm._v("Subir con este nombre")])], 1)]), _c("el-dialog", { attrs: { "title": _vm.applyingSkin ? `Aplicar tema: ${_vm.applyingSkin.name}` : "", "visible": _vm.showApplyDialog, "width": "540px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showApplyDialog = $event;
  }, "close": _vm.closeApplyDialog } }, [_vm.applyingSkin ? _c("div", [_c("p", { staticClass: "text-muted mb-3", staticStyle: { "font-size": "13px" } }, [_vm._v(" Elige cómo aplicar este tema. Las dos opciones son independientes; puedes usar una, la otra o ambas. ")]), _c("div", { staticClass: "apply-option", class: { "apply-option--done": _vm.applyingSkin.is_tenant_default } }, [_c("div", { staticClass: "d-flex align-items-start" }, [_c("div", { staticClass: "apply-option__icon apply-option__icon--default" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z" } })])]), _c("div", { staticClass: "flex-grow-1 ms-3" }, [_c("div", { staticClass: "apply-option__title" }, [_vm._v("Establecer como predeterminado")]), _c("div", { staticClass: "apply-option__desc text-muted" }, [_vm._v(" Las "), _c("strong", [_vm._v("empresas nuevas")]), _vm._v(" que se creen a partir de ahora usarán este tema por defecto. "), _c("span", { staticClass: "d-block text-muted mt-1", staticStyle: { "font-size": "11px" } }, [_vm._v("No afecta a las empresas ya existentes.")])])])]), _c("div", { staticClass: "apply-option__action text-end mt-2" }, [_vm.applyingSkin.is_tenant_default ? _c("el-tag", { attrs: { "type": "success", "size": "mini" } }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Ya es el predeterminado ")]) : _c("el-button", { attrs: { "type": "warning", "size": "small", "loading": _vm.loading_set_default, "disabled": _vm.loading_force }, on: { "click": _vm.executeSetDefault } }, [_vm._v(" Hacer predeterminado ")])], 1)]), _c("div", { staticClass: "apply-option apply-option--danger mt-3" }, [_c("div", { staticClass: "d-flex align-items-start" }, [_c("div", { staticClass: "apply-option__icon apply-option__icon--force" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" } })])]), _c("div", { staticClass: "flex-grow-1 ms-3" }, [_c("div", { staticClass: "apply-option__title" }, [_vm._v("Forzar en todas las empresas")]), _c("div", { staticClass: "apply-option__desc text-muted" }, [_vm._v(" Reemplaza el tema activo en "), _c("strong", [_vm._v("todas las empresas existentes")]), _vm._v(". "), _c("span", { staticClass: "d-block text-muted mt-1", staticStyle: { "font-size": "11px" } }, [_vm._v("Acción inmediata: los usuarios verán el cambio al recargar.")])])])]), _c("div", { staticClass: "apply-option__action text-end mt-2" }, [_c("el-button", { attrs: { "type": "danger", "plain": "", "size": "small", "loading": _vm.loading_force, "disabled": _vm.loading_set_default }, on: { "click": _vm.executeForce } }, [_vm._v(" Forzar tema ")])], 1)])]) : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": _vm.closeApplyDialog } }, [_vm._v("Cerrar")])], 1)]), _c("el-dialog", { attrs: { "title": `Reemplazar tema: ${_vm.replacingSkin ? _vm.replacingSkin.name : ""}`, "visible": _vm.showReplaceDialog, "width": "460px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showReplaceDialog = $event;
  }, "close": _vm.onReplaceDialogClose } }, [_vm.replacingSkin ? _c("div", [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "info", "closable": false, "show-icon": "" } }, [_c("template", { slot: "title" }, [_vm._v(" El archivo original "), _c("strong", [_vm._v(_vm._s(_vm.replacingSkin.filename))]), _vm._v(" no se modificará. Los tenants usarán el nuevo CSS con el mismo nombre "), _c("strong", [_vm._v('"' + _vm._s(_vm.replacingSkin.name) + '"')]), _vm._v(". Para volver al original usa "), _c("em", [_vm._v("Restaurar original")]), _vm._v(". ")])], 2), _c("el-upload", { ref: "uploadReplace", staticStyle: { "width": "100%" }, attrs: { "auto-upload": false, "multiple": false, "on-change": _vm.onReplaceFileChange, "on-remove": _vm.onReplaceFileRemove, "limit": 1, "drag": "", "accept": ".css", "action": "" } }, [_c("i", { staticClass: "el-icon-upload" }), _c("div", { staticClass: "el-upload__text" }, [_vm._v("Arrastra el nuevo CSS aquí o "), _c("em", [_vm._v("haz clic para seleccionar")])])])], 1) : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": _vm.onReplaceDialogClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loading_replace, "disabled": !_vm.pendingReplaceFile }, on: { "click": _vm.confirmReplace } }, [_vm._v(" Reemplazar ")])], 1)])], 1)]);
};
var _sfc_staticRenderFns$8 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Temas del sistema")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", { staticClass: "border-bottom" }, [_c("th", { staticClass: "text-muted fw-normal ps-3 py-2 text-center", staticStyle: { "font-size": "11px", "letter-spacing": "0.06em", "text-transform": "uppercase", "width": "110px" } }, [_vm._v("Activo")]), _c("th", { staticClass: "text-muted fw-normal py-2", staticStyle: { "font-size": "11px", "letter-spacing": "0.06em", "text-transform": "uppercase" } }, [_vm._v("Tema")]), _c("th", { staticClass: "text-muted fw-normal py-2", staticStyle: { "font-size": "11px", "letter-spacing": "0.06em", "text-transform": "uppercase", "width": "140px" } }, [_vm._v("Estado")]), _c("th", { staticClass: "text-muted fw-normal text-end pe-3 py-2", staticStyle: { "font-size": "11px", "letter-spacing": "0.06em", "text-transform": "uppercase" } }, [_vm._v("Acciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "mb-2", staticStyle: { "font-size": "12px" } }, [_c("i", { staticClass: "el-icon-warning-outline" }), _vm._v(" Solo se aceptan archivos "), _c("strong", [_vm._v(".css")]), _vm._v(". Los temas subidos se propagan a todos los tenants. ")]);
}];
var __component__$8 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$8,
  _sfc_render$8,
  _sfc_staticRenderFns$8,
  false,
  null,
  "c61a1b6a",
  null,
  null
);
const SystemConfigurationThemes = __component__$8.exports;
const visibleColumns_vue_vue_type_style_index_0_scoped_c240eb60_lang = "";
const SAMPLE_BY_TYPE = {
  id: [1, 2, 3],
  code: ["P001", "P002", "S001"],
  unit: ["NIU", "NIU", "ZZ"],
  image: ["🖼", "🖼", "🖼"],
  text: ["Ejemplo 1", "Ejemplo 2", "Ejemplo 3"],
  longtext: ["Descripción del producto A", "Descripción del producto B", "Descripción del servicio"],
  number: [24, 80, 0],
  price: ["2,500.00", "45.00", "120.00"],
  boolean: ["Sí", "Sí", "No"],
  date: ["01/05/2026", "05/05/2026", "10/05/2026"],
  document: ["F001-00001", "B001-00002", "F002-00003"],
  customer: ["Juan Pérez García", "Empresa SAC", "María López"],
  sunat: ["43211503", "43211706", "81112100"],
  status: ["Pendiente", "En proceso", "Cerrado"],
  currency: ["PEN", "USD", "PEN"],
  exchange: ["3.75", "3.80", "3.72"],
  action: ["···", "···", "···"]
};
const MODULES = {
  order_notes_index: {
    label: "Pedidos",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      delivery_date: { title: "F.Entrega", visible: true, type: "date" },
      seller: { title: "Vendedor", visible: true, type: "text" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      personalized: { title: "Personalizados", visible: true, type: "text" },
      identifier: { title: "Pedido", visible: true, type: "document" },
      documents: { title: "Comprobantes", visible: true, type: "document" },
      sale_notes: { title: "Notas de venta", visible: true, type: "document" },
      quotation: { title: "Cotización", visible: false, type: "document" },
      dispatches: { title: "Guías de Remisión", visible: false, type: "document" },
      mi_tienda_pe: { title: "Pedido MiTienda.Pe", visible: false, type: "text" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.IGV", visible: true, type: "price" },
      balance: { title: "Saldo", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      pdf: { title: "PDF", visible: true, type: "action" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  contracts_index: {
    label: "Contratos",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      delivery_date: { title: "F.Entrega", visible: false, type: "date" },
      seller: { title: "Vendedor", visible: true, type: "text" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      number: { title: "Contrato", visible: true, type: "document" },
      quotation: { title: "Cotización", visible: true, type: "document" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_free: { title: "T.Gratuito", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.Igv", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  quotations_index: {
    label: "Cotizaciones",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      delivery_date: { title: "T.Entrega", visible: false, type: "date" },
      registered_by: { title: "Registrado por", visible: false, type: "text" },
      seller: { title: "Vendedor", visible: false, type: "text" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      identifier: { title: "Cotización", visible: true, type: "document" },
      source: { title: "Origen", visible: true, type: "status" },
      documents: { title: "Comprobantes", visible: false, type: "document" },
      sale_notes: { title: "Notas de venta", visible: false, type: "document" },
      order_note: { title: "Pedidos", visible: false, type: "document" },
      sale_opportunity: { title: "Oportunidad Venta", visible: false, type: "document" },
      referential_information: { title: "Inf.Referencial", visible: false, type: "text" },
      contract: { title: "Contrato", visible: false, type: "text" },
      exchange_rate_sale: { title: "T. de cambio", visible: false, type: "exchange" },
      currency_type_id: { title: "Moneda", visible: false, type: "currency" },
      payments: { title: "Pagos", visible: true, type: "price" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_free: { title: "T.Gratuito", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.Igv", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      pdf: { title: "PDF", visible: true, type: "action" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  purchases_index: {
    label: "Listado de compras",
    columns: {
      date_of_issue: { title: "F. Emisión", visible: true, type: "date" },
      date_of_due: { title: "F. Vencimiento", visible: false, type: "date" },
      supplier: { title: "Proveedor", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      payment_state: { title: "Estado de pago", visible: true, type: "status" },
      number: { title: "Número", visible: true, type: "document" },
      products: { title: "Productos", visible: true, type: "text" },
      warehouse: { title: "Almacén", visible: true, type: "text" },
      payments: { title: "Pagos", visible: true, type: "action" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      guides: { title: "Guias", visible: false, type: "document" },
      purchase_order: { title: "Orden de Compra", visible: false, type: "document" },
      total_free: { title: "T.Gratuita", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecta", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: false, type: "price" },
      total_igv: { title: "T.Igv", visible: false, type: "price" },
      total_perception: { title: "Percepción", visible: false, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  sale_notes_index: {
    label: "Notas de venta",
    columns: {
      seller_name: { title: "Vendedor", visible: false, type: "text" },
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      date_payment: { title: "Fecha de pago", visible: false, type: "date" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      full_number: { title: "Nota de Venta", visible: true, type: "document" },
      state_type: { title: "Estado", visible: true, type: "status" },
      exchange_rate_sale: { title: "Tipo de cambio", visible: false, type: "exchange" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      due_date: { title: "Fecha de Vencimiento", visible: false, type: "date" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_free: { title: "T.Gratuito", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: false, type: "price" },
      total_igv: { title: "T.IGV", visible: false, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      total_paid: { title: "Pagado", visible: false, type: "price" },
      total_pending_paid: { title: "Por pagar", visible: false, type: "price" },
      documents: { title: "Comprobantes", visible: true, type: "document" },
      payment_status: { title: "Estado pago", visible: true, type: "status" },
      purchase_order: { title: "Orden de compra", visible: true, type: "document" },
      payments: { title: "Pagos", visible: true, type: "action" },
      download: { title: "Descarga", visible: true, type: "action" },
      personalized: { title: "Personalizados", visible: true, type: "text" },
      recurrence: { title: "Recurrencia", visible: false, type: "text" },
      region: { title: "Región", visible: false, type: "text" },
      dispatch_status: { title: "Estado de despacho", visible: false, type: "status" },
      type_period: { title: "Tipo Periodo", visible: true, type: "text" },
      quantity_period: { title: "Cantidad Periodo", visible: true, type: "number" },
      paid: { title: "Estado de Pago", visible: false, type: "status" },
      license_plate: { title: "Placa", visible: true, type: "text" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  document_index: {
    label: "Boleta / Factura",
    columns: {
      soap_type: { title: "Soap", visible: false, type: "text" },
      date_of_issue: { title: "Emisión", visible: true, type: "date" },
      date_payment: { title: "Fecha de pago", visible: false, type: "date" },
      date_of_due: { title: "F. Vencimiento", visible: false, type: "date" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      number: { title: "Número", visible: true, type: "document" },
      notes: { title: "Notas C/D", visible: false, type: "document" },
      dispatch: { title: "Guía de Remisión", visible: false, type: "document" },
      sales_note: { title: "Nota de ventas", visible: false, type: "document" },
      order_note: { title: "Pedidos", visible: false, type: "document" },
      send_it: { title: "Correo enviado", visible: false, type: "boolean" },
      state_type: { title: "Estado", visible: true, type: "status" },
      personalized: { title: "Personalizados", visible: true, type: "text" },
      user_name: { title: "Usuario", visible: false, type: "text" },
      exchange_rate_sale: { title: "Tipo de cambio", visible: false, type: "exchange" },
      currency_type_id: { title: "Moneda", visible: false, type: "currency" },
      guides: { title: "Guías", visible: false, type: "document" },
      plate_numbers: { title: "Placa", visible: false, type: "text" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_free: { title: "T.Gratuito", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_charge: { title: "T.Cargos", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.Igv", visible: true, type: "price" },
      total: { title: "Total", visible: false, type: "price" },
      balance: { title: "Saldo", visible: true, type: "price" },
      purchase_order: { title: "Orden de Compra", visible: false, type: "document" },
      downloads: { title: "Descargas (XML/PDF/CDR)", visible: true, type: "action" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  sale_opportunities_index: {
    label: "Oportunidad de venta",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      sale: { title: "Vendedor", visible: false, type: "text" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      number: { title: "O. Venta", visible: true, type: "document" },
      quotation: { title: "Cotización", visible: true, type: "document" },
      purchase_order: { title: "O. Compra", visible: true, type: "document" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      files: { title: "Archivos", visible: true, type: "action" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: false, type: "price" },
      total_igv: { title: "T.IGV", visible: false, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  items_index: {
    label: "Productos",
    columns: {
      id: { title: "ID", visible: true, type: "id" },
      internal_id: { title: "Cód. Interno", visible: true, type: "code" },
      unit_type: { title: "Unidad", visible: true, type: "unit" },
      image: { title: "Imagen", visible: true, type: "image" },
      name: { title: "Nombre", visible: true, type: "text" },
      description: { title: "Descripción", visible: false, type: "longtext" },
      model: { title: "Modelo", visible: false, type: "text" },
      brand: { title: "Marca", visible: false, type: "text" },
      item_code: { title: "Cód. SUNAT", visible: false, type: "sunat" },
      history: { title: "Historial", visible: true, type: "action" },
      stock: { title: "Stock", visible: true, type: "number" },
      sale_unit_price: { title: "P. Unitario (Venta)", visible: true, type: "price" },
      purchase_unit_price: { title: "P. Unitario (Compra)", visible: false, type: "price" },
      real_unit_price: { title: "P. Venta total (con IGV)", visible: false, type: "price" },
      has_igv: { title: "Tiene IGV (Venta)", visible: true, type: "boolean" },
      purchase_has_igv_description: { title: "Tiene IGV (Compra)", visible: false, type: "boolean" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  client_index: {
    label: "Clientes / Proveedores",
    columns: {
      id: { title: "ID", visible: true, type: "id" },
      name: { title: "Nombre", visible: true, type: "customer" },
      internal_code: { title: "Cód interno", visible: true, type: "code" },
      document_type: { title: "Tipo de documento", visible: true, type: "text" },
      number: { title: "Número", visible: true, type: "document" },
      person_type: { title: "Tipo de cliente", visible: false, type: "text" },
      observation: { title: "Observacion", visible: false, type: "longtext" },
      website: { title: "Sitio Web", visible: false, type: "text" },
      credit_days: { title: "Días de crédito", visible: false, type: "number" },
      seller: { title: "Vendedor asignado", visible: false, type: "text" },
      email: { title: "Correo electrónico", visible: false, type: "text" },
      telephone: { title: "Teléfono", visible: false, type: "text" },
      department: { title: "Departamento", visible: false, type: "text" },
      province: { title: "Provincia", visible: false, type: "text" },
      district: { title: "Distrito", visible: false, type: "text" },
      accumulated_points: { title: "Puntos acumulados", visible: true, type: "number" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  users_index: {
    label: "Usuarios",
    columns: {
      email: { title: "Email", visible: true, type: "text" },
      name: { title: "Nombre", visible: true, type: "customer" },
      type: { title: "Perfil", visible: true, type: "text" },
      app_modules: { title: "Permisos app", visible: true, type: "text" },
      api_token: { title: "Api Token", visible: true, type: "text" },
      establishment: { title: "Sucursal", visible: true, type: "text" },
      phone: { title: "Teléfono", visible: true, type: "text" },
      bot: { title: "Bot", visible: true, type: "text" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  documents_report_index: {
    label: "Reporte de comprobantes",
    columns: {
      row_index: { title: "#", visible: true, type: "id" },
      user_seller: { title: "Usuario/Vendedor", visible: true, type: "text" },
      establishment: { title: "Sucursal", visible: false, type: "text" },
      document_type: { title: "Tipo Documento", visible: true, type: "text" },
      series: { title: "Serie", visible: true, type: "document" },
      number: { title: "Numero", visible: true, type: "document" },
      date_of_issue: { title: "Fecha emisión", visible: true, type: "date" },
      date_of_due: { title: "Fecha vencimiento", visible: true, type: "date" },
      guides: { title: "Guias", visible: false, type: "document" },
      options: { title: "Opciones", visible: false, type: "action" },
      doc_affect: { title: "Doc. Afectado", visible: true, type: "document" },
      quote: { title: "Cotizacion", visible: true, type: "document" },
      case: { title: "Caso", visible: true, type: "document" },
      district: { title: "Distrito", visible: false, type: "text" },
      department: { title: "Departamento", visible: false, type: "text" },
      province: { title: "Provincia", visible: false, type: "text" },
      client_direction: { title: "Direccion del cliente", visible: false, type: "longtext" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      ruc: { title: "Ruc", visible: false, type: "code" },
      items: { title: "Productos", visible: true, type: "text" },
      state_type: { title: "Estado", visible: true, type: "status" },
      currency_type_id: { title: "Moneda", visible: true, type: "currency" },
      web_platforms: { title: "Plataformas web", visible: false, type: "text" },
      purchase_order: { title: "Orden de compra", visible: true, type: "document" },
      note_sale: { title: "Nota de venta", visible: false, type: "document" },
      date_note: { title: "Fecha de N.Venta", visible: false, type: "date" },
      payment_form: { title: "Forma de pago", visible: false, type: "text" },
      payment_method: { title: "Metodo de pago", visible: false, type: "text" },
      total_charge: { title: "Total Cargos", visible: false, type: "price" },
      total_exonerated: { title: "Total Exonerado", visible: true, type: "price" },
      total_unaffected: { title: "Total Inafecto", visible: true, type: "price" },
      total_free: { title: "Total Gratuito", visible: true, type: "price" },
      total_taxed: { title: "Total Gravado", visible: true, type: "price" },
      total_igv: { title: "Total IGV", visible: true, type: "price" },
      total_isc: { title: "Total ISC", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      agent: { title: "Agente", visible: false, type: "text" },
      reference_data: { title: "Datos de referencia", visible: false, type: "text" },
      plate: { title: "Placa", visible: false, type: "text" }
    }
  },
  sale_notes_reports_index: {
    label: "Reporte de notas de venta",
    columns: {
      row_index: { title: "#", visible: true, type: "id" },
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      time_of_issue: { title: "Hora Emisión", visible: true, type: "text" },
      user_name: { title: "Usuario/Vendedor", visible: true, type: "text" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      number: { title: "Nota de Venta", visible: true, type: "document" },
      payment_status: { title: "Estado pago", visible: true, type: "status" },
      state_type: { title: "Estado", visible: true, type: "status" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      web_platforms: { title: "Plataformas web", visible: false, type: "text" },
      purchase_order: { title: "Orden de compra", visible: true, type: "document" },
      region: { title: "Region", visible: false, type: "text" },
      documents: { title: "Comprobantes", visible: true, type: "document" },
      quotation: { title: "Cotización", visible: true, type: "document" },
      sale_opportunity: { title: "Caso", visible: true, type: "document" },
      items: { title: "Productos", visible: true, type: "text" },
      total_discount: { title: "Descuento", visible: true, type: "price" },
      total_exportation: { title: "T.Exportación", visible: true, type: "price" },
      total_unaffected: { title: "T.Inafecta", visible: true, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: true, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.Igv", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      agent: { title: "Agente", visible: true, type: "text" },
      reference_data: { title: "Datos de referencia", visible: true, type: "text" }
    }
  },
  contingencies_index: {
    label: "Contingencias",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      number: { title: "Número", visible: true, type: "document" },
      state_type: { title: "Estado", visible: true, type: "status" },
      user_name: { title: "Usuario", visible: false, type: "text" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      total_exportation: { title: "T.Exportación", visible: false, type: "price" },
      total_free: { title: "T.Gratuito", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecto", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: true, type: "price" },
      total_igv: { title: "T.Igv", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      downloads: { title: "Descargas", visible: true, type: "action" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  fixed_asset_purchases_index: {
    label: "Compras de activos fijos",
    columns: {
      date_of_issue: { title: "F. Emisión", visible: true, type: "date" },
      date_of_due: { title: "F. Vencimiento", visible: false, type: "date" },
      supplier: { title: "Proveedor", visible: true, type: "customer" },
      state_type: { title: "Estado", visible: true, type: "status" },
      number: { title: "Número", visible: true, type: "document" },
      items: { title: "Productos", visible: true, type: "text" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      total_free: { title: "T.Gratuita", visible: false, type: "price" },
      total_unaffected: { title: "T.Inafecta", visible: false, type: "price" },
      total_exonerated: { title: "T.Exonerado", visible: false, type: "price" },
      total_taxed: { title: "T.Gravado", visible: false, type: "price" },
      total_igv: { title: "T.Igv", visible: false, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  item_sets_index: {
    label: "Conjuntos de productos",
    columns: {
      internal_id: { title: "Cód. Interno", visible: true, type: "id" },
      unit_type: { title: "Unidad", visible: true, type: "unit" },
      name: { title: "Nombre", visible: true, type: "customer" },
      description: { title: "Descripción", visible: true, type: "longtext" },
      model: { title: "Modelo", visible: false, type: "text" },
      item_code: { title: "Cód. SUNAT", visible: false, type: "sunat" },
      stock: { title: "Stock", visible: true, type: "number" },
      sale_unit_price: { title: "P.Unitario (Venta)", visible: true, type: "price" },
      has_igv: { title: "Tiene Igv", visible: true, type: "boolean" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  digemid_index: {
    label: "Digemid",
    columns: {
      internal_id: { title: "Cód. Interno", visible: true, type: "id" },
      unit_type: { title: "Unidad", visible: true, type: "unit" },
      name: { title: "Nombre", visible: true, type: "customer" },
      description: { title: "Descripción", visible: false, type: "longtext" },
      model: { title: "Modelo", visible: false, type: "text" },
      brand: { title: "Marca", visible: true, type: "text" },
      item_code: { title: "Cód. SUNAT", visible: false, type: "sunat" },
      sanitary: { title: "R.S.", visible: true, type: "text" },
      cod_digemid: { title: "DIGEMID", visible: true, type: "text" },
      name_disa: { title: "Nom. DIGEMID", visible: true, type: "text" },
      laboratory: { title: "Laboratorio", visible: true, type: "text" },
      exportable_pharmacy: { title: "Exportable", visible: true, type: "boolean" },
      stock: { title: "Stock", visible: true, type: "number" },
      sale_unit_price: { title: "P.Unitario (Venta)", visible: true, type: "price" },
      purchase_unit_price: { title: "P.Unitario (Compra)", visible: false, type: "price" },
      has_igv: { title: "Tiene Igv (Venta)", visible: true, type: "boolean" },
      purchase_has_igv_description: { title: "Tiene Igv (Compra)", visible: false, type: "boolean" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  unpaid_index: {
    label: "Cuentas por cobrar",
    columns: {
      date_of_issue: { title: "F.Emisión", visible: true, type: "date" },
      date_of_due: { title: "F.Vencimiento", visible: true, type: "date" },
      date_limit_payment: { title: "F.Límite de Pago", visible: true, type: "date" },
      number: { title: "Número", visible: true, type: "document" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      user: { title: "Usuario", visible: true, type: "text" },
      delay_payment: { title: "Días de retraso", visible: true, type: "number" },
      estado: { title: "Estado", visible: false, type: "status" },
      penalty: { title: "Penalidad", visible: true, type: "action" },
      guides: { title: "Guías", visible: true, type: "document" },
      web_platforms: { title: "Plataformas web", visible: false, type: "text" },
      purchase_order: { title: "Orden de compra", visible: false, type: "document" },
      portfolio: { title: "Ver Cartera", visible: true, type: "action" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      total_to_pay: { title: "Por cobrar", visible: true, type: "price" },
      total_credit_notes: { title: "T. Nota Crédito", visible: true, type: "price" },
      retention_amount: { title: "Monto Retención", visible: true, type: "price" },
      total: { title: "Total", visible: true, type: "price" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  },
  claims_index: {
    label: "Libro de reclamaciones",
    columns: {
      code: { title: "Código", visible: true, type: "id" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      tipo: { title: "Tipo", visible: true, type: "text" },
      fecha: { title: "Fecha", visible: true, type: "date" },
      vencimiento: { title: "Vencimiento", visible: true, type: "date" },
      comprobante: { title: "Comprobante", visible: true, type: "document" },
      monto: { title: "Monto", visible: false, type: "price" },
      canal: { title: "Canal", visible: true, type: "text" },
      estado: { title: "Estado", visible: true, type: "status" },
      responsable: { title: "Responsable", visible: true, type: "text" },
      options: { title: "Opciones", visible: true, type: "action" }
    }
  },
  full_suscription_payment_receipt_index: {
    label: "Recibos de pago (Suscripción)",
    columns: {
      order_number: { title: "N° Orden", visible: true, type: "id" },
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      plan: { title: "Plan de suscripción", visible: true, type: "text" },
      status: { title: "Estado de la orden", visible: true, type: "status" },
      date_of_payment: { title: "F. del pago", visible: true, type: "date" },
      total: { title: "Total", visible: true, type: "price" },
      receipt: { title: "Comprobante", visible: true, type: "document" }
    }
  },
  suscription_payment_receipt_index: {
    label: "Recibos de pago (Suscripción escolar)",
    columns: {
      date_of_issue: { title: "Fecha Emisión", visible: true, type: "date" },
      customer: { title: "Cliente", visible: true, type: "customer" },
      children: { title: "Hijo", visible: true, type: "customer" },
      grade: { title: "Grado", visible: true, type: "text" },
      section: { title: "Sección", visible: true, type: "text" },
      number: { title: "Recibo de pago", visible: true, type: "document" },
      state_type: { title: "Estado", visible: true, type: "status" },
      currency_type: { title: "Moneda", visible: true, type: "currency" },
      due_date: { title: "F. Vencimiento", visible: true, type: "date" },
      total: { title: "Total", visible: true, type: "price" },
      total_paid: { title: "Pagado", visible: false, type: "price" },
      total_pending_paid: { title: "Por pagar", visible: false, type: "price" },
      documents: { title: "Comprobantes", visible: true, type: "document" },
      payment_status: { title: "Estado pago", visible: true, type: "status" },
      payments: { title: "Pagos", visible: true, type: "action" },
      download: { title: "Descarga", visible: true, type: "action" },
      actions: { title: "Acciones", visible: true, type: "action" }
    }
  }
};
const _sfc_main$7 = {
  components: { draggable },
  computed: {
    editingModuleLabel() {
      const mod = MODULES[this.editingModuleKey];
      return mod ? mod.label : "";
    },
    // Computed con getter+setter para el draggable
    activeColumnsComputed: {
      get() {
        return this.allColumns.filter((c) => c.visible);
      },
      set(newActiveOrder) {
        const result = [];
        let activeIdx = 0;
        for (const col of this.allColumns) {
          if (col.visible) {
            result.push(newActiveOrder[activeIdx++]);
          } else {
            result.push(col);
          }
        }
        this.allColumns = result;
      }
    },
    filteredAllColumns() {
      const q = this.searchAvailable.toLowerCase();
      if (!q)
        return this.allColumns;
      return this.allColumns.filter((c) => c.title.toLowerCase().includes(q));
    },
    sampleRows() {
      if (!this.editingModuleKey)
        return [];
      return [0, 1, 2].map((i) => {
        const row = {};
        this.activeColumnsComputed.forEach((col) => {
          row[col.key] = (SAMPLE_BY_TYPE[col.type] ?? ["—", "—", "—"])[i];
        });
        return row;
      });
    }
  },
  data() {
    return {
      dialogVisible: false,
      saving: false,
      editingModuleKey: null,
      allColumns: [],
      searchAvailable: "",
      searchActive: "",
      savedConfigs: {},
      openSections: null,
      sections: [
        {
          key: "presale",
          label: "Preventa",
          color: "#8b5cf6",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" /><path d="M16 5l3 3" /></svg>',
          modules: ["sale_opportunities_index", "quotations_index", "contracts_index", "order_notes_index"]
        },
        {
          key: "sales",
          label: "Ventas",
          color: "#10b981",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-receipt-2"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2" /><path d="M14 8h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5m2 0v1.5m0 -9v1.5" /></svg>',
          modules: ["document_index", "sale_notes_index", "contingencies_index"]
        },
        {
          key: "purchases",
          label: "Compras",
          color: "#f59e0b",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-shopping-bag"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304" /><path d="M9 11v-5a3 3 0 0 1 6 0v5" /></svg>',
          modules: ["purchases_index", "fixed_asset_purchases_index"]
        },
        {
          key: "products",
          label: "Productos / Servicios",
          color: "#ef4444",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-category"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 4h6v6h-6l0 -6" /><path d="M14 4h6v6h-6l0 -6" /><path d="M4 14h6v6h-6l0 -6" /><path d="M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /></svg>',
          modules: ["items_index", "item_sets_index", "digemid_index"]
        },
        {
          key: "finance",
          label: "Finanzas",
          color: "#14b8a6",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-cash"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 9m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" /><path d="M14 14m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M17 9v-2a2 2 0 0 0 -2 -2h-10a2 2 0 0 0 -2 2v6a2 2 0 0 0 2 2h2" /></svg>',
          modules: ["unpaid_index"]
        },
        {
          key: "subscriptions",
          label: "Suscripciones",
          color: "#ec4899",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-calendar-user"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 21h-6a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v4.5" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M19 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M22 22a2 2 0 0 0 -2 -2h-2a2 2 0 0 0 -2 2" /></svg>',
          modules: ["full_suscription_payment_receipt_index", "suscription_payment_receipt_index"]
        },
        {
          key: "contacts",
          label: "Contactos",
          color: "#0ea5e9",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-address-book"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M20 6v12a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2" /><path d="M10 16h6" /><path d="M11 11a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 8h3" /><path d="M4 12h3" /><path d="M4 16h3" /></svg>',
          modules: ["client_index", "claims_index"]
        },
        {
          key: "users",
          label: "Usuarios",
          color: "#6366f1",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-users"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" /></svg>',
          modules: ["users_index"]
        },
        {
          key: "reports",
          label: "Reportes",
          color: "#64748b",
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-report-analytics"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" /><path d="M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2" /><path d="M9 17v-5" /><path d="M12 17v-1" /><path d="M15 17v-3" /></svg>',
          modules: ["documents_report_index", "sale_notes_reports_index"]
        }
      ]
    };
  },
  created() {
    this.loadConfigs();
  },
  methods: {
    moduleLabel(key) {
      return MODULES[key] ? MODULES[key].label : key;
    },
    async loadConfigs() {
      try {
        const res = await this.$http.get("/configurations/column-visibility");
        if (res.data.success) {
          this.savedConfigs = res.data.data;
        }
      } catch (_2) {
      }
    },
    openDialog(moduleKey) {
      const mod = MODULES[moduleKey];
      if (!mod)
        return;
      this.editingModuleKey = moduleKey;
      this.searchAvailable = "";
      this.searchActive = "";
      const allCols = Object.entries(mod.columns).map(([key, col], idx) => ({
        key,
        title: col.title,
        type: col.type,
        visible: col.visible,
        order: idx,
        defaultOrder: idx
      }));
      const saved = this.savedConfigs[moduleKey];
      if (saved && saved.columns) {
        allCols.forEach((col) => {
          const s = saved.columns[col.key];
          if (s !== void 0) {
            col.visible = s.visible;
            if (s.order !== void 0)
              col.order = s.order;
          }
        });
      }
      allCols.sort((a, b) => a.order - b.order);
      this.allColumns = allCols;
      this.dialogVisible = true;
    },
    isActive(key) {
      const col = this.allColumns.find((c) => c.key === key);
      return col ? col.visible : false;
    },
    toggleColumn(key) {
      const col = this.allColumns.find((c) => c.key === key);
      if (col)
        this.$set(col, "visible", !col.visible);
    },
    deactivateColumn(key) {
      const col = this.allColumns.find((c) => c.key === key);
      if (col)
        this.$set(col, "visible", false);
    },
    resetToDefault() {
      const mod = MODULES[this.editingModuleKey];
      if (!mod)
        return;
      this.allColumns = Object.entries(mod.columns).map(([key, col], idx) => ({
        key,
        title: col.title,
        type: col.type,
        visible: col.visible,
        order: idx,
        defaultOrder: idx
      }));
    },
    async saveModule() {
      try {
        await this.$confirm(
          "Esta acción reemplazará la configuración de columnas de <strong>todos los usuarios</strong> que tienen su propia configuración guardada para este listado. ¿Deseas continuar?",
          "Advertencia",
          {
            confirmButtonText: "Sí, guardar",
            cancelButtonText: "Cancelar",
            type: "warning",
            dangerouslyUseHTMLString: true
          }
        );
      } catch (_2) {
        return;
      }
      this.saving = true;
      const columns = {};
      this.allColumns.forEach((col, idx) => {
        columns[col.key] = { title: col.title, visible: col.visible, order: idx };
      });
      try {
        const res = await this.$http.post(
          `/configurations/column-visibility/${this.editingModuleKey}`,
          { columns }
        );
        if (res.data.success) {
          this.$message.success(res.data.message);
          await this.loadConfigs();
          this.dialogVisible = false;
        } else {
          this.$message.error(res.data.message);
        }
      } catch (_2) {
        this.$message.error("Error al guardar la configuración");
      } finally {
        this.saving = false;
      }
    }
  }
};
var _sfc_render$7 = function render70() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card" }, [_vm._m(0), _c("div", { staticClass: "card-body px-3 pt-3 pb-2" }, [_c("p", { staticClass: "text-muted mb-3", staticStyle: { "font-size": "0.85rem" } }, [_vm._v(" Configure qué columnas se mostrarán y en qué orden aparecerán por defecto en cada listado. Esta configuración se aplica a usuarios nuevos o que aún no hayan personalizado su vista. ")]), _c("el-collapse", { staticClass: "vc-collapse", model: { value: _vm.openSections, callback: function($$v) {
    _vm.openSections = $$v;
  }, expression: "openSections" } }, _vm._l(_vm.sections, function(section) {
    return _c("el-collapse-item", { key: section.key, staticClass: "vc-collapse-item", attrs: { "name": section.key } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "vc-section__header" }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "10px" } }, [_c("div", { staticClass: "vc-section__icon", style: { background: section.color + "18", color: section.color }, domProps: { "innerHTML": _vm._s(section.svg) } }), _c("span", { staticClass: "vc-section__title" }, [_vm._v(_vm._s(section.label))])]), _c("span", { staticClass: "vc-section__count" }, [_vm._v(" " + _vm._s(section.modules.length) + " " + _vm._s(section.modules.length === 1 ? "listado" : "listados") + " ")])])]), _vm._l(section.modules, function(moduleKey, idx) {
      return _c("div", { key: moduleKey, staticClass: "vc-module-item", class: { "vc-module-item--border": idx > 0 } }, [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [_c("span", { staticClass: "vc-module-item__dot", style: { background: section.color } }), _c("span", { staticClass: "vc-module-item__label" }, [_vm._v(_vm._s(_vm.moduleLabel(moduleKey)))])]), _c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
        return _vm.openDialog(moduleKey);
      } } }, [_c("svg", { staticStyle: { "margin-right": "4px", "vertical-align": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Editar columnas ")])], 1);
    })], 2);
  }), 1), _c("el-dialog", { attrs: { "title": "Columnas — " + _vm.editingModuleLabel, "visible": _vm.dialogVisible, "width": "780px", "close-on-click-modal": false, "custom-class": "col-dialog" }, on: { "update:visible": function($event) {
    _vm.dialogVisible = $event;
  } } }, [_c("p", { staticClass: "text-muted", staticStyle: { "margin": "-8px 0 14px" } }, [_vm._v(" Selecciona y ordena las columnas visibles por defecto. ")]), _c("div", { staticClass: "wz-tabs" }, [_c("span", { staticClass: "wz-tab" }, [_c("span", { staticClass: "wz-num" }, [_vm._v("1")]), _vm._v(" Elige columnas")]), _c("span", { staticClass: "wz-sep" }), _c("span", { staticClass: "wz-tab" }, [_c("span", { staticClass: "wz-num" }, [_vm._v("2")]), _vm._v(" Ordena")]), _c("span", { staticClass: "wz-sep" }), _c("span", { staticClass: "wz-tab" }, [_c("span", { staticClass: "wz-num" }, [_vm._v("3")]), _vm._v(" Vista previa")])]), _c("div", { staticClass: "dp-wrap" }, [_c("div", { staticClass: "dp-panel" }, [_c("div", { staticClass: "dp-panel__head" }, [_c("span", { staticClass: "dp-panel__label" }, [_vm._v("COLUMNAS")]), _c("span", { staticClass: "dp-panel__count" }, [_vm._v(_vm._s(_vm.activeColumnsComputed.length) + " / " + _vm._s(_vm.allColumns.length))])]), _c("div", { staticClass: "dp-panel__search" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("path", { attrs: { "d": "m21 21-4.3-4.3" } })]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.searchAvailable, expression: "searchAvailable" }], staticClass: "dp-search-input", attrs: { "placeholder": "Buscar..." }, domProps: { "value": _vm.searchAvailable }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.searchAvailable = $event.target.value;
  } } })]), _c("div", { staticClass: "dp-panel__search bg-light" }, [_c("small", { staticClass: "text-muted", staticStyle: { "word-break": "keep-all" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-checkbox", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 11l3 3l8 -8" } }), _c("path", { attrs: { "d": "M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9" } })]), _vm._v(" Haz clic en una columna para agregarla al listado activo ")])]), _c("div", { staticClass: "dp-panel__list" }, [_vm._l(_vm.filteredAllColumns, function(col) {
    return _c("div", { key: col.key, staticClass: "dp-item dp-item--toggle", class: { "dp-item--checked": _vm.isActive(col.key) }, on: { "click": function($event) {
      return _vm.toggleColumn(col.key);
    } } }, [_c("span", { staticClass: "dp-item__title" }, [_vm._v(" " + _vm._s(col.title) + " "), col.key === "personalized" ? _c("el-tooltip", { attrs: { "effect": "dark", "placement": "top", "content": "Controla la posición y visibilidad por defecto del grupo de campos personalizados de este listado. Su orden define dónde se insertarán todos los campos personalizados, y su visibilidad establece el estado inicial con que los verán los usuarios." } }, [_c("span", { staticClass: "dp-item__info", on: { "click": function($event) {
      $event.stopPropagation();
    } } }, [_c("svg", { staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "12", "cy": "12", "r": "10" } }), _c("path", { attrs: { "d": "M12 16v-4" } }), _c("path", { attrs: { "d": "M12 8h.01" } })])])]) : _vm._e()], 1), _c("span", { staticClass: "dp-item__check", class: { "dp-item__check--on": _vm.isActive(col.key) } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "20 6 9 17 4 12" } })])])]);
  }), _vm.filteredAllColumns.length === 0 ? _c("p", { staticClass: "dp-panel__empty" }, [_vm._v("Sin resultados")]) : _vm._e()], 2)]), _c("div", { staticClass: "dp-panel" }, [_c("div", { staticClass: "dp-panel__head" }, [_c("span", { staticClass: "dp-panel__label" }, [_vm._v("COLUMNAS ACTIVAS")]), _c("span", { staticClass: "dp-panel__count" }, [_vm._v(_vm._s(_vm.activeColumnsComputed.length))])]), _c("div", { staticClass: "dp-panel__search" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("path", { attrs: { "d": "m21 21-4.3-4.3" } })]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.searchActive, expression: "searchActive" }], staticClass: "dp-search-input", attrs: { "placeholder": "Buscar..." }, domProps: { "value": _vm.searchActive }, on: { "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.searchActive = $event.target.value;
  } } })]), _c("div", { staticClass: "dp-panel__search bg-light" }, [_c("small", { staticClass: "text-muted", staticStyle: { "word-break": "keep-all" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-drag-drop", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 11v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2" } }), _c("path", { attrs: { "d": "M13 13l9 3l-4 2l-2 4l-3 -9" } }), _c("path", { attrs: { "d": "M3 3l0 .01" } }), _c("path", { attrs: { "d": "M7 3l0 .01" } }), _c("path", { attrs: { "d": "M11 3l0 .01" } }), _c("path", { attrs: { "d": "M15 3l0 .01" } }), _c("path", { attrs: { "d": "M3 7l0 .01" } }), _c("path", { attrs: { "d": "M3 11l0 .01" } }), _c("path", { attrs: { "d": "M3 15l0 .01" } })]), _vm._v(" Estas columnas se mostrarán en este orden. Arrastra "), _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-grip-vertical", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } })]), _vm._v(" para reordenar. ")])]), _c("div", { staticClass: "dp-panel__list" }, [_c("draggable", { attrs: { "handle": ".drag-handle", "animation": "150", "ghost-class": "dp-item--ghost" }, model: { value: _vm.activeColumnsComputed, callback: function($$v) {
    _vm.activeColumnsComputed = $$v;
  }, expression: "activeColumnsComputed" } }, _vm._l(_vm.activeColumnsComputed, function(col) {
    return _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.searchActive || col.title.toLowerCase().includes(_vm.searchActive.toLowerCase()), expression: "!searchActive || col.title.toLowerCase().includes(searchActive.toLowerCase())" }], key: col.key, staticClass: "dp-item dp-item--active" }, [_c("span", { staticClass: "drag-handle" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "9", "cy": "5", "r": "1", "fill": "currentColor", "stroke": "none" } }), _c("circle", { attrs: { "cx": "9", "cy": "12", "r": "1", "fill": "currentColor", "stroke": "none" } }), _c("circle", { attrs: { "cx": "9", "cy": "19", "r": "1", "fill": "currentColor", "stroke": "none" } }), _c("circle", { attrs: { "cx": "15", "cy": "5", "r": "1", "fill": "currentColor", "stroke": "none" } }), _c("circle", { attrs: { "cx": "15", "cy": "12", "r": "1", "fill": "currentColor", "stroke": "none" } }), _c("circle", { attrs: { "cx": "15", "cy": "19", "r": "1", "fill": "currentColor", "stroke": "none" } })])]), _c("span", { staticClass: "dp-item__title" }, [_vm._v(_vm._s(col.title))]), _c("button", { staticClass: "dp-item__remove", on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.deactivateColumn(col.key);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "12", "height": "12", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M18 6 6 18" } }), _c("path", { attrs: { "d": "m6 6 12 12" } })])])]);
  }), 0), _vm.activeColumnsComputed.length === 0 ? _c("p", { staticClass: "dp-panel__empty" }, [_vm._v("Sin columnas activas")]) : _vm._e()], 1)])]), _c("div", { staticClass: "pv-wrap" }, [_c("span", { staticClass: "pv-label d-flex align-items-center justify-content-between" }, [_c("p", { staticClass: "m-0" }, [_vm._v("VISTA PREVIA")]), _c("small", { staticClass: "text-muted d-flex align-items-center fw-normal" }, [_vm._v("Así verán los usuarios el listado con esta configuración")])]), _c("div", { staticClass: "pv-scroll" }, [_vm.activeColumnsComputed.length > 0 ? _c("table", { staticClass: "pv-table" }, [_c("thead", [_c("tr", _vm._l(_vm.activeColumnsComputed, function(col) {
    return _c("th", { key: col.key }, [_vm._v(_vm._s(col.title))]);
  }), 0)]), _c("tbody", _vm._l(_vm.sampleRows, function(row, i) {
    return _c("tr", { key: i }, _vm._l(_vm.activeColumnsComputed, function(col) {
      return _c("td", { key: col.key }, [col.type === "status" ? _c("span", { class: ["pv-badge", "pv-badge--" + i] }, [_vm._v(_vm._s(row[col.key]))]) : _c("span", [_vm._v(_vm._s(row[col.key]))])]);
    }), 0);
  }), 0)]) : _c("p", { staticClass: "pv-empty" }, [_vm._v("Sin columnas activas")])])]), _c("span", { staticClass: "col-dialog__footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("span", { staticClass: "col-dialog__count" }, [_vm._v(_vm._s(_vm.activeColumnsComputed.length) + " columnas activas")]), _c("div", [_c("el-button", { on: { "click": _vm.resetToDefault } }, [_c("svg", { staticStyle: { "margin-right": "4px", "vertical-align": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Restablecer ")]), _c("el-button", { on: { "click": function($event) {
    _vm.dialogVisible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving }, on: { "click": _vm.saveModule } }, [_vm._v("Guardar")])], 1)])])], 1)]);
};
var _sfc_staticRenderFns$7 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Columnas por defecto")])]);
}];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  "c240eb60",
  null,
  null
);
const SystemsVisibleColumns = __component__$7.exports;
const sections_vue_vue_type_style_index_0_lang = "";
const _sfc_main$6 = {
  data() {
    return {
      storageKey: "system-configuration-active-section",
      search: "",
      active: "general",
      primaryColor: "#3d6bf5",
      categories: [
        {
          key: "general",
          label: "General",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-adjustments-horizontal"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 6l8 0" /><path d="M16 6l4 0" /><path d="M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 12l2 0" /><path d="M10 12l10 0" /><path d="M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 18l11 0" /><path d="M19 18l1 0" /></svg>`
        },
        {
          key: "apariencia",
          label: "Apariencia",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-paint"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" /><path d="M19 6h1a2 2 0 0 1 2 2a5 5 0 0 1 -5 5l-5 0v2" /><path d="M10 15m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" /></svg>`
        },
        {
          key: "integraciones",
          label: "Integraciones",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-link"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M9 15l6 -6" /><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" /><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" /></svg>`
        },
        {
          key: "pagos",
          label: "Pagos",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-credit-card"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z" /><path d="M3 10l18 0" /><path d="M7 15l.01 0" /><path d="M11 15l2 0" /></svg>`
        },
        {
          key: "notificaciones",
          label: "Notificaciones",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-bell"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" /><path d="M9 17v1a3 3 0 0 0 6 0v-1" /></svg>`
        },
        {
          key: "soporte",
          label: "Soporte y legal",
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-text"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></svg>`
        }
      ],
      sections: [
        { key: "other", category: "general", label: "Otras configuraciones", keywords: "registro invitados validar ruc planes url registro centro ayuda documentacion docs manual", half: false },
        { key: "apk", category: "general", label: "URL de descarga de aplicación móvil", keywords: "apk android app movil descarga", half: true },
        { key: "ads", category: "general", label: "Publicidad", keywords: "publicidad anuncio banner modal imagen barra toolbar notificacion toast aviso campaña promocion", half: false },
        { key: "login", category: "apariencia", label: "Login de los clientes", keywords: "login acceso logo imagen fondo redes sociales facebook instagram tiktok", half: false },
        { key: "themes", category: "apariencia", label: "Temas del sistema", keywords: "tema color estilo dark modo oscuro", half: false },
        { key: "columns", category: "apariencia", label: "Columnas por defecto", keywords: "columnas visibles tablas listados", half: false },
        { key: "openai", category: "integraciones", label: "Configuración de IA", keywords: "openai ia inteligencia artificial token chatgpt", half: false },
        { key: "maps", category: "integraciones", label: "Google Maps", keywords: "google maps mapa api key ubicacion", half: false },
        { key: "ruc", category: "integraciones", label: "Consulta RUC/DNIe", keywords: "ruc dni sunat reniec token api consulta", half: false },
        { key: "git", category: "integraciones", label: "Repositorio remoto (GitHub/GitLab)", keywords: "git github gitlab repositorio remoto token acceso usuario url actualizacion auto update", half: false },
        { key: "gateway", category: "pagos", label: "Pasarela de pago", keywords: "pago pasarela culqi mercadopago niubiz metodo", half: true },
        { key: "cron", category: "pagos", label: "Tareas automáticas", keywords: "cron tareas automaticas pagos pedidos programado", half: true },
        { key: "email", category: "notificaciones", label: "Configuración de correo", keywords: "email correo smtp mail servidor remitente", half: false },
        { key: "whatsapp", category: "notificaciones", label: "Número de WhatsApp (notificaciones)", keywords: "whatsapp numero notificaciones evolution mensajes", half: false },
        { key: "support", category: "soporte", label: "Configuración de soporte", keywords: "soporte ayuda contacto telefono", half: false },
        { key: "terms", category: "soporte", label: "Términos y condiciones", keywords: "terminos condiciones legal politicas privacidad", half: false }
      ]
    };
  },
  computed: {
    isSearching() {
      return this.normalize(this.search).length > 0;
    },
    matchedKeys() {
      if (!this.isSearching)
        return [];
      const query = this.normalize(this.search);
      return this.sections.filter((section) => this.normalize(`${section.label} ${section.keywords}`).includes(query)).map((section) => section.key);
    },
    totalMatches() {
      return this.matchedKeys.length;
    }
  },
  created() {
    const styles = getComputedStyle(document.documentElement);
    const color = (styles.getPropertyValue("--primary-color") || "").trim();
    if (color)
      this.primaryColor = color;
    const stored = window.location.hash.replace("#", "") || localStorage.getItem(this.storageKey);
    if (stored && this.categories.some((category) => category.key === stored)) {
      this.active = stored;
    }
  },
  methods: {
    normalize(value) {
      return (value || "").toString().toLowerCase().normalize("NFD").replace(new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g"), "").trim();
    },
    selectCategory(key) {
      this.active = key;
      this.search = "";
      localStorage.setItem(this.storageKey, key);
      window.history.replaceState(null, "", `#${key}`);
    },
    countMatches(categoryKey) {
      return this.sections.filter((section) => section.category === categoryKey && this.matchedKeys.includes(section.key)).length;
    },
    findSection(key) {
      return this.sections.find((section) => section.key === key);
    },
    isVisible(key) {
      const section = this.findSection(key);
      if (!section)
        return false;
      if (this.isSearching)
        return this.matchedKeys.includes(key);
      return section.category === this.active;
    },
    colClass(key) {
      const section = this.findSection(key);
      return section && section.half ? "col-xl-6 col-12" : "col-12";
    }
  }
};
var _sfc_render$6 = function render71() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-3 col-md-4 col-12" }, [_c("div", { staticClass: "card", staticStyle: { "position": "sticky", "top": "10px", "z-index": "5" } }, [_vm._m(0), _c("div", { staticClass: "card-body pt-3 section-config" }, [_c("el-input", { staticClass: "mb-3", attrs: { "placeholder": "Buscar configuración...", "prefix-icon": "el-icon-search", "clearable": "" }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } }), _c("el-menu", { staticClass: "border-0", attrs: { "default-active": _vm.active }, on: { "select": _vm.selectCategory } }, _vm._l(_vm.categories, function(category) {
    return _c("el-menu-item", { key: category.key, staticStyle: { "border-radius": "8px" }, attrs: { "index": category.key, "disabled": _vm.isSearching && _vm.countMatches(category.key) === 0 } }, [_c("span", { staticClass: "me-2 align-middle", domProps: { "innerHTML": _vm._s(category.icon) } }), _c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v(" " + _vm._s(category.label) + " "), _vm.isSearching ? _c("small", { staticClass: "ms-1" }, [_vm._v("(" + _vm._s(_vm.countMatches(category.key)) + ")")]) : _vm._e()])]);
  }), 1), _vm.isSearching ? _c("div", { staticClass: "pt-3" }, [_c("small", [_vm._v(_vm._s(_vm.totalMatches) + ' resultado(s) para "' + _vm._s(_vm.search) + '"')])]) : _vm._e()], 1)])]), _c("div", { staticClass: "col-lg-9 col-md-8 col-12" }, [_c("div", { staticClass: "row" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("other"), expression: "isVisible('other')" }], class: _vm.colClass("other") }, [_vm._t("other")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("ads"), expression: "isVisible('ads')" }], class: _vm.colClass("ads") }, [_vm._t("ads")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("apk"), expression: "isVisible('apk')" }], class: _vm.colClass("apk") }, [_vm._t("apk")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("login"), expression: "isVisible('login')" }], class: _vm.colClass("login") }, [_vm._t("login")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("themes"), expression: "isVisible('themes')" }], class: _vm.colClass("themes") }, [_vm._t("themes")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("columns"), expression: "isVisible('columns')" }], class: _vm.colClass("columns") }, [_vm._t("columns")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("openai"), expression: "isVisible('openai')" }], class: _vm.colClass("openai") }, [_vm._t("openai")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("maps"), expression: "isVisible('maps')" }], class: _vm.colClass("maps") }, [_vm._t("maps")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("ruc"), expression: "isVisible('ruc')" }], class: _vm.colClass("ruc") }, [_vm._t("ruc")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("git"), expression: "isVisible('git')" }], class: _vm.colClass("git") }, [_vm._t("git")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("gateway"), expression: "isVisible('gateway')" }], class: _vm.colClass("gateway") }, [_vm._t("gateway")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("cron"), expression: "isVisible('cron')" }], class: _vm.colClass("cron") }, [_vm._t("cron")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("email"), expression: "isVisible('email')" }], class: _vm.colClass("email") }, [_vm._t("email")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("whatsapp"), expression: "isVisible('whatsapp')" }], class: _vm.colClass("whatsapp") }, [_vm._t("whatsapp")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("support"), expression: "isVisible('support')" }], class: _vm.colClass("support") }, [_vm._t("support")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isVisible("terms"), expression: "isVisible('terms')" }], class: _vm.colClass("terms") }, [_vm._t("terms")], 2), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.isSearching && _vm.totalMatches === 0, expression: "isSearching && totalMatches === 0" }], staticClass: "col-12" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body text-center py-5" }, [_c("i", { staticClass: "el-icon-search", staticStyle: { "font-size": "32px" } }), _c("p", { staticClass: "mt-3 mb-0" }, [_vm._v('No se encontraron configuraciones para "' + _vm._s(_vm.search) + '"')])])])])])])]);
};
var _sfc_staticRenderFns$6 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Secciones")])]);
}];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const SystemConfigurationSections = __component__$6.exports;
const cleanStorage_vue_vue_type_style_index_0_scoped_521add2e_lang = "";
const _sfc_main$5 = {
  props: ["showDialog", "record"],
  data() {
    return {
      title: null,
      resource: "storage-management",
      loading_submit: false,
      loading_packages: false,
      packages: [],
      form: { packages: [] }
    };
  },
  computed: {
    // solo se suma lo seleccionado, el admin ve el impacto antes de confirmar
    selectedSpace() {
      return this.packages.filter((item) => this.form.packages.includes(item.package)).reduce((total, item) => total + item.space, 0);
    }
  },
  methods: {
    create() {
      this.title = "Limpiar almacenamiento";
      this.initForm();
      this.getPackages();
    },
    initForm() {
      this.packages = [];
      this.form = { packages: [] };
    },
    async getPackages() {
      this.loading_packages = true;
      await this.$http.get(`/${this.resource}/packages/${this.record.uuid}`).then((response) => {
        this.packages = response.data.packages;
      }).catch(() => {
        this.$message.error("No se pudo obtener el detalle de las carpetas");
      }).then(() => {
        this.loading_packages = false;
      });
    },
    async clickClean() {
      this.loading_submit = true;
      await this.$http.post(`/${this.resource}/clean/${this.record.uuid}`, { packages: this.form.packages }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch(() => {
        this.$message.error("No se pudo limpiar el almacenamiento");
      }).then(() => {
        this.loading_submit = false;
      });
    },
    /**
     * Bytes a la unidad legible mas cercana
     */
    formatBytes(bytes) {
      const value = Number(bytes) || 0;
      if (value === 0)
        return "0 B";
      const units = ["B", "KB", "MB", "GB", "TB"];
      const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
      const size = value / Math.pow(1024, exponent);
      return `${size.toFixed(exponent === 0 ? 0 : 2)} ${units[exponent]}`;
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$5 = function render72() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "width": "35%", "title": _vm.title, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "close": _vm.close, "open": _vm.create } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_submit, expression: "loading_submit" }], staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "el-alert el-alert--warning is-light", attrs: { "role": "alert" } }, [_c("i", { staticClass: "el-alert__icon el-icon-warning is-big" }), _c("div", { staticClass: "el-alert__content" }, [_c("span", { staticClass: "el-alert__title is-bold fs-title" }, [_vm._v(" ¿Está seguro de limpiar el almacenamiento de " + _vm._s(_vm.record.description) + "? ")]), _c("p", { staticClass: "el-alert__description text-justify mt-3 fs-description" }, [_c("strong", [_vm._v("Este proceso elimina los archivos generados que ya no son necesarios.")])])])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_packages, expression: "loading_packages" }], staticClass: "col-md-12 mt-4" }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v("Seleccione qué carpetas limpiar")]), _c("el-checkbox-group", { staticClass: "cs-packages", model: { value: _vm.form.packages, callback: function($$v) {
    _vm.$set(_vm.form, "packages", $$v);
  }, expression: "form.packages" } }, _vm._l(_vm.packages, function(item) {
    return _c("div", { key: item.package, staticClass: "cs-package" }, [_c("div", { staticClass: "cs-package__info" }, [_c("el-checkbox", { attrs: { "label": item.package, "disabled": item.files === 0 } }, [_vm._v(" " + _vm._s(item.label) + " ")]), item.description ? _c("span", { staticClass: "cs-package__description" }, [_vm._v(" " + _vm._s(item.description) + " ")]) : _vm._e()], 1), _c("span", { staticClass: "cs-package__meta" }, [_vm._v(" " + _vm._s(item.files) + " archivo(s) · " + _vm._s(_vm.formatBytes(item.space)) + " ")])]);
  }), 0), _c("div", { staticClass: "cs-detail mt-3" }, [_c("span", { staticClass: "cs-detail__label" }, [_vm._v("Espacio a liberar")]), _c("span", { staticClass: "cs-detail__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.selectedSpace)))])])], 1)])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "disabled": _vm.form.packages.length === 0, "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickClean();
  } } }, [_vm._v("Limpiar ")])], 1)]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  "521add2e",
  null,
  null
);
const CleanStorage = __component__$5.exports;
const cleanupConfiguration_vue_vue_type_style_index_0_lang = "";
const _sfc_main$4 = {
  props: ["showDialog", "record"],
  data() {
    return {
      resource: "storage-management",
      loading_submit: false,
      websites: [],
      packages: [],
      frequencies: [],
      days_of_week: [],
      max_day_of_month: 28,
      form: {},
      errors: {}
    };
  },
  computed: {
    title() {
      return this.form.id ? "Editar programación de limpieza" : "Nueva programación de limpieza";
    },
    daysOfMonth() {
      return Array.from({ length: this.max_day_of_month }, (item, index) => index + 1);
    }
  },
  methods: {
    open() {
      this.initForm();
      this.getTables();
      if (this.record && this.record.id) {
        this.form = {
          id: this.record.id,
          website_id: this.record.website_id,
          packages: [...this.record.packages],
          frequency: this.record.frequency,
          day_of_week: this.record.day_of_week,
          day_of_month: this.record.day_of_month,
          // el backend guarda H:i:s, el selector trabaja con H:i
          time: (this.record.time || "").substring(0, 5),
          active: this.record.active
        };
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        website_id: null,
        packages: [],
        frequency: "daily",
        day_of_week: null,
        day_of_month: null,
        time: "03:00",
        active: true
      };
    },
    getTables() {
      this.$http.get(`/${this.resource}/configurations/tables`).then((response) => {
        this.websites = response.data.websites;
        this.packages = response.data.packages;
        this.frequencies = response.data.frequencies;
        this.days_of_week = response.data.days_of_week;
        this.max_day_of_month = response.data.max_day_of_month;
      }).catch(() => {
        this.$message.error("No se pudieron cargar las opciones");
      });
    },
    submit() {
      this.loading_submit = true;
      this.errors = {};
      this.$http.post(`/${this.resource}/configurations`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadConfigurations");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          this.$message.error("No se pudo guardar la programación");
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.initForm();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$4 = function render73() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog, "close-on-click-modal": false }, on: { "open": _vm.open, "close": _vm.close } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Empresa"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { staticClass: "w-100", attrs: { "filterable": "", "disabled": !!_vm.form.id, "placeholder": "Seleccione una empresa" }, model: { value: _vm.form.website_id, callback: function($$v) {
    _vm.$set(_vm.form, "website_id", $$v);
  }, expression: "form.website_id" } }, _vm._l(_vm.websites, function(website) {
    return _c("el-option", { key: website.id, attrs: { "label": website.description, "value": website.id } });
  }), 1), _vm.errors.website_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.website_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Carpetas a limpiar"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { staticClass: "w-100", attrs: { "multiple": "", "placeholder": "Seleccione las carpetas", "popper-class": "cc-packages-popper" }, model: { value: _vm.form.packages, callback: function($$v) {
    _vm.$set(_vm.form, "packages", $$v);
  }, expression: "form.packages" } }, _vm._l(_vm.packages, function(item) {
    return _c("el-option", { key: item.package, attrs: { "label": item.label, "value": item.package } }, [_c("div", { staticClass: "cc-option" }, [_c("span", { staticClass: "cc-option__label" }, [_vm._v(_vm._s(item.label))]), item.description ? _c("span", { staticClass: "cc-option__description" }, [_vm._v(" " + _vm._s(item.description) + " ")]) : _vm._e()])]);
  }), 1), _vm.errors.packages ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.packages[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Frecuencia"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.frequency, callback: function($$v) {
    _vm.$set(_vm.form, "frequency", $$v);
  }, expression: "form.frequency" } }, _vm._l(_vm.frequencies, function(item) {
    return _c("el-option", { key: item.value, attrs: { "label": item.label, "value": item.value } });
  }), 1), _vm.errors.frequency ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.frequency[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-time-select", { staticClass: "w-100", attrs: { "picker-options": { start: "00:00", step: "00:30", end: "23:30" }, "placeholder": "Seleccione la hora" }, model: { value: _vm.form.time, callback: function($$v) {
    _vm.$set(_vm.form, "time", $$v);
  }, expression: "form.time" } }), _vm.errors.time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time[0]) } }) : _vm._e()], 1)]), _vm.form.frequency === "weekly" ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Día de la semana"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.day_of_week, callback: function($$v) {
    _vm.$set(_vm.form, "day_of_week", $$v);
  }, expression: "form.day_of_week" } }, _vm._l(_vm.days_of_week, function(item) {
    return _c("el-option", { key: item.value, attrs: { "label": item.label, "value": item.value } });
  }), 1), _vm.errors.day_of_week ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.day_of_week[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.frequency === "monthly" ? _c("div", { staticClass: "col-md-6" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Día del mes"), _c("span", { staticClass: "text-danger" }, [_vm._v(" *")])]), _c("el-select", { staticClass: "w-100", attrs: { "placeholder": "Seleccione" }, model: { value: _vm.form.day_of_month, callback: function($$v) {
    _vm.$set(_vm.form, "day_of_month", $$v);
  }, expression: "form.day_of_month" } }, _vm._l(_vm.daysOfMonth, function(day) {
    return _c("el-option", { key: day, attrs: { "label": day, "value": day } });
  }), 1), _c("small", { staticClass: "text-muted d-block" }, [_vm._v(" Hasta " + _vm._s(_vm.max_day_of_month) + " para que se ejecute todos los meses ")]), _vm.errors.day_of_month ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.day_of_month[0]) } }) : _vm._e()], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { model: { value: _vm.form.active, callback: function($$v) {
    _vm.$set(_vm.form, "active", $$v);
  }, expression: "form.active" } }, [_vm._v("Programación activa")])], 1)])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading_submit } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const CleanupConfiguration = __component__$4.exports;
const index_vue_vue_type_style_index_0_scoped_5e7f0b28_lang = "";
const _sfc_main$3 = {
  components: { CleanStorage, CleanupConfiguration },
  data() {
    return {
      resource: "storage-management",
      loading: true,
      loading_configurations: true,
      measured: false,
      showCleanStorageDialog: false,
      cleanStorageRecord: {},
      showConfigurationDialog: false,
      configurationRecord: {},
      configurations: [],
      total_space: 0,
      free_space: 0,
      used_space: 0,
      tenants_space: 0,
      storages: [],
      reseller_limit: { limit: 0, used: 0, measured_at: null, exceeded: false, source: "env" }
    };
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getRecords();
    });
    this.$eventHub.$on("reloadConfigurations", () => {
      this.getConfigurations();
    });
    this.getRecords();
    this.getConfigurations();
  },
  computed: {
    usedPercent() {
      if (!this.measured || !this.total_space)
        return 0;
      return Math.round(this.used_space / this.total_space * 1e3) / 10;
    },
    // umbrales de llenado, el color nunca viaja solo: siempre hay etiqueta y porcentaje
    usageColor() {
      if (this.usedPercent >= 90)
        return "#d93636";
      if (this.usedPercent >= 75)
        return "#c47d10";
      return "#4a9e22";
    },
    limitPercent() {
      if (!this.reseller_limit.limit)
        return 0;
      return Math.round(this.reseller_limit.used / this.reseller_limit.limit * 1e3) / 10;
    },
    limitColor() {
      if (this.reseller_limit.exceeded || this.limitPercent >= 90)
        return "#d93636";
      if (this.limitPercent >= 75)
        return "#c47d10";
      return "#4a9e22";
    },
    limitFromApi() {
      return this.reseller_limit.source === "api";
    },
    limitLabel() {
      if (this.reseller_limit.exceeded)
        return "Límite superado, empresas bloqueadas";
      if (this.limitPercent >= 90)
        return "Cerca del límite";
      if (this.limitPercent >= 75)
        return "Espacio limitado";
      return "Dentro del límite";
    },
    usageLabel() {
      if (this.usedPercent >= 90)
        return "Espacio crítico";
      if (this.usedPercent >= 75)
        return "Espacio limitado";
      return "Espacio suficiente";
    }
  },
  methods: {
    handleCommand(command) {
      switch (command.action) {
        case "clean":
          this.clickCleanStorage(command.row);
          break;
      }
    },
    clickCleanStorage(row) {
      this.cleanStorageRecord = row;
      this.showCleanStorageDialog = true;
    },
    handleConfigurationCommand(command) {
      if (!command)
        return;
      try {
        switch (command.action) {
          case "edit":
            this.clickEditConfiguration(command.row);
            break;
          case "delete":
            this.clickDeleteConfiguration(command.row);
            break;
        }
      } catch (error) {
        console.error("Error en la acción del menú", command.action, error);
        this.$message.error(`No se pudo ejecutar la acción: ${error.message}`);
      }
    },
    clickCreateConfiguration() {
      this.configurationRecord = {};
      this.showConfigurationDialog = true;
    },
    clickEditConfiguration(row) {
      this.configurationRecord = row;
      this.showConfigurationDialog = true;
    },
    clickDeleteConfiguration(row) {
      this.$confirm(`¿Eliminar la programación de ${row.description}?`, "Confirmar", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).catch(() => "cancel").then((result) => {
        if (result === "cancel")
          return;
        return this.$http.delete(`/${this.resource}/configurations/${row.id}`).then((response) => {
          this.$message.success(response.data.message);
          this.getConfigurations();
        });
      }).catch((error) => {
        console.error("Error al eliminar la programación", error);
        const status = error.response && error.response.status;
        const message = error.response && error.response.data && error.response.data.message;
        this.$message.error(
          message || `No se pudo eliminar la programación${status ? ` (error ${status})` : ""}`
        );
      });
    },
    getConfigurations() {
      this.loading_configurations = true;
      this.$http.get(`/${this.resource}/configurations`).then((response) => {
        this.configurations = response.data.records;
      }).catch(() => {
        this.$message.error("No se pudieron obtener las programaciones");
      }).then(() => {
        this.loading_configurations = false;
      });
    },
    getRecords() {
      this.loading = true;
      this.$http.get(`/${this.resource}/records`).then((response) => {
        const data = response.data;
        this.measured = data.measured;
        this.total_space = data.total_space || 0;
        this.free_space = data.free_space || 0;
        this.used_space = data.used_space || 0;
        this.tenants_space = data.tenants_space || 0;
        this.storages = data.storages || [];
        this.reseller_limit = data.reseller_limit || this.reseller_limit;
      }).catch(() => {
        this.$message.error("No se pudo obtener la información de almacenamiento");
      }).then(() => {
        this.loading = false;
      });
    },
    /**
     * Cuanto del total ocupado por empresas representa una fila
     */
    sharePercent(space) {
      if (!this.tenants_space || !space)
        return 0;
      const percent = space / this.tenants_space * 100;
      return percent < 10 ? Math.round(percent * 10) / 10 : Math.round(percent);
    },
    barWidth(space) {
      if (!this.tenants_space || !space)
        return 0;
      return Math.max(space / this.tenants_space * 100, 2);
    },
    /**
     * Bytes a la unidad legible mas cercana
     */
    formatBytes(bytes) {
      const value = Number(bytes) || 0;
      if (value === 0)
        return "0 B";
      const units = ["B", "KB", "MB", "GB", "TB"];
      const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
      const size = value / Math.pow(1024, exponent);
      return `${size.toFixed(exponent === 0 ? 0 : 2)} ${units[exponent]}`;
    }
  }
};
var _sfc_render$3 = function render74() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", { staticClass: "text-white" }, [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-database", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6m-8 0a8 3 0 1 0 16 0a8 3 0 1 0 -16 0" } }), _c("path", { attrs: { "d": "M4 6v6a8 3 0 0 0 16 0v-6" } }), _c("path", { attrs: { "d": "M4 12v6a8 3 0 0 0 16 0v-6" } })])])]), _vm._m(0)]), _vm.limitFromApi ? _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card" }, [_vm._m(1), _c("div", { staticClass: "card-body" }, [_vm.reseller_limit.exceeded ? _c("div", { staticClass: "sm-alert sm-alert--danger" }, [_vm._v(" Se superó el límite de almacenamiento: el acceso de todas las empresas está bloqueado. Libere espacio limpiando los archivos de las empresas para desbloquearlas. ")]) : _vm._e(), _c("div", { staticClass: "sm-stats" }, [_c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Límite")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.reseller_limit.limit > 0 ? _vm.formatBytes(_vm.reseller_limit.limit) : "Ilimitado"))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Usado")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.reseller_limit.used)))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Disponible")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.reseller_limit.limit > 0 ? _vm.formatBytes(Math.max(_vm.reseller_limit.limit - _vm.reseller_limit.used, 0)) : "Ilimitado"))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Medido")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.reseller_limit.measured_at || "-"))])])]), _vm.reseller_limit.limit > 0 ? _c("div", { staticClass: "sm-meter" }, [_c("div", { staticClass: "sm-meter__head" }, [_c("span", { staticClass: "sm-meter__state", style: { color: _vm.limitColor } }, [_vm._v(" " + _vm._s(_vm.limitLabel) + " ")]), _c("span", { staticClass: "sm-meter__percent" }, [_vm._v(_vm._s(_vm.limitPercent) + "% del límite usado")])]), _c("div", { staticClass: "sm-meter__track" }, [_c("div", { staticClass: "sm-meter__fill", style: { width: Math.min(_vm.limitPercent, 100) + "%", backgroundColor: _vm.limitColor } })])]) : _vm._e()])]) : _vm._e(), !_vm.limitFromApi ? _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card" }, [_vm._m(2), _c("div", { staticClass: "card-body" }, [!_vm.loading && !_vm.measured ? _c("div", { staticClass: "sm-alert" }, [_vm._v(" No se pudo leer el espacio del disco. Es posible que el servidor restrinja el acceso a esa información. ")]) : _vm._e(), _vm.measured ? [_c("div", { staticClass: "sm-stats" }, [_c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Capacidad total")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.total_space)))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Ocupado")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.used_space)))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Disponible")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.free_space)))])]), _c("div", { staticClass: "sm-stat" }, [_c("span", { staticClass: "sm-stat__label" }, [_vm._v("Usado por empresas")]), _c("span", { staticClass: "sm-stat__value" }, [_vm._v(_vm._s(_vm.formatBytes(_vm.tenants_space)))])])]), _c("div", { staticClass: "sm-meter" }, [_c("div", { staticClass: "sm-meter__head" }, [_c("span", { staticClass: "sm-meter__state", style: { color: _vm.usageColor } }, [_vm._v(" " + _vm._s(_vm.usageLabel) + " ")]), _c("span", { staticClass: "sm-meter__percent" }, [_vm._v(_vm._s(_vm.usedPercent) + "% del disco ocupado")])]), _c("div", { staticClass: "sm-meter__track" }, [_c("div", { staticClass: "sm-meter__fill", style: { width: _vm.usedPercent + "%", backgroundColor: _vm.usageColor } })])])] : _vm._e()], 2)]) : _vm._e(), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card" }, [_vm._m(3), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover sm-table" }, [_vm._m(4), _c("tbody", [_vm._l(_vm.storages, function(row, index) {
    return _c("tr", { key: row.uuid }, [_c("td", { staticClass: "sm-table__muted" }, [_vm._v(_vm._s(index + 1))]), _c("td", [_c("span", { staticClass: "sm-table__name" }, [_vm._v(_vm._s(row.description))]), _c("span", { staticClass: "sm-table__sub" }, [_vm._v(_vm._s(row.number || "—"))])]), _c("td", { staticClass: "sm-table__muted" }, [_vm._v(_vm._s(row.fqdn || "—"))]), _c("td", { staticClass: "text-end sm-table__size" }, [_vm._v(_vm._s(_vm.formatBytes(row.space)))]), _c("td", [_c("div", { staticClass: "sm-share", attrs: { "title": `${_vm.formatBytes(row.space)} de ${_vm.formatBytes(_vm.tenants_space)}` } }, [_c("div", { staticClass: "sm-bar" }, [_c("div", { staticClass: "sm-bar__fill", style: { width: _vm.barWidth(row.space) + "%" } })]), _c("span", { staticClass: "sm-share__percent" }, [_vm._v(_vm._s(_vm.sharePercent(row.space)) + "%")])])]), _c("td", { staticClass: "text-center" }, [_c("el-dropdown", { attrs: { "trigger": "click", "placement": "bottom-end" }, on: { "command": _vm.handleCommand } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text", "size": "small" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": { action: "clean", row } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit me-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Limpiar ")])], 1)], 1)], 1)]);
  }), !_vm.loading && _vm.storages.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center sm-table__muted", attrs: { "colspan": "6" } }, [_vm._v(" No se encontraron empresas registradas ")])]) : _vm._e()], 2)])])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading_configurations, expression: "loading_configurations" }], staticClass: "card" }, [_c("div", { staticClass: "card-header bg-teal d-flex justify-content-between align-items-center" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Programación de limpieza")]), _c("el-button", { attrs: { "type": "primary", "size": "small" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCreateConfiguration();
  } } }, [_vm._v(" Nueva programación ")])], 1), _c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-striped table-hover sm-table" }, [_vm._m(5), _c("tbody", [_vm._l(_vm.configurations, function(row, index) {
    return _c("tr", { key: row.id }, [_c("td", { staticClass: "sm-table__muted" }, [_vm._v(_vm._s(index + 1))]), _c("td", [_c("span", { staticClass: "sm-table__name" }, [_vm._v(_vm._s(row.description))])]), _c("td", [_c("div", { staticClass: "sm-tags" }, _vm._l(row.package_labels, function(item, key) {
      return _c("el-tag", { key, attrs: { "size": "mini", "type": "info" } }, [_vm._v(_vm._s(item))]);
    }), 1)]), _c("td", { staticClass: "sm-table__wrap" }, [_vm._v(_vm._s(row.frequency_label))]), _c("td", { staticClass: "sm-table__size" }, [_vm._v(_vm._s(row.time))]), _c("td", [_c("el-tag", { attrs: { "size": "mini", "type": row.active ? "success" : "info" } }, [_vm._v(" " + _vm._s(row.active ? "Activa" : "Inactiva") + " ")])], 1), _c("td", { staticClass: "sm-table__muted" }, [_vm._v(_vm._s(row.last_run_at || "Nunca"))]), _c("td", { staticClass: "text-center" }, [_c("el-dropdown", { attrs: { "trigger": "click", "placement": "bottom-end" }, on: { "command": _vm.handleConfigurationCommand } }, [_c("el-button", { staticClass: "dropdown-trigger", attrs: { "type": "text", "size": "small" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": { action: "edit", row } } }, [_vm._v("Editar")]), _c("el-dropdown-item", { attrs: { "command": { action: "delete", row } } }, [_vm._v("Eliminar")])], 1)], 1)], 1)]);
  }), !_vm.loading_configurations && _vm.configurations.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center sm-table__muted", attrs: { "colspan": "8" } }, [_vm._v(" No hay programaciones registradas ")])]) : _vm._e()], 2)])])])]), _c("clean-storage", { attrs: { "showDialog": _vm.showCleanStorageDialog, "record": _vm.cleanStorageRecord }, on: { "update:showDialog": function($event) {
    _vm.showCleanStorageDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showCleanStorageDialog = $event;
  } } }), _c("cleanup-configuration", { attrs: { "showDialog": _vm.showConfigurationDialog, "record": _vm.configurationRecord }, on: { "update:showDialog": function($event) {
    _vm.showConfigurationDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showConfigurationDialog = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$3 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", { staticClass: "text-white" }, [_vm._v("Manejo de almacenamiento")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-teal" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Límite de almacenamiento")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-teal" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Uso del disco")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-teal" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Almacenamiento por empresa")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "sm-col-index" }, [_vm._v("#")]), _c("th", [_vm._v("Empresa")]), _c("th", { staticClass: "sm-col-domain" }, [_vm._v("Dominio")]), _c("th", { staticClass: "text-end sm-col-size" }, [_vm._v("Tamaño")]), _c("th", { staticClass: "sm-col-share" }, [_vm._v("Proporción")]), _c("th", { staticClass: "text-center sm-col-actions" }, [_vm._v("Acciones")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", { staticClass: "sm-col-index" }, [_vm._v("#")]), _c("th", [_vm._v("Empresa")]), _c("th", { staticClass: "sm-col-packages" }, [_vm._v("Carpetas")]), _c("th", { staticClass: "sm-col-when" }, [_vm._v("Cuándo")]), _c("th", { staticClass: "sm-col-time" }, [_vm._v("Hora")]), _c("th", { staticClass: "sm-col-state" }, [_vm._v("Estado")]), _c("th", { staticClass: "sm-col-last-run" }, [_vm._v("Última corrida")]), _c("th", { staticClass: "text-center sm-col-actions" }, [_vm._v("Acciones")])])]);
}];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "5e7f0b28",
  null,
  null
);
const SystemStorageManagement = __component__$3.exports;
const _sfc_main$2 = {
  name: "ApidocsUsage",
  components: {
    "el-table": elementUi_commonExports.Table,
    "el-table-column": elementUi_commonExports.TableColumn,
    "el-pagination": elementUi_commonExports.Pagination,
    "el-progress": elementUi_commonExports.Progress
  },
  data() {
    return {
      loading: false,
      dataLoaded: false,
      rows: [],
      systemRows: [],
      quota: null,
      currentUsage: {
        monthly: 0,
        daily: 0,
        overflow_used: 0,
        period: {}
      },
      pagination: {
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1
      },
      resource: "/extra-services/apidocs/usage/records"
    };
  },
  computed: {
    periodMonth() {
      var _a, _b;
      return ((_b = (_a = this.currentUsage) == null ? void 0 : _a.period) == null ? void 0 : _b.month) || null;
    },
    periodDay() {
      var _a, _b;
      return ((_b = (_a = this.currentUsage) == null ? void 0 : _a.period) == null ? void 0 : _b.day) || null;
    },
    monthlyPercent() {
      var _a;
      return this.usagePercent(this.currentUsage.monthly, (_a = this.quota) == null ? void 0 : _a.monthly_limit);
    },
    dailyPercent() {
      var _a;
      return this.usagePercent(this.currentUsage.daily, (_a = this.quota) == null ? void 0 : _a.daily_limit);
    },
    overflowPercent() {
      var _a;
      return this.usagePercent(this.currentUsage.overflow_used, (_a = this.quota) == null ? void 0 : _a.overflow_days);
    }
  },
  async created() {
    await this.getData();
  },
  methods: {
    usagePercent(used, limit) {
      const max = Number(limit) || 0;
      if (max <= 0)
        return 0;
      return Math.min(100, Math.round((Number(used) || 0) * 100 / max));
    },
    formatNumber(value) {
      if (value === null || value === void 0 || value === "")
        return "0";
      return Number(value).toLocaleString("es-PE");
    },
    formatPeriodMonth(value) {
      if (!value || String(value).length !== 6)
        return value;
      const year = String(value).slice(0, 4);
      const month = String(value).slice(4, 6);
      return `${month}/${year}`;
    },
    formatPeriodDay(value) {
      if (!value || String(value).length !== 8)
        return value;
      const year = String(value).slice(0, 4);
      const month = String(value).slice(4, 6);
      const day = String(value).slice(6, 8);
      return `${day}/${month}/${year}`;
    },
    formatDate(value) {
      if (!value)
        return "";
      const date = new Date(value);
      if (Number.isNaN(date.getTime()))
        return value;
      return date.toLocaleString("es-PE");
    },
    async getData(page = 1) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i;
      this.loading = true;
      try {
        const response = await this.$http.get(this.resource, {
          params: {
            page,
            per_page: this.pagination.per_page
          }
        });
        const data = ((_a = response == null ? void 0 : response.data) == null ? void 0 : _a.data) || {};
        this.rows = data.clients || [];
        this.systemRows = data.system_usage || [];
        this.quota = data.quota || null;
        this.currentUsage = {
          monthly: ((_b = data.current_usage) == null ? void 0 : _b.monthly) ?? 0,
          daily: ((_c = data.current_usage) == null ? void 0 : _c.daily) ?? 0,
          overflow_used: ((_d = data.current_usage) == null ? void 0 : _d.overflow_used) ?? 0,
          period: ((_e = data.current_usage) == null ? void 0 : _e.period) || {}
        };
        this.pagination = {
          current_page: ((_f = data.pagination) == null ? void 0 : _f.current_page) || 1,
          per_page: ((_g = data.pagination) == null ? void 0 : _g.per_page) || 10,
          total: ((_h = data.pagination) == null ? void 0 : _h.total) || 0,
          last_page: ((_i = data.pagination) == null ? void 0 : _i.last_page) || 1
        };
        this.dataLoaded = true;
      } catch (error) {
        console.error("Error fetching apidocs usage:", error);
        this.rows = [];
        this.systemRows = [];
        this.quota = null;
        this.currentUsage = {
          monthly: 0,
          daily: 0,
          overflow_used: 0,
          period: {}
        };
        this.dataLoaded = true;
      } finally {
        this.loading = false;
      }
    },
    handlePageChange(page) {
      this.getData(page);
    }
  }
};
var _sfc_render$2 = function render75() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticStyle: { "min-height": "180px" }, attrs: { "element-loading-background": "rgba(255, 255, 255, 0.7)" } }, [_vm.dataLoaded ? [_vm._m(0), _vm.quota ? _c("div", { staticClass: "row mb-4" }, [_c("div", { staticClass: "col-md-4 mb-3 mb-md-0" }, [_c("div", { staticClass: "border rounded p-3 h-100" }, [_c("div", { staticClass: "text-muted small mb-1" }, [_vm._v("Uso mensual")]), _c("div", { staticClass: "d-flex justify-content-between align-items-baseline mb-2" }, [_c("span", { staticClass: "h4 mb-0" }, [_vm._v(_vm._s(_vm.formatNumber(_vm.currentUsage.monthly)))]), _c("span", { staticClass: "text-muted" }, [_vm._v("/ " + _vm._s(_vm.formatNumber(_vm.quota.monthly_limit)))])]), _c("el-progress", { attrs: { "percentage": _vm.monthlyPercent, "status": _vm.monthlyPercent >= 100 ? "exception" : _vm.monthlyPercent >= 80 ? "warning" : null, "stroke-width": 12 } }), _vm.periodMonth ? _c("div", { staticClass: "text-muted small mt-2" }, [_vm._v(" Periodo: " + _vm._s(_vm.formatPeriodMonth(_vm.periodMonth)) + " ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4 mb-3 mb-md-0" }, [_c("div", { staticClass: "border rounded p-3 h-100" }, [_c("div", { staticClass: "text-muted small mb-1" }, [_vm._v("Uso diario")]), _c("div", { staticClass: "d-flex justify-content-between align-items-baseline mb-2" }, [_c("span", { staticClass: "h4 mb-0" }, [_vm._v(_vm._s(_vm.formatNumber(_vm.currentUsage.daily)))]), _c("span", { staticClass: "text-muted" }, [_vm._v("/ " + _vm._s(_vm.formatNumber(_vm.quota.daily_limit)))])]), _c("el-progress", { attrs: { "percentage": _vm.dailyPercent, "status": _vm.dailyPercent >= 100 ? "exception" : _vm.dailyPercent >= 80 ? "warning" : null, "stroke-width": 12 } }), _vm.periodDay ? _c("div", { staticClass: "text-muted small mt-2" }, [_vm._v(" Día: " + _vm._s(_vm.formatPeriodDay(_vm.periodDay)) + " ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "border rounded p-3 h-100" }, [_c("div", { staticClass: "text-muted small mb-1" }, [_vm._v("Días de overflow")]), _c("div", { staticClass: "d-flex justify-content-between align-items-baseline mb-2" }, [_c("span", { staticClass: "h4 mb-0" }, [_vm._v(_vm._s(_vm.formatNumber(_vm.currentUsage.overflow_used)))]), _c("span", { staticClass: "text-muted" }, [_vm._v("/ " + _vm._s(_vm.formatNumber(_vm.quota.overflow_days)))])]), _c("el-progress", { attrs: { "percentage": _vm.overflowPercent, "status": _vm.overflowPercent >= 100 ? "exception" : _vm.overflowPercent >= 80 ? "warning" : null, "stroke-width": 12 } }), _vm.quota.updated_at ? _c("div", { staticClass: "text-muted small mt-2" }, [_vm._v(" Actualizado: " + _vm._s(_vm.formatDate(_vm.quota.updated_at)) + " ")]) : _vm._e()], 1)])]) : _vm._e(), _vm._m(1), _c("div", { staticClass: "table-responsive mb-4" }, [_c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.systemRows, "border": "", "stripe": "", "empty-text": "No hay registros disponibles" } }, [_c("el-table-column", { attrs: { "label": "Origen", "min-width": "180" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v("Administrador (sistema)")];
  } }], null, false, 3454775310) }), _c("el-table-column", { attrs: { "prop": "quantity", "label": "Cantidad", "width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" " + _vm._s(_vm.formatNumber(scope.row.quantity)) + " ")];
  } }], null, false, 1218152231) }), _c("el-table-column", { attrs: { "prop": "month", "label": "Mes", "width": "120" } })], 1)], 1), _vm._m(2), _c("div", { staticClass: "table-responsive" }, [_c("el-table", { staticStyle: { "width": "100%" }, attrs: { "data": _vm.rows, "border": "", "stripe": "", "empty-text": "No hay registros disponibles" } }, [_c("el-table-column", { attrs: { "prop": "client_id", "label": "ID Cliente", "width": "110" } }), _c("el-table-column", { attrs: { "prop": "client_name", "label": "Cliente", "min-width": "180" } }), _c("el-table-column", { attrs: { "prop": "hostname", "label": "Hostname", "min-width": "240" } }), _c("el-table-column", { attrs: { "prop": "quantity", "label": "Cantidad", "width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function(scope) {
    return [_vm._v(" " + _vm._s(_vm.formatNumber(scope.row.quantity)) + " ")];
  } }], null, false, 1218152231) }), _c("el-table-column", { attrs: { "prop": "month", "label": "Mes", "width": "120" } })], 1)], 1), _vm.pagination.total > _vm.pagination.per_page ? _c("div", { staticClass: "d-flex justify-content-end mt-3" }, [_c("el-pagination", { attrs: { "background": "", "layout": "total, prev, pager, next", "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total }, on: { "current-change": _vm.handlePageChange } })], 1) : _vm._e()] : _vm._e()], 2);
};
var _sfc_staticRenderFns$2 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mb-3" }, [_c("strong", [_vm._v("Uso del servicio")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mb-2" }, [_c("strong", [_vm._v("Uso por administrador")]), _c("div", { staticClass: "text-muted small" }, [_vm._v("Consultas hechas desde el panel de administración")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "mb-2" }, [_c("strong", [_vm._v("Uso por cliente")])]);
}];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const ApidocsUsage = __component__$2.exports;
const _sfc_main$1 = {
  name: "ApidocsVenta",
  props: {
    url: {
      type: String,
      default: ""
    }
  },
  methods: {
    onAcquire() {
      if (!this.url) {
        this.$message({
          message: "El enlace de adquisición no está configurado",
          type: "warning"
        });
        return;
      }
      window.open(this.url, "_blank");
    }
  }
};
var _sfc_render$1 = function render76() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "py-4", staticStyle: { "padding-top": "10px !important", "padding-bottom": "10px !important" } }, [_c("p", { staticClass: "mb-4 text-muted" }, [_vm._v(" Puedes solicitar este servicio desde nuestra plataforma. ")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.onAcquire } }, [_vm._v(" Adquirir servicio ")])], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const ApidocsVenta = __component__$1.exports;
const _sfc_main = {
  name: "ExtraServicesIndex",
  components: {
    Tooltip: elementUi_commonExports.Tooltip,
    ApidocsUsage,
    ApidocsVenta
  },
  data() {
    return {
      resource: "/extra-services",
      loading: false,
      configLoaded: false,
      form: {
        urlObtainApidocs: "",
        isActiveApidocs: false
      },
      message_service: {
        apidocs: ""
      },
      errors: {}
    };
  },
  async created() {
    await this.getData();
  },
  methods: {
    async getData() {
      this.loading = true;
      try {
        const response = await this.$http.get(this.resource + "/records");
        this.form = response.data.data;
        this.configLoaded = true;
      } catch (error) {
        console.error("Error fetching data:", error);
        this.configLoaded = false;
      } finally {
        this.loading = false;
      }
    },
    async setData() {
      this.loading = true;
      this.configLoaded = false;
      try {
        const response = await this.$http.post(this.resource + "/store", this.form);
        if (response.data.success) {
          this.$message({
            message: "Configuración guardada exitosamente",
            type: "success"
          });
          this.message_service = response.data.message_service;
        }
        await this.getData();
      } catch (error) {
        console.error("Error saving data:", error);
        this.$message({
          message: "Error al guardar la configuración",
          type: "error"
        });
        await this.getData();
      } finally {
        this.loading = false;
      }
    }
  }
};
var _sfc_render = function render77() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("header", { staticClass: "page-header" }, [_c("h2", { staticClass: "text-white" }, [_c("a", { attrs: { "href": "/dashboard" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-filled icon-tabler-apps", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "currentColor" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 3h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z" } }), _c("path", { attrs: { "d": "M9 13h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z" } }), _c("path", { attrs: { "d": "M19 13h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z" } }), _c("path", { attrs: { "d": "M17 3a1 1 0 0 1 .993 .883l.007 .117v2h2a1 1 0 0 1 .117 1.993l-.117 .007h-2v2a1 1 0 0 1 -1.993 .117l-.007 -.117v-2h-2a1 1 0 0 1 -.117 -1.993l.117 -.007h2v-2a1 1 0 0 1 1 -1z" } })])])]), _vm._m(0)]), _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card" }, [_vm._m(1), _c("div", { staticClass: "card-body" }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "card mb-0", staticStyle: { "min-height": "120px" }, attrs: { "element-loading-background": "rgba(255, 255, 255, 0.7)" } }, [_vm.configLoaded ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group mb-4", staticStyle: { "margin-bottom": "0px !important" } }, [_c("label", [_vm._v("Habilitar servicio extra para el sistema")]), _c("Tooltip", { staticStyle: { "margin-left": "5px" }, attrs: { "content": "Habilitar el servicio extra para el sistema, esto permitirá que los clientes puedan acceder a la documentación de la API." } }, [_c("i", { staticClass: "fa fa-info-circle" })]), _c("el-switch", { staticStyle: { "margin-left": "10px" }, on: { "change": _vm.setData }, model: { value: _vm.form.isActiveApidocs, callback: function($$v) {
    _vm.$set(_vm.form, "isActiveApidocs", $$v);
  }, expression: "form.isActiveApidocs" } }), _vm.message_service.apidocs ? _c("span", { staticClass: "text-danger", staticStyle: { "margin-left": "10px" } }, [_vm._v(_vm._s(_vm.message_service.apidocs))]) : _vm._e()], 1), _vm.form.isActiveApidocs ? _c("div", { staticClass: "col-12 form-group mb-4" }, [_c("apidocs-usage")], 1) : _c("div", { staticClass: "col-12 form-group mb-4" }, [_c("apidocs-venta", { attrs: { "url": _vm.form.urlObtainApidocs } })], 1)]) : _vm._e()])])])])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", { staticClass: "text-white" }, [_vm._v("Servicios Extras")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info bg-info-customer-admin" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Servicio ApiDocs")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  null,
  null,
  null
);
const SystemExtraServicesIndex = __component__.exports;
locale.use(_default);
ElementUI.Select.computed.readonly = function() {
  const isIE = !this.$isServer && !Number.isNaN(Number(document.documentMode));
  return !(this.filterable || this.multiple || !isIE) && !this.visible;
};
Vue.use(ElementUI, { size: "small" });
Vue.prototype.$eventHub = new Vue();
window.__systemEventHub = Vue.prototype.$eventHub;
let sessionExpiredShown = false;
if (Vue.prototype.$http) {
  Vue.prototype.$http.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 419 && !sessionExpiredShown) {
        sessionExpiredShown = true;
        Swal.fire({
          title: "Sesión cerrada por inactividad",
          text: "Por seguridad tu sesión expiró. Pulsa Continuar para recargar y seguir trabajando.",
          icon: "warning",
          confirmButtonText: "Continuar",
          confirmButtonColor: "#5b21b6",
          allowOutsideClick: false,
          allowEscapeKey: false
        }).then(() => window.location.reload());
        return new Promise(() => {
        });
      }
      notifyHiddenErrors(error);
      return Promise.reject(error);
    }
  );
}
Vue.component("system-support-configuration", SystemSupportConfiguration);
Vue.component("system-clients-index", SystemClientsIndex);
Vue.component("system-openai-configuration", SystemConfigurationOpenAi);
Vue.component("system-google-maps-configuration", SystemGoogleMapsConfiguration);
Vue.component("system-git-repository-configuration", SystemGitRepositoryConfiguration);
Vue.component("system-terms-configuration", SystemTermsConfiguration);
Vue.component("system-clients-form", SystemClientsForm);
Vue.component("system-users-form", SystemUsersform);
Vue.component("system-users-token-user", SystemUsersTokenUser);
Vue.component("system-certificate-index", SystemCertificateIndex);
Vue.component("system-companies-form", SystemCompaniesForm);
Vue.component("system-accounting-index", SystemAccountingIndex);
Vue.component("system-multi-users-index", SystemMultiUsersIndex);
Vue.component("system-massive-invoice-index", SystemMassiveInvoiceIndex);
Vue.component("system-update", SystemUpdateIndex);
Vue.component("system-backup", SystemBackupIndex);
Vue.component("system-configuration-payment-gateway", SystemConfigurationPaymentGateway);
Vue.component("system-configuration-apk-url", SystemConfigurationApkUrl);
Vue.component("system-configuration-token", SystemConfigurationTokenRucDni);
Vue.component("system-php-configuration", SystemConfigurationPhpInfo);
Vue.component("system-server-status", SystemConfigurationServerStatus);
Vue.component("system-login-settings", SystemConfigurationLogin);
Vue.component("system-login-other-configuration", SystemConfigurationOtherConfiguration);
Vue.component("system-ads-configuration", SystemAdsConfiguration);
Vue.component("system-email-configuration", SystemConfigurationEmail);
Vue.component("system-whatsapp-notify-configuration", SystemWhatsAppNotifyConfiguration);
Vue.component("system-public-search-configuration", PublicSearchBackgroundConfiguration);
Vue.component("system-report-login-lockout-index", SystemReportLoginLockout);
Vue.component("system-user-not-change-password-index", SystemUserNotChangePassword);
Vue.component("system-plans-index", SystemPlansIndex);
Vue.component("system-plans-form", SystemPlansForm);
Vue.component("system-business-turns-index", SystemBusinessTurnsIndex);
Vue.component("system-waha-servers-index", SystemWahaServersIndex);
Vue.component("system-whatsapp-provider-configuration", SystemWhatsappProviderConfiguration);
Vue.component("x-input-service", InputService);
Vue.component("system-payments-index", SystemPaymentsIndex);
Vue.component("system-payments-view-index", SystemPaymentViewIndex);
Vue.component("system-cron-order-configuration", SystemConfigurationCronOrderPayments);
Vue.component("system-admin-reseller-administrators-index", SystemAdminResellerAdministratorsIndex);
Vue.component("system-mozo-index", SystemMozoIndex);
Vue.component("marketplace-admin", MarketplaceAdmin);
Vue.component("system-guest-register-register", SystemGuestRegister);
Vue.component("system-guest-register-plan-panel", SystemGuestRegisterPlanPanel);
Vue.component("system-guest-register-disabled", SystemGuestRegisterDisabled);
Vue.component("x-input-service-guest", XImportServiceGuest);
Vue.component("system-checkout-culqi", CheckoutCulqi);
Vue.component("system-checkout-izipay", CheckoutIzipay);
Vue.component("system-checkout-mercadopago", CheckoutMercadopago);
Vue.component("checkout-admin", CheckoutAdmin);
Vue.component("checkout-guest", CheckoutGuest);
Vue.component("system-configuration-themes", SystemConfigurationThemes);
Vue.component("system-configuration-visible-columns", SystemsVisibleColumns);
Vue.component("system-help-drawer", TenantHelpDrawer);
Vue.component("system-configuration-sections", SystemConfigurationSections);
Vue.component("system-storage-management-index", SystemStorageManagement);
Vue.component("system-extra-services-index", SystemExtraServicesIndex);
Vue.use(VueClipboard);
Vue.mixin({
  filters: {
    toDecimals(number, decimal = 2) {
      return Number(number).toFixed(decimal);
    },
    DecimalText: function(number, decimal = 2) {
      return isNaN(parseFloat(number)) ? number : Number(number).toFixed(decimal);
    },
    toDate(date) {
      if (date) {
        return hooks(date).format("DD/MM/YYYY");
      }
      return "";
    },
    toTime(time) {
      if (time) {
        if (time.length === 5) {
          return hooks(time + ":00", "HH:mm:ss").format("HH:mm:ss");
        }
        return hooks(time, "HH:mm:ss").format("HH:mm:ss");
      }
      return "";
    },
    pad(value, fill = "", length = 3) {
      if (value) {
        return String(value).padStart(length, fill);
      }
      return value;
    }
  },
  methods: {
    axiosError(error) {
      const response = error.response;
      const status = response.status;
      if (status === 422) {
        this.errors = response.data;
      }
      if (status === 500) {
        this.$message({
          type: "info",
          message: response.data.message
        });
      }
    },
    getResponseValidations(success = true, message = null) {
      return {
        success,
        message
      };
    },
    generalSleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }
  }
});
new Vue({
  store,
  el: "#main-wrapper"
});
