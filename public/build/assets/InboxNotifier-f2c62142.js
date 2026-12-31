import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const InboxNotifier_vue_vue_type_style_index_0_lang = "";
const POLL_MS = 15e3;
const _sfc_main = {
  name: "HotelWhatsappInboxNotifier",
  data() {
    return {
      lastId: 0,
      timer: null,
      busy: false,
      stopped: false,
      quick: { visible: false, chatId: null, title: "", room: null, output: null, messages: [], text: "", loading: false, sending: false },
      quickTimer: null,
      // un solo aviso por chat: si vuelve a escribir se reemplaza el anterior
      notices: {}
    };
  },
  mounted() {
    if (window.location.pathname.indexOf("/hotels/whatsapp-inbox") === 0) {
      return;
    }
    this.poll();
    this.timer = setInterval(this.poll, POLL_MS);
  },
  beforeDestroy() {
    clearInterval(this.timer);
    this.stopQuickTimer();
  },
  methods: {
    async poll() {
      if (this.busy || this.stopped)
        return;
      this.busy = true;
      try {
        const { data } = await this.$http.get("/hotels/whatsapp-inbox/unread", { params: { after: this.lastId } });
        if (!data || data.enabled === false) {
          this.stopped = true;
          clearInterval(this.timer);
          return;
        }
        const records = data.records || [];
        if (this.lastId > 0 && records.length) {
          const byChat = {};
          records.forEach((r) => {
            byChat[r.chat_id] = r;
          });
          Object.values(byChat).forEach((r) => {
            if (this.quick.visible && this.quick.chatId === r.chat_id) {
              this.loadQuick(true);
            } else {
              this.show(r);
            }
          });
          this.beep();
        }
        this.lastId = Math.max(this.lastId, Number(data.last_id) || 0);
      } catch (e) {
        const status = e && e.response && e.response.status;
        if (status === 401 || status === 403 || status === 404) {
          this.stopped = true;
          clearInterval(this.timer);
        }
      } finally {
        this.busy = false;
      }
    },
    escape(text) {
      const div = document.createElement("div");
      div.textContent = text == null ? "" : String(text);
      return div.innerHTML;
    },
    show(r) {
      const title = r.room ? `Hab. ${r.room} · ${r.name || "Cliente"}` : `WhatsApp de ${r.name || "un cliente"}`;
      const old = this.notices[r.chat_id];
      if (old && old.close)
        old.close();
      const room = r.room ? `<div class="hwn-room"><i class="fas fa-bed"></i> Habitación ${this.escape(r.room)}${r.output ? " · sale " + this.escape(r.output) : ""}</div>` : "";
      this.notices[r.chat_id] = this.$notify({
        title,
        dangerouslyUseHTMLString: true,
        message: room + `<div>${this.escape(r.text || "Nuevo mensaje")}</div>`,
        type: "info",
        // se queda hasta que lo cierren o le den clic (Junior 31/12: "un popup por cliente")
        duration: 0,
        position: "top-right",
        offset: 70,
        customClass: "hotel-wa-notify",
        onClick: () => {
          const n = this.notices[r.chat_id];
          if (n && n.close)
            n.close();
          delete this.notices[r.chat_id];
          this.openQuick(r);
        },
        onClose: () => {
          delete this.notices[r.chat_id];
        }
      });
      try {
        if ("Notification" in window && Notification.permission === "granted") {
          const n = new Notification(title, { body: r.text || "Nuevo mensaje", tag: "wa-" + r.chat_id });
          n.onclick = () => {
            window.focus();
            this.openQuick(r);
          };
        }
      } catch (e) {
      }
    },
    async openQuick(r) {
      this.quick.chatId = r.chat_id;
      this.quick.title = `WhatsApp · ${r.name || "Cliente"}`;
      this.quick.room = r.room || null;
      this.quick.output = r.output || null;
      this.quick.text = "";
      this.quick.messages = [];
      this.quick.visible = true;
      await this.loadQuick();
      this.stopQuickTimer();
      this.quickTimer = setInterval(() => this.loadQuick(true), 4e3);
    },
    stopQuickTimer() {
      clearInterval(this.quickTimer);
      this.quickTimer = null;
    },
    async loadQuick(silent = false) {
      if (!this.quick.chatId)
        return;
      const chatId = this.quick.chatId;
      if (!silent)
        this.quick.loading = true;
      try {
        const { data } = await this.$http.get(`/hotels/whatsapp-inbox/${chatId}/messages`);
        if (chatId !== this.quick.chatId)
          return;
        const before = this.quick.messages.length ? this.quick.messages[this.quick.messages.length - 1].id : 0;
        this.quick.messages = (data.messages || []).slice(-40);
        const after = this.quick.messages.length ? this.quick.messages[this.quick.messages.length - 1].id : 0;
        const chat = data.chat || {};
        this.quick.title = `WhatsApp · ${chat.customer || chat.name || "Cliente"}`;
        this.quick.room = chat.room || null;
        this.quick.output = chat.output || null;
        if (after !== before) {
          this.$nextTick(() => {
            const el = this.$refs.quickMsgs;
            if (el)
              el.scrollTop = el.scrollHeight;
          });
        }
      } catch (e) {
        if (!silent)
          this.$message.error("No se pudieron cargar los mensajes");
      } finally {
        this.quick.loading = false;
      }
    },
    whoLabel(direction) {
      return { staff: "Recepción", system: "Aviso automático", out: "Asistente", human: "Desde el celular" }[direction] || "";
    },
    onQuickKey(e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.sendQuick();
      }
    },
    async sendQuick() {
      const text = this.quick.text.trim();
      if (!text || this.quick.sending)
        return;
      this.quick.sending = true;
      try {
        const { data } = await this.$http.post(`/hotels/whatsapp-inbox/${this.quick.chatId}/send`, { text });
        if (data.success) {
          this.quick.text = "";
          await this.loadQuick(true);
        } else {
          this.$message.error(data.message || "No se pudo enviar");
        }
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo enviar");
      } finally {
        this.quick.sending = false;
      }
    },
    beep() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx)
          return;
        const ctx = new Ctx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = 990;
        g.gain.setValueAtTime(1e-4, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-4, ctx.currentTime + 0.25);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.26);
        setTimeout(() => ctx.close && ctx.close(), 600);
      } catch (e) {
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", [_c("el-dialog", { attrs: { "visible": _vm.quick.visible, "width": "480px", "append-to-body": "", "custom-class": "hotel-wa-quick", "title": _vm.quick.title }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.quick, "visible", $event);
  }, "close": _vm.stopQuickTimer } }, [_vm.quick.room ? _c("div", { staticClass: "hwq-room" }, [_c("i", { staticClass: "fas fa-bed" }), _vm._v(" Hospedado en la "), _c("b", [_vm._v("Habitación " + _vm._s(_vm.quick.room))]), _vm.quick.output ? _c("span", [_vm._v(" · sale " + _vm._s(_vm.quick.output))]) : _vm._e()]) : _vm._e(), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.quick.loading && !_vm.quick.messages.length, expression: "quick.loading && !quick.messages.length" }], ref: "quickMsgs", staticClass: "hwq-messages" }, _vm._l(_vm.quick.messages, function(m) {
    return _c("div", { key: m.id, staticClass: "hwq-msg", class: m.direction === "in" ? "in" : "out" }, [m.direction !== "in" ? _c("small", { staticClass: "hwq-who" }, [_vm._v(_vm._s(_vm.whoLabel(m.direction)))]) : _vm._e(), _c("div", { staticClass: "hwq-text" }, [_vm._v(_vm._s(m.body || "(sin texto)"))]), _c("small", { staticClass: "hwq-time" }, [_vm._v(_vm._s((m.at || "").substr(11, 5)))])]);
  }), 0), _c("el-input", { staticClass: "mt-2", attrs: { "type": "textarea", "autosize": { minRows: 2, maxRows: 5 }, "placeholder": "Escriba su respuesta (Enter envía)" }, nativeOn: { "keydown": function($event) {
    return _vm.onQuickKey.apply(null, arguments);
  } }, model: { value: _vm.quick.text, callback: function($$v) {
    _vm.$set(_vm.quick, "text", $$v);
  }, expression: "quick.text" } }), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("a", { staticClass: "mr-3", attrs: { "href": "/hotels/whatsapp-inbox?chat=" + _vm.quick.chatId } }, [_vm._v("Abrir bandeja")]), _c("el-button", { on: { "click": function($event) {
    _vm.quick.visible = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "success", "loading": _vm.quick.sending, "disabled": !_vm.quick.text.trim() }, on: { "click": _vm.sendQuick } }, [_vm._v("Enviar")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns = [];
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
const InboxNotifier = __component__.exports;
export {
  InboxNotifier as default
};
