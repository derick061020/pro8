import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const Inbox_vue_vue_type_style_index_0_scoped_c3d2ad97_lang = "";
const _sfc_main = {
  name: "HotelWhatsappInbox",
  data() {
    return {
      settings: { loaded: false, is_admin: false, inbox_enabled: false, inbox_only_customers: true, whatsapp_ready: true },
      chats: [],
      search: "",
      current: null,
      messages: [],
      text: "",
      sending: false,
      loadingChats: false,
      loadingMessages: false,
      timer: null,
      searchTimer: null,
      branch: ""
    };
  },
  async mounted() {
    await this.loadSettings();
    await this.loadChats();
    const params = new URLSearchParams(window.location.search);
    const chatId = Number(params.get("chat"));
    if (chatId)
      this.openChat({ id: chatId });
    this.timer = setInterval(this.refresh, 8e3);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    async loadSettings() {
      try {
        const { data } = await this.$http.get("/hotels/whatsapp-inbox/settings");
        this.settings = Object.assign({}, this.settings, data, { loaded: true });
        if (!this.branch) {
          const saved = localStorage.getItem("wa-inbox-branch");
          this.branch = saved || (data.user_branch ? String(data.user_branch) : "all");
        }
      } catch (e) {
        this.settings.loaded = true;
      }
    },
    async saveSettings() {
      try {
        const { data } = await this.$http.post("/hotels/whatsapp-inbox/settings", {
          inbox_enabled: this.settings.inbox_enabled,
          inbox_only_customers: this.settings.inbox_only_customers
        });
        data.success ? this.$message.success(data.message || "Guardado") : this.$message.error(data.message || "No se pudo guardar");
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo guardar");
        this.loadSettings();
      }
    },
    onBranch() {
      localStorage.setItem("wa-inbox-branch", this.branch);
      this.current = null;
      this.loadChats();
    },
    debouncedLoad() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadChats(), 350);
    },
    async loadChats(silent = false) {
      if (!silent)
        this.loadingChats = true;
      try {
        const { data } = await this.$http.get("/hotels/whatsapp-inbox/chats", { params: { search: this.search, branch: this.settings.multi ? this.branch : void 0 } });
        this.chats = data.records || [];
      } catch (e) {
      } finally {
        this.loadingChats = false;
      }
    },
    async openChat(c) {
      this.current = Object.assign({}, c);
      this.messages = [];
      this.text = "";
      await this.loadMessages();
      const row = this.chats.find((x) => x.id === c.id);
      if (row)
        row.unread = 0;
    },
    async loadMessages(silent = false) {
      if (!this.current)
        return;
      const id = this.current.id;
      if (!silent)
        this.loadingMessages = true;
      try {
        const { data } = await this.$http.get(`/hotels/whatsapp-inbox/${id}/messages`);
        if (!this.current || this.current.id !== id)
          return;
        const before = this.messages.length ? this.messages[this.messages.length - 1].id : 0;
        this.messages = data.messages || [];
        this.current = Object.assign({}, this.current, data.chat || {});
        const after = this.messages.length ? this.messages[this.messages.length - 1].id : 0;
        if (after !== before)
          this.scrollDown();
      } catch (e) {
        if (!silent)
          this.$message.error("No se pudieron cargar los mensajes");
      } finally {
        this.loadingMessages = false;
      }
    },
    refresh() {
      if (document.hidden)
        return;
      this.loadChats(true);
      this.loadMessages(true);
    },
    onKey(e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    },
    async send() {
      const text = this.text.trim();
      if (!text || !this.current || this.sending)
        return;
      this.sending = true;
      try {
        const { data } = await this.$http.post(`/hotels/whatsapp-inbox/${this.current.id}/send`, { text });
        if (data.success) {
          this.text = "";
          await this.loadMessages(true);
          this.loadChats(true);
        } else {
          this.$message.error(data.message || "No se pudo enviar");
        }
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo enviar");
      } finally {
        this.sending = false;
      }
    },
    scrollDown() {
      this.$nextTick(() => {
        const el = this.$refs.messages;
        if (el)
          el.scrollTop = el.scrollHeight;
      });
    },
    async removeChat() {
      if (!this.current)
        return;
      try {
        await this.$confirm("Se borra el chat solo de esta bandeja (en el WhatsApp del celular sigue). ¿Eliminar?", "Eliminar chat", {
          confirmButtonText: "Sí, eliminar",
          cancelButtonText: "Cancelar",
          type: "warning"
        });
      } catch (e) {
        return;
      }
      try {
        const { data } = await this.$http.delete(`/hotels/whatsapp-inbox/${this.current.id}`);
        if (data && data.success) {
          this.$message.success(data.message || "Eliminado");
          this.current = null;
          this.messages = [];
          this.loadChats();
        } else {
          this.$message.error(data && data.message || "No se pudo eliminar");
        }
      } catch (e) {
        if (e && e.response && e.response.data && e.response.data.message)
          this.$message.error(e.response.data.message);
      }
    },
    whoLabel(direction) {
      return { staff: "Recepción", system: "Aviso automático", out: "Asistente", human: "Desde el celular" }[direction] || "";
    },
    shortDate(value) {
      if (!value)
        return "";
      const today = (/* @__PURE__ */ new Date()).toISOString().substr(0, 10);
      return value.substr(0, 10) === today ? value.substr(11, 5) : `${value.substr(8, 2)}/${value.substr(5, 2)}`;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "wa-inbox" }, [_vm._m(0), _c("div", { staticClass: "card mb-2" }, [_c("div", { staticClass: "card-body py-2 d-flex flex-wrap align-items-center", staticStyle: { "gap": "8px 24px" } }, [_vm.settings.is_admin ? [_c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "8px" } }, [_c("el-switch", { on: { "change": _vm.saveSettings }, model: { value: _vm.settings.inbox_enabled, callback: function($$v) {
    _vm.$set(_vm.settings, "inbox_enabled", $$v);
  }, expression: "settings.inbox_enabled" } }), _c("b", [_vm._v(_vm._s(_vm.settings.inbox_enabled ? "Bandeja activada" : "Bandeja desactivada"))])], 1), _c("el-checkbox", { attrs: { "disabled": !_vm.settings.inbox_enabled }, on: { "change": _vm.saveSettings }, model: { value: _vm.settings.inbox_only_customers, callback: function($$v) {
    _vm.$set(_vm.settings, "inbox_only_customers", $$v);
  }, expression: "settings.inbox_only_customers" } }, [_vm._v(" Solo clientes registrados (con su celular en la ficha) ")])] : _vm._e(), _vm.settings.multi ? _c("div", { staticClass: "d-flex align-items-center", staticStyle: { "gap": "6px" } }, [_c("span", { staticClass: "text-muted" }, [_vm._v("Ver chats de:")]), _c("el-select", { staticStyle: { "width": "230px" }, attrs: { "size": "small" }, on: { "change": _vm.onBranch }, model: { value: _vm.branch, callback: function($$v) {
    _vm.branch = $$v;
  }, expression: "branch" } }, [_c("el-option", { attrs: { "label": "Todas las sucursales", "value": "all" } }), _vm._l(_vm.settings.branches, function(b) {
    return _c("el-option", { key: b.id, attrs: { "label": b.name + " (y número principal)", "value": String(b.id) } });
  })], 2)], 1) : !_vm.settings.inbox_enabled ? _c("span", { staticClass: "text-muted" }, [_vm._v("La bandeja está desactivada. Pídale al administrador que la active.")]) : _vm._e(), _vm.settings.loaded && !_vm.settings.whatsapp_ready ? _c("span", { staticClass: "text-danger" }, [_vm._v(" El WhatsApp del sistema no está conectado (Configuración → WhatsApp): no se podrá responder. ")]) : _vm._e()], 2)]), _c("div", { staticClass: "wa-box card", class: { "has-chat": !!_vm.current } }, [_c("div", { staticClass: "wa-list" }, [_c("div", { staticClass: "p-2" }, [_c("el-input", { attrs: { "size": "small", "placeholder": "Buscar nombre o número", "clearable": "", "prefix-icon": "el-icon-search" }, on: { "input": _vm.debouncedLoad }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } })], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingChats, expression: "loadingChats" }], staticClass: "wa-list-items" }, [_vm._l(_vm.chats, function(c) {
    return _c("div", { key: c.id, staticClass: "wa-chat", class: { active: _vm.current && _vm.current.id === c.id }, on: { "click": function($event) {
      return _vm.openChat(c);
    } } }, [_c("div", { staticClass: "d-flex justify-content-between align-items-start" }, [_c("b", { staticClass: "wa-chat-name" }, [_vm._v(_vm._s(c.customer || c.name || "+" + c.phone))]), _c("small", { staticClass: "text-muted text-nowrap ml-1" }, [_vm._v(_vm._s(_vm.shortDate(c.last_at)))])]), _c("div", { staticClass: "d-flex justify-content-between align-items-center" }, [_c("small", { staticClass: "text-muted wa-chat-last" }, [_vm._v(_vm._s(c.last_text))]), c.unread ? _c("span", { staticClass: "wa-unread" }, [_vm._v(_vm._s(c.unread))]) : _vm._e()]), c.branch && _vm.branch === "all" ? _c("span", { staticClass: "wa-branch" }, [_vm._v(_vm._s(c.branch))]) : _vm._e(), c.room ? _c("span", { staticClass: "wa-room" }, [_c("i", { staticClass: "fas fa-bed" }), _vm._v(" Hab. " + _vm._s(c.room) + " · sale " + _vm._s(c.output))]) : _vm._e()]);
  }), !_vm.loadingChats && !_vm.chats.length ? _c("p", { staticClass: "text-muted small p-3" }, [_vm._v(" " + _vm._s(_vm.settings.inbox_enabled ? "Todavía no hay mensajes. Aquí aparecerá lo que escriban los clientes." : "Active la bandeja para empezar a recibir los mensajes de los clientes.") + " ")]) : _vm._e()], 2)]), _c("div", { staticClass: "wa-chat-view" }, [_vm.current ? [_c("div", { staticClass: "wa-head" }, [_c("el-button", { staticClass: "wa-back", attrs: { "size": "mini", "icon": "el-icon-arrow-left" }, on: { "click": function($event) {
    _vm.current = null;
  } } }), _c("div", { staticClass: "flex-grow-1" }, [_c("b", [_vm._v(_vm._s(_vm.current.customer || _vm.current.name || "+" + _vm.current.phone))]), _c("small", { staticClass: "d-block text-muted" }, [_vm._v("+" + _vm._s(_vm.current.phone)), _vm.current.branch ? [_vm._v(" · escribió a: " + _vm._s(_vm.current.branch))] : _vm._e()], 2)]), _vm.current.room ? _c("div", { staticClass: "wa-room-big" }, [_c("i", { staticClass: "fas fa-bed" }), _vm._v(" Habitación "), _c("b", [_vm._v(_vm._s(_vm.current.room))]), _c("small", { staticClass: "d-block" }, [_vm._v("sale " + _vm._s(_vm.current.output))])]) : _vm._e(), _c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "", "icon": "el-icon-delete" }, on: { "click": _vm.removeChat } }, [_vm._v("Eliminar chat")])], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingMessages, expression: "loadingMessages" }], ref: "messages", staticClass: "wa-messages" }, _vm._l(_vm.messages, function(m) {
    return _c("div", { key: m.id, staticClass: "wa-msg", class: m.direction === "in" ? "in" : "out" }, [m.direction !== "in" ? _c("small", { staticClass: "wa-who" }, [_vm._v(_vm._s(_vm.whoLabel(m.direction)))]) : _vm._e(), _c("div", { staticClass: "wa-text" }, [_vm._v(_vm._s(m.body || "(sin texto)"))]), _c("small", { staticClass: "wa-time" }, [_vm._v(_vm._s(m.at.substr(11, 5)) + " · " + _vm._s(m.at.substr(8, 2)) + "/" + _vm._s(m.at.substr(5, 2)))])]);
  }), 0), _c("div", { staticClass: "wa-compose" }, [_c("el-input", { attrs: { "type": "textarea", "autosize": { minRows: 1, maxRows: 5 }, "placeholder": "Escriba un mensaje (Enter envía, Shift+Enter salto de línea)" }, nativeOn: { "keydown": function($event) {
    return _vm.onKey.apply(null, arguments);
  } }, model: { value: _vm.text, callback: function($$v) {
    _vm.text = $$v;
  }, expression: "text" } }), _c("el-button", { attrs: { "type": "success", "icon": "el-icon-s-promotion", "loading": _vm.sending, "disabled": !_vm.text.trim() }, on: { "click": _vm.send } }, [_vm._v("Enviar")])], 1)] : _c("div", { staticClass: "wa-empty text-muted" }, [_c("i", { staticClass: "fab fa-whatsapp", staticStyle: { "font-size": "48px", "color": "#25d366" } }), _c("p", { staticClass: "mt-2" }, [_vm._v("Elija un chat para ver los mensajes y responder.")])])], 2)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("i", { staticClass: "fas fa-hotel" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Mensajes de WhatsApp")])])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "c3d2ad97",
  null,
  null
);
const Inbox = __component__.exports;
export {
  Inbox as default
};
