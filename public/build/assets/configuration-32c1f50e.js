import { W as WahaServerSwitcher } from "./WahaServerSwitcher-09ab25a0.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const configuration_vue_vue_type_style_index_0_scoped_082b1a4a_lang = "";
const POLL_INTERVAL_MS = 5e3;
const _sfc_main = {
  components: { WahaServerSwitcher },
  props: ["configuration"],
  data() {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
    return {
      activeName: "qr_api",
      form: {
        evolution_instance: ((_a = this.configuration) == null ? void 0 : _a.evolution_instance) || null,
        evolution_connection_state: ((_b = this.configuration) == null ? void 0 : _b.evolution_connection_state) || "disconnected",
        connected_phone: ((_c = this.configuration) == null ? void 0 : _c.evolution_connected_phone) || null,
        profile_name: ((_d = this.configuration) == null ? void 0 : _d.evolution_profile_name) || null,
        whatsapp_bot_enabled: ((_e = this.configuration) == null ? void 0 : _e.whatsapp_bot_enabled) ?? true,
        instance_adopted: ((_f = this.configuration) == null ? void 0 : _f.evolution_instance_adopted) || false,
        instance_token: ((_g = this.configuration) == null ? void 0 : _g.evolution_instance_token) || null,
        evolution_use_qr_api_instance: ((_h = this.configuration) == null ? void 0 : _h.evolution_use_qr_api_instance) || false,
        qr_api_instance: ((_i = this.configuration) == null ? void 0 : _i.qr_api_instance) || null,
        qr_api_provider: ((_j = this.configuration) == null ? void 0 : _j.qr_api_provider) || "evolution",
        qr_api_instance_adopted: ((_k = this.configuration) == null ? void 0 : _k.qr_api_instance_adopted) || false,
        qr_api_connected_phone: ((_l = this.configuration) == null ? void 0 : _l.qr_api_connected_phone) || null,
        qr_api_profile_name: ((_m = this.configuration) == null ? void 0 : _m.qr_api_profile_name) || null,
        provider: ((_n = this.configuration) == null ? void 0 : _n.evolution_provider) || "evolution",
        waha_server_key: ((_o = this.configuration) == null ? void 0 : _o.evolution_waha_server_key) || null
      },
      instanceName: "",
      qrImage: null,
      reconnecting: false,
      lastState: ((_p = this.configuration) == null ? void 0 : _p.evolution_connection_state) || null,
      loading: false,
      loading_restart: false,
      loading_disconnect: false,
      loading_check: false,
      loading_renew: false,
      loading_link: false,
      tokenVisible: false,
      linkMode: false,
      linkInstanceName: "",
      linkCountryCode: "51",
      linkLocalNumber: "",
      linkToken: "",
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
      if (!this.form.evolution_instance)
        return "input";
      if (this.form.evolution_connection_state === "open")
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
    connectedPhoneFormatted() {
      const p = this.form.connected_phone;
      return p ? `+${p}` : "—";
    },
    // Una conexión de QR Api por URL + token (Waya o panel de QR Api) es solo
    // de salida: el bot no puede tomarla prestada porque por ahí no le llegan
    // mensajes.
    qrApiExternal() {
      return ["waya", "qrpanel"].includes(this.form.qr_api_provider);
    },
    // La salvaguarda de "cambiar de servidor" solo aplica a una conexión
    // propia del bot en WAHA — si el bot toma prestada la instancia de
    // QR Api, el switcher correspondiente vive en esa otra pestaña.
    showWahaSwitcher() {
      return !this.form.evolution_use_qr_api_instance && this.form.provider === "waha" && (this.step === "connected" || this.step === "disconnected");
    }
  },
  watch: {
    activeName(newVal) {
      if (newVal === "first")
        this.refreshQrApiInfo();
    }
  },
  mounted() {
    this.refreshQrApiInfo();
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
    openBotManual() {
      this.$eventHub.$emit("openHelpDrawer", "whatsapp-bot/manual");
    },
    async copyToken(token) {
      try {
        await navigator.clipboard.writeText(token);
        this.$message({ message: "Token copiado", type: "success" });
      } catch (e) {
        this.$message({ message: "No se pudo copiar el token", type: "error" });
      }
    },
    // El widget de QR Api es un componente hermano independiente — si se
    // conecta/desconecta ahí después de cargar esta página, este formulario
    // se queda con el dato viejo. Se refresca al montar para no mostrar
    // "QR Api no conectado" estando conectado.
    async refreshQrApiInfo() {
      try {
        const { data } = await this.$http.get("/qrapi/configuration");
        this.form.qr_api_instance = data.qr_api_instance || null;
        this.form.qr_api_provider = data.qr_api_provider || "evolution";
        this.form.evolution_use_qr_api_instance = !!data.evolution_use_qr_api_instance;
        this.form.qr_api_instance_adopted = !!data.qr_api_instance_adopted;
        this.form.qr_api_connected_phone = data.qr_api_connected_phone || null;
        this.form.qr_api_profile_name = data.qr_api_profile_name || null;
      } catch (e) {
      }
    },
    async onToggleBotEnabled(value) {
      try {
        const { data } = await this.$http.post("/whatsapp-bot/toggle-enabled", { enabled: value });
        this.form.whatsapp_bot_enabled = data.enabled;
        this.$message({ message: data.message, type: data.enabled ? "success" : "warning" });
      } catch (e) {
        this.form.whatsapp_bot_enabled = !value;
        this.$message({ message: "No se pudo cambiar el estado del bot", type: "error" });
      }
    },
    async onToggleUseQrApi(value) {
      if (value && this.form.evolution_instance) {
        const message = this.form.instance_adopted ? `Tu número actual (${this.form.evolution_instance}) se desvinculará del bot, pero seguirá conectado en ChatBuho (no se elimina en Evolution). ¿Continuar?` : `Tu número actual (${this.form.evolution_instance}) se desconectará y se eliminará. Si quieres volver a usarlo, tendrás que escanear un QR nuevo. ¿Continuar?`;
        try {
          await this.$confirm(
            message,
            "Usar el número de QR Api",
            { confirmButtonText: "Sí, continuar", cancelButtonText: "Cancelar", type: "warning" }
          );
        } catch {
          return;
        }
      }
      if (value && !this.form.qr_api_instance) {
        this.$message({
          message: "QR Api no tiene un número conectado. Conéctalo primero desde su sección.",
          type: "warning"
        });
      }
      try {
        const { data } = await this.$http.post("/whatsapp-bot/toggle-use-qr-api-instance", { enabled: value });
        if (!data.success) {
          this.$message({ message: data.message || "No se pudo guardar", type: "error" });
          return;
        }
        this.$message({ message: data.message || "Configuración actualizada", type: "success" });
      } catch (e) {
        this.$message({ message: "Error al guardar", type: "error" });
        return;
      }
      this.form.evolution_use_qr_api_instance = value;
      if (value) {
        this.form.evolution_instance = null;
        this.form.instance_adopted = false;
        this.form.connected_phone = null;
        this.form.profile_name = null;
        this.form.evolution_connection_state = "disconnected";
        this.lastState = null;
        this.qrImage = null;
        this.stopPolling();
      }
    },
    async startConnection() {
      this.loading = true;
      try {
        const { data } = await this.$http.post("/whatsapp-bot/connect", {
          instance_name: this.instanceName
        });
        if (data.success) {
          this.form.evolution_instance = data.instance_name;
          this.form.evolution_connection_state = "connecting";
          this.form.instance_adopted = false;
          this.form.provider = data.provider || "evolution";
          this.form.waha_server_key = data.waha_server_key || null;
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
        const { data } = await this.$http.post("/whatsapp-bot/link-existing", {
          instance_name: this.linkInstanceName,
          phone_number: this.linkFullNumber,
          token: this.linkToken
        });
        if (data.success) {
          this.form.evolution_instance = data.instance_name;
          this.form.evolution_connection_state = "open";
          this.form.instance_adopted = true;
          this.form.provider = "evolution";
          this.form.waha_server_key = null;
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
    async refreshQr(attempts = 4) {
      this.loading = true;
      try {
        for (let i = 0; i < attempts; i++) {
          const { data } = await this.$http.get("/whatsapp-bot/qr");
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
        const { data } = await this.$http.get("/whatsapp-bot/state");
        if (!data.success)
          return;
        this.lastState = data.state;
        if (data.connected_phone)
          this.form.connected_phone = data.connected_phone;
        if (data.profile_name)
          this.form.profile_name = data.profile_name;
        if (data.instance_adopted !== void 0)
          this.form.instance_adopted = data.instance_adopted;
        this.form.instance_token = data.instance_token || null;
        if (data.provider)
          this.form.provider = data.provider;
        this.form.waha_server_key = data.waha_server_key || null;
        if (data.connected && this.form.evolution_connection_state !== "open") {
          this.form.evolution_connection_state = "open";
          this.reconnecting = false;
          this.qrImage = null;
          this.stopPolling();
          this.startPolling(15e3);
          this.$message({ message: "WhatsApp conectado correctamente", type: "success" });
        } else if (!data.connected && this.form.evolution_connection_state === "open") {
          this.form.evolution_connection_state = data.state || "close";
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
        const { data } = await this.$http.get("/whatsapp-bot/state");
        if (data.success) {
          this.lastState = data.state;
          if (data.connected_phone)
            this.form.connected_phone = data.connected_phone;
          if (data.profile_name)
            this.form.profile_name = data.profile_name;
          if (data.instance_adopted !== void 0)
            this.form.instance_adopted = data.instance_adopted;
          this.form.instance_token = data.instance_token || null;
          if (data.provider)
            this.form.provider = data.provider;
          this.form.waha_server_key = data.waha_server_key || null;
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
        "Renovar la instancia elimina la actual y crea una nueva con el mismo nombre y configuración. Tendrás que volver a escanear el QR. ¿Continuar?",
        "Renovar instancia",
        { confirmButtonText: "Sí, renovar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.renew()).catch(() => {
      });
    },
    async renew() {
      this.loading_renew = true;
      try {
        const { data } = await this.$http.post("/whatsapp-bot/renew");
        if (data.success) {
          this.form.evolution_connection_state = "connecting";
          this.form.connected_phone = null;
          this.form.profile_name = null;
          this.form.instance_adopted = false;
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
    // Igual que el éxito de renew(), pero disparado desde el switcher de
    // servidor WAHA — la conexión se movió a otro servidor, hay que
    // volver a escanear el QR.
    onServerSwitched(newServerKey) {
      this.form.waha_server_key = newServerKey;
      this.form.evolution_connection_state = "connecting";
      this.form.connected_phone = null;
      this.form.profile_name = null;
      this.form.instance_adopted = false;
      this.qrImage = null;
      this.lastState = "connecting";
      this.reconnecting = true;
      this.$nextTick(() => {
        this.refreshQr();
        this.startPolling();
      });
    },
    async restart() {
      this.loading_restart = true;
      try {
        const { data } = await this.$http.post("/whatsapp-bot/restart");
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
      const message = this.form.instance_adopted ? "Esto desvinculará el bot de esta instancia, pero seguirá conectada en ChatBuho (no se elimina en Evolution). ¿Continuar?" : "Esto desconectará el WhatsApp actual y eliminará la instancia en Evolution. Tendrás que escanear un nuevo QR para reconectar. ¿Continuar?";
      const title = this.form.instance_adopted ? "Desvincular" : "Conectar nuevo número";
      this.$confirm(
        message,
        title,
        { confirmButtonText: this.form.instance_adopted ? "Sí, desvincular" : "Sí, desconectar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.disconnect()).catch(() => {
      });
    },
    async disconnect() {
      this.loading_disconnect = true;
      try {
        const { data } = await this.$http.post("/whatsapp-bot/disconnect");
        if (data.success) {
          this.form.evolution_instance = null;
          this.form.evolution_connection_state = "disconnected";
          this.form.connected_phone = null;
          this.form.profile_name = null;
          this.form.instance_adopted = false;
          this.form.provider = "evolution";
          this.form.waha_server_key = null;
          this.instanceName = "";
          this.qrImage = null;
          this.lastState = null;
          this.linkMode = false;
          this.linkInstanceName = "";
          this.linkLocalNumber = "";
          this.linkToken = "";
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
  return _c("div", [_vm._m(0), _c("div", { staticClass: "card card-dashboard border tab-content-default row-new row-mx-0" }, [_c("div", { staticClass: "card-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "qr_api" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Envío de comprobantes")])]), _c("div", { staticClass: "mt-3" }, [_c("tenant-qr-api")], 1)]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Bot conversacional")])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "d-flex align-items-center" }, [_c("label", { staticClass: "control-label me-3 mb-0" }, [_vm._v("Bot activo")]), _c("el-switch", { attrs: { "active-text": "Sí", "inactive-text": "No" }, on: { "change": _vm.onToggleBotEnabled }, model: { value: _vm.form.whatsapp_bot_enabled, callback: function($$v) {
    _vm.$set(_vm.form, "whatsapp_bot_enabled", $$v);
  }, expression: "form.whatsapp_bot_enabled" } })], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" Cuando está desactivado, el bot deja de procesar mensajes entrantes. La instancia de WhatsApp sigue conectada y el envío de comprobantes no se ve afectado. ")])])]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("label", { staticClass: "control-label me-3" }, [_vm._v("Usar el mismo número de QR Api")]), _c("el-switch", { attrs: { "value": _vm.form.evolution_use_qr_api_instance, "disabled": _vm.qrApiExternal, "active-text": "Sí", "inactive-text": "No" }, on: { "change": _vm.onToggleUseQrApi } }), _vm.qrApiExternal ? _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" QR Api está conectado a través de " + _vm._s(_vm.form.qr_api_provider === "qrpanel" ? "el panel de QR Api" : "Waya") + ", que solo permite enviar. El bot necesita su propio número para recibir mensajes: conéctalo más abajo. ")]) : _vm.form.evolution_use_qr_api_instance ? _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Se usará la instancia "), _c("strong", [_vm._v(_vm._s(_vm.form.qr_api_instance || "(QR Api no conectado)"))]), _vm._v(' de QR Api. Asegúrate de conectarlo primero desde la pestaña "Envío de comprobantes". ')]) : _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v(" Conecta un número distinto al de QR Api escaneando un nuevo QR más abajo. ")])], 1)]), _c("hr"), !_vm.form.evolution_use_qr_api_instance ? [_vm.step === "input" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Conecta tu WhatsApp escaneando un código QR. Asigna un nombre único para esta instancia (puedes usar letras, números, guiones y guión bajo). ")])]), _c("div", { staticClass: "col-md-6 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de la instancia")]), _c("div", { staticClass: "form-group" }, [_c("el-input", { attrs: { "placeholder": "ej. pro8-bot, miempresa-wa" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.startConnection.apply(null, arguments);
  } }, model: { value: _vm.instanceName, callback: function($$v) {
    _vm.instanceName = $$v;
  }, expression: "instanceName" } }), _c("small", { staticClass: "text-muted" }, [_vm._v("3 a 40 caracteres. Sin espacios ni símbolos especiales.")])], 1)]), _c("div", { staticClass: "col-md-12 mt-3 text-end" }, [_c("el-button", { staticClass: "btn-primary", attrs: { "loading": _vm.loading, "disabled": !_vm.canStart }, on: { "click": _vm.startConnection } }, [_vm._v(" Conectar ")])], 1), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("hr"), !_vm.linkMode ? _c("div", { staticClass: "text-center" }, [_c("el-button", { attrs: { "type": "text", "size": "small" }, on: { "click": function($event) {
    _vm.linkMode = true;
  } } }, [_vm._v(" ¿Ya tienes un canal conectado en ChatBuho? Vincúlalo aquí ")])], 1) : _c("div", [_c("p", { staticClass: "text-muted small" }, [_vm._v(" Vincula un canal que ya está conectado y escaneado en ChatBuho, sin volver a escanear el QR. ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre de canal/instancia")]), _c("el-input", { attrs: { "placeholder": "ej. 51987654321" }, model: { value: _vm.linkInstanceName, callback: function($$v) {
    _vm.linkInstanceName = $$v;
  }, expression: "linkInstanceName" } })], 1), _c("div", { staticClass: "col-md-12 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Número de WhatsApp conectado a ese canal")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-select", { staticClass: "phone-country-select", model: { value: _vm.linkCountryCode, callback: function($$v) {
    _vm.linkCountryCode = $$v;
  }, expression: "linkCountryCode" } }, _vm._l(_vm.countryCodes, function(c) {
    return _c("el-option", { key: c.code, attrs: { "value": c.code, "label": `${c.flag} +${c.code}` } });
  }), 1), _c("el-input", { attrs: { "placeholder": "987654321" }, on: { "input": function($event) {
    _vm.linkLocalNumber = _vm.linkLocalNumber.replace(/\D/g, "");
  } }, model: { value: _vm.linkLocalNumber, callback: function($$v) {
    _vm.linkLocalNumber = $$v;
  }, expression: "linkLocalNumber" } })], 1)]), _c("div", { staticClass: "col-md-12 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de la instancia")]), _c("el-input", { attrs: { "placeholder": "ej. 26459C33-29BF-43F4-AE55-E02B23B74483", "show-password": "" }, model: { value: _vm.linkToken, callback: function($$v) {
    _vm.linkToken = $$v;
  }, expression: "linkToken" } }), _c("small", { staticClass: "text-muted" }, [_vm._v(" Cópialo desde el Evolution Manager de esa instancia (no es el número, es el código que aparece oculto debajo del nombre del canal). Es necesario para confirmar que administras esa instancia. ")])], 1)]), _c("div", { staticClass: "form-actions text-end mt-3" }, [_c("el-button", { staticClass: "second-buton me-2", attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.linkMode = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading_link, "disabled": !_vm.canLink }, on: { "click": _vm.linkExisting } }, [_vm._v(" Conectar con ChatBuho ")])], 1)])])]) : _vm.step === "disconnected" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "warning", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("Instancia desconectada de WhatsApp")]), _vm._v(" Tu instancia "), _c("strong", [_vm._v(_vm._s(_vm.form.evolution_instance))]), _vm._v(" está en estado "), _c("code", [_vm._v(_vm._s(_vm.lastState || "desconocido"))]), _vm._v(". Vuelve a escanear el QR para reconectar, o renueva la instancia si reconectar no funciona. ")])], 1), _c("div", { staticClass: "col-md-12 mt-2" }, [_c("div", { staticClass: "bot-action-row" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.loading, "icon": "el-icon-link" }, on: { "click": _vm.startReconnect } }, [_vm._v(" Reconectar instancia ")]), !_vm.form.instance_adopted ? _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]) : _vm._e(), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" " + _vm._s(_vm.form.instance_adopted ? "Desvincular" : "Conectar nuevo número") + " ")])], 1)]), _vm.showWahaSwitcher ? _c("div", { staticClass: "col-md-12" }, [_c("waha-server-switcher", { attrs: { "provider": _vm.form.provider, "current-server-key": _vm.form.waha_server_key, "renew-url": "/whatsapp-bot/renew" }, on: { "switched": _vm.onServerSwitched } })], 1) : _vm._e()]) : _vm.step === "qr" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3 text-center" }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Escanea el código QR desde WhatsApp en tu teléfono: "), _c("strong", [_vm._v("Configuración → Dispositivos vinculados → Vincular un dispositivo")]), _vm._v(". ")]), _vm.qrImage ? _c("div", { staticClass: "my-3" }, [_c("img", { staticStyle: { "max-width": "320px", "border": "1px solid #eee", "padding": "8px", "background": "white" }, attrs: { "src": _vm.qrImage, "alt": "QR de WhatsApp" } })]) : _c("div", { staticClass: "my-3 py-5 text-muted" }, [_vm._v(" Generando código QR… ")]), _c("p", { staticClass: "text-muted small" }, [_vm._v(" Esperando escaneo… "), _vm.lastState ? _c("span", [_vm._v("(" + _vm._s(_vm.lastState) + ")")]) : _vm._e()])]), _c("div", { staticClass: "col-md-12 mt-2 text-center" }, [_c("el-button", { staticClass: "me-2", on: { "click": _vm.cancelReconnect } }, [_vm._v("Volver")]), _c("el-button", { attrs: { "loading": _vm.loading, "icon": "el-icon-refresh" }, on: { "click": _vm.refreshQr } }, [_vm._v(" Refrescar QR ")])], 1)]) : _vm.step === "connected" ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-12 mt-3" }, [_c("el-alert", { staticClass: "mb-3", attrs: { "type": "success", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("WhatsApp conectado correctamente")])])], 1), _c("div", { staticClass: "col-md-6 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Instancia")]), _c("div", { staticClass: "metric-value" }, [_vm._v(" " + _vm._s(_vm.form.evolution_instance || "—") + " "), _c("el-tag", { staticClass: "ms-1", attrs: { "size": "mini", "type": _vm.form.provider === "waha" ? "warning" : "info" } }, [_vm._v(" " + _vm._s(_vm.form.provider === "waha" ? "WAHA" : "Evolution") + " ")])], 1)]), _c("div", { staticClass: "col-md-6 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Estado")]), _c("div", [_c("el-tag", { attrs: { "type": _vm.lastState === "open" ? "success" : "warning", "size": "medium" } }, [_vm._v(" " + _vm._s(_vm.lastState || "desconocido") + " ")])], 1)]), _vm.form.instance_token ? _c("div", { staticClass: "col-md-12 mt-3 form-modern" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Token de la instancia")]), _c("small", { staticClass: "text-muted d-block mb-1" }, [_vm._v(" Cópialo si quieres vincular esta misma instancia desde ChatBuho. ")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-input", { attrs: { "value": _vm.form.instance_token, "type": _vm.tokenVisible ? "text" : "password", "readonly": "" } }, [_c("template", { slot: "suffix" }, [_c("i", { staticClass: "el-icon-view", staticStyle: { "cursor": "pointer", "padding": "0 8px" }, on: { "click": function($event) {
    _vm.tokenVisible = !_vm.tokenVisible;
  } } })])], 2), _c("el-button", { attrs: { "icon": "el-icon-document-copy" }, on: { "click": function($event) {
    return _vm.copyToken(_vm.form.instance_token);
  } } })], 1)]) : _vm._e(), _c("div", { staticClass: "col-md-12 mt-4" }, [_c("p", { staticClass: "text-muted small" }, [_vm._v(" El bot está listo para recibir mensajes. Habilita el bot por usuario desde "), _c("strong", [_vm._v("Usuarios")]), _vm._v(' → editar → tab "Datos personales". ')])]), _c("div", { staticClass: "col-md-12 mt-2" }, [_c("div", { staticClass: "bot-action-row" }, [_c("el-button", { attrs: { "size": "small", "loading": _vm.loading_check, "icon": "el-icon-view" }, on: { "click": _vm.checkStateManual } }, [_vm._v(" Comprobar estado ")]), _c("el-button", { attrs: { "size": "small", "loading": _vm.loading_restart, "icon": "el-icon-refresh" }, on: { "click": _vm.restart } }, [_vm._v(" Reiniciar conexión ")]), !_vm.form.instance_adopted ? _c("el-button", { attrs: { "size": "small", "type": "danger", "plain": "", "loading": _vm.loading_renew, "icon": "el-icon-refresh-right" }, on: { "click": _vm.confirmRenew } }, [_vm._v(" Renovar instancia ")]) : _vm._e(), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.loading_disconnect }, on: { "click": _vm.confirmDisconnect } }, [_vm._v(" " + _vm._s(_vm.form.instance_adopted ? "Desvincular" : "Conectar nuevo número") + " ")])], 1)]), _vm.showWahaSwitcher ? _c("div", { staticClass: "col-md-12" }, [_c("waha-server-switcher", { attrs: { "provider": _vm.form.provider, "current-server-key": _vm.form.waha_server_key, "renew-url": "/whatsapp-bot/renew" }, on: { "switched": _vm.onServerSwitched } })], 1) : _vm._e()]) : _vm._e()] : _vm._e()], 2), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "commands" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_c("h3", { staticClass: "m-0 mt-2" }, [_vm._v("Comandos del bot")])]), _c("div", { staticClass: "mt-3" }, [_c("tenant-whatsapp-bot-commands", { attrs: { "configuration": _vm.configuration } }), _c("div", { staticClass: "mt-4 pt-3 border-top text-end" }, [_c("el-button", { attrs: { "type": "info", "plain": "", "icon": "el-icon-document" }, on: { "click": _vm.openBotManual } }, [_vm._v(" Abrir manual del bot ")])], 1)], 1)])], 1)], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Configuración de WhatsApp")])])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "082b1a4a",
  null,
  null
);
const configuration = __component__.exports;
export {
  configuration as default
};
