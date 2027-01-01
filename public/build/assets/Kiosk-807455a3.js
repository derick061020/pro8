import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const Kiosk_vue_vue_type_style_index_0_scoped_c356b474_lang = "";
const TOKEN_KEY = "hotel-attendance-device";
const _sfc_main = {
  name: "HotelAttendanceKiosk",
  data() {
    return {
      loading: true,
      status: { ready: true, authorized: false },
      pin: "",
      sending: false,
      result: null,
      resultTimer: null,
      clock: { time: "", seconds: "", date: "" },
      clockTimer: null,
      auth: { label: "", establishment_id: null, saving: false }
    };
  },
  mounted() {
    this.tick();
    this.clockTimer = setInterval(this.tick, 1e3);
    window.addEventListener("keydown", this.onKey);
    this.loadStatus();
  },
  beforeDestroy() {
    clearInterval(this.clockTimer);
    clearTimeout(this.resultTimer);
    window.removeEventListener("keydown", this.onKey);
  },
  methods: {
    token() {
      try {
        return localStorage.getItem(TOKEN_KEY) || "";
      } catch (e) {
        return "";
      }
    },
    headers() {
      return { headers: { "X-Attendance-Device": this.token() } };
    },
    async loadStatus() {
      try {
        const { data } = await this.$http.get("/hotels/attendance/device-status", this.headers());
        this.status = data;
        if (!this.auth.establishment_id)
          this.auth.establishment_id = data.user_branch || null;
      } catch (e) {
        this.$message.error("No se pudo cargar la pantalla de asistencia.");
      } finally {
        this.loading = false;
      }
    },
    async authorizeThis() {
      this.auth.saving = true;
      try {
        const { data } = await this.$http.post("/hotels/attendance/devices", {
          label: this.auth.label,
          establishment_id: this.auth.establishment_id
        });
        if (data.success && data.token) {
          localStorage.setItem(TOKEN_KEY, data.token);
          this.$message.success(data.message);
          await this.loadStatus();
        } else {
          this.$message.error(data.message || "No se pudo autorizar.");
        }
      } catch (e) {
        const errors = e.response && e.response.data && e.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : e.response && e.response.data && e.response.data.message || "No se pudo autorizar.");
      } finally {
        this.auth.saving = false;
      }
    },
    tick() {
      const now = /* @__PURE__ */ new Date();
      const pad = (n) => String(n).padStart(2, "0");
      this.clock.time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      this.clock.seconds = `:${pad(now.getSeconds())}`;
      const days = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
      const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      this.clock.date = `${days[now.getDay()]} ${now.getDate()} de ${months[now.getMonth()]}`;
    },
    press(n) {
      if (this.result)
        this.clearResult();
      if (this.pin.length < 4)
        this.pin += String(n);
    },
    onKey(e) {
      if (!this.status.authorized || this.loading)
        return;
      const tag = e.target && e.target.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA")
        return;
      if (/^[0-9]$/.test(e.key)) {
        this.press(Number(e.key));
      } else if (e.key === "Backspace") {
        this.pin = this.pin.slice(0, -1);
      } else if (e.key === "Escape") {
        this.pin = "";
        this.clearResult();
      }
    },
    async mark(type) {
      if (this.pin.length !== 4 || this.sending)
        return;
      this.sending = true;
      try {
        const { data } = await this.$http.post("/hotels/attendance/mark", { pin: this.pin, type }, this.headers());
        this.showResult({ ok: !!data.success, type: data.type, late: data.late, message: data.message });
        if (!data.success && /autorizada/.test(data.message || ""))
          this.loadStatus();
      } catch (e) {
        const msg = e.response && e.response.status === 429 ? "Demasiados intentos. Espere un minuto." : e.response && e.response.data && e.response.data.message || "No se pudo registrar. Intente de nuevo.";
        this.showResult({ ok: false, message: msg });
      } finally {
        this.pin = "";
        this.sending = false;
      }
    },
    showResult(result) {
      this.result = result;
      clearTimeout(this.resultTimer);
      this.resultTimer = setTimeout(this.clearResult, result.ok ? 5e3 : 4e3);
    },
    clearResult() {
      clearTimeout(this.resultTimer);
      this.result = null;
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "att-kiosk" }, [_vm._m(0), _vm.loading ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body text-center text-muted py-5" }, [_vm._v("Cargando…")])]) : !_vm.status.ready ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body text-muted" }, [_vm._v(" Falta actualizar la base de datos de esta empresa para usar la asistencia. ")])]) : !_vm.status.authorized ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body att-unauth" }, [_c("span", { staticClass: "att-unauth-icon" }, [_c("svg", { staticClass: "att-ico-big", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10z" } }), _c("path", { attrs: { "d": "M7 20h10" } }), _c("path", { attrs: { "d": "M9 16v4" } }), _c("path", { attrs: { "d": "M15 16v4" } })])]), _c("h4", { staticClass: "mt-2" }, [_vm._v("Esta PC no está autorizada para marcar asistencia")]), _c("p", { staticClass: "text-muted" }, [_vm._v("Para que nadie marque desde su casa o su celular, solo se marca desde las PCs de recepción que el administrador autoriza.")]), _vm.status.is_admin ? _c("div", { staticClass: "att-auth-form" }, [_c("el-input", { attrs: { "placeholder": "Nombre de esta PC (ej. Recepción Buendía II)", "maxlength": "100" }, model: { value: _vm.auth.label, callback: function($$v) {
    _vm.$set(_vm.auth, "label", $$v);
  }, expression: "auth.label" } }), (_vm.status.branches || []).length > 1 ? _c("el-select", { attrs: { "placeholder": "Sucursal" }, model: { value: _vm.auth.establishment_id, callback: function($$v) {
    _vm.$set(_vm.auth, "establishment_id", $$v);
  }, expression: "auth.establishment_id" } }, _vm._l(_vm.status.branches, function(b) {
    return _c("el-option", { key: b.id, attrs: { "label": b.name, "value": b.id } });
  }), 1) : _vm._e(), _c("el-button", { attrs: { "type": "primary", "loading": _vm.auth.saving }, on: { "click": _vm.authorizeThis } }, [_vm._v("Autorizar esta PC")])], 1) : _c("p", { staticClass: "text-muted" }, [_vm._v("Pídale al administrador que entre aquí con su usuario y autorice esta PC.")])])]) : _c("div", { staticClass: "att-panel" }, [_c("div", { staticClass: "att-clock" }, [_c("div", { staticClass: "att-time" }, [_vm._v(_vm._s(_vm.clock.time)), _c("small", [_vm._v(_vm._s(_vm.clock.seconds))])]), _c("div", { staticClass: "att-date" }, [_vm._v(_vm._s(_vm.clock.date))]), _c("div", { staticClass: "att-place" }, [_c("svg", { staticClass: "att-ico", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" } }), _c("path", { attrs: { "d": "M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" } })]), _vm._v(" " + _vm._s(_vm.status.label)), _vm.status.branch ? [_vm._v(" · " + _vm._s(_vm.status.branch))] : _vm._e()], 2)]), _c("div", { staticClass: "att-box" }, [_vm.result ? _c("div", { staticClass: "att-result", class: _vm.result.ok ? _vm.result.type === "out" ? "is-out" : _vm.result.late ? "is-late" : "is-ok" : "is-error" }, [_vm.result.ok && _vm.result.type === "out" ? _c("span", [_c("svg", { staticClass: "att-ico-big", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M9 12h12l-3 -3m0 6l3 -3" } })])]) : _vm.result.ok ? _c("span", [_c("svg", { staticClass: "att-ico-big", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })])]) : _c("span", [_c("svg", { staticClass: "att-ico-big", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 8v4" } }), _c("path", { attrs: { "d": "M12 16h.01" } })])]), _c("div", [_vm._v(_vm._s(_vm.result.message))])]) : [_c("p", { staticClass: "att-label" }, [_vm._v("Escriba su PIN")]), _c("div", { staticClass: "att-dots" }, _vm._l(4, function(i) {
    return _c("span", { key: i, class: { filled: _vm.pin.length >= i } });
  }), 0), _c("div", { staticClass: "att-pad" }, [_vm._l([1, 2, 3, 4, 5, 6, 7, 8, 9], function(n) {
    return _c("button", { key: n, attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.press(n);
    } } }, [_vm._v(_vm._s(n))]);
  }), _c("button", { staticClass: "att-pad-muted", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.pin = "";
  } } }, [_vm._v("Borrar")]), _c("button", { attrs: { "type": "button" }, on: { "click": function($event) {
    return _vm.press(0);
  } } }, [_vm._v("0")]), _c("button", { staticClass: "att-pad-muted", attrs: { "type": "button", "title": "Borrar el último" }, on: { "click": function($event) {
    _vm.pin = _vm.pin.slice(0, -1);
  } } }, [_c("svg", { staticClass: "att-ico", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 6a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-11l-5 -5a1.5 1.5 0 0 1 0 -2l5 -5z" } }), _c("path", { attrs: { "d": "M12 10l4 4m0 -4l-4 4" } })])])], 2), _c("div", { staticClass: "att-actions" }, [_c("button", { staticClass: "att-btn att-btn-in", attrs: { "type": "button", "disabled": _vm.pin.length !== 4 || _vm.sending }, on: { "click": function($event) {
    return _vm.mark("in");
  } } }, [_c("svg", { staticClass: "att-ico", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M20 12h-13l3 -3m0 6l-3 -3" } })]), _vm._v(" Entrada ")]), _c("button", { staticClass: "att-btn att-btn-out", attrs: { "type": "button", "disabled": _vm.pin.length !== 4 || _vm.sending }, on: { "click": function($event) {
    return _vm.mark("out");
  } } }, [_c("svg", { staticClass: "att-ico", attrs: { "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" } }), _c("path", { attrs: { "d": "M9 12h12l-3 -3m0 6l3 -3" } })]), _vm._v(" Salida ")])]), !_vm.status.staff_count ? _c("p", { staticClass: "text-muted small mt-3 mb-0" }, [_vm._v(" Todavía no hay personal registrado"), _vm.status.is_admin ? [_vm._v(": agréguelo en "), _c("a", { attrs: { "href": "/hotels/attendance" } }, [_vm._v("Asistencia del personal")])] : _vm._e(), _vm._v(". ")], 2) : _vm._e()]], 2)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("i", { staticClass: "fas fa-hotel" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Marcar asistencia")])])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "c356b474",
  null,
  null
);
const Kiosk = __component__.exports;
export {
  Kiosk as default
};
