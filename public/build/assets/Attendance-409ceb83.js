import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const Attendance_vue_vue_type_style_index_0_scoped_28b65796_lang = "";
const today = () => {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const _sfc_main = {
  name: "HotelAttendance",
  data() {
    const t = today();
    return {
      ready: true,
      tab: "report",
      branches: [],
      staff: [],
      devices: [],
      range: [t.slice(0, 8) + "01", t],
      filters: { establishment_id: null, staff_id: null },
      rows: [],
      summary: [],
      loadingReport: false,
      dayNames: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      staffForm: this.emptyStaff(),
      markForm: { visible: false, saving: false, staff_id: null, type: "in", date: t, time: "08:00", note: "" }
    };
  },
  async mounted() {
    await this.loadStaff();
    if (this.ready) {
      this.loadReport();
      this.loadDevices();
      if (!this.staff.length)
        this.tab = "staff";
    }
  },
  methods: {
    emptyStaff() {
      return {
        visible: false,
        saving: false,
        id: null,
        name: "",
        pin: "",
        establishment_id: null,
        start_time: "08:00",
        end_time: "17:00",
        tolerance_minutes: 10,
        break_minutes: 60,
        work_days: [1, 2, 3, 4, 5, 6, 7],
        active: true
      };
    },
    errorText(e, fallback) {
      const data = e && e.response && e.response.data;
      if (data && data.errors)
        return Object.values(data.errors)[0][0];
      return data && data.message || fallback;
    },
    fmtDate(d) {
      return d ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : "";
    },
    branchName(id) {
      const b = this.branches.find((x) => x.id === id);
      return b ? b.name : "Cualquiera";
    },
    daysText(days) {
      if (!days || days.length === 7)
        return "Todos los días";
      return days.map((d) => this.dayNames[d - 1]).join(", ");
    },
    statusType(status) {
      if (status === "Puntual")
        return "success";
      if (status === "Falta" || /Sin salida/.test(status))
        return "danger";
      if (/Tardanza|antes/.test(status))
        return "warning";
      return "info";
    },
    async loadStaff() {
      try {
        const { data } = await this.$http.get("/hotels/attendance/staff");
        this.ready = data.ready !== false;
        this.staff = data.records || [];
        this.branches = data.branches || [];
      } catch (e) {
        this.$message.error(this.errorText(e, "No se pudo cargar el personal."));
      }
    },
    async loadDevices() {
      try {
        const { data } = await this.$http.get("/hotels/attendance/devices");
        this.devices = data.records || [];
      } catch (e) {
      }
    },
    params() {
      return { from: this.range[0], to: this.range[1], establishment_id: this.filters.establishment_id || void 0, staff_id: this.filters.staff_id || void 0 };
    },
    async loadReport() {
      this.loadingReport = true;
      try {
        const { data } = await this.$http.get("/hotels/attendance/report", { params: this.params() });
        this.rows = data.rows || [];
        this.summary = data.summary || [];
      } catch (e) {
        this.$message.error(this.errorText(e, "No se pudo cargar el reporte."));
      } finally {
        this.loadingReport = false;
      }
    },
    exportExcel() {
      const q = new URLSearchParams(Object.entries(this.params()).filter(([, v]) => v !== void 0 && v !== null)).toString();
      window.open("/hotels/attendance/export?" + q, "_blank");
    },
    openStaff(row) {
      this.staffForm = Object.assign(this.emptyStaff(), row ? JSON.parse(JSON.stringify(row)) : {}, { visible: true, pin: "" });
    },
    async saveStaff() {
      this.staffForm.saving = true;
      try {
        const f = this.staffForm;
        const { data } = await this.$http.post("/hotels/attendance/staff", {
          id: f.id,
          name: f.name,
          pin: f.pin,
          establishment_id: f.establishment_id,
          start_time: f.start_time,
          end_time: f.end_time,
          tolerance_minutes: f.tolerance_minutes,
          break_minutes: f.break_minutes,
          work_days: f.work_days,
          active: f.active
        });
        if (data.success) {
          this.$message.success(data.message);
          this.staffForm.visible = false;
          await this.loadStaff();
          this.loadReport();
        } else {
          this.$message.error(data.message);
        }
      } catch (e) {
        this.$message.error(this.errorText(e, "No se pudo guardar."));
      } finally {
        this.staffForm.saving = false;
      }
    },
    async deleteStaff(row) {
      try {
        await this.$confirm(`¿Eliminar a ${row.name}? Si ya tiene marcas, solo se desactiva y su historial se conserva.`, "Eliminar trabajador", {
          type: "warning",
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar"
        });
      } catch (e) {
        return;
      }
      try {
        const { data } = await this.$http.delete(`/hotels/attendance/staff/${row.id}`);
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
        await this.loadStaff();
        this.loadReport();
      } catch (e) {
        if (e && e.response)
          this.$message.error(this.errorText(e, "No se pudo eliminar."));
      }
    },
    async revokeDevice(row) {
      try {
        await this.$confirm(`¿Quitar la autorización de "${row.label}"? Desde esa PC ya no se podrá marcar.`, "Quitar PC", {
          type: "warning",
          confirmButtonText: "Quitar",
          cancelButtonText: "Cancelar"
        });
      } catch (e) {
        return;
      }
      try {
        const { data } = await this.$http.delete(`/hotels/attendance/devices/${row.id}`);
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
        this.loadDevices();
      } catch (e) {
        if (e && e.response)
          this.$message.error(this.errorText(e, "No se pudo quitar."));
      }
    },
    openMark(row) {
      this.markForm = {
        visible: true,
        saving: false,
        staff_id: row ? row.staff_id : this.staff[0] && this.staff[0].id || null,
        type: row && row.in && !row.out ? "out" : "in",
        date: row ? row.date : today(),
        time: row && row.in && !row.out ? (this.staff.find((s) => s.id === row.staff_id) || {}).end_time || "17:00" : (this.staff.find((s) => s.id === (row ? row.staff_id : null)) || {}).start_time || "08:00",
        note: ""
      };
    },
    async saveMark() {
      this.markForm.saving = true;
      try {
        const f = this.markForm;
        const { data } = await this.$http.post("/hotels/attendance/marks", { staff_id: f.staff_id, type: f.type, date: f.date, time: f.time, note: f.note });
        if (data.success) {
          this.$message.success(data.message);
          this.markForm.visible = false;
          this.loadReport();
        } else {
          this.$message.error(data.message);
        }
      } catch (e) {
        this.$message.error(this.errorText(e, "No se pudo agregar."));
      } finally {
        this.markForm.saving = false;
      }
    },
    async deleteMark(m) {
      try {
        await this.$confirm(`¿Eliminar la ${m.type === "in" ? "entrada" : "salida"} de las ${m.time}?`, "Eliminar marca", {
          type: "warning",
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar"
        });
      } catch (e) {
        return;
      }
      try {
        const { data } = await this.$http.delete(`/hotels/attendance/marks/${m.id}`);
        data.success ? this.$message.success(data.message) : this.$message.error(data.message);
        this.loadReport();
      } catch (e) {
        if (e && e.response)
          this.$message.error(this.errorText(e, "No se pudo eliminar."));
      }
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "att-admin" }, [_vm._m(0), !_vm.ready ? _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body text-muted" }, [_vm._v("Falta actualizar la base de datos de esta empresa para usar la asistencia.")])]) : _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("el-tabs", { model: { value: _vm.tab, callback: function($$v) {
    _vm.tab = $$v;
  }, expression: "tab" } }, [_c("el-tab-pane", { attrs: { "label": "Reporte", "name": "report" } }, [_c("div", { staticClass: "d-flex flex-wrap align-items-center mb-3", staticStyle: { "gap": "10px" } }, [_c("el-date-picker", { staticStyle: { "width": "280px" }, attrs: { "type": "daterange", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "range-separator": "al", "start-placeholder": "Desde", "end-placeholder": "Hasta", "clearable": false }, on: { "change": _vm.loadReport }, model: { value: _vm.range, callback: function($$v) {
    _vm.range = $$v;
  }, expression: "range" } }), _vm.branches.length > 1 ? _c("el-select", { staticStyle: { "width": "220px" }, attrs: { "clearable": "", "placeholder": "Todas las sucursales" }, on: { "change": _vm.loadReport }, model: { value: _vm.filters.establishment_id, callback: function($$v) {
    _vm.$set(_vm.filters, "establishment_id", $$v);
  }, expression: "filters.establishment_id" } }, _vm._l(_vm.branches, function(b) {
    return _c("el-option", { key: b.id, attrs: { "label": b.name, "value": b.id } });
  }), 1) : _vm._e(), _c("el-select", { staticStyle: { "width": "220px" }, attrs: { "clearable": "", "placeholder": "Todo el personal" }, on: { "change": _vm.loadReport }, model: { value: _vm.filters.staff_id, callback: function($$v) {
    _vm.$set(_vm.filters, "staff_id", $$v);
  }, expression: "filters.staff_id" } }, _vm._l(_vm.staff, function(s) {
    return _c("el-option", { key: s.id, attrs: { "label": s.name, "value": s.id } });
  }), 1), _c("el-button", { attrs: { "icon": "el-icon-refresh", "loading": _vm.loadingReport }, on: { "click": _vm.loadReport } }, [_vm._v("Actualizar")]), _c("el-button", { attrs: { "type": "success", "icon": "el-icon-download" }, on: { "click": _vm.exportExcel } }, [_vm._v("Excel")]), _c("el-button", { attrs: { "icon": "el-icon-plus" }, on: { "click": function($event) {
    return _vm.openMark();
  } } }, [_vm._v("Agregar marca olvidada")])], 1), _vm.summary.length ? _c("div", { staticClass: "att-summary" }, _vm._l(_vm.summary, function(s) {
    return _c("div", { key: s.staff_id, staticClass: "att-sum-card" }, [_c("b", { staticClass: "d-block mb-1" }, [_vm._v(_vm._s(s.name))]), _c("div", { staticClass: "att-sum-grid" }, [_c("span", [_c("small", [_vm._v("Días trabajados")]), _c("b", [_vm._v(_vm._s(s.days))])]), _c("span", [_c("small", [_vm._v("Horas")]), _c("b", [_vm._v(_vm._s(s.worked))])]), _c("span", { class: { "text-warning": s.late_count } }, [_c("small", [_vm._v("Tardanzas")]), _c("b", [_vm._v(_vm._s(s.late_count)), s.late_minutes ? [_vm._v(" (" + _vm._s(s.late_minutes) + " min)")] : _vm._e()], 2)]), _c("span", { class: { "text-danger": s.absences } }, [_c("small", [_vm._v("Faltas")]), _c("b", [_vm._v(_vm._s(s.absences))])]), s.no_exit ? _c("span", { staticClass: "text-danger" }, [_c("small", [_vm._v("Sin salida")]), _c("b", [_vm._v(_vm._s(s.no_exit))])]) : _vm._e(), s.rest_days ? _c("span", [_c("small", [_vm._v("Descansos")]), _c("b", [_vm._v(_vm._s(s.rest_days))])]) : _vm._e()]), s.weeks && s.weeks.length ? _c("div", { staticClass: "att-weeks" }, [_c("small", { staticClass: "text-muted d-block" }, [_vm._v("Horas por semana"), s.break_minutes ? [_vm._v(" (ya sin " + _vm._s(s.break_minutes) + " min de refrigerio)")] : _vm._e()], 2), _vm._l(s.weeks, function(w) {
      return _c("div", { key: w.start, staticClass: "att-week", class: { "att-week--short": w.missing && !w.partial } }, [_c("span", [_vm._v(_vm._s(w.label)), w.partial ? _c("small", { staticClass: "text-muted" }, [_vm._v(" (parcial)")]) : _vm._e()]), _c("b", [_vm._v(_vm._s(w.worked) + " "), _c("small", { staticClass: "text-muted" }, [_vm._v("de " + _vm._s(w.expected))])])]);
    })], 2) : _vm._e()]);
  }), 0) : _vm._e(), _c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingReport, expression: "loadingReport" }], staticClass: "mt-2", attrs: { "data": _vm.rows, "size": "small", "empty-text": "No hay marcas en estas fechas" } }, [_c("el-table-column", { attrs: { "type": "expand", "width": "36" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("div", { staticClass: "px-3" }, [!row.marks.length ? _c("div", { staticClass: "text-muted small" }, [_vm._v("Sin marcas este día.")]) : _vm._e(), _vm._l(row.marks, function(m) {
      return _c("div", { key: m.id, staticClass: "att-mark" }, [_c("el-tag", { attrs: { "size": "mini", "type": m.type === "in" ? "success" : "danger" } }, [_vm._v(_vm._s(m.type === "in" ? "Entrada" : "Salida"))]), _c("b", { staticClass: "mx-2" }, [_vm._v(_vm._s(m.time))]), m.manual ? _c("span", { staticClass: "text-muted small" }, [_vm._v("(manual: " + _vm._s(m.note) + ")")]) : _vm._e(), _c("el-button", { staticClass: "text-danger ml-2", attrs: { "type": "text", "size": "mini" }, on: { "click": function($event) {
        return _vm.deleteMark(m);
      } } }, [_vm._v("Eliminar")])], 1);
    }), _c("el-button", { staticClass: "mt-1", attrs: { "size": "mini", "icon": "el-icon-plus" }, on: { "click": function($event) {
      return _vm.openMark(row);
    } } }, [_vm._v("Agregar marca este día")])], 2)];
  } }]) }), _c("el-table-column", { attrs: { "label": "Fecha", "width": "110" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.day) + " " + _vm._s(_vm.fmtDate(row.date)))];
  } }]) }), _c("el-table-column", { attrs: { "prop": "name", "label": "Trabajador", "min-width": "160" } }), _vm.branches.length > 1 ? _c("el-table-column", { attrs: { "prop": "branch", "label": "Sucursal", "min-width": "140" } }) : _vm._e(), _c("el-table-column", { attrs: { "prop": "schedule", "label": "Horario", "width": "105" } }), _c("el-table-column", { attrs: { "label": "Entrada", "width": "80" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", [_vm._v(_vm._s(row.in || "—"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Salida", "width": "80" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", [_vm._v(_vm._s(row.out || "—"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Horas", "width": "95" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.worked || "—"))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Tardanza", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [row.late ? _c("span", { staticClass: "text-warning font-weight-bold" }, [_vm._v(_vm._s(row.late) + " min")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Estado", "min-width": "150" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "small", "type": _vm.statusType(row.status), "effect": "light" } }, [_vm._v(_vm._s(row.status))]), row.early ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v("salió " + _vm._s(row.early) + " min antes")]) : _vm._e()];
  } }]) })], 1)], 1), _c("el-tab-pane", { attrs: { "label": "Personal", "name": "staff" } }, [_c("div", { staticClass: "mb-2" }, [_c("el-button", { attrs: { "type": "primary", "icon": "el-icon-plus" }, on: { "click": function($event) {
    return _vm.openStaff();
  } } }, [_vm._v("Nuevo trabajador")])], 1), _c("el-table", { attrs: { "data": _vm.staff, "size": "small", "empty-text": "Agregue a su personal con su PIN y horario" } }, [_c("el-table-column", { attrs: { "prop": "name", "label": "Nombre", "min-width": "170" } }), _vm.branches.length > 1 ? _c("el-table-column", { attrs: { "label": "Sucursal", "min-width": "150" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.branchName(row.establishment_id)))];
  } }], null, false, 2450347058) }) : _vm._e(), _c("el-table-column", { attrs: { "label": "Horario", "width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.start_time) + " – " + _vm._s(row.end_time))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Tolerancia", "width": "95" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.tolerance_minutes) + " min")];
  } }]) }), _c("el-table-column", { attrs: { "label": "Refrigerio", "width": "95" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.break_minutes ? row.break_minutes + " min" : "—"))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Días", "min-width": "170" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.daysText(row.work_days)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Estado", "width": "95" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.active ? "success" : "info" } }, [_vm._v(_vm._s(row.active ? "Activo" : "Inactivo"))])];
  } }]) }), _c("el-table-column", { attrs: { "width": "170", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-button", { attrs: { "size": "mini" }, on: { "click": function($event) {
      return _vm.openStaff(row);
    } } }, [_vm._v("Editar")]), _c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
      return _vm.deleteStaff(row);
    } } }, [_vm._v("Eliminar")])];
  } }]) })], 1), _c("p", { staticClass: "text-muted small mt-2 mb-0" }, [_vm._v('Cada trabajador marca con su PIN de 4 dígitos en la pantalla "Marcar asistencia" de recepción. El PIN no se puede ver después de guardarlo; si lo olvida, póngale uno nuevo.')])], 1), _c("el-tab-pane", { attrs: { "label": "PCs autorizadas", "name": "devices" } }, [_c("p", { staticClass: "text-muted" }, [_vm._v(" Solo se puede marcar desde estas PCs. Para autorizar una PC, entre con su usuario de administrador "), _c("b", [_vm._v("en esa PC")]), _vm._v(", abra "), _c("a", { attrs: { "href": "/hotels/attendance/kiosk" } }, [_vm._v("Marcar asistencia")]), _vm._v(' y dele a "Autorizar esta PC". ')]), _c("el-table", { attrs: { "data": _vm.devices, "size": "small", "empty-text": "Todavía no hay PCs autorizadas" } }, [_c("el-table-column", { attrs: { "prop": "label", "label": "PC", "min-width": "180" } }), _c("el-table-column", { attrs: { "prop": "branch", "label": "Sucursal", "min-width": "150" } }), _c("el-table-column", { attrs: { "prop": "created_at", "label": "Autorizada", "width": "140" } }), _c("el-table-column", { attrs: { "label": "Última marca", "width": "140" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.last_used_at || "—"))];
  } }]) }), _c("el-table-column", { attrs: { "width": "120", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-button", { attrs: { "size": "mini", "type": "danger", "plain": "" }, on: { "click": function($event) {
      return _vm.revokeDevice(row);
    } } }, [_vm._v("Quitar")])];
  } }]) })], 1)], 1)], 1)], 1)]), _c("el-dialog", { attrs: { "visible": _vm.staffForm.visible, "title": _vm.staffForm.id ? "Editar trabajador" : "Nuevo trabajador", "width": "520px", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.staffForm, "visible", $event);
  } } }, [_c("el-form", { attrs: { "label-position": "top", "size": "small" } }, [_c("el-form-item", { attrs: { "label": "Nombre" } }, [_c("el-input", { attrs: { "maxlength": "150" }, model: { value: _vm.staffForm.name, callback: function($$v) {
    _vm.$set(_vm.staffForm, "name", $$v);
  }, expression: "staffForm.name" } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("el-form-item", { attrs: { "label": _vm.staffForm.id ? "Nuevo PIN (vacío = no cambia)" : "PIN de 4 dígitos" } }, [_c("el-input", { attrs: { "maxlength": "4", "show-password": "", "autocomplete": "new-password" }, on: { "input": (v) => _vm.staffForm.pin = (v || "").replace(/\D/g, "").slice(0, 4) }, model: { value: _vm.staffForm.pin, callback: function($$v) {
    _vm.$set(_vm.staffForm, "pin", $$v);
  }, expression: "staffForm.pin" } })], 1)], 1), _vm.branches.length > 1 ? _c("div", { staticClass: "col-6" }, [_c("el-form-item", { attrs: { "label": "Sucursal" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "clearable": "", "placeholder": "Cualquiera" }, model: { value: _vm.staffForm.establishment_id, callback: function($$v) {
    _vm.$set(_vm.staffForm, "establishment_id", $$v);
  }, expression: "staffForm.establishment_id" } }, _vm._l(_vm.branches, function(b) {
    return _c("el-option", { key: b.id, attrs: { "label": b.name, "value": b.id } });
  }), 1)], 1)], 1) : _vm._e()]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-4" }, [_c("el-form-item", { attrs: { "label": "Entra" } }, [_c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "00:00", step: "00:15", end: "23:45" }, "clearable": false }, model: { value: _vm.staffForm.start_time, callback: function($$v) {
    _vm.$set(_vm.staffForm, "start_time", $$v);
  }, expression: "staffForm.start_time" } })], 1)], 1), _c("div", { staticClass: "col-4" }, [_c("el-form-item", { attrs: { "label": "Sale" } }, [_c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "picker-options": { start: "00:00", step: "00:15", end: "23:45" }, "clearable": false }, model: { value: _vm.staffForm.end_time, callback: function($$v) {
    _vm.$set(_vm.staffForm, "end_time", $$v);
  }, expression: "staffForm.end_time" } })], 1)], 1), _c("div", { staticClass: "col-4" }, [_c("el-form-item", { attrs: { "label": "Tolerancia (min)" } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "max": 120, "controls-position": "right" }, model: { value: _vm.staffForm.tolerance_minutes, callback: function($$v) {
    _vm.$set(_vm.staffForm, "tolerance_minutes", $$v);
  }, expression: "staffForm.tolerance_minutes" } })], 1)], 1)]), _c("el-form-item", { attrs: { "label": "Refrigerio / almuerzo (min)" } }, [_c("el-input-number", { staticStyle: { "width": "180px" }, attrs: { "min": 0, "max": 240, "step": 15, "controls-position": "right" }, model: { value: _vm.staffForm.break_minutes, callback: function($$v) {
    _vm.$set(_vm.staffForm, "break_minutes", $$v);
  }, expression: "staffForm.break_minutes" } }), _c("small", { staticClass: "text-muted ml-2" }, [_vm._v("Se descuenta de las horas del día cuando trabaja 5 h o más.")])], 1), _c("el-form-item", { attrs: { "label": "Días que trabaja" } }, [_c("el-checkbox-group", { model: { value: _vm.staffForm.work_days, callback: function($$v) {
    _vm.$set(_vm.staffForm, "work_days", $$v);
  }, expression: "staffForm.work_days" } }, _vm._l(_vm.dayNames, function(d, i) {
    return _c("el-checkbox", { key: i, attrs: { "label": i + 1 } }, [_vm._v(_vm._s(d))]);
  }), 1)], 1), _c("el-checkbox", { model: { value: _vm.staffForm.active, callback: function($$v) {
    _vm.$set(_vm.staffForm, "active", $$v);
  }, expression: "staffForm.active" } }, [_vm._v("Activo (puede marcar)")])], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.staffForm.visible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.staffForm.saving }, on: { "click": _vm.saveStaff } }, [_vm._v("Guardar")])], 1)], 1), _c("el-dialog", { attrs: { "visible": _vm.markForm.visible, "title": "Agregar marca olvidada", "width": "420px", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.markForm, "visible", $event);
  } } }, [_c("el-form", { attrs: { "label-position": "top", "size": "small" } }, [_c("el-form-item", { attrs: { "label": "Trabajador" } }, [_c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.markForm.staff_id, callback: function($$v) {
    _vm.$set(_vm.markForm, "staff_id", $$v);
  }, expression: "markForm.staff_id" } }, _vm._l(_vm.staff, function(s) {
    return _c("el-option", { key: s.id, attrs: { "label": s.name, "value": s.id } });
  }), 1)], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-6" }, [_c("el-form-item", { attrs: { "label": "Tipo" } }, [_c("el-radio-group", { model: { value: _vm.markForm.type, callback: function($$v) {
    _vm.$set(_vm.markForm, "type", $$v);
  }, expression: "markForm.type" } }, [_c("el-radio-button", { attrs: { "label": "in" } }, [_vm._v("Entrada")]), _c("el-radio-button", { attrs: { "label": "out" } }, [_vm._v("Salida")])], 1)], 1)], 1), _c("div", { staticClass: "col-6" }, [_c("el-form-item", { attrs: { "label": "Hora" } }, [_c("el-time-picker", { staticStyle: { "width": "100%" }, attrs: { "value-format": "HH:mm", "format": "HH:mm", "clearable": false }, model: { value: _vm.markForm.time, callback: function($$v) {
    _vm.$set(_vm.markForm, "time", $$v);
  }, expression: "markForm.time" } })], 1)], 1)]), _c("el-form-item", { attrs: { "label": "Fecha" } }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": false }, model: { value: _vm.markForm.date, callback: function($$v) {
    _vm.$set(_vm.markForm, "date", $$v);
  }, expression: "markForm.date" } })], 1), _c("el-form-item", { attrs: { "label": "Motivo" } }, [_c("el-input", { attrs: { "maxlength": "190", "placeholder": "Ej. se olvidó de marcar" }, model: { value: _vm.markForm.note, callback: function($$v) {
    _vm.$set(_vm.markForm, "note", $$v);
  }, expression: "markForm.note" } })], 1)], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.markForm.visible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.markForm.saving }, on: { "click": _vm.saveMark } }, [_vm._v("Agregar")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("i", { staticClass: "fas fa-hotel" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Asistencia del personal")])])]), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 mr-2", attrs: { "href": "/hotels/attendance/kiosk" } }, [_c("i", { staticClass: "fas fa-fingerprint" }), _vm._v(" Pantalla para marcar")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "28b65796",
  null,
  null
);
const Attendance = __component__.exports;
export {
  Attendance as default
};
