import { W as WahaServerSwitcher } from "./WahaServerSwitcher-09ab25a0.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const ConfigurationQrApi_vue_vue_type_style_index_0_scoped_f69bdea1_lang = "";
const POLL_INTERVAL_MS = 5e3;
const _sfc_main = {
  components: { WahaServerSwitcher },
  data() {
    return {
      form: {
        qr_api_enable_ws: false,
        qr_api_use_bot_instance: false,
        qr_api_pdf_format: "ticket",
        qr_api_instance: null,
        qr_api_instance_adopted: false,
        qr_api_connected_phone: null,
        qr_api_profile_name: null,
        instance_token: null,
        qr_api_connection_state: "disconnected",
        qr_api_provider: "evolution",
        qr_api_waha_server_key: null,
        evolution_instance: null,
        evolution_instance_adopted: false,
        evolution_connected_phone: null,
        evolution_provider: "evolution",
        evolution_waha_server_key: null,
        whatsapp_messages_used: 0,
        whatsapp_messages_limit: null,
        whatsapp_messages_unlimited: false
      },
      instanceName: "",
      qrImage: null,
      reconnecting: false,
      lastState: null,
      loading: false,
      loading_check: false,
      loading_restart: false,
      loading_renew: false,
      loading_disconnect: false,
      loading_link: false,
      loading_waya: false,
      tokenVisible: false,
      linkMode: false,
      linkInstanceName: "",
      linkCountryCode: "51",
      linkLocalNumber: "",
      linkToken: "",
      wayaMode: false,
      wayaUrl: "",
      wayaToken: "",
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
      pollTimer: null,
      resource: "qrapi"
    };
  },
  computed: {
    step() {
      if (!this.form.qr_api_instance)
        return "input";
      if (this.form.qr_api_connection_state === "open")
        return "connected";
      if (this.reconnecting)
        return "qr";
      return "disconnected";
    },
    canStart() {
      return /^[A-Za-z0-9_\-]{3,40}$/.test(this.instanceName);
    },
    linkFullNumber() {
      return `${this.linkCountryCode}${this.linkLocalNumber}`;
    },
    canLink() {
      return /^[A-Za-z0-9_\-]{3,40}$/.test(this.linkInstanceName) && /^\d{6,13}$/.test(this.linkLocalNumber) && this.linkToken.trim().length > 0;
    },
    canLinkWaya() {
      return this.wayaUrl.trim().length > 0 && this.wayaToken.trim().length > 0;
    },
    instanceAdopted() {
      return this.form.qr_api_use_bot_instance ? !!this.form.evolution_instance_adopted : !!this.form.qr_api_instance_adopted;
    },
    // Conexión por URL + token a una bandeja de Waya o a un número de un
    // panel de QR Api: el QR, la reconexión y el reinicio se manejan allá,
    // aquí solo se consulta el estado y se envía.
    isExternal() {
      return !this.form.qr_api_use_bot_instance && ["waya", "qrpanel"].includes(this.form.qr_api_provider);
    },
    externalName() {
      return this.form.qr_api_provider === "qrpanel" ? "el panel de QR Api" : "Waya";
    },
    connectionLabel() {
      if (!this.isExternal)
        return "Instancia";
      return this.form.qr_api_provider === "qrpanel" ? "Panel de QR Api" : "Bandeja en Waya";
    },
    providerTag() {
      const tags = {
        waha: { label: "WAHA", type: "warning" },
        waya: { label: "Waya", type: "success" },
        qrpanel: { label: "Panel QR Api", type: "success" }
      };
      return tags[this.form.qr_api_provider] || { label: "Evolution", type: "info" };
    },
    // Dónde sigue viva una conexión adoptada después de desvincularla aquí.
    adoptedOrigin() {
      return this.isExternal ? this.externalName : "ChatBuho (no se elimina en Evolution)";
    },
    // Igual que en la pestaña del bot: la salvaguarda solo aplica a una
    // conexión propia de QrApi en WAHA, no a una prestada del bot (esa
    // vive en la pestaña del bot).
    showWahaSwitcher() {
      return !this.form.qr_api_use_bot_instance && this.form.qr_api_provider === "waha" && (this.step === "connected" || this.step === "disconnected");
    },
    whatsappUsagePct() {
      if (this.form.whatsapp_messages_unlimited || !this.form.whatsapp_messages_limit)
        return 0;
      const pct = this.form.whatsapp_messages_used / this.form.whatsapp_messages_limit * 100;
      return Math.min(100, Math.round(pct));
    },
    whatsappUsageColor() {
      const pct = this.whatsappUsagePct;
      if (pct >= 100)
        return "#ef4444";
      if (pct >= 80)
        return "#f59e0b";
      return "#16a34a";
    }
  },
  created() {
    this.getConfig();
  },
  beforeDestroy() {
    this.stopPolling();
  },
  methods: {
    async copyToken(token) {
      try {
        await navigator.clipboard.writeText(token);
        this.$message({ message: "Token copiado", type: "success" });
      } catch (e) {
        this.$message({ message: "No se pudo copiar el token", type: "error" });
      }
    },
    async getConfig() {
      try {
        const { data } = await this.$http.get(`/${this.resource}/configuration`);
        this.form = { ...this.form, ...data };
        this.lastState = data.qr_api_connection_state;
        if (this.step === "connected" || this.isExternal && this.step === "disconnected") {
          this.checkState();
          this.startPolling(15e3);
        }
      } catch (e) {
        this.$message({ message: "No se pudo cargar la configuración", type: "error" });
      }
    },
    async updateEnable() {
      try {
        await this.$http.post(`/${this.resource}/configuration/update`, {
          qr_api_enable_ws: this.form.qr_api_enable_ws,
          qr_api_use_bot_instance: this.form.qr_api_use_bot_instance,
          qr_api_pdf_format: this.form.qr_api_pdf_format
        });
        this.$message({ message: "Configuración actualizada", type: "success" });
      } catch (e) {
        this.$message({ message: "Error al guardar", type: "error" });
      }
    },
    async onToggleUseBot(value) {
      if (value && this.form.qr_api_instance) {
        const message = this.form.qr_api_instance_adopted ? `Tu número actual (${this.form.qr_api_instance}) se desvinculará de QrApi, pero seguirá conectado en ${this.adoptedOrigin}. ¿Continuar?` : `Tu número actual (${this.form.qr_api_instance}) se desconectará y se eliminará. Si quieres volver a usarlo, tendrás que escanear un QR nuevo. ¿Continuar?`;
        try {
          await this.$confirm(
            message,
            "Usar el número del Bot",
            { confirmButtonText: "Sí, continuar", cancelButtonText: "Cancelar", type: "warning" }
          );
        } catch {
          return;
        }
      }
      if (value && !this.form.evolution_instance) {
        this.$message({
          message: "El bot no tiene un número conectado. Conéctalo primero desde su sección.",
          type: "warning"
        });
      }
      this.form.qr_api_use_bot_instance = value;
      await this.updateEnable();
      if (value) {
        this.form.qr_api_instance = null;
        this.form.qr_api_instance_adopted = false;
        this.form.qr_api_connected_phone = null;
        this.form.qr_api_profile_name = null;
        this.form.qr_api_connection_state = "disconnected";
        this.lastState = null;
        this.qrImage = null;
        this.stopPolling();
      }
    },
    async startConnection() {
      this.loading = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/connect`, {
          instance_name: this.instanceName
        });
        if (data.success) {
          this.form.qr_api_instance = data.instance_name;
          this.form.qr_api_connection_state = "connecting";
          this.form.qr_api_instance_adopted = false;
          this.form.qr_api_provider = data.provider || "evolution";
          this.form.qr_api_waha_server_key = data.waha_server_key || null;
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
    async linkExisting() {
      this.loading_link = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/link-existing`, {
          instance_name: this.linkInstanceName,
          phone_number: this.linkFullNumber,
          token: this.linkToken
        });
        if (data.success) {
          this.form.qr_api_instance = data.instance_name;
          this.form.qr_api_connection_state = "open";
          this.form.qr_api_instance_adopted = true;
          this.form.qr_api_use_bot_instance = false;
          this.form.qr_api_provider = "evolution";
          this.form.qr_api_waha_server_key = null;
          this.lastState = "open";
          this.linkMode = false;
          this.linkInstanceName = "";
          this.linkLocalNumber = "";
          this.linkToken = "";
          this.$message({ message: data.message, type: "success" });
          await this.checkState();
          this.startPolling(15e3);
        } else {
          this.$message({ message: data.message || "No se pudo vincular la instancia", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al vincular la instancia", type: "error" });
      } finally {
        this.loading_link = false;
      }
    },
    async linkWaya() {
      this.loading_waya = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/link-waya`, {
          url: this.wayaUrl.trim(),
          token: this.wayaToken.trim()
        });
        if (data.success) {
          this.form.qr_api_instance = data.instance_name;
          this.form.qr_api_connection_state = data.state;
          this.form.qr_api_instance_adopted = true;
          this.form.qr_api_use_bot_instance = false;
          this.form.qr_api_provider = data.provider || "waya";
          this.form.qr_api_waha_server_key = null;
          this.form.qr_api_connected_phone = data.connected_phone || null;
          this.form.qr_api_profile_name = null;
          this.lastState = data.state;
          this.wayaMode = false;
          this.wayaUrl = "";
          this.wayaToken = "";
          this.$message({ message: data.message, type: data.connected ? "success" : "warning" });
          await this.checkState();
          this.startPolling(15e3);
        } else {
          this.$message({ message: data.message || "No se pudo conectar", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al conectar con URL y token", type: "error" });
      } finally {
        this.loading_waya = false;
      }
    },
    async refreshQr(attempts = 4) {
      this.loading = true;
      try {
        for (let i = 0; i < attempts; i++) {
          const { data } = await this.$http.get(`/${this.resource}/qr`);
          if (data.success && data.qr) {
            this.qrImage = data.qr;
            return;
          }
          if (i < attempts - 1) {
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
        this.$message({ message: "No se obtuvo QR todavía. Vuelve a intentar en unos segundos.", type: "warning" });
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
    setInstanceAdopted(value) {
      if (this.form.qr_api_use_bot_instance) {
        this.form.evolution_instance_adopted = value;
      } else {
        this.form.qr_api_instance_adopted = value;
      }
    },
    async checkState() {
      try {
        const { data } = await this.$http.get(`/${this.resource}/state`);
        if (!data.success)
          return;
        this.lastState = data.state;
        if (data.connected_phone)
          this.form.qr_api_connected_phone = data.connected_phone;
        if (data.profile_name)
          this.form.qr_api_profile_name = data.profile_name;
        if (data.instance_adopted !== void 0)
          this.setInstanceAdopted(data.instance_adopted);
        this.form.instance_token = data.instance_token || null;
        if (data.provider)
          this.form.qr_api_provider = data.provider;
        this.form.qr_api_waha_server_key = data.waha_server_key || null;
        if (data.connected && this.form.qr_api_connection_state !== "open") {
          this.form.qr_api_connection_state = "open";
          this.reconnecting = false;
          this.qrImage = null;
          this.stopPolling();
          this.startPolling(15e3);
          this.$message({ message: "WhatsApp conectado correctamente", type: "success" });
        } else if (!data.connected && this.form.qr_api_connection_state === "open") {
          this.form.qr_api_connection_state = data.state || "close";
        }
      } catch (e) {
      }
    },
    async checkStateManual() {
      this.loading_check = true;
      try {
        const { data } = await this.$http.get(`/${this.resource}/state`);
        if (data.success) {
          this.lastState = data.state;
          if (data.connected_phone)
            this.form.qr_api_connected_phone = data.connected_phone;
          if (data.profile_name)
            this.form.qr_api_profile_name = data.profile_name;
          if (data.instance_adopted !== void 0)
            this.setInstanceAdopted(data.instance_adopted);
          this.form.instance_token = data.instance_token || null;
          if (data.provider)
            this.form.qr_api_provider = data.provider;
          this.form.qr_api_waha_server_key = data.waha_server_key || null;
          if (this.isExternal) {
            this.form.qr_api_connection_state = data.connected ? "open" : data.state || "close";
          }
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
    async restart() {
      this.loading_restart = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/restart`);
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
    confirmRenew() {
      this.$confirm(
        "Renovar la instancia elimina la actual y crea una nueva con el mismo nombre. Tendrás que escanear el QR. ¿Continuar?",
        "Renovar instancia",
        { confirmButtonText: "Sí, renovar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.renew()).catch(() => {
      });
    },
    async renew() {
      this.loading_renew = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/renew`);
        if (data.success) {
          this.form.qr_api_connection_state = "connecting";
          this.form.qr_api_instance_adopted = false;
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
        this.$message({ message: "Error al renovar", type: "error" });
      } finally {
        this.loading_renew = false;
      }
    },
    // Igual que el éxito de renew(), pero disparado desde el switcher de
    // servidor WAHA — la conexión se movió a otro servidor, hay que
    // volver a escanear el QR.
    onServerSwitched(newServerKey) {
      this.form.qr_api_waha_server_key = newServerKey;
      this.form.qr_api_connection_state = "connecting";
      this.form.qr_api_instance_adopted = false;
      this.form.qr_api_connected_phone = null;
      this.form.qr_api_profile_name = null;
      this.qrImage = null;
      this.lastState = "connecting";
      this.reconnecting = true;
      this.$nextTick(() => {
        this.refreshQr();
        this.startPolling();
      });
    },
    confirmDisconnect() {
      const message = this.instanceAdopted ? `Esto desvinculará QrApi de esta instancia, pero seguirá conectada en ${this.adoptedOrigin}. ¿Continuar?` : "Esto desconectará el WhatsApp actual y eliminará la instancia. Tendrás que escanear un nuevo QR. ¿Continuar?";
      const title = this.instanceAdopted ? "Desvincular" : "Conectar nuevo número";
      this.$confirm(
        message,
        title,
        { confirmButtonText: this.instanceAdopted ? "Sí, desvincular" : "Sí, desconectar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.disconnect()).catch(() => {
      });
    },
    async disconnect() {
      this.loading_disconnect = true;
      try {
        const { data } = await this.$http.post(`/${this.resource}/disconnect`);
        if (data.success) {
          this.form.qr_api_instance = null;
          this.form.qr_api_instance_adopted = false;
          this.form.qr_api_connection_state = "disconnected";
          this.form.qr_api_connected_phone = null;
          this.form.qr_api_profile_name = null;
          this.form.qr_api_provider = "evolution";
          this.form.qr_api_waha_server_key = null;
          this.instanceName = "";
          this.qrImage = null;
          this.lastState = null;
          this.linkMode = false;
          this.linkInstanceName = "";
          this.linkLocalNumber = "";
          this.linkToken = "";
          this.wayaMode = false;
          this.wayaUrl = "";
          this.wayaToken = "";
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
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card card-config" }, [_vm._m(0), _c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Cuando QR Api está activo, los comprobantes (boletas/facturas) se envían como PDF al cliente vía WhatsApp después de emitir. Es independiente del bot conversacional. ")]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label me-3" }, [_vm._v("Habilitar QR Api")]), _c("el-switch", { attrs: { "active-text": "Sí", "inactive-text": "No" }, on: { "change": _vm.updateEnable }, model: { value: _vm.form.qr_api_enable_ws, callback: function($$v) {
    _vm.$set(_vm.form, "qr_api_enable_ws", $$v);
  }, expression: "form.qr_api_enable_ws" } })], 1), _vm.form.qr_api_enable_ws ? _c("div", [_c("hr"), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label me-3 d-block mb-2" }, [_vm._v("Mensajes de WhatsApp — ciclo actual")]), _vm.form.whatsapp_messages_unlimited ? _c("div", { staticClass: "whatsapp-usage-text" }, [_vm._m(1), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Mensajes ilimitados en tu plan")])]) : _c("div", { staticClass: "whatsapp-gauge-wrap" }, [_c("div", { staticClass: "whatsapp-gauge" }, [_c("svg", { attrs: { "width": "84", "height": "84", "viewBox": "0 0 36 36" } }, [_c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": "#eef0f2", "stroke-width": "3.5" } }), _c("circle", { attrs: { "cx": "18", "cy": "18", "r": "15.9155", "fill": "none", "stroke": _vm.whatsappUsageColor, "stroke-width": "3.5", "stroke-linecap": "round", "stroke-dasharray": `${_vm.whatsappUsagePct} ${100 - _vm.whatsappUsagePct}`, "transform": "rotate(-90 18 18)" } })])]), _c("div", { staticClass: "whatsapp-usage-text" }, [_c("span", { staticClass: "whatsapp-usage-main", style: { color: _vm.whatsappUsageColor } }, [_vm._v(" " + _vm._s(_vm.form.whatsapp_messages_used) + " / " + _vm._s(_vm.form.whatsapp_messages_limit) + " ")]), _c("small", { staticClass: "text-muted d-block" }, [_vm._v("mensajes enviados este ciclo")])])])]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label me-3" }, [_vm._v("Formato del PDF enviado")]), _c("el-radio-group", { staticClass: "pdf-format-group", on: { "change": _vm.updateEnable }, model: { value: _vm.form.qr_api_pdf_format, callback: function($$v) {
    _vm.$set(_vm.form, "qr_api_pdf_format", $$v);
  }, expression: "form.qr_api_pdf_format" } }, [_c("el-radio-button", { attrs: { "label": "ticket" } }, [_vm._v("Ticket")]), _c("el-radio-button", { attrs: { "label": "a4" } }, [_vm._v("A4")])], 1)], 1), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label me-3" }, [_vm._v("Usar el mismo número del bot")]), _c("el-switch", { attrs: { "value": _vm.form.qr_api_use_bot_instance, "active-text": "Sí", "inactive-text": "No" }, on: { "change": _vm.onToggleUseBot } }), _vm.form.qr_api_use_bot_instance ? _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Se usará la instancia "), _c("strong", [_vm._v(_vm._s(_vm.form.evolution_instance || "(bot no conectado)"))]), _vm._v(" del bot. Asegúrate de conectar el bot primero desde su sección. ")]) : _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Conecta un número distinto al del bot escaneando un nuevo QR más abajo. ")])], 1), !_vm.form.qr_api_use_bot_instance ? _c("div", [_vm.step === "input" ? _c("div", [_c("p", { staticClass: "text-muted" }, [_vm._v(" Conecta un WhatsApp escaneando un código QR. Asigna un nombre único para esta instancia. ")]), _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la instancia")]), _c("el-input", { attrs: { "placeholder": "ej. pro8-qrapi, miempresa-pdf" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.startConnection.apply(null, arguments);
  } }, model: { value: _vm.instanceName, callback: function($$v) {
    _vm.instanceName = $$v;
  }, expression: "instanceName" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("3 a 40 caracteres. Sin espacios ni símbolos especiales.")])], 1), _c("div", { staticClass: "text-end" }, [_c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.loading, "disabled": !_vm.canStart }, on: { "click": _vm.startConnection } }, [_vm._v(" Conectar ")])], 1), _c("hr"), !_vm.linkMode && !_vm.wayaMode ? _c("div", { staticClass: "text-center link-options" }, [_c("el-button", { attrs: { "type": "text", "size": "small" }, on: { "click": function($event) {
    _vm.wayaMode = true;
  } } }, [_vm._v(" ¿Tu WhatsApp ya está conectado en Waya o en un panel de QR Api? Conéctalo con URL y token ")]), _c("br"), _c("el-button", { attrs: { "type": "text", "size": "small" }, on: { "click": function($event) {
    _vm.linkMode = true;
  } } }, [_vm._v(" ¿Ya tienes un canal conectado en ChatBuho? Vincúlalo aquí ")])], 1) : _vm.wayaMode ? _c("div", [_c("p", { staticClass: "text-muted small mb-1" }, [_vm._v(" Usa un número que ya está conectado, sin volver a escanear el QR. ")]), _vm._m(2), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("URL")]), _c("el-input", { attrs: { "placeholder": "URL del canal de Waya o dirección de tu panel de QR Api" }, model: { value: _vm.wayaUrl, callback: function($$v) {
    _vm.wayaUrl = $$v;
  }, expression: "wayaUrl" } })], 1), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token")]), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.wayaToken, callback: function($$v) {
    _vm.wayaToken = $$v;
  }, expression: "wayaToken" } }), _c("small", { staticClass: "text-muted" }, [_vm._v(" En Waya, el token pertenece a tu usuario: si lo regeneras ahí, vuelve a vincular la bandeja. ")])], 1)]), _c("div", { staticClass: "form-actions text-end mt-3" }, [_c("el-button", { staticClass: "second-buton me-2", attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.wayaMode = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading_waya, "disabled": !_vm.canLinkWaya }, on: { "click": _vm.linkWaya } }, [_vm._v(" Conectar ")])], 1)]) : _c("div", [_c("p", { staticClass: "text-muted small" }, [_vm._v(" Vincula un canal que ya está conectado y escaneado en ChatBuho, sin volver a escanear el QR. ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de canal/instancia")]), _c("el-input", { attrs: { "placeholder": "ej. 51987654321" }, model: { value: _vm.linkInstanceName, callback: function($$v) {
    _vm.linkInstanceName = $$v;
  }, expression: "linkInstanceName" } })], 1), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de WhatsApp conectado a ese canal")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-select", { staticClass: "phone-country-select", model: { value: _vm.linkCountryCode, callback: function($$v) {
    _vm.linkCountryCode = $$v;
  }, expression: "linkCountryCode" } }, _vm._l(_vm.countryCodes, function(c) {
    return _c("el-option", { key: c.code, attrs: { "value": c.code, "label": `${c.flag} +${c.code}` } });
  }), 1), _c("el-input", { attrs: { "placeholder": "987654321" }, on: { "input": function($event) {
    _vm.linkLocalNumber = _vm.linkLocalNumber.replace(/\D/g, "");
  } }, model: { value: _vm.linkLocalNumber, callback: function($$v) {
    _vm.linkLocalNumber = $$v;
  }, expression: "linkLocalNumber" } })], 1)]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de la instancia")]), _c("el-input", { attrs: { "placeholder": "ej. 26459C33-29BF-43F4-AE55-E02B23B74483", "show-password": "" }, model: { value: _vm.linkToken, callback: function($$v) {
    _vm.linkToken = $$v;
  }, expression: "linkToken" } }), _c("small", { staticClass: "text-muted" }, [_vm._v(" Cópialo desde el Evolution Manager de esa instancia (no es el número, es el código que aparece oculto debajo del nombre del canal). Es necesario para confirmar que administras esa instancia. ")])], 1)]), _c("div", { staticClass: "form-actions text-end mt-3" }, [_c("el-button", { staticClass: "second-buton me-2", attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.linkMode = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading_link, "disabled": !_vm.canLink }, on: { "click": _vm.linkExisting } }, [_vm._v(" Conectar con ChatBuho ")])], 1)])]) : _vm.step === "disconnected" ? _c("div", [_vm.isExternal ? _c("el-alert", { staticClass: "mb-3", attrs: { "type": "warning", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("WhatsApp desconectado en " + _vm._s(_vm.externalName))]), _vm.form.qr_api_provider === "qrpanel" ? [_vm._v(" El número de "), _c("strong", [_vm._v(_vm._s(_vm.form.qr_api_instance))]), _vm._v(" sigue vinculado, pero figura en estado "), _c("code", [_vm._v(_vm._s(_vm.lastState || "desconocido"))]), _vm._v(". Reconéctalo desde el panel: aquí se actualizará solo. ")] : [_vm._v(" La bandeja "), _c("strong", [_vm._v(_vm._s(_vm.form.qr_api_instance))]), _vm._v(" sigue vinculada, pero su WhatsApp figura en estado "), _c("code", [_vm._v(_vm._s(_vm.lastState || "desconocido"))]), _vm._v(". Reconecta el número desde Waya: aquí se actualizará solo. ")]], 2) : _c("el-alert", { staticClass: "mb-3", attrs: { "type": "warning", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("Instancia desconectada de WhatsApp")]), _vm._v(" Tu instancia "), _c("strong", [_vm._v(_vm._s(_vm.form.qr_api_instance))]), _vm._v(" está en estado "), _c("code", [_vm._v(_vm._s(_vm.lastState || "desconocido"))]), _vm._v(". ")]), _c("div", { staticClass: "qr-action-row" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), !_vm.isExternal ? _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading, "icon": "el-icon-link" }, on: { "click": _vm.startReconnect } }, [_vm._v(" Reconectar instancia ")]) : _vm._e(), !_vm.instanceAdopted ? _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]) : _vm._e(), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" " + _vm._s(_vm.instanceAdopted ? "Desvincular" : "Conectar nuevo número") + " ")])], 1), _vm.showWahaSwitcher ? _c("waha-server-switcher", { attrs: { "provider": _vm.form.qr_api_provider, "current-server-key": _vm.form.qr_api_waha_server_key, "renew-url": "/qrapi/renew" }, on: { "switched": _vm.onServerSwitched } }) : _vm._e()], 1) : _vm.step === "qr" ? _c("div", { staticClass: "text-center" }, [_vm._m(3), _vm.qrImage ? _c("div", { staticClass: "my-3" }, [_c("img", { staticStyle: { "max-width": "320px", "border": "1px solid #eee", "padding": "8px", "background": "white" }, attrs: { "src": _vm.qrImage, "alt": "QR de WhatsApp" } })]) : _c("div", { staticClass: "my-3 py-4 text-muted" }, [_vm._v("Generando código QR…")]), _c("p", { staticClass: "text-muted small" }, [_vm._v(" Esperando escaneo… "), _vm.lastState ? _c("span", [_vm._v("(" + _vm._s(_vm.lastState) + ")")]) : _vm._e()]), _c("div", [_c("el-button", { staticClass: "me-2", on: { "click": _vm.cancelReconnect } }, [_vm._v("Volver")]), _c("el-button", { attrs: { "loading": _vm.loading, "icon": "el-icon-refresh" }, on: { "click": _vm.refreshQr } }, [_vm._v(" Refrescar QR ")])], 1)]) : _vm.step === "connected" ? _c("div", [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "success", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("WhatsApp conectado correctamente")])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6 mb-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.connectionLabel))]), _c("div", [_vm._v(" " + _vm._s(_vm.form.qr_api_instance || "—") + " "), _c("el-tag", { staticClass: "ms-1", attrs: { "size": "mini", "type": _vm.providerTag.type } }, [_vm._v(" " + _vm._s(_vm.providerTag.label) + " ")])], 1)]), _c("div", { staticClass: "col-md-6 mb-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("Estado")]), _c("div", [_c("el-tag", { attrs: { "type": _vm.lastState === "open" ? "success" : "warning", "size": "medium" } }, [_vm._v(" " + _vm._s(_vm.lastState || "desconocido") + " ")])], 1)]), _vm.form.qr_api_provider === "waya" && _vm.form.qr_api_connected_phone ? _c("div", { staticClass: "col-md-12 mb-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("Número conectado en Waya")]), _c("div", [_vm._v(" +" + _vm._s(_vm.form.qr_api_connected_phone) + " "), _vm.form.qr_api_profile_name ? _c("span", { staticClass: "text-muted" }, [_vm._v("· " + _vm._s(_vm.form.qr_api_profile_name))]) : _vm._e()])]) : _vm._e(), _vm.form.instance_token ? _c("div", { staticClass: "col-md-12 mt-2" }, [_c("small", { staticClass: "text-muted d-block mb-1" }, [_vm._v(" Token de la instancia — cópialo si quieres vincular esta misma instancia desde ChatBuho. ")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-input", { attrs: { "value": _vm.form.instance_token, "type": _vm.tokenVisible ? "text" : "password", "readonly": "" } }, [_c("template", { slot: "suffix" }, [_c("i", { staticClass: "el-icon-view", staticStyle: { "cursor": "pointer", "padding": "0 8px" }, on: { "click": function($event) {
    _vm.tokenVisible = !_vm.tokenVisible;
  } } })])], 2), _c("el-button", { attrs: { "icon": "el-icon-document-copy" }, on: { "click": function($event) {
    return _vm.copyToken(_vm.form.instance_token);
  } } })], 1)]) : _vm._e()]), _c("div", { staticClass: "qr-action-row mt-3" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), !_vm.isExternal ? _c("el-button", { attrs: { "size": "small", "loading": _vm.loading_restart, "icon": "el-icon-refresh" }, on: { "click": _vm.restart } }, [_vm._v(" Reiniciar conexión ")]) : _vm._e(), !_vm.instanceAdopted ? _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]) : _vm._e(), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" " + _vm._s(_vm.instanceAdopted ? "Desvincular" : "Conectar nuevo número") + " ")])], 1), _vm.showWahaSwitcher ? _c("waha-server-switcher", { attrs: { "provider": _vm.form.qr_api_provider, "current-server-key": _vm.form.qr_api_waha_server_key, "renew-url": "/qrapi/renew" }, on: { "switched": _vm.onServerSwitched } }) : _vm._e()], 1) : _vm._e()]) : _vm._e()]) : _vm._e()])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Envío de mensajes a través de QR Api")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticClass: "whatsapp-usage-main text-success" }, [_c("i", { staticClass: "fas fa-infinity" })]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ul", { staticClass: "text-muted small ps-3" }, [_c("li", [_c("strong", [_vm._v("Waya:")]), _vm._v(" en Ajustes → Bandejas abre tu bandeja de WhatsApp y, en la pestaña "), _c("strong", [_vm._v("Documentación")]), _vm._v(", copia la "), _c("strong", [_vm._v("URL del canal")]), _vm._v(" y tu "), _c("strong", [_vm._v("token de acceso")]), _vm._v(". ")]), _c("li", [_c("strong", [_vm._v("Panel de QR Api:")]), _vm._v(" la URL es la dirección de tu panel. Para el token, en el panel haz clic en el número y copia el de la pestaña "), _c("strong", [_vm._v("API Key")]), _vm._v(". ")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("p", { staticClass: "text-muted" }, [_vm._v(" Escanea el código QR desde WhatsApp en tu teléfono: "), _c("strong", [_vm._v("Configuración → Dispositivos vinculados → Vincular un dispositivo")]), _vm._v(". ")]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "f69bdea1",
  null,
  null
);
const ConfigurationQrApi = __component__.exports;
export {
  ConfigurationQrApi as default
};
