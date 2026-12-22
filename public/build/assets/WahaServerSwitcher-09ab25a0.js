import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const WahaServerSwitcher_vue_vue_type_style_index_0_scoped_c65e7cb0_lang = "";
const _sfc_main = {
  props: {
    provider: { type: String, default: "evolution" },
    currentServerKey: { type: String, default: null },
    renewUrl: { type: String, required: true }
  },
  data() {
    return {
      servers: [],
      selectedKey: null,
      loading: false,
      loadingServers: false
    };
  },
  computed: {
    otherServers() {
      return this.servers.filter((s) => s.key !== this.currentServerKey);
    },
    currentServerLabel() {
      const current = this.servers.find((s) => s.key === this.currentServerKey);
      return current ? `${current.name} (${current.engine})` : this.currentServerKey || "—";
    }
  },
  watch: {
    provider(value) {
      if (value === "waha" && !this.servers.length)
        this.fetchServers();
    }
  },
  created() {
    if (this.provider === "waha")
      this.fetchServers();
  },
  methods: {
    async fetchServers() {
      this.loadingServers = true;
      try {
        const { data } = await this.$http.get("/whatsapp-bot/waha-servers");
        this.servers = data || [];
      } catch (e) {
      } finally {
        this.loadingServers = false;
      }
    },
    confirmSwitch() {
      if (!this.selectedKey)
        return;
      this.$confirm(
        "Se moverá la conexión al servidor seleccionado. Tendrás que volver a escanear el QR. ¿Continuar?",
        "Cambiar de servidor",
        { confirmButtonText: "Sí, cambiar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => this.doSwitch()).catch(() => {
      });
    },
    async doSwitch() {
      this.loading = true;
      try {
        const { data } = await this.$http.post(this.renewUrl, { waha_server_key: this.selectedKey });
        if (data.success) {
          this.$message({ message: data.message, type: "success" });
          this.$emit("switched", this.selectedKey);
          this.selectedKey = null;
        } else {
          this.$message({ message: data.message || "No se pudo cambiar de servidor", type: "error" });
        }
      } catch (e) {
        this.$message({ message: "Error al cambiar de servidor", type: "error" });
      } finally {
        this.loading = false;
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.provider === "waha" ? _c("div", { staticClass: "waha-switcher mt-3" }, [_c("el-alert", { staticClass: "mb-2", attrs: { "type": "info", "closable": false } }, [_c("span", { attrs: { "slot": "title" }, slot: "title" }, [_vm._v("Salvaguarda: cambio de servidor WAHA")]), _vm._v(" Esta conexión usa WAHA en el servidor "), _c("strong", [_vm._v(_vm._s(_vm.currentServerLabel))]), _vm._v(". Si ese motor falla, elige otro servidor registrado y vuelve a escanear el QR — la conexión con el bot/comprobantes sigue funcionando igual. ")]), _c("div", { staticClass: "d-flex phone-input-group" }, [_c("el-select", { staticStyle: { "flex": "1" }, attrs: { "placeholder": "Selecciona un servidor" }, model: { value: _vm.selectedKey, callback: function($$v) {
    _vm.selectedKey = $$v;
  }, expression: "selectedKey" } }, _vm._l(_vm.otherServers, function(s) {
    return _c("el-option", { key: s.key, attrs: { "label": `${s.name} (${s.engine})`, "value": s.key } });
  }), 1), _c("el-button", { attrs: { "type": "warning", "plain": "", "disabled": !_vm.selectedKey, "loading": _vm.loading }, on: { "click": _vm.confirmSwitch } }, [_vm._v(" Cambiar de servidor ")])], 1), !_vm.loadingServers && !_vm.otherServers.length ? _c("p", { staticClass: "text-muted small mt-1" }, [_vm._v(" No hay otro servidor WAHA activo registrado. Un superadministrador puede agregar más en Configuraciones → Servidores WAHA. ")]) : _vm._e()], 1) : _vm._e();
};
var _sfc_staticRenderFns = [];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "c65e7cb0",
  null,
  null
);
const WahaServerSwitcher = __component__.exports;
export {
  WahaServerSwitcher as W
};
