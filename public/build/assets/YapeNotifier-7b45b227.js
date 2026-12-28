import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const YapeNotifier_vue_vue_type_style_index_0_lang = "";
const POLL_MS = 12e3;
const _sfc_main = {
  name: "HotelYapeNotifier",
  data() {
    return {
      lastId: 0,
      timer: null,
      busy: false,
      stopped: false
    };
  },
  mounted() {
    document.addEventListener("click", this.askPermission, { once: true });
    this.poll();
    this.timer = setInterval(this.poll, POLL_MS);
    document.addEventListener("visibilitychange", this.onVisible);
  },
  beforeDestroy() {
    clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.onVisible);
  },
  methods: {
    onVisible() {
      if (!document.hidden)
        this.poll();
    },
    async poll() {
      if (this.busy || this.stopped)
        return;
      this.busy = true;
      try {
        const { data } = await this.$http.get("/hotels/yape/latest", { params: { after: this.lastId } });
        if (!data || data.enabled === false) {
          this.stopped = true;
          clearInterval(this.timer);
          return;
        }
        const records = data.records || [];
        if (this.lastId > 0 && records.length) {
          records.forEach((r) => this.show(r));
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
    show(r) {
      const app = r.app === "plin" ? "Plin" : r.app === "prueba" ? "Prueba" : "Yape";
      const amount = "S/ " + Number(r.amount || 0).toFixed(2);
      const who = r.payer_name || "Pago recibido";
      const code = r.code ? ` · Cód. ${r.code}` : "";
      const title = `${app} recibido: ${amount}`;
      this.$notify({
        title,
        message: `${who}${code}`,
        type: "success",
        duration: 25e3,
        position: "top-right",
        offset: 70,
        customClass: "hotel-yape-notify",
        onClick: () => {
          window.location.href = "/hotels/yape";
        }
      });
      try {
        if ("Notification" in window && Notification.permission === "granted") {
          const n = new Notification(title, { body: `${who}${code}`, tag: "yape-" + r.id });
          n.onclick = () => {
            window.focus();
            window.location.href = "/hotels/yape";
          };
        }
      } catch (e) {
      }
    },
    askPermission() {
      try {
        if ("Notification" in window && Notification.permission === "default") {
          Notification.requestPermission();
        }
      } catch (e) {
      }
    },
    beep() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx)
          return;
        const ctx = new Ctx();
        [0, 0.18].forEach((t, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = i ? 1320 : 880;
          g.gain.setValueAtTime(1e-4, ctx.currentTime + t);
          g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
          g.gain.exponentialRampToValueAtTime(1e-4, ctx.currentTime + t + 0.16);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(ctx.currentTime + t);
          o.stop(ctx.currentTime + t + 0.17);
        });
        setTimeout(() => ctx.close && ctx.close(), 800);
      } catch (e) {
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("span", { staticStyle: { "display": "none" } });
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
const YapeNotifier = __component__.exports;
export {
  YapeNotifier as default
};
