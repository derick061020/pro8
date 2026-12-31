import { S as SaleNoteOptions } from "./options-60c378da.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./vuex-5d38ee4a.js";
import "./index-2203e924.js";
import "./QrApiTemplate-9f0b1137.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
import "./vue.esm-79369350.js";
const Calendar_vue_vue_type_style_index_0_scoped_4383897f_lang = "";
const _sfc_main = {
  components: {
    SaleNoteOptions
  },
  data() {
    return {
      // View
      viewMode: "calendar",
      periodMode: "fortnight",
      // 'day' | 'week' | 'fortnight' | 'month'
      visibleDays: 15,
      dayCellWidth: 90,
      hourCellWidth: 80,
      roomColWidth: 160,
      startDate: null,
      dateRange: null,
      days: [],
      // Data
      rooms: [],
      filteredRooms: [],
      categories: [],
      reservations: [],
      maintenances: [],
      roomRates: {},
      dailySalesTotals: {},
      categoryDailySales: {},
      // Filters
      selectedCategory: null,
      searchOpen: false,
      sendingVoucherWa: false,
      searchQuery: "",
      collapsedCategories: {},
      // Detail
      loading: false,
      showDetail: false,
      detail: null,
      deleting: false,
      loadingDetail: false,
      editing: false,
      // Mover una reserva a otra habitación (arrastrando o desde el detalle)
      draggedBar: null,
      dragOverRoomId: null,
      moving: false,
      moveRoom: { visible: false, res: null, targetId: null },
      saving: false,
      editForm: this.emptyEditForm(),
      // Nota de venta emitida desde el detalle de la reserva
      generatingSaleNote: false,
      saleNoteId: null,
      showDialogSaleNoteOptions: false,
      // New reservation popup
      showReservationPopup: false,
      selectedRoom: null,
      // Action choice (reservar / mantenimiento) tras seleccionar días
      showActionChoice: false,
      actionStep: "choose",
      // 'choose' | 'maintenance'
      pendingSelection: null,
      maintenanceReason: "",
      savingMaintenance: false,
      // Drag-to-select range (arrastrar varios días para crear reserva)
      dragging: false,
      dragRoom: null,
      dragStartIdx: null,
      dragEndIdx: null,
      // Color assignment
      barColorIndex: {},
      // Catálogos
      travelReasons: [
        { value: "visita", label: "Visita" },
        { value: "trabajo", label: "Trabajo" },
        { value: "estudio", label: "Estudio" },
        { value: "religion", label: "Religión" },
        { value: "salud", label: "Salud" },
        { value: "compras", label: "Compras" },
        { value: "otros", label: "Otros" }
      ],
      // Medio por el que se realizó la reserva.
      reservationOrigins: [
        { value: "whatsapp", label: "WhatsApp" },
        { value: "correo", label: "Correo" },
        { value: "celular", label: "Celular" },
        { value: "presencial", label: "Presencial" },
        { value: "web", label: "Web" }
      ],
      // Exportación del reporte de reservas
      showExport: false,
      exportForm: {
        mode: "day",
        // 'day' | 'range'
        start: null,
        end: null,
        date_field: "input",
        // llegadas del día por defecto
        category_id: null,
        room_id: null,
        status: null,
        payment_state: null,
        origin: null
      }
    };
  },
  computed: {
    moveRoomOptions() {
      const res = this.moveRoom.res;
      const current = res ? String(res.hotel_room_id || res.room && res.room.id) : null;
      return (this.rooms || []).filter((r) => String(r.id) !== current && r.status !== "MANTENIMIENTO");
    },
    exportCriterionHint() {
      const hints = {
        input: "Reservas cuya fecha de INGRESO cae en el periodo (llegadas del día).",
        output: "Reservas cuya fecha de SALIDA cae en el periodo (salidas del día).",
        stay: "Reservas que ocupan la habitación durante el periodo, aunque hayan entrado antes.",
        created: "Reservas registradas en el sistema durante el periodo."
      };
      return hints[this.exportForm.date_field] || "";
    },
    // La nota de venta solo se ofrece cuando la reserva está saldada
    // (payment_state 'paid' = deuda <= 0, ver computeReservationPayment).
    canGenerateSaleNote() {
      if (!this.detail || this.editing)
        return false;
      const totals = this.detail.totals || {};
      return totals.payment_state === "paid" && Number(totals.total || 0) > 0;
    },
    monthTitle() {
      if (!this.days.length)
        return "";
      const first = this.days[0].date;
      const last = this.days[this.days.length - 1].date;
      if (this.periodMode === "day") {
        const t = first.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        return t.charAt(0).toUpperCase() + t.slice(1);
      }
      const mOpts = { month: "long", year: "numeric" };
      if (first.getMonth() === last.getMonth()) {
        let t = first.toLocaleDateString("es-ES", mOpts);
        return t.charAt(0).toUpperCase() + t.slice(1);
      }
      const m1 = first.toLocaleDateString("es-ES", { month: "long" });
      const m2 = last.toLocaleDateString("es-ES", mOpts);
      return m1.charAt(0).toUpperCase() + m1.slice(1) + " — " + (m2.charAt(0).toUpperCase() + m2.slice(1));
    },
    roomGroups() {
      const groups = [];
      const catMap = {};
      const rooms = this.searchQuery ? this.filteredRooms.filter((r) => {
        const q = this.searchQuery.toLowerCase();
        if (r.name.toLowerCase().includes(q))
          return true;
        return this.reservations.some(
          (res) => res.hotel_room_id == r.id && res.customer_name.toLowerCase().includes(q)
        );
      }) : this.filteredRooms;
      rooms.forEach((room) => {
        const catId = room.hotel_category_id || 0;
        const catName = room.category ? room.category.description : "Sin categoría";
        if (!catMap[catId]) {
          catMap[catId] = { id: catId, name: catName, rooms: [] };
          groups.push(catMap[catId]);
        }
        catMap[catId].rooms.push(room);
      });
      return groups;
    },
    reservationRooms() {
      return [...this.filteredRooms];
    },
    /* ── Índices memoizados para el render ──
     * Antes los métodos getDayAvailability / getCategoryDayStats /
     * getRoomBars se ejecutaban por celda EN CADA render, recorriendo
     * habitaciones × reservas y re-parseando fechas. Eso hacía la vista
     * muy lenta. Ahora se precalcula todo una sola vez por cambio de
     * datos (reservas/habitaciones/días) y el template solo hace lookups.
     */
    visibleRange() {
      const ws = new Date(this.startDate);
      ws.setHours(0, 0, 0, 0);
      const we = new Date(ws);
      we.setDate(ws.getDate() + this.visibleDays - 1);
      return { wsT: ws.getTime(), weT: we.getTime() };
    },
    // Reservas con fechas ya parseadas a milisegundos (evita re-parsear
    // strings dentro de los bucles de render).
    parsedReservations() {
      return this.reservations.map((r) => {
        const s = this.parseDate(r.start_date);
        const e = this.parseDate(r.end_date);
        return { res: r, roomId: String(r.hotel_room_id), sT: s.getTime(), eT: e.getTime() };
      });
    },
    // dateStr -> Set de habitaciones ocupadas ese día (solo filteredRooms).
    occupiedRoomsByDay() {
      const map = {};
      const dayList = this.days.map((d) => ({ key: d.dateStr, t: d.date.getTime() }));
      dayList.forEach((d) => {
        map[d.key] = /* @__PURE__ */ new Set();
      });
      const roomIdSet = new Set(this.filteredRooms.map((r) => String(r.id)));
      this.parsedReservations.forEach((p) => {
        if (!roomIdSet.has(p.roomId))
          return;
        for (let i = 0; i < dayList.length; i++) {
          const t = dayList[i].t;
          if (t >= p.sT && t <= p.eT)
            map[dayList[i].key].add(p.roomId);
        }
      });
      return map;
    },
    dayAvailabilityMap() {
      const total = this.filteredRooms.length;
      const map = {};
      this.days.forEach((d) => {
        const set = this.occupiedRoomsByDay[d.dateStr];
        const occupied = total && set ? set.size : 0;
        map[d.dateStr] = {
          available: total - occupied,
          occupied,
          pct: total ? occupied / total * 100 : 0
        };
      });
      return map;
    },
    // `${group.id}_${dateStr}` -> { available, occupied } por categoría/día.
    categoryStatsByDay() {
      const map = {};
      this.roomGroups.forEach((group) => {
        const ids = group.rooms.map((r) => String(r.id));
        const total = group.rooms.length;
        this.days.forEach((d) => {
          const occSet = this.occupiedRoomsByDay[d.dateStr];
          let occupied = 0;
          if (occSet)
            ids.forEach((id) => {
              if (occSet.has(id))
                occupied++;
            });
          map[`${group.id}_${d.dateStr}`] = { available: total - occupied, occupied };
        });
      });
      return map;
    },
    // roomId -> array de barras ya posicionadas para el rango visible.
    barsByRoom() {
      const { wsT, weT } = this.visibleRange;
      const barColors = [
        "bar-sky",
        "bar-teal",
        "bar-emerald",
        "bar-amber",
        "bar-rose",
        "bar-violet",
        "bar-lime",
        "bar-orange"
      ];
      const map = {};
      this.parsedReservations.forEach((p) => {
        const r = p.res;
        if (p.eT < wsT || p.sT > weT)
          return;
        const visStartT = p.sT < wsT ? wsT : p.sT;
        const visEndT = p.eT > weT ? weT : p.eT;
        const startIdx = Math.round((visStartT - wsT) / 864e5);
        const span = Math.round((visEndT - visStartT) / 864e5) + 1;
        const leftPx = startIdx * this.dayCellWidth + 2;
        const widthPx = span * this.dayCellWidth - 4;
        const colorClass = barColors[(parseInt(r.id, 10) || 0) % barColors.length];
        if (!map[p.roomId])
          map[p.roomId] = [];
        map[p.roomId].push({
          ...r,
          colorClass,
          isMultiGuest: false,
          style: { left: leftPx + "px", width: widthPx + "px" },
          _s: startIdx,
          _e: startIdx + span - 1
        });
      });
      Object.keys(map).forEach((roomId) => {
        const bars = map[roomId].sort((a, b) => a._s - b._s || a._e - b._e);
        let cluster = [], clusterEnd = -1;
        const flush = () => {
          const laneEnds = [];
          cluster.forEach((b) => {
            let lane = laneEnds.findIndex((e) => e < b._s);
            if (lane === -1) {
              lane = laneEnds.length;
              laneEnds.push(b._e);
            } else
              laneEnds[lane] = b._e;
            b._lane = lane;
          });
          const n = laneEnds.length;
          if (n > 1) {
            const h = Math.floor(32 / n);
            cluster.forEach((b) => {
              b.style = { ...b.style, top: 3 + b._lane * h + "px", bottom: "auto", height: h - 1 + "px" };
              b.isStacked = true;
            });
          }
          cluster = [];
        };
        bars.forEach((b) => {
          if (cluster.length && b._s > clusterEnd)
            flush();
          cluster.push(b);
          clusterEnd = Math.max(clusterEnd, b._e);
        });
        if (cluster.length)
          flush();
      });
      return map;
    },
    // roomId -> barras de mantenimiento posicionadas para el rango visible.
    maintenanceBarsByRoom() {
      const { wsT, weT } = this.visibleRange;
      const map = {};
      this.maintenances.forEach((m) => {
        const sT = this.parseDate(m.start_date).getTime();
        const eT = this.parseDate(m.end_date).getTime();
        if (eT < wsT || sT > weT)
          return;
        const visStartT = sT < wsT ? wsT : sT;
        const visEndT = eT > weT ? weT : eT;
        const startIdx = Math.round((visStartT - wsT) / 864e5);
        const span = Math.round((visEndT - visStartT) / 864e5) + 1;
        const leftPx = startIdx * this.dayCellWidth + 2;
        const widthPx = span * this.dayCellWidth - 4;
        const roomId = String(m.hotel_room_id);
        if (!map[roomId])
          map[roomId] = [];
        map[roomId].push({ ...m, style: { left: leftPx + "px", width: widthPx + "px" } });
      });
      return map;
    },
    // Etiqueta de fechas de la selección pendiente (para el modal de acción).
    pendingSelectionRangeLabel() {
      const p = this.pendingSelection;
      if (!p)
        return "";
      const fmt = (day) => day.date.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
      if (!p.isRange)
        return fmt(p.startDay);
      return fmt(p.startDay) + " → " + fmt(p.endDay);
    },
    /* ── Vista por horas (modo Día) ── */
    isHourly() {
      return this.periodMode === "day";
    },
    // El único día visible en modo Día.
    selectedDay() {
      return this.days.length ? this.days[0] : null;
    },
    // 24 columnas de hora (00:00 … 23:00).
    hours() {
      const now = /* @__PURE__ */ new Date();
      const isToday = this.selectedDay && this.selectedDay.isToday;
      const curH = now.getHours();
      const out = [];
      for (let h = 0; h < 24; h++) {
        out.push({
          h,
          label: String(h).padStart(2, "0") + ":00",
          isCurrent: !!isToday && h === curH
        });
      }
      return out;
    },
    gridMinWidth() {
      if (this.isHourly)
        return this.roomColWidth + 24 * this.hourCellWidth;
      return this.roomColWidth + this.visibleDays * this.dayCellWidth;
    },
    // roomId -> barras posicionadas por hora dentro del día seleccionado.
    hourlyBarsByRoom() {
      const map = {};
      const day = this.selectedDay;
      if (!day)
        return map;
      const dayT = day.date.getTime();
      this.parsedReservations.forEach((p) => {
        if (dayT < p.sT || dayT > p.eT)
          return;
        const r = p.res;
        const startH = p.sT === dayT ? this.parseTimeToFloat(r.input_time, 0) : 0;
        let endH = p.eT === dayT ? this.parseTimeToFloat(r.output_time, 24) : 24;
        if (endH <= startH)
          endH = Math.min(24, startH + 0.5);
        const leftPx = startH * this.hourCellWidth + 2;
        const widthPx = (endH - startH) * this.hourCellWidth - 4;
        const inLbl = p.sT === dayT ? this.fmtTime(r.input_time) : "00:00";
        const outLbl = p.eT === dayT ? this.fmtTime(r.output_time) : "24:00";
        if (!map[p.roomId])
          map[p.roomId] = [];
        map[p.roomId].push({
          ...r,
          isMultiGuest: false,
          timeLabel: inLbl + " → " + outLbl,
          style: { left: leftPx + "px", width: widthPx + "px" }
        });
      });
      return map;
    }
  },
  created() {
    this.computePeriod(this.periodMode, /* @__PURE__ */ new Date());
    this.buildDays();
    this.loadData();
  },
  mounted() {
    this._onWindowMouseUp = this.finishDrag.bind(this);
    window.addEventListener("mouseup", this._onWindowMouseUp);
  },
  beforeDestroy() {
    window.removeEventListener("mouseup", this._onWindowMouseUp);
  },
  watch: {
    // En modo "por día" el rango siempre es un único día.
    "exportForm.start"(value) {
      if (this.exportForm.mode === "day") {
        this.exportForm.end = value;
      }
    }
  },
  methods: {
    /* ── Date Helpers ── */
    parseDate(str) {
      const p = str.split("-");
      return new Date(+p[0], +p[1] - 1, +p[2]);
    },
    toStr(d) {
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    },
    daysBetween(a, b) {
      return Math.round((b - a) / 864e5);
    },
    isSameDay(a, b) {
      return a.toDateString() === b.toDateString();
    },
    isWeekend(d) {
      return d.getDay() === 0 || d.getDay() === 6;
    },
    // "HH:mm[:ss]" -> número decimal de horas (14:30 -> 14.5). `fallback`
    // se usa cuando no hay hora registrada.
    parseTimeToFloat(t, fallback) {
      if (!t)
        return fallback;
      const p = String(t).split(":");
      const h = parseInt(p[0], 10);
      const m = parseInt(p[1], 10) || 0;
      if (isNaN(h))
        return fallback;
      return h + m / 60;
    },
    fmtTime(t) {
      return t ? String(t).slice(0, 5) : "--:--";
    },
    /* ── Period / Navigation ── */
    // Calcula startDate + visibleDays + ancho de celda según el modo de
    // vista (día/semana/quincena/mes), tomando `anchor` como referencia.
    computePeriod(mode, anchor) {
      const a = anchor ? new Date(anchor) : this.startDate ? new Date(this.startDate) : /* @__PURE__ */ new Date();
      a.setHours(0, 0, 0, 0);
      this.periodMode = mode;
      if (mode === "day") {
        this.visibleDays = 1;
        this.dayCellWidth = 320;
        this.startDate = a;
      } else if (mode === "week") {
        this.visibleDays = 7;
        this.dayCellWidth = 150;
        const dow = a.getDay();
        const diff = dow === 0 ? -6 : 1 - dow;
        const s = new Date(a);
        s.setDate(a.getDate() + diff);
        this.startDate = s;
      } else if (mode === "month") {
        this.visibleDays = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
        this.dayCellWidth = 48;
        this.startDate = new Date(a.getFullYear(), a.getMonth(), 1);
      } else {
        this.visibleDays = 15;
        this.dayCellWidth = 90;
        const s = new Date(a);
        s.setDate(a.getDate() - 2);
        this.startDate = s;
      }
    },
    // Rango de fechas elegido: desde..hasta (máx. 62 días para que el calendario no se trabe)
    applyDateRange(range) {
      if (!range || !range[0] || !range[1]) {
        this.dateRange = null;
        this.applyPeriod("fortnight");
        return;
      }
      const from = /* @__PURE__ */ new Date(range[0] + "T00:00:00");
      let to = /* @__PURE__ */ new Date(range[1] + "T00:00:00");
      let days = Math.round((to - from) / 864e5) + 1;
      if (days > 62) {
        days = 62;
        this.$message.info("Se muestran como máximo 62 días.");
      }
      this.periodMode = "range";
      this.startDate = from;
      this.visibleDays = Math.max(1, days);
      this.dayCellWidth = days <= 1 ? 320 : days <= 7 ? 150 : days <= 15 ? 90 : 48;
      this.buildDays();
      this.loadReservations();
    },
    applyPeriod(mode) {
      this.dateRange = null;
      this.computePeriod(mode, this.startDate);
      this.buildDays();
      this.loadReservations();
      this.scrollToToday();
    },
    goToday() {
      this.dateRange = null;
      this.computePeriod(this.periodMode === "range" ? "fortnight" : this.periodMode, /* @__PURE__ */ new Date());
      this.buildDays();
      this.loadReservations();
      this.scrollToToday();
    },
    navigatePrev() {
      this.shiftPeriod(-1);
    },
    navigateNext() {
      this.shiftPeriod(1);
    },
    shiftPeriod(dir) {
      const s = new Date(this.startDate);
      if (this.periodMode === "month") {
        const m = new Date(s.getFullYear(), s.getMonth() + dir, 1);
        this.startDate = m;
        this.visibleDays = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      } else {
        const step = this.periodMode === "range" ? this.visibleDays : this.periodMode === "day" ? 1 : this.periodMode === "week" ? 7 : 15;
        s.setDate(s.getDate() + dir * step);
        this.startDate = s;
        if (this.periodMode === "range") {
          const e = new Date(s);
          e.setDate(s.getDate() + this.visibleDays - 1);
          const f = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          this.dateRange = [f(s), f(e)];
        }
      }
      this.buildDays();
      this.loadReservations();
    },
    // Desplaza el scroll horizontal para dejar la columna de HOY a la vista.
    scrollToToday() {
      this.$nextTick(() => {
        const el = this.$refs.calScroll;
        if (!el)
          return;
        if (this.isHourly) {
          if (this.selectedDay && this.selectedDay.isToday) {
            const curH = (/* @__PURE__ */ new Date()).getHours();
            const target2 = curH * this.hourCellWidth - el.clientWidth / 2 + this.roomColWidth;
            el.scrollTo({ left: Math.max(0, target2), behavior: "smooth" });
          } else {
            el.scrollLeft = 0;
          }
          return;
        }
        const idx = this.days.findIndex((d) => d.isToday);
        if (idx < 0) {
          el.scrollLeft = 0;
          return;
        }
        const target = idx * this.dayCellWidth - el.clientWidth / 2 + this.roomColWidth;
        el.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
      });
    },
    buildDays() {
      const dayNames = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
      const today = /* @__PURE__ */ new Date();
      today.setHours(0, 0, 0, 0);
      this.days = [];
      for (let i = 0; i < this.visibleDays; i++) {
        const d = new Date(this.startDate);
        d.setDate(this.startDate.getDate() + i);
        this.days.push({
          date: d,
          dateStr: this.toStr(d),
          shortName: dayNames[d.getDay()],
          dayNumber: d.getDate(),
          monthShort: d.toLocaleDateString("es-ES", { month: "short" }).toUpperCase(),
          isToday: this.isSameDay(d, today),
          isWeekend: this.isWeekend(d)
        });
      }
    },
    /* ── Data Loading ── */
    async loadData() {
      await Promise.all([this.loadRooms(), this.loadCategories(), this.loadReservations()]);
    },
    async loadRooms() {
      var _a;
      try {
        const r = await this.$http.get("/hotels/reservations/calendar/rooms");
        this.rooms = this.sortRoomsByName(((_a = r.data) == null ? void 0 : _a.data) || []);
        this.filteredRooms = [...this.rooms];
      } catch (e) {
        console.error("Rooms error:", e);
      }
    },
    async loadCategories() {
      var _a;
      try {
        const r = await this.$http.get("/hotels/reservations/calendar/categories");
        this.categories = ((_a = r.data) == null ? void 0 : _a.data) || [];
      } catch (e) {
        this.categories = [];
      }
    },
    async loadReservations() {
      var _a;
      this.loading = true;
      try {
        const endDate = new Date(this.startDate);
        endDate.setDate(this.startDate.getDate() + this.visibleDays - 1);
        const r = await this.$http.get("/hotels/reservations/calendar/events", {
          params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
        });
        this.reservations = ((_a = r.data) == null ? void 0 : _a.data) || [];
        await this.loadMaintenances();
        await this.loadDailySalesTotals();
      } catch (e) {
        console.error("Reservations error:", e);
      } finally {
        this.loading = false;
      }
    },
    async loadMaintenances() {
      var _a;
      try {
        const endDate = new Date(this.startDate);
        endDate.setDate(this.startDate.getDate() + this.visibleDays - 1);
        const r = await this.$http.get("/hotels/reservations/calendar/maintenance", {
          params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
        });
        this.maintenances = ((_a = r.data) == null ? void 0 : _a.data) || [];
      } catch (e) {
        console.error("Maintenance error:", e);
        this.maintenances = [];
      }
    },
    applyFilters() {
      this.filteredRooms = this.rooms.filter((r) => {
        if (this.selectedCategory && r.hotel_category_id != this.selectedCategory)
          return false;
        return true;
      });
    },
    sortRoomsByName(rooms) {
      return [...rooms].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es", { numeric: true, sensitivity: "base" }));
    },
    toggleSearch() {
      this.searchOpen = !this.searchOpen;
      if (this.searchOpen) {
        this.$nextTick(() => this.$refs.searchInput && this.$refs.searchInput.focus());
      } else {
        this.searchQuery = "";
      }
    },
    toggleCategory(catId) {
      this.$set(this.collapsedCategories, catId, !this.collapsedCategories[catId]);
    },
    /* ── Availability Stats ── */
    getDayAvailability(day) {
      return this.dayAvailabilityMap[day.dateStr] || { available: 0, occupied: 0, pct: 0 };
    },
    getPctClass(pct) {
      if (pct >= 100)
        return "pct-full";
      if (pct >= 75)
        return "pct-high";
      if (pct >= 50)
        return "pct-mid";
      return "pct-low";
    },
    getCategoryDayStats(group, day) {
      const s = this.categoryStatsByDay[`${group.id}_${day.dateStr}`] || { available: group.rooms.length, occupied: 0 };
      return { available: s.available, price: this.getCategoryDayPrice(group, day) };
    },
    getRoomCategoryPrice(catId) {
      const room = this.rooms.find((r) => r.hotel_category_id == catId);
      if (room && room.rates && room.rates.length) {
        return room.rates[0].price || 0;
      }
      return 0;
    },
    formatPrice(val) {
      if (!val)
        return "0.00";
      return Number(val).toFixed(2);
    },
    async loadDailySalesTotals() {
      var _a, _b;
      try {
        const endDate = new Date(this.startDate);
        endDate.setDate(this.startDate.getDate() + this.visibleDays - 1);
        const response = await this.$http.get("/hotels/reservations/calendar/sales-totals", {
          params: { start_date: this.toStr(this.startDate), end_date: this.toStr(endDate) }
        });
        const daily = ((_a = response.data) == null ? void 0 : _a.daily) || {};
        const byCategory = ((_b = response.data) == null ? void 0 : _b.by_category) || {};
        const dailyOut = {};
        Object.keys(daily).forEach((k) => {
          dailyOut[k] = parseFloat(daily[k] || 0);
        });
        const catOut = {};
        Object.keys(byCategory).forEach((k) => {
          catOut[k] = parseFloat(byCategory[k] || 0);
        });
        this.dailySalesTotals = dailyOut;
        this.categoryDailySales = catOut;
      } catch (e) {
        console.error("Error getting sales totals:", e);
        this.dailySalesTotals = {};
        this.categoryDailySales = {};
      }
    },
    getDaySalesTotal(day) {
      return this.dailySalesTotals[this.toStr(day.date)] || 0;
    },
    getCategoryDayPrice(group, day) {
      const key = `${this.toStr(day.date)}_${group.id}`;
      return this.categoryDailySales[key] || 0;
    },
    /* ── Bar Calculation ── */
    getRoomBars(roomId) {
      return this.barsByRoom[roomId] || [];
    },
    getRoomHourBars(roomId) {
      return this.hourlyBarsByRoom[roomId] || [];
    },
    getRoomMaintenanceBars(roomId) {
      return this.maintenanceBarsByRoom[roomId] || [];
    },
    // Clic en una celda de hora (modo Día): crear reserva con fecha y hora.
    onHourCellClick(room, hour) {
      if (!this.selectedDay)
        return;
      const dayT = this.selectedDay.date.getTime();
      const hit = this.reservations.find((r) => {
        if (r.hotel_room_id != room.id)
          return false;
        const s = this.parseDate(r.start_date), e = this.parseDate(r.end_date);
        if (dayT < s.getTime() || dayT > e.getTime())
          return false;
        const startH = s.getTime() === dayT ? this.parseTimeToFloat(r.input_time, 0) : 0;
        const endH = e.getTime() === dayT ? this.parseTimeToFloat(r.output_time, 24) : 24;
        return hour.h >= Math.floor(startH) && hour.h < Math.ceil(endH);
      });
      if (hit) {
        this.openDetails(hit);
        return;
      }
      const params = new URLSearchParams({
        is_reservation: "true",
        input_date: this.selectedDay.dateStr,
        input_time: hour.label,
        source: "calendar",
        t: Date.now().toString()
      });
      window.location.href = `/hotels/reception/${room.id}/rent?${params.toString()}`;
    },
    isSearchMatch(bar) {
      const q = (this.searchQuery || "").trim().toLowerCase();
      return !!q && String(bar.customer_name || "").toLowerCase().includes(q);
    },
    getBarClass(bar) {
      const st = String(bar.status || "").toUpperCase();
      if (st === "CANCELLED")
        return "bars-cancelled";
      if (st === "FINALIZADO" || st === "CHECKED_OUT")
        return "bars-finalized";
      const payClass = {
        paid: "bars-paid",
        partial: "bars-partial",
        unpaid: "bars-unpaid"
      }[bar.payment_state] || "bars-unpaid";
      return payClass + (bar.is_reserve ? " bar-booking" : " bar-stay");
    },
    // Ícono dentro de la barra: 📅 reserva futura · 🛏️ estancia en curso.
    getBarIcon(bar) {
      const st = String(bar.status || "").toUpperCase();
      if (st === "CANCELLED")
        return "✕";
      if (st === "FINALIZADO" || st === "CHECKED_OUT")
        return "✓";
      return bar.is_reserve ? "📅" : "🛏️";
    },
    // Etiqueta de pago legible para el tooltip / leyenda.
    paymentLabel(state) {
      return { paid: "Pagado", partial: "Adelanto / parcial", unpaid: "Sin pagar" }[state] || "Sin pagar";
    },
    // Tooltip de la barra: cliente + tipo + estado de pago y saldo.
    getBarTitle(bar) {
      const st = String(bar.status || "").toUpperCase();
      const parts = [bar.customer_name];
      if (st === "CANCELLED") {
        parts.push("Cancelada");
        return parts.join(" — ");
      }
      if (st === "FINALIZADO" || st === "CHECKED_OUT") {
        parts.push("Finalizada");
        return parts.join(" — ");
      }
      parts.push(bar.is_reserve ? "Reserva" : "En curso");
      parts.push(this.paymentLabel(bar.payment_state));
      if (Number(bar.debt) > 0)
        parts.push("Debe S/ " + this.formatPrice(bar.debt));
      return parts.join(" — ");
    },
    /* ── Labels ── */
    getRoomStatusLabel(s) {
      return { DISPONIBLE: "Disponible", OCUPADO: "Ocupada", MANTENIMIENTO: "Mantenimiento", LIMPIEZA: "Limpieza" }[s] || s || "";
    },
    getRoomStatusIcon(s) {
      return { OCUPADO: "★", MANTENIMIENTO: "▲", LIMPIEZA: "×", DISPONIBLE: "□" }[s] || "";
    },
    getStatusLabel(s) {
      return { confirmed: "Confirmada", pending: "Pendiente", cancelled: "Cancelada", checked_in: "Check-in", checked_out: "Check-out", ACTIVE: "Activa", FINALIZADO: "Finalizado" }[s] || s || "—";
    },
    getTravelReasonLabel(v) {
      if (!v)
        return "—";
      const r = this.travelReasons.find((x) => x.value === v);
      return r ? r.label : v;
    },
    getReservationOriginLabel(v) {
      if (!v)
        return "—";
      const r = this.reservationOrigins.find((x) => x.value === v);
      return r ? r.label : v;
    },
    // Cualquier reserva no finalizada es editable. El status real puede ser
    // 'INICIADO' (default), 'ACTIVE', 'confirmed', 'pending', 'checked_in', etc.
    // La única razón para bloquear edición es 'FINALIZADO'.
    isEditableStatus(status) {
      if (!status)
        return true;
      const s = String(status).toUpperCase();
      return s !== "FINALIZADO" && s !== "CANCELLED" && s !== "CHECKED_OUT";
    },
    /* ── Drag-to-select (arrastrar varios días) ── */
    // El usuario mantiene presionado sobre una celda y arrastra: al soltar,
    // se abre la página de crear reserva con el rango de fechas marcado.
    onCellMouseDown(room, dayIdx) {
      this.dragging = true;
      this.dragRoom = room;
      this.dragStartIdx = dayIdx;
      this.dragEndIdx = dayIdx;
    },
    onCellMouseEnter(roomId, dayIdx) {
      if (!this.dragging || !this.dragRoom || this.dragRoom.id !== roomId)
        return;
      this.dragEndIdx = dayIdx;
    },
    isCellSelected(roomId, dayIdx) {
      if (!this.dragging || !this.dragRoom || this.dragRoom.id !== roomId)
        return false;
      const lo = Math.min(this.dragStartIdx, this.dragEndIdx);
      const hi = Math.max(this.dragStartIdx, this.dragEndIdx);
      return dayIdx >= lo && dayIdx <= hi;
    },
    finishDrag() {
      if (!this.dragging)
        return;
      const room = this.dragRoom;
      const lo = Math.min(this.dragStartIdx, this.dragEndIdx);
      const hi = Math.max(this.dragStartIdx, this.dragEndIdx);
      this.dragging = false;
      this.dragRoom = null;
      this.dragStartIdx = null;
      this.dragEndIdx = null;
      if (!room)
        return;
      const startDay = this.days[lo];
      const endDay = this.days[hi];
      if (!startDay || !endDay)
        return;
      if (lo === hi) {
        this.onCellClick(room, startDay);
        return;
      }
      this.promptCellAction(room, startDay, endDay);
    },
    /* ── Actions ── */
    onCellClick(room, day) {
      const hit = this.reservations.find((r) => {
        if (r.hotel_room_id != room.id)
          return false;
        const s = this.parseDate(r.start_date), e = this.parseDate(r.end_date);
        return day.date >= s && day.date <= e;
      });
      if (hit) {
        this.openDetails(hit);
      } else {
        this.promptCellAction(room, day, day);
      }
    },
    /* ── Elección tras seleccionar días: reservar o mantenimiento ── */
    promptCellAction(room, startDay, endDay) {
      this.pendingSelection = {
        room,
        startDay,
        endDay,
        isRange: startDay.dateStr !== endDay.dateStr
      };
      this.actionStep = "choose";
      this.maintenanceReason = "";
      this.showActionChoice = true;
    },
    cancelActionChoice() {
      this.showActionChoice = false;
      this.pendingSelection = null;
      this.actionStep = "choose";
      this.maintenanceReason = "";
    },
    chooseReserve() {
      const p = this.pendingSelection;
      if (!p)
        return;
      const params = new URLSearchParams({
        is_reservation: "true",
        input_date: p.startDay.dateStr,
        source: "calendar",
        t: Date.now().toString()
      });
      if (p.isRange) {
        const out = new Date(p.endDay.date);
        out.setDate(out.getDate() + 1);
        params.set("output_date", this.toStr(out));
      }
      window.location.href = `/hotels/reception/${p.room.id}/rent?${params.toString()}`;
    },
    async confirmMaintenance() {
      var _a, _b, _c, _d;
      const p = this.pendingSelection;
      if (!p)
        return;
      this.savingMaintenance = true;
      try {
        const r = await this.$http.post("/hotels/reservations/calendar/maintenance/store", {
          hotel_room_id: p.room.id,
          start_date: p.startDay.dateStr,
          end_date: p.endDay.dateStr,
          reason: this.maintenanceReason || null
        });
        if ((_a = r.data) == null ? void 0 : _a.success) {
          this.$message.success(r.data.message || "Mantenimiento programado.");
          this.cancelActionChoice();
          await this.loadRooms();
          await this.loadReservations();
        } else {
          this.$message.error(((_b = r.data) == null ? void 0 : _b.message) || "No se pudo programar el mantenimiento.");
        }
      } catch (e) {
        const msg = ((_d = (_c = e == null ? void 0 : e.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "Error al programar el mantenimiento.";
        this.$message.error(msg);
      } finally {
        this.savingMaintenance = false;
      }
    },
    confirmDeleteMaintenance(mb) {
      this.$confirm("¿Eliminar este periodo de mantenimiento? La habitación volverá a estar disponible.", "Eliminar mantenimiento", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning",
        confirmButtonClass: "el-button--danger"
      }).then(async () => {
        var _a, _b, _c, _d;
        try {
          const r = await this.$http.delete(`/hotels/reservations/calendar/maintenance/${mb.id}/delete`);
          if (((_a = r.data) == null ? void 0 : _a.success) === false) {
            this.$message.error(r.data.message || "No se pudo eliminar el mantenimiento.");
            return;
          }
          this.$message.success(((_b = r.data) == null ? void 0 : _b.message) || "Mantenimiento eliminado.");
          await this.loadRooms();
          await this.loadReservations();
        } catch (e) {
          const msg = ((_d = (_c = e == null ? void 0 : e.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "Error al eliminar el mantenimiento.";
          this.$message.error(msg);
        }
      }).catch(() => {
      });
    },
    emptyEditForm() {
      return {
        id: null,
        customer_id: null,
        customer: { id: null, name: "", telephone: "", address: "", email: "", number: "", identity_document_type_id: null },
        hotel_room_id: null,
        hotel_rate_id: null,
        input_date: "",
        input_time: "",
        output_date: "",
        output_time: "",
        duration: 1,
        adults: 1,
        children: 0,
        quantity_persons: 1,
        towels: 1,
        license_plate: "",
        travel_reason: "",
        reservation_origin: "",
        notes: "",
        rental_price: 0,
        _availableRates: []
      };
    },
    async openDetails(res) {
      var _a;
      this.editing = false;
      this.detail = null;
      this.showDetail = true;
      this.loadingDetail = true;
      try {
        const r = await this.$http.get(`/hotels/reservations/calendar/${res.id}/details`);
        this.detail = ((_a = r.data) == null ? void 0 : _a.data) || null;
        this.populateEditForm(this.detail);
      } catch (e) {
        console.error("Error cargando detalle de reserva:", e);
        this.detail = { ...res };
        this.populateEditForm(null, res);
      } finally {
        this.loadingDetail = false;
      }
    },
    // Emite la nota de venta de la reserva y abre el modal de opciones
    // (el mismo del checkout: formatos, envío por correo/WhatsApp).
    // Constancia de reserva en PDF para enviar al huésped (se abre en otra
    // pestaña; desde ahí se descarga o se comparte).
    onVoucherCommand(cmd) {
      if (cmd === "wa-no-prices")
        return this.sendVoucherWhatsapp(false);
      this.openReservationVoucher(false);
    },
    // Envía la constancia en PDF al WhatsApp del huésped (como las notas de venta).
    async sendVoucherWhatsapp(withPrices = true) {
      if (!this.detail || !this.detail.id)
        return;
      const current = String(this.detail.customer && this.detail.customer.telephone || this.detail.customer_telephone || "").replace(/\D/g, "");
      let phone;
      try {
        const res = await this.$prompt("Celular del huésped (se le enviará la constancia en PDF):", "Enviar constancia por WhatsApp", {
          confirmButtonText: "Enviar",
          cancelButtonText: "Cancelar",
          inputValue: current,
          inputPlaceholder: "9xxxxxxxx",
          inputValidator: (v) => String(v || "").replace(/\D/g, "").length >= 9 || "Ingrese un celular válido"
        });
        phone = res.value;
      } catch (e) {
        return;
      }
      this.sendingVoucherWa = true;
      try {
        const { data } = await this.$http.post(`/hotels/reservations/calendar/${this.detail.id}/voucher/whatsapp`, { phone, prices: withPrices ? "1" : "0" });
        this.$message[data.success ? "success" : "error"](data.message || (data.success ? "Enviado" : "No se pudo enviar"));
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo enviar por WhatsApp");
      } finally {
        this.sendingVoucherWa = false;
      }
    },
    openReservationVoucher(withPrices = true) {
      if (!this.detail || !this.detail.id)
        return;
      const query = withPrices ? "" : "?prices=0";
      window.open(`/hotels/reservations/calendar/${this.detail.id}/voucher${query}`, "_blank");
    },
    async generateSaleNote() {
      var _a, _b;
      if (!this.detail || !this.detail.id)
        return;
      this.generatingSaleNote = true;
      try {
        const { data } = await this.$http.post(`/hotels/reception/${this.detail.id}/rent/sale-note`);
        if (!data.success) {
          this.$message.error(data.message || "No se pudo generar la nota de venta.");
          return;
        }
        this.$message.success(data.message || "Nota de venta generada.");
        this.saleNoteId = data.sale_note_id;
        this.showDetail = false;
        this.showDialogSaleNoteOptions = true;
      } catch (e) {
        const message = ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo generar la nota de venta.";
        this.$message.error(message);
      } finally {
        this.generatingSaleNote = false;
      }
    },
    populateEditForm(detail, fallbackEvent) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
      if (detail) {
        this.editForm = {
          id: detail.id,
          customer_id: ((_a = detail.customer) == null ? void 0 : _a.id) || null,
          customer: {
            id: ((_b = detail.customer) == null ? void 0 : _b.id) || null,
            name: ((_c = detail.customer) == null ? void 0 : _c.name) || "",
            telephone: ((_d = detail.customer) == null ? void 0 : _d.telephone) || "",
            address: ((_e = detail.customer) == null ? void 0 : _e.address) || "",
            email: ((_f = detail.customer) == null ? void 0 : _f.email) || "",
            number: ((_g = detail.customer) == null ? void 0 : _g.number) || "",
            identity_document_type_id: ((_h = detail.customer) == null ? void 0 : _h.identity_document_type_id) || null
          },
          hotel_room_id: ((_i = detail.room) == null ? void 0 : _i.id) || null,
          hotel_rate_id: ((_j = detail.rate) == null ? void 0 : _j.hotel_rate_id) || null,
          input_date: ((_k = detail.dates) == null ? void 0 : _k.input_date) || "",
          input_time: (((_l = detail.dates) == null ? void 0 : _l.input_time) || "").slice(0, 5),
          output_date: ((_m = detail.dates) == null ? void 0 : _m.output_date) || "",
          output_time: (((_n = detail.dates) == null ? void 0 : _n.output_time) || "").slice(0, 5),
          duration: ((_o = detail.dates) == null ? void 0 : _o.duration) || 1,
          adults: detail.adults ?? 1,
          children: detail.children ?? 0,
          quantity_persons: detail.quantity_persons ?? 1,
          towels: detail.towels ?? 1,
          license_plate: detail.license_plate || "",
          travel_reason: detail.travel_reason || "",
          reservation_origin: detail.reservation_origin || "",
          notes: detail.notes || "",
          rental_price: ((_p = detail.rate) == null ? void 0 : _p.rental_price) || 0,
          _availableRates: ((_q = detail.room) == null ? void 0 : _q.rates) || []
        };
      } else if (fallbackEvent) {
        this.editForm = {
          ...this.emptyEditForm(),
          id: fallbackEvent.id,
          hotel_room_id: fallbackEvent.hotel_room_id,
          hotel_rate_id: fallbackEvent.hotel_rate_id,
          input_date: fallbackEvent.start_date,
          input_time: (fallbackEvent.input_time || "").slice(0, 5),
          output_date: fallbackEvent.end_date,
          output_time: (fallbackEvent.output_time || "").slice(0, 5),
          duration: fallbackEvent.duration || 1,
          adults: fallbackEvent.adults ?? 1,
          children: fallbackEvent.children ?? 0,
          quantity_persons: fallbackEvent.quantity_persons ?? 1,
          towels: fallbackEvent.towels ?? 1,
          license_plate: fallbackEvent.license_plate || "",
          travel_reason: fallbackEvent.travel_reason || "",
          reservation_origin: fallbackEvent.reservation_origin || "",
          notes: fallbackEvent.notes || "",
          customer: {
            ...this.emptyEditForm().customer,
            id: fallbackEvent.customer_id || null,
            name: fallbackEvent.customer_name || "",
            telephone: fallbackEvent.customer_telephone || "",
            address: fallbackEvent.customer_address || "",
            number: fallbackEvent.customer_number || ""
          },
          customer_id: fallbackEvent.customer_id || null
        };
      }
    },
    startEdit() {
      var _a;
      this.editing = true;
      if (!((_a = this.editForm._availableRates) == null ? void 0 : _a.length) && this.editForm.hotel_room_id) {
        this.loadRatesForRoom(this.editForm.hotel_room_id);
      }
    },
    cancelEdit() {
      this.editing = false;
      this.populateEditForm(this.detail);
    },
    async loadRatesForRoom(roomId) {
      var _a;
      try {
        const r = await this.$http.get(`/hotels/rooms/${roomId}/rates`);
        this.editForm._availableRates = (((_a = r.data) == null ? void 0 : _a.room_rates) || []).map((rr) => {
          var _a2, _b;
          return {
            hotel_rate_id: ((_a2 = rr.rate) == null ? void 0 : _a2.id) ?? rr.hotel_rate_id,
            rate_description: ((_b = rr.rate) == null ? void 0 : _b.description) ?? "",
            price: parseFloat(rr.price || 0)
          };
        });
      } catch (e) {
        console.error("Error tarifas:", e);
        this.editForm._availableRates = [];
      }
    },
    onEditRoomChange(roomId) {
      this.editForm.hotel_rate_id = null;
      this.editForm._availableRates = [];
      if (roomId)
        this.loadRatesForRoom(roomId);
    },
    onEditRateChange(rateId) {
      const rate = this.editForm._availableRates.find((r) => r.hotel_rate_id === rateId);
      if (rate)
        this.editForm.rental_price = rate.price;
    },
    recomputeDuration() {
      const a = this.parseDate(this.editForm.input_date);
      const b = this.parseDate(this.editForm.output_date);
      if (a && b && !isNaN(a) && !isNaN(b)) {
        const d = Math.max(1, this.daysBetween(a, b));
        this.editForm.duration = d;
      }
    },
    async saveEdit() {
      var _a, _b, _c, _d, _e, _f;
      if (!this.editForm.id)
        return;
      if (!((_a = this.editForm.customer) == null ? void 0 : _a.name)) {
        this.$message.warning("El nombre del cliente es obligatorio.");
        return;
      }
      if (!this.editForm.hotel_room_id || !this.editForm.hotel_rate_id) {
        this.$message.warning("Seleccione habitación y tarifa.");
        return;
      }
      if (!this.editForm.input_date || !this.editForm.output_date) {
        this.$message.warning("Seleccione fechas de ingreso y salida.");
        return;
      }
      if (this.parseDate(this.editForm.input_date) >= this.parseDate(this.editForm.output_date)) {
        this.$message.warning("La fecha de salida debe ser posterior a la de ingreso.");
        return;
      }
      this.saving = true;
      try {
        const payload = {
          customer_id: this.editForm.customer.id || this.editForm.customer_id,
          customer: { ...this.editForm.customer },
          hotel_room_id: this.editForm.hotel_room_id,
          hotel_rate_id: this.editForm.hotel_rate_id,
          input_date: this.editForm.input_date,
          input_time: this.editForm.input_time || "14:00",
          output_date: this.editForm.output_date,
          output_time: this.editForm.output_time || "12:00",
          duration: parseInt(this.editForm.duration, 10) || 1,
          adults: parseInt(this.editForm.adults, 10) || 0,
          children: parseInt(this.editForm.children, 10) || 0,
          quantity_persons: Math.max(1, (parseInt(this.editForm.adults, 10) || 0) + (parseInt(this.editForm.children, 10) || 0)),
          towels: parseInt(this.editForm.towels, 10) || 0,
          license_plate: this.editForm.license_plate || null,
          travel_reason: this.editForm.travel_reason || null,
          reservation_origin: this.editForm.reservation_origin || null,
          notes: this.editForm.notes || null
        };
        const r = await this.$http.put(`/hotels/reservations/calendar/${this.editForm.id}/update`, payload);
        if ((_b = r.data) == null ? void 0 : _b.success) {
          this.$message.success(r.data.message || "Reserva actualizada.");
          this.editing = false;
          await this.loadReservations();
          const fresh = await this.$http.get(`/hotels/reservations/calendar/${this.editForm.id}/details`);
          this.detail = ((_c = fresh.data) == null ? void 0 : _c.data) || this.detail;
          this.populateEditForm(this.detail);
        } else {
          this.$message.error(((_d = r.data) == null ? void 0 : _d.message) || "No se pudo actualizar la reserva.");
        }
      } catch (e) {
        const msg = ((_f = (_e = e == null ? void 0 : e.response) == null ? void 0 : _e.data) == null ? void 0 : _f.message) || "Error al actualizar la reserva.";
        this.$message.error(msg);
      } finally {
        this.saving = false;
      }
    },
    goToEdit(res) {
      if (res.status === "ACTIVE" || res.status === "checked_in") {
        window.location.href = `/hotels/reception/${res.id}/rent/checkout`;
      } else {
        window.location.href = `/hotels/reception/${res.hotel_room_id}/rent`;
      }
    },
    /* ── Cambiar de habitación una reserva ── */
    // Solo reservas que aún no ingresaron: una estadía en curso se cambia
    // desde Recepción (deja historial y mueve los cargos).
    canMoveRoom(res) {
      if (!res || !res.is_reserve)
        return false;
      const st = String(res.status || "").toUpperCase();
      return !["CANCELLED", "FINALIZADO", "CHECKED_OUT"].includes(st);
    },
    roomNameById(id) {
      const room = (this.rooms || []).find((r) => String(r.id) === String(id));
      return room ? room.name : "-";
    },
    onBarDragStart(bar, event) {
      if (!this.canMoveRoom(bar)) {
        event.preventDefault();
        return;
      }
      this.draggedBar = bar;
      try {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(bar.id));
      } catch (e) {
      }
    },
    onBarDragEnd() {
      this.draggedBar = null;
      this.dragOverRoomId = null;
    },
    onRowDragOver(room) {
      if (this.draggedBar)
        this.dragOverRoomId = room.id;
    },
    onRowDragLeave(room) {
      if (this.dragOverRoomId === room.id)
        this.dragOverRoomId = null;
    },
    onRowDrop(room) {
      const bar = this.draggedBar;
      this.onBarDragEnd();
      if (!bar || String(bar.hotel_room_id) === String(room.id))
        return;
      this.confirmMoveRoom(bar, room.id);
    },
    openMoveRoom(res) {
      this.moveRoom = { visible: true, res, targetId: null };
    },
    async confirmMoveRoom(res, targetId) {
      const fromId = res.hotel_room_id || res.room && res.room.id;
      const name = res.customer_name || res.customer && res.customer.name || "la reserva";
      try {
        await this.$confirm(
          `¿Cambiar la reserva de ${name} de la habitación ${this.roomNameById(fromId)} a la habitación ${this.roomNameById(targetId)}?`,
          "Confirmar cambio de habitación",
          { type: "warning", confirmButtonText: "Sí, cambiar", cancelButtonText: "No" }
        );
      } catch (e) {
        return;
      }
      this.moving = true;
      try {
        const r = await this.$http.put(`/hotels/reservations/calendar/${res.id}/update`, { hotel_room_id: targetId });
        if (r.data && r.data.success) {
          this.$message.success(`Reserva cambiada a la habitación ${this.roomNameById(targetId)}.`);
          this.moveRoom.visible = false;
          await this.loadReservations();
          if (this.showDetail && this.detail && this.detail.id === res.id) {
            const fresh = await this.$http.get(`/hotels/reservations/calendar/${res.id}/details`);
            this.detail = fresh.data && fresh.data.data || this.detail;
          }
        } else {
          this.$message.error(r.data && r.data.message || "No se pudo cambiar la habitación.");
        }
      } catch (error) {
        const data = error.response && error.response.data;
        this.$message.error(data && data.message || "No se pudo cambiar la habitación.");
      } finally {
        this.moving = false;
      }
    },
    goToEditMode(res) {
      var _a;
      const roomId = ((_a = res.room) == null ? void 0 : _a.id) || res.hotel_room_id || res.room_id;
      console.log("goToEditMode - res:", res);
      console.log("goToEditMode - roomId:", roomId);
      if (!roomId) {
        console.error("No se encontró ID de habitación para la reserva:", res);
        this.$message.error("No se puede editar la reserva: no se encontró la habitación asociada");
        return;
      }
      const baseUrl = `/hotels/reception/${roomId}/rent`;
      const params = new URLSearchParams({
        reservation_id: res.id.toString(),
        edit_mode: "true",
        source: "calendar_edit",
        t: Date.now().toString()
      });
      window.location.href = `${baseUrl}?${params.toString()}`;
    },
    newReservation() {
      this.showReservationPopup = true;
    },
    // ---- Exportación del reporte de reservas ----
    openExport() {
      const base = this.days && this.days.length ? this.days[0].date : /* @__PURE__ */ new Date();
      const today = /* @__PURE__ */ new Date();
      const inView = this.days && this.days.some((d) => d.isToday);
      const day = this.toDateInput(inView ? today : base);
      this.exportForm.start = day;
      this.exportForm.end = this.days && this.days.length ? this.toDateInput(this.days[this.days.length - 1].date) : day;
      this.showExport = true;
    },
    setExportMode(mode) {
      this.exportForm.mode = mode;
      if (mode === "day") {
        this.exportForm.end = this.exportForm.start;
      } else if (!this.exportForm.end || this.exportForm.end < this.exportForm.start) {
        this.exportForm.end = this.exportForm.start;
      }
    },
    toDateInput(date) {
      const d = new Date(date);
      const p = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    },
    // `format`: 'pdf' abre la hoja lista para imprimir, 'xlsx' baja la
    // planilla. Los filtros y el rango son los mismos para los dos.
    downloadExport(format = "pdf") {
      const f = this.exportForm;
      if (!f.start) {
        this.$message.error("Selecciona la fecha del reporte.");
        return;
      }
      const start = f.start;
      const end = f.mode === "day" ? f.start : f.end || f.start;
      if (end < start) {
        this.$message.error("La fecha final no puede ser anterior a la inicial.");
        return;
      }
      const params = new URLSearchParams({ start, end, date_field: f.date_field });
      ["category_id", "room_id", "status", "payment_state", "origin"].forEach((key) => {
        if (f[key] !== null && f[key] !== "" && f[key] !== void 0) {
          params.append(key, f[key]);
        }
      });
      if (format === "pdf") {
        params.append("format", "pdf");
      }
      window.open(`/hotels/reservations/calendar/export?${params.toString()}`, "_blank");
      this.showExport = false;
    },
    selectRoomForReservation(room) {
      this.selectedRoom = room;
      this.showReservationPopup = false;
      window.location.href = this.getReservationUrl(room);
    },
    closeReservationPopup() {
      this.showReservationPopup = false;
      this.selectedRoom = null;
    },
    getReservationUrl(room) {
      const baseUrl = `/hotels/reception/${room.id}/rent`;
      const params = new URLSearchParams({
        is_reservation: "true",
        t: Date.now().toString(),
        source: "calendar"
      });
      return `${baseUrl}?${params.toString()}`;
    },
    deleteReservation(reservation) {
      const name = reservation.customer_name || reservation.customer && reservation.customer.name || "esta reserva";
      this.$confirm(`¿Está seguro de eliminar la reserva de ${name}?`, "Eliminar Reserva", {
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
        type: "warning",
        confirmButtonClass: "el-button--danger"
      }).then(() => {
        this.deleting = true;
        this.$http.delete(`/hotels/reservations/calendar/${reservation.id}/delete`).then((response) => {
          var _a, _b;
          if (((_a = response.data) == null ? void 0 : _a.success) === false) {
            this.$message.error(response.data.message || "No se pudo eliminar la reserva.");
            return;
          }
          this.$message.success(((_b = response.data) == null ? void 0 : _b.message) || "Reserva eliminada exitosamente");
          this.showDetail = false;
          this.loadReservations();
        }).catch((error) => {
          var _a, _b;
          const msg = ((_b = (_a = error == null ? void 0 : error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al eliminar la reserva.";
          this.$message.error(msg);
        }).finally(() => {
          this.deleting = false;
        });
      }).catch(() => {
      });
    }
  }
};
var _sfc_render = function render() {
  var _a, _b, _c2, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "rcal" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])]), _vm._v(" Calendario de Reservas ")]), _vm._m(0)]), _c("div", { staticClass: "rcal-toolbar" }, [_c("div", { staticClass: "rcal-tb-left" }, [_c("div", { staticClass: "rcal-view-btns" }, [_c("button", { staticClass: "rcal-vbtn", class: { active: _vm.viewMode === "list" }, attrs: { "title": "Vista lista" }, on: { "click": function($event) {
    _vm.viewMode = "list";
  } } }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "8", "y1": "6", "x2": "21", "y2": "6" } }), _c("line", { attrs: { "x1": "8", "y1": "12", "x2": "21", "y2": "12" } }), _c("line", { attrs: { "x1": "8", "y1": "18", "x2": "21", "y2": "18" } }), _c("line", { attrs: { "x1": "3", "y1": "6", "x2": "3.01", "y2": "6" } }), _c("line", { attrs: { "x1": "3", "y1": "12", "x2": "3.01", "y2": "12" } }), _c("line", { attrs: { "x1": "3", "y1": "18", "x2": "3.01", "y2": "18" } })])]), _c("button", { staticClass: "rcal-vbtn", class: { active: _vm.viewMode === "calendar" }, attrs: { "title": "Vista calendario" }, on: { "click": function($event) {
    _vm.viewMode = "calendar";
  } } }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "4", "width": "18", "height": "18", "rx": "2", "ry": "2" } }), _c("line", { attrs: { "x1": "16", "y1": "2", "x2": "16", "y2": "6" } }), _c("line", { attrs: { "x1": "8", "y1": "2", "x2": "8", "y2": "6" } }), _c("line", { attrs: { "x1": "3", "y1": "10", "x2": "21", "y2": "10" } })])]), _c("button", { staticClass: "rcal-vbtn", attrs: { "title": "Buscar" }, on: { "click": _vm.toggleSearch } }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("line", { attrs: { "x1": "21", "y1": "21", "x2": "16.65", "y2": "16.65" } })])]), _c("button", { staticClass: "rcal-vbtn", attrs: { "title": "Reporte de reservas (PDF / Excel)" }, on: { "click": _vm.openExport } }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" } }), _c("polyline", { attrs: { "points": "7 10 12 15 17 10" } }), _c("line", { attrs: { "x1": "12", "y1": "15", "x2": "12", "y2": "3" } })])]), _c("button", { staticClass: "rcal-vbtn rcal-vbtn-add", attrs: { "title": "Nueva reserva" }, on: { "click": _vm.newReservation } }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("line", { attrs: { "x1": "12", "y1": "5", "x2": "12", "y2": "19" } }), _c("line", { attrs: { "x1": "5", "y1": "12", "x2": "19", "y2": "12" } })])])]), _c("div", { staticClass: "rcal-nav" }, [_c("button", { staticClass: "rcal-nav-btn", attrs: { "title": "Anterior" }, on: { "click": _vm.navigatePrev } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "15 18 9 12 15 6" } })])]), _c("button", { staticClass: "rcal-nav-btn rcal-nav-today", on: { "click": _vm.goToday } }, [_vm._v("HOY")]), _c("button", { staticClass: "rcal-nav-btn", attrs: { "title": "Siguiente" }, on: { "click": _vm.navigateNext } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "9 18 15 12 9 6" } })])])]), _c("div", { staticClass: "rcal-period-btns" }, [_c("button", { staticClass: "rcal-pbtn", class: { active: _vm.periodMode === "day" }, on: { "click": function($event) {
    return _vm.applyPeriod("day");
  } } }, [_vm._v("Día")]), _c("button", { staticClass: "rcal-pbtn", class: { active: _vm.periodMode === "week" }, on: { "click": function($event) {
    return _vm.applyPeriod("week");
  } } }, [_vm._v("Semana")]), _c("button", { staticClass: "rcal-pbtn", class: { active: _vm.periodMode === "fortnight" }, on: { "click": function($event) {
    return _vm.applyPeriod("fortnight");
  } } }, [_vm._v("Quincena")]), _c("button", { staticClass: "rcal-pbtn", class: { active: _vm.periodMode === "month" }, on: { "click": function($event) {
    return _vm.applyPeriod("month");
  } } }, [_vm._v("Mes")])]), _c("el-date-picker", { staticClass: "rcal-range-picker", staticStyle: { "width": "240px", "margin-left": "8px" }, attrs: { "type": "daterange", "size": "small", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "range-separator": "a", "start-placeholder": "Desde", "end-placeholder": "Hasta", "clearable": true }, on: { "change": _vm.applyDateRange }, model: { value: _vm.dateRange, callback: function($$v) {
    _vm.dateRange = $$v;
  }, expression: "dateRange" } })], 1), _c("div", { staticClass: "rcal-tb-center" }, [_c("span", { staticClass: "rcal-month-title" }, [_vm._v(_vm._s(_vm.monthTitle))])]), _c("div", { staticClass: "rcal-tb-right" }, [_vm.searchOpen ? _c("div", { staticClass: "rcal-search-box" }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "11", "cy": "11", "r": "8" } }), _c("line", { attrs: { "x1": "21", "y1": "21", "x2": "16.65", "y2": "16.65" } })]), _c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.searchQuery, expression: "searchQuery" }], ref: "searchInput", staticClass: "rcal-search-input", attrs: { "placeholder": "Buscar reservas, huéspedes y más" }, domProps: { "value": _vm.searchQuery }, on: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "esc", 27, $event.key, ["Esc", "Escape"]))
      return null;
    _vm.searchOpen = false;
  }, "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.searchQuery = $event.target.value;
  } } })]) : _vm._e(), _c("select", { directives: [{ name: "model", rawName: "v-model", value: _vm.selectedCategory, expression: "selectedCategory" }], staticClass: "rcal-select", on: { "change": [function($event) {
    var $$selectedVal = Array.prototype.filter.call($event.target.options, function(o) {
      return o.selected;
    }).map(function(o) {
      var val = "_value" in o ? o._value : o.value;
      return val;
    });
    _vm.selectedCategory = $event.target.multiple ? $$selectedVal : $$selectedVal[0];
  }, _vm.applyFilters] } }, [_c("option", { domProps: { "value": null } }, [_vm._v("Todos los tipos de habitación")]), _vm._l(_vm.categories, function(c) {
    return _c("option", { key: c.id, domProps: { "value": c.id } }, [_vm._v(_vm._s(c.description))]);
  })], 2), _c("span", { staticClass: "rcal-tb-label" }, [_vm._v("Calendario")])])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "rcal-container" }, [_c("div", { ref: "calScroll", staticClass: "rcal-scroll" }, [_c("div", { staticClass: "rcal-grid", style: { minWidth: _vm.gridMinWidth + "px" } }, [!_vm.isHourly ? [_c("div", { staticClass: "rcal-row rcal-row-header" }, [_c("div", { staticClass: "rcal-room-cell rcal-corner" }), _c("div", { staticClass: "rcal-days-row" }, _vm._l(_vm.days, function(day) {
    return _c("div", { key: "gh" + day.dateStr, staticClass: "rcal-day-header", class: { "dh-today": day.isToday, "dh-weekend": day.isWeekend }, style: { width: _vm.dayCellWidth + "px" } }, [_c("div", { staticClass: "rcal-dh-avail" }, [_c("span", { staticClass: "rcal-dh-avail-num" }, [_vm._v(_vm._s(_vm.getDayAvailability(day).available))])]), _c("div", { staticClass: "rcal-dh-date" }, [_c("span", { staticClass: "rcal-dh-dayname" }, [_vm._v(_vm._s(day.shortName) + " " + _vm._s(day.dayNumber))])]), _c("div", { staticClass: "rcal-dh-pct", class: _vm.getPctClass(_vm.getDayAvailability(day).pct) }, [_vm._v(" " + _vm._s(_vm.getDayAvailability(day).pct.toFixed(_vm.periodMode === "month" ? 0 : 2)) + "% ")]), _vm.periodMode !== "month" ? _c("div", { staticClass: "rcal-dh-sales", class: { "dh-sales-today": day.isToday } }, [_c("small", [_vm._v("Ventas: S/ " + _vm._s(_vm.formatPrice(_vm.getDaySalesTotal(day))))])]) : _vm._e()]);
  }), 0)]), _vm._l(_vm.roomGroups, function(group) {
    return [_c("div", { key: "cat" + group.id, staticClass: "rcal-row rcal-row-category", on: { "click": function($event) {
      return _vm.toggleCategory(group.id);
    } } }, [_c("div", { staticClass: "rcal-room-cell rcal-cat-label" }, [_c("svg", { staticClass: "rcal-chevron", class: { "rcal-chevron-open": !_vm.collapsedCategories[group.id] }, attrs: { "width": "12", "height": "12", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "9 18 15 12 9 6" } })]), _c("span", [_vm._v(_vm._s(group.name))])]), _c("div", { staticClass: "rcal-days-row" }, _vm._l(_vm.days, function(day) {
      return _c("div", { key: "cc" + group.id + day.dateStr, staticClass: "rcal-day-cat-cell", class: { "dcc-today": day.isToday }, style: { width: _vm.dayCellWidth + "px" } }, [_c("div", { staticClass: "rcal-cat-stats" }, [_c("span", { staticClass: "rcal-cat-avail" }, [_vm._v(_vm._s(_vm.getCategoryDayStats(group, day).available))]), _c("span", { staticClass: "rcal-cat-price", class: { "price-highlight": day.isToday } }, [_vm._v(" S/ " + _vm._s(_vm.formatPrice(_vm.getCategoryDayStats(group, day).price)) + " ")])])]);
    }), 0)]), !_vm.collapsedCategories[group.id] ? _vm._l(group.rooms, function(room) {
      return _c("div", { key: "rm" + room.id, staticClass: "rcal-row rcal-row-room" }, [_c("div", { staticClass: "rcal-room-cell rcal-room-label" }, [_c("span", { staticClass: "rcal-room-name" }, [_vm._v(_vm._s(room.name))]), _c("span", { staticClass: "rcal-room-icons" }, [_vm.getRoomStatusIcon(room.status) ? _c("span", { staticClass: "rcal-room-icon", class: "ricon-" + room.status.toLowerCase(), attrs: { "title": _vm.getRoomStatusLabel(room.status) } }, [_vm._v(_vm._s(_vm.getRoomStatusIcon(room.status)))]) : _vm._e()])]), _c("div", { staticClass: "rcal-days-row rcal-days-body", class: { "rcal-drop-target": _vm.dragOverRoomId === room.id }, attrs: { "data-room": room.id }, on: { "dragover": function($event) {
        $event.preventDefault();
        return _vm.onRowDragOver(room);
      }, "dragleave": function($event) {
        return _vm.onRowDragLeave(room);
      }, "drop": function($event) {
        $event.preventDefault();
        return _vm.onRowDrop(room);
      } } }, [_vm._l(_vm.days, function(day, dayIdx) {
        return _c("div", { key: "dc" + room.id + day.dateStr, staticClass: "rcal-day-cell", class: { "dc-today": day.isToday, "dc-weekend": day.isWeekend, "dc-selecting": _vm.isCellSelected(room.id, dayIdx) }, style: { width: _vm.dayCellWidth + "px" }, on: { "mousedown": function($event) {
          if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "left", 37, $event.key, ["Left", "ArrowLeft"]))
            return null;
          if ("button" in $event && $event.button !== 0)
            return null;
          $event.preventDefault();
          return _vm.onCellMouseDown(room, dayIdx);
        }, "mouseenter": function($event) {
          return _vm.onCellMouseEnter(room.id, dayIdx);
        } } });
      }), _vm._l(_vm.getRoomBars(room.id), function(bar) {
        return _c("div", { key: "bar" + bar.id + "-" + bar.start_date, staticClass: "rcal-bar", class: [_vm.getBarClass(bar), { "rcal-bar-stacked": bar.isStacked, "rcal-bar-match": _vm.isSearchMatch(bar) }], style: bar.style, attrs: { "draggable": _vm.canMoveRoom(bar) ? "true" : "false", "title": _vm.getBarTitle(bar) + (_vm.canMoveRoom(bar) ? "\nArrastre a otra habitación para cambiarla" : "") }, on: { "dragstart": function($event) {
          return _vm.onBarDragStart(bar, $event);
        }, "dragend": _vm.onBarDragEnd, "click": function($event) {
          $event.stopPropagation();
          return _vm.openDetails(bar);
        } } }, [_c("span", { staticClass: "rcal-bar-text" }, [_c("span", { staticClass: "rcal-bar-ico" }, [_vm._v(_vm._s(_vm.getBarIcon(bar)))]), bar.isMultiGuest ? [_vm._v("+ ")] : _vm._e(), _vm._v(_vm._s(bar.customer_name) + " ")], 2)]);
      }), _vm._l(_vm.getRoomMaintenanceBars(room.id), function(mb) {
        return _c("div", { key: "mnt" + mb.id, staticClass: "rcal-bar rcal-bar-maintenance", style: mb.style, attrs: { "title": "Mantenimiento" + (mb.reason ? " — " + mb.reason : "") + " (clic para eliminar)" }, on: { "click": function($event) {
          $event.stopPropagation();
          return _vm.confirmDeleteMaintenance(mb);
        } } }, [_c("span", { staticClass: "rcal-bar-text" }, [_vm._v("🔧 Mantenimiento"), mb.reason ? [_vm._v(" · " + _vm._s(mb.reason))] : _vm._e()], 2)]);
      })], 2)]);
    }) : _vm._e()];
  })] : [_c("div", { staticClass: "rcal-row rcal-row-header" }, [_c("div", { staticClass: "rcal-room-cell rcal-corner" }, [_c("span", { staticClass: "rcal-hour-corner" }, [_vm._v(_vm._s(_vm.selectedDay ? _vm.selectedDay.shortName + " " + _vm.selectedDay.dayNumber : ""))])]), _c("div", { staticClass: "rcal-days-row" }, _vm._l(_vm.hours, function(h) {
    return _c("div", { key: "hh" + h.h, staticClass: "rcal-hour-header", class: { "hh-now": h.isCurrent }, style: { width: _vm.hourCellWidth + "px" } }, [_vm._v(" " + _vm._s(h.label) + " ")]);
  }), 0)]), _vm._l(_vm.roomGroups, function(group) {
    return [_c("div", { key: "hcat" + group.id, staticClass: "rcal-row rcal-row-category", on: { "click": function($event) {
      return _vm.toggleCategory(group.id);
    } } }, [_c("div", { staticClass: "rcal-room-cell rcal-cat-label" }, [_c("svg", { staticClass: "rcal-chevron", class: { "rcal-chevron-open": !_vm.collapsedCategories[group.id] }, attrs: { "width": "12", "height": "12", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("polyline", { attrs: { "points": "9 18 15 12 9 6" } })]), _c("span", [_vm._v(_vm._s(group.name))])]), _c("div", { staticClass: "rcal-days-row" }, _vm._l(_vm.hours, function(h) {
      return _c("div", { key: "hcc" + group.id + h.h, staticClass: "rcal-hour-cat-cell", class: { "hh-now": h.isCurrent }, style: { width: _vm.hourCellWidth + "px" } });
    }), 0)]), !_vm.collapsedCategories[group.id] ? _vm._l(group.rooms, function(room) {
      return _c("div", { key: "hrm" + room.id, staticClass: "rcal-row rcal-row-room" }, [_c("div", { staticClass: "rcal-room-cell rcal-room-label" }, [_c("span", { staticClass: "rcal-room-name" }, [_vm._v(_vm._s(room.name))]), _c("span", { staticClass: "rcal-room-icons" }, [_vm.getRoomStatusIcon(room.status) ? _c("span", { staticClass: "rcal-room-icon", class: "ricon-" + room.status.toLowerCase(), attrs: { "title": _vm.getRoomStatusLabel(room.status) } }, [_vm._v(_vm._s(_vm.getRoomStatusIcon(room.status)))]) : _vm._e()])]), _c("div", { staticClass: "rcal-days-row rcal-days-body", class: { "rcal-drop-target": _vm.dragOverRoomId === room.id }, attrs: { "data-room": room.id }, on: { "dragover": function($event) {
        $event.preventDefault();
        return _vm.onRowDragOver(room);
      }, "dragleave": function($event) {
        return _vm.onRowDragLeave(room);
      }, "drop": function($event) {
        $event.preventDefault();
        return _vm.onRowDrop(room);
      } } }, [_vm._l(_vm.hours, function(h) {
        return _c("div", { key: "hc" + room.id + h.h, staticClass: "rcal-hour-cell", class: { "hh-now": h.isCurrent }, style: { width: _vm.hourCellWidth + "px" }, on: { "click": function($event) {
          return _vm.onHourCellClick(room, h);
        } } });
      }), _vm._l(_vm.getRoomHourBars(room.id), function(bar) {
        return _c("div", { key: "hbar" + bar.id, staticClass: "rcal-bar", class: _vm.getBarClass(bar), style: bar.style, attrs: { "draggable": _vm.canMoveRoom(bar) ? "true" : "false", "title": _vm.getBarTitle(bar) + (_vm.canMoveRoom(bar) ? "\nArrastre a otra habitación para cambiarla" : "") }, on: { "dragstart": function($event) {
          return _vm.onBarDragStart(bar, $event);
        }, "dragend": _vm.onBarDragEnd, "click": function($event) {
          $event.stopPropagation();
          return _vm.openDetails(bar);
        } } }, [_c("span", { staticClass: "rcal-bar-text" }, [_c("span", { staticClass: "rcal-bar-ico" }, [_vm._v(_vm._s(_vm.getBarIcon(bar)))]), _vm._v(_vm._s(bar.customer_name) + " · " + _vm._s(bar.timeLabel) + " ")])]);
      })], 2)]);
    }) : _vm._e()];
  })], !_vm.roomGroups.length && !_vm.loading ? _c("div", { staticClass: "rcal-empty" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "40", "height": "40", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } })]), _c("span", [_vm._v("No hay habitaciones para mostrar")])]) : _vm._e()], 2)])]), _vm._m(1), _c("el-dialog", { attrs: { "visible": _vm.showDetail, "width": "640px", "custom-class": "rcal-modal", "show-close": true, "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showDetail = $event;
  }, "close": _vm.cancelEdit } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "rcal-modal-title" }, [_c("span", [_vm._v(_vm._s(_vm.editing ? "Editar Reserva" : "Reserva"))]), _vm.detail ? _c("span", { staticClass: "rcal-modal-badge", class: "mbadge-" + (_vm.detail.status || "default") }, [_vm._v(_vm._s(_vm.getStatusLabel(_vm.detail.status)))]) : _vm._e()])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingDetail, expression: "loadingDetail" }] }, [!_vm.editing && _vm.detail ? _c("div", { staticClass: "rcal-detail" }, [_c("div", { staticClass: "rcal-det-section" }, [_c("div", { staticClass: "rcal-det-title" }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" } }), _c("circle", { attrs: { "cx": "12", "cy": "7", "r": "4" } })]), _vm._v(" Cliente ")]), _c("div", { staticClass: "rcal-det-grid" }, [_c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Nombre")]), _c("span", [_vm._v(_vm._s(((_a = _vm.detail.customer) == null ? void 0 : _a.name) || _vm.detail.customer_name || "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Documento")]), _c("span", [_vm._v(_vm._s(((_b = _vm.detail.customer) == null ? void 0 : _b.number) || _vm.detail.customer_number || "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Teléfono")]), _c("span", [_vm._v(_vm._s(((_c2 = _vm.detail.customer) == null ? void 0 : _c2.telephone) || _vm.detail.customer_telephone || "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Dirección")]), _c("span", [_vm._v(_vm._s(((_d = _vm.detail.customer) == null ? void 0 : _d.address) || _vm.detail.customer_address || "—"))])])])]), _c("div", { staticClass: "rcal-det-section" }, [_c("div", { staticClass: "rcal-det-title" }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "4", "width": "18", "height": "18", "rx": "2", "ry": "2" } }), _c("line", { attrs: { "x1": "16", "y1": "2", "x2": "16", "y2": "6" } }), _c("line", { attrs: { "x1": "8", "y1": "2", "x2": "8", "y2": "6" } }), _c("line", { attrs: { "x1": "3", "y1": "10", "x2": "21", "y2": "10" } })]), _vm._v(" Estadía ")]), _c("div", { staticClass: "rcal-det-grid" }, [_c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Habitación")]), _c("span", [_vm._v(_vm._s(((_e = _vm.detail.room) == null ? void 0 : _e.name) || _vm.detail.room_name))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Categoría")]), _c("span", [_vm._v(_vm._s(((_f = _vm.detail.room) == null ? void 0 : _f.category) || _vm.detail.room_category))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Tarifa")]), _c("span", [_vm._v(_vm._s(((_g = _vm.detail.rate) == null ? void 0 : _g.rate_description) || "—") + " "), ((_h = _vm.detail.rate) == null ? void 0 : _h.rental_price) ? _c("small", [_vm._v("· S/ " + _vm._s(Number(_vm.detail.rate.rental_price).toFixed(2)))]) : _vm._e()])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Check-in")]), _c("span", [_vm._v(_vm._s(((_i = _vm.detail.dates) == null ? void 0 : _i.input_date) || _vm.detail.start_date) + " " + _vm._s((((_j = _vm.detail.dates) == null ? void 0 : _j.input_time) || _vm.detail.input_time || "").slice(0, 5)))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Check-out")]), _c("span", [_vm._v(_vm._s(((_k = _vm.detail.dates) == null ? void 0 : _k.output_date) || _vm.detail.end_date) + " " + _vm._s((((_l = _vm.detail.dates) == null ? void 0 : _l.output_time) || _vm.detail.output_time || "").slice(0, 5)))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Noches")]), _c("span", [_vm._v(_vm._s(((_m = _vm.detail.dates) == null ? void 0 : _m.duration) || _vm.detail.duration))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Adultos / Niños")]), _c("span", [_vm._v(_vm._s(_vm.detail.adults ?? "—") + " / " + _vm._s(_vm.detail.children ?? "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Toallas")]), _c("span", [_vm._v(_vm._s(_vm.detail.towels ?? "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Placa")]), _c("span", [_vm._v(_vm._s(_vm.detail.license_plate || "—"))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Motivo")]), _c("span", [_vm._v(_vm._s(_vm.getTravelReasonLabel(_vm.detail.travel_reason)))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Origen de la reserva")]), _c("span", [_vm._v(_vm._s(_vm.getReservationOriginLabel(_vm.detail.reservation_origin)))])]), _c("div", { staticClass: "rcal-det-field rcal-det-price" }, [_c("label", [_vm._v("Total")]), _c("span", [_vm._v("S/ " + _vm._s(Number(((_n = _vm.detail.totals) == null ? void 0 : _n.total) ?? _vm.detail.total ?? 0).toFixed(2)))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Pagado")]), _c("span", [_vm._v("S/ " + _vm._s(Number(((_o = _vm.detail.totals) == null ? void 0 : _o.paid) ?? 0).toFixed(2)))])]), _c("div", { staticClass: "rcal-det-field" }, [_c("label", [_vm._v("Saldo")]), _c("span", { staticClass: "rcal-det-debt", class: "debt-" + (((_p = _vm.detail.totals) == null ? void 0 : _p.payment_state) || "unpaid") }, [Number((_q = _vm.detail.totals) == null ? void 0 : _q.debt) > 0 ? [_vm._v("Debe S/ " + _vm._s(Number(_vm.detail.totals.debt).toFixed(2)))] : [_vm._v("Pagado ✓")]], 2)])])]), _vm.detail.notes ? _c("div", { staticClass: "rcal-det-section" }, [_c("div", { staticClass: "rcal-det-title" }, [_c("svg", { attrs: { "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" } }), _c("polyline", { attrs: { "points": "14 2 14 8 20 8" } }), _c("line", { attrs: { "x1": "16", "y1": "13", "x2": "8", "y2": "13" } }), _c("line", { attrs: { "x1": "16", "y1": "17", "x2": "8", "y2": "17" } })]), _vm._v(" Notas ")]), _c("p", { staticClass: "rcal-det-notes" }, [_vm._v(_vm._s(_vm.detail.notes))])]) : _vm._e()]) : _vm.editing ? _c("div", { staticClass: "rcal-edit" }, [_c("div", { staticClass: "rcal-det-section" }, [_c("div", { staticClass: "rcal-det-title" }, [_vm._v("Cliente")]), _c("div", { staticClass: "rcal-edit-grid" }, [_c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Nombre", "required": "" } }, [_c("el-input", { attrs: { "size": "small", "placeholder": "Nombre del cliente" }, model: { value: _vm.editForm.customer.name, callback: function($$v) {
    _vm.$set(_vm.editForm.customer, "name", $$v);
  }, expression: "editForm.customer.name" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Documento" } }, [_c("el-input", { attrs: { "size": "small" }, model: { value: _vm.editForm.customer.number, callback: function($$v) {
    _vm.$set(_vm.editForm.customer, "number", $$v);
  }, expression: "editForm.customer.number" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Teléfono" } }, [_c("el-input", { attrs: { "size": "small" }, model: { value: _vm.editForm.customer.telephone, callback: function($$v) {
    _vm.$set(_vm.editForm.customer, "telephone", $$v);
  }, expression: "editForm.customer.telephone" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Email" } }, [_c("el-input", { attrs: { "size": "small" }, model: { value: _vm.editForm.customer.email, callback: function($$v) {
    _vm.$set(_vm.editForm.customer, "email", $$v);
  }, expression: "editForm.customer.email" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field rcal-edit-field-wide", attrs: { "label": "Dirección" } }, [_c("el-input", { attrs: { "size": "small" }, model: { value: _vm.editForm.customer.address, callback: function($$v) {
    _vm.$set(_vm.editForm.customer, "address", $$v);
  }, expression: "editForm.customer.address" } })], 1)], 1)]), _c("div", { staticClass: "rcal-det-section" }, [_c("div", { staticClass: "rcal-det-title" }, [_vm._v("Estadía")]), _c("div", { staticClass: "rcal-edit-grid" }, [_c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Habitación", "required": "" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "filterable": "" }, on: { "change": _vm.onEditRoomChange }, model: { value: _vm.editForm.hotel_room_id, callback: function($$v) {
    _vm.$set(_vm.editForm, "hotel_room_id", $$v);
  }, expression: "editForm.hotel_room_id" } }, _vm._l(_vm.rooms, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": r.name } });
  }), 1)], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Tarifa", "required": "" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "disabled": !_vm.editForm.hotel_room_id }, on: { "change": _vm.onEditRateChange }, model: { value: _vm.editForm.hotel_rate_id, callback: function($$v) {
    _vm.$set(_vm.editForm, "hotel_rate_id", $$v);
  }, expression: "editForm.hotel_rate_id" } }, _vm._l(_vm.editForm._availableRates, function(rt) {
    return _c("el-option", { key: rt.hotel_rate_id, attrs: { "value": rt.hotel_rate_id, "label": `${rt.rate_description} — S/ ${Number(rt.price).toFixed(2)}` } });
  }), 1)], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Check-in", "required": "" } }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "size": "small", "value-format": "yyyy-MM-dd", "placeholder": "Fecha" }, on: { "change": _vm.recomputeDuration }, model: { value: _vm.editForm.input_date, callback: function($$v) {
    _vm.$set(_vm.editForm, "input_date", $$v);
  }, expression: "editForm.input_date" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Hora ingreso" } }, [_c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "picker-options": { start: "00:00", step: "00:15", end: "23:45" }, "placeholder": "--:--" }, model: { value: _vm.editForm.input_time, callback: function($$v) {
    _vm.$set(_vm.editForm, "input_time", $$v);
  }, expression: "editForm.input_time" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Check-out", "required": "" } }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "size": "small", "value-format": "yyyy-MM-dd", "placeholder": "Fecha" }, on: { "change": _vm.recomputeDuration }, model: { value: _vm.editForm.output_date, callback: function($$v) {
    _vm.$set(_vm.editForm, "output_date", $$v);
  }, expression: "editForm.output_date" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Hora salida" } }, [_c("el-time-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "picker-options": { start: "00:00", step: "00:15", end: "23:45" }, "placeholder": "--:--" }, model: { value: _vm.editForm.output_time, callback: function($$v) {
    _vm.$set(_vm.editForm, "output_time", $$v);
  }, expression: "editForm.output_time" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Noches" } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 1, "size": "small", "controls-position": "right" }, model: { value: _vm.editForm.duration, callback: function($$v) {
    _vm.$set(_vm.editForm, "duration", $$v);
  }, expression: "editForm.duration" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Adultos" } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "size": "small", "controls-position": "right" }, model: { value: _vm.editForm.adults, callback: function($$v) {
    _vm.$set(_vm.editForm, "adults", $$v);
  }, expression: "editForm.adults" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Niños" } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "size": "small", "controls-position": "right" }, model: { value: _vm.editForm.children, callback: function($$v) {
    _vm.$set(_vm.editForm, "children", $$v);
  }, expression: "editForm.children" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Toallas" } }, [_c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "size": "small", "controls-position": "right" }, model: { value: _vm.editForm.towels, callback: function($$v) {
    _vm.$set(_vm.editForm, "towels", $$v);
  }, expression: "editForm.towels" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Placa" } }, [_c("el-input", { attrs: { "size": "small", "placeholder": "—" }, on: { "input": (v) => _vm.editForm.license_plate = (v || "").toUpperCase() }, model: { value: _vm.editForm.license_plate, callback: function($$v) {
    _vm.$set(_vm.editForm, "license_plate", $$v);
  }, expression: "editForm.license_plate" } })], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Motivo del viaje" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "" }, model: { value: _vm.editForm.travel_reason, callback: function($$v) {
    _vm.$set(_vm.editForm, "travel_reason", $$v);
  }, expression: "editForm.travel_reason" } }, _vm._l(_vm.travelReasons, function(r) {
    return _c("el-option", { key: r.value, attrs: { "value": r.value, "label": r.label } });
  }), 1)], 1), _c("el-form-item", { staticClass: "rcal-edit-field", attrs: { "label": "Origen de la reserva" } }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "" }, model: { value: _vm.editForm.reservation_origin, callback: function($$v) {
    _vm.$set(_vm.editForm, "reservation_origin", $$v);
  }, expression: "editForm.reservation_origin" } }, _vm._l(_vm.reservationOrigins, function(o) {
    return _c("el-option", { key: o.value, attrs: { "value": o.value, "label": o.label } });
  }), 1)], 1), _c("el-form-item", { staticClass: "rcal-edit-field rcal-edit-field-wide", attrs: { "label": "Notas" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 2, "size": "small", "placeholder": "Observaciones..." }, model: { value: _vm.editForm.notes, callback: function($$v) {
    _vm.$set(_vm.editForm, "notes", $$v);
  }, expression: "editForm.notes" } })], 1)], 1)])]) : _vm._e()]), _c("div", { staticClass: "rcal-modal-footer", attrs: { "slot": "footer" }, slot: "footer" }, [!_vm.editing ? [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.showDetail = false;
  } } }, [_vm._v("Cerrar")]), _vm.canGenerateSaleNote ? _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.generatingSaleNote }, on: { "click": _vm.generateSaleNote } }, [_vm._v(" Nota de venta ")]) : _vm._e(), _vm.detail && _vm.detail.id ? _c("el-dropdown", { attrs: { "split-button": "", "size": "small", "type": "primary" }, on: { "click": function($event) {
    return _vm.openReservationVoucher(true);
  }, "command": _vm.onVoucherCommand } }, [_vm._v(" Constancia PDF "), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": "no-prices" } }, [_vm._v("Sin precios")]), _c("el-dropdown-item", { attrs: { "command": "wa-no-prices" } }, [_vm._v("Enviar por WhatsApp sin precios")])], 1)], 1) : _vm._e(), _vm.detail && _vm.detail.id ? _c("el-button", { attrs: { "size": "small", "type": "success", "icon": "el-icon-chat-dot-round", "loading": _vm.sendingVoucherWa }, on: { "click": function($event) {
    return _vm.sendVoucherWhatsapp(true);
  } } }, [_vm._v(" Enviar por WhatsApp ")]) : _vm._e(), _vm.isEditableStatus(_vm.detail && _vm.detail.status) ? _c("el-button", { attrs: { "size": "small", "type": "danger", "loading": _vm.deleting }, on: { "click": function($event) {
    return _vm.deleteReservation(_vm.detail);
  } } }, [_vm._v(" Eliminar ")]) : _vm._e(), _vm.canMoveRoom(_vm.detail) ? _c("el-button", { attrs: { "size": "small", "type": "warning", "plain": "" }, on: { "click": function($event) {
    return _vm.openMoveRoom(_vm.detail);
  } } }, [_vm._v(" Cambiar habitación ")]) : _vm._e(), _vm.isEditableStatus(_vm.detail && _vm.detail.status) ? _c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    return _vm.goToEditMode(_vm.detail);
  } } }, [_vm._v(" Editar ")]) : _vm._e(), _vm.isEditableStatus(_vm.detail && _vm.detail.status) ? _c("el-button", { attrs: { "size": "small", "type": "primary" }, on: { "click": function($event) {
    return _vm.goToEdit(_vm.detail);
  } } }, [_vm._v(" Gestionar ")]) : _vm._e()] : [_c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.cancelEdit } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.saving }, on: { "click": _vm.saveEdit } }, [_vm._v("Guardar cambios")])]], 2)], 2), _c("el-dialog", { attrs: { "visible": _vm.moveRoom.visible, "title": "Cambiar habitación", "width": "420px", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.moveRoom, "visible", $event);
  } } }, [_vm.moveRoom.res ? _c("p", { staticClass: "mb-2" }, [_vm._v(" Reserva de "), _c("b", [_vm._v(_vm._s(_vm.moveRoom.res.customer_name || _vm.moveRoom.res.customer && _vm.moveRoom.res.customer.name))]), _vm._v(", ahora en "), _c("b", [_vm._v(_vm._s(_vm.roomNameById(_vm.moveRoom.res.hotel_room_id || _vm.moveRoom.res.room && _vm.moveRoom.res.room.id)))]), _vm._v(". ")]) : _vm._e(), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "", "placeholder": "Nueva habitación" }, model: { value: _vm.moveRoom.targetId, callback: function($$v) {
    _vm.$set(_vm.moveRoom, "targetId", $$v);
  }, expression: "moveRoom.targetId" } }, _vm._l(_vm.moveRoomOptions, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": r.name + (r.category && r.category.description ? " — " + r.category.description : "") } });
  }), 1), _c("p", { staticClass: "text-muted small mt-2 mb-0" }, [_vm._v("Se mantienen las fechas y el precio de la reserva.")]), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.moveRoom.visible = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.moving, "disabled": !_vm.moveRoom.targetId }, on: { "click": function($event) {
    return _vm.confirmMoveRoom(_vm.moveRoom.res, _vm.moveRoom.targetId);
  } } }, [_vm._v("Cambiar")])], 1)], 1), _c("el-dialog", { attrs: { "visible": _vm.showReservationPopup, "width": "1450px", "custom-class": "rcal-modal rcal-modal-compact", "show-close": true, "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showReservationPopup = $event;
  } } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "rcal-modal-title" }, [_c("span", [_vm._v("Seleccionar Habitación")])])]), _c("div", { staticClass: "room-selection-grid" }, _vm._l(_vm.reservationRooms, function(room) {
    var _a2, _b2;
    return _c("div", { key: room.id, staticClass: "room-card room-card-compact", on: { "click": function($event) {
      return _vm.selectRoomForReservation(room);
    } } }, [_c("div", { staticClass: "room-card-header" }, [_c("h4", [_vm._v(_vm._s(room.name))]), _c("span", { staticClass: "room-category" }, [_vm._v(_vm._s(((_a2 = room.category) == null ? void 0 : _a2.description) || "Sin categoría"))])]), _c("div", { staticClass: "room-card-body" }, [_c("p", { staticClass: "room-status", class: "status-" + room.status.toLowerCase() }, [_vm._v(" " + _vm._s(room.status === "DISPONIBLE" ? "Disponible" : room.status) + " ")]), ((_b2 = room.category) == null ? void 0 : _b2.price) ? _c("p", { staticClass: "room-price" }, [_vm._v(" S/ " + _vm._s(parseFloat(room.category.price).toFixed(2)) + " ")]) : _vm._e()])]);
  }), 0), _c("div", { staticClass: "rcal-modal-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.closeReservationPopup } }, [_vm._v("Cancelar")])], 1)], 2), _c("el-dialog", { attrs: { "visible": _vm.showActionChoice, "width": "440px", "custom-class": "rcal-modal", "show-close": true, "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showActionChoice = $event;
  }, "close": _vm.cancelActionChoice } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "rcal-modal-title" }, [_c("span", [_vm._v(_vm._s(_vm.actionStep === "maintenance" ? "Poner en mantenimiento" : "¿Qué deseas hacer?"))])])]), _vm.pendingSelection ? _c("div", { staticClass: "rcal-action-body" }, [_c("div", { staticClass: "rcal-action-info" }, [_c("span", { staticClass: "rcal-action-room" }, [_vm._v(_vm._s(_vm.pendingSelection.room.name))]), _c("span", { staticClass: "rcal-action-range" }, [_vm._v(_vm._s(_vm.pendingSelectionRangeLabel))])]), _vm.actionStep === "choose" ? [_c("button", { staticClass: "rcal-action-opt rcal-action-reserve", on: { "click": _vm.chooseReserve } }, [_c("span", { staticClass: "rcal-action-ico" }, [_vm._v("📅")]), _c("span", { staticClass: "rcal-action-txt" }, [_c("b", [_vm._v("Reservar")]), _c("small", [_vm._v("Registrar una reserva para estas fechas")])])]), _c("button", { staticClass: "rcal-action-opt rcal-action-maint", on: { "click": function($event) {
    _vm.actionStep = "maintenance";
  } } }, [_c("span", { staticClass: "rcal-action-ico" }, [_vm._v("🔧")]), _c("span", { staticClass: "rcal-action-txt" }, [_c("b", [_vm._v("Poner en mantenimiento")]), _c("small", [_vm._v("La habitación no estará disponible en estas fechas")])])])] : [_c("el-form-item", { attrs: { "label": "Motivo (opcional)" } }, [_c("el-input", { attrs: { "type": "textarea", "rows": 2, "size": "small", "placeholder": "Ej: pintura, reparación de aire acondicionado..." }, model: { value: _vm.maintenanceReason, callback: function($$v) {
    _vm.maintenanceReason = $$v;
  }, expression: "maintenanceReason" } })], 1), _c("p", { staticClass: "rcal-action-hint" }, [_vm._v(" La habitación quedará en "), _c("b", [_vm._v("MANTENIMIENTO")]), _vm._v(" y volverá a estar "), _c("b", [_vm._v("disponible")]), _vm._v(" automáticamente al terminar el periodo. ")])]], 2) : _vm._e(), _c("div", { staticClass: "rcal-modal-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_vm.actionStep === "choose" ? [_c("el-button", { attrs: { "size": "small" }, on: { "click": _vm.cancelActionChoice } }, [_vm._v("Cancelar")])] : [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.actionStep = "choose";
  } } }, [_vm._v("Atrás")]), _c("el-button", { attrs: { "size": "small", "type": "warning", "loading": _vm.savingMaintenance }, on: { "click": _vm.confirmMaintenance } }, [_vm._v(" Confirmar mantenimiento ")])]], 2)], 2), _c("el-dialog", { attrs: { "visible": _vm.showExport, "width": "560px", "custom-class": "rcal-modal", "show-close": true, "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showExport = $event;
  } } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "rcal-modal-title" }, [_c("span", [_vm._v("Exportar reporte de reservas")])])]), _c("div", { staticClass: "rcal-export-body" }, [_c("div", { staticClass: "rcal-export-tabs" }, [_c("button", { staticClass: "rcal-export-tab", class: { active: _vm.exportForm.mode === "day" }, on: { "click": function($event) {
    return _vm.setExportMode("day");
  } } }, [_vm._v("Por día")]), _c("button", { staticClass: "rcal-export-tab", class: { active: _vm.exportForm.mode === "range" }, on: { "click": function($event) {
    return _vm.setExportMode("range");
  } } }, [_vm._v("Por rango")])]), _vm.exportForm.mode === "day" ? _c("div", { staticClass: "rcal-export-row" }, [_c("label", [_vm._v("Día")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "size": "small", "value-format": "yyyy-MM-dd", "placeholder": "Selecciona el día", "clearable": false }, model: { value: _vm.exportForm.start, callback: function($$v) {
    _vm.$set(_vm.exportForm, "start", $$v);
  }, expression: "exportForm.start" } })], 1) : _c("div", { staticClass: "rcal-export-row rcal-export-row-2" }, [_c("div", [_c("label", [_vm._v("Desde")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "size": "small", "value-format": "yyyy-MM-dd", "placeholder": "Desde", "clearable": false }, model: { value: _vm.exportForm.start, callback: function($$v) {
    _vm.$set(_vm.exportForm, "start", $$v);
  }, expression: "exportForm.start" } })], 1), _c("div", [_c("label", [_vm._v("Hasta")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "size": "small", "value-format": "yyyy-MM-dd", "placeholder": "Hasta", "clearable": false }, model: { value: _vm.exportForm.end, callback: function($$v) {
    _vm.$set(_vm.exportForm, "end", $$v);
  }, expression: "exportForm.end" } })], 1)]), _c("div", { staticClass: "rcal-export-row" }, [_c("label", [_vm._v("¿Qué reservas incluir?")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small" }, model: { value: _vm.exportForm.date_field, callback: function($$v) {
    _vm.$set(_vm.exportForm, "date_field", $$v);
  }, expression: "exportForm.date_field" } }, [_c("el-option", { attrs: { "value": "input", "label": "Llegadas — ingresan en la fecha" } }), _c("el-option", { attrs: { "value": "output", "label": "Salidas — salen en la fecha" } }), _c("el-option", { attrs: { "value": "stay", "label": "Alojados — están hospedados en la fecha" } }), _c("el-option", { attrs: { "value": "created", "label": "Registradas — se crearon en la fecha" } })], 1), _c("small", { staticClass: "rcal-export-hint" }, [_vm._v(_vm._s(_vm.exportCriterionHint))])], 1), _c("div", { staticClass: "rcal-export-row rcal-export-row-2" }, [_c("div", [_c("label", [_vm._v("Tipo de habitación")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, model: { value: _vm.exportForm.category_id, callback: function($$v) {
    _vm.$set(_vm.exportForm, "category_id", $$v);
  }, expression: "exportForm.category_id" } }, _vm._l(_vm.categories, function(c) {
    return _c("el-option", { key: c.id, attrs: { "value": c.id, "label": c.description } });
  }), 1)], 1), _c("div", [_c("label", [_vm._v("Habitación")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "filterable": "", "placeholder": "Todas" }, model: { value: _vm.exportForm.room_id, callback: function($$v) {
    _vm.$set(_vm.exportForm, "room_id", $$v);
  }, expression: "exportForm.room_id" } }, _vm._l(_vm.rooms, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": r.name } });
  }), 1)], 1)]), _c("div", { staticClass: "rcal-export-row rcal-export-row-2" }, [_c("div", [_c("label", [_vm._v("Estado")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, model: { value: _vm.exportForm.status, callback: function($$v) {
    _vm.$set(_vm.exportForm, "status", $$v);
  }, expression: "exportForm.status" } }, [_c("el-option", { attrs: { "value": "INICIADO", "label": "En curso" } }), _c("el-option", { attrs: { "value": "FINALIZADO", "label": "Finalizado" } })], 1)], 1), _c("div", [_c("label", [_vm._v("Estado de pago")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, model: { value: _vm.exportForm.payment_state, callback: function($$v) {
    _vm.$set(_vm.exportForm, "payment_state", $$v);
  }, expression: "exportForm.payment_state" } }, [_c("el-option", { attrs: { "value": "paid", "label": "Pagado" } }), _c("el-option", { attrs: { "value": "partial", "label": "Adelanto / parcial" } }), _c("el-option", { attrs: { "value": "unpaid", "label": "Sin pagar" } })], 1)], 1)]), _c("div", { staticClass: "rcal-export-row" }, [_c("label", [_vm._v("Medio de reserva")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "clearable": "", "placeholder": "Todos" }, model: { value: _vm.exportForm.origin, callback: function($$v) {
    _vm.$set(_vm.exportForm, "origin", $$v);
  }, expression: "exportForm.origin" } }, _vm._l(_vm.reservationOrigins, function(o) {
    return _c("el-option", { key: o.value, attrs: { "value": o.value, "label": o.label } });
  }), 1)], 1)]), _c("div", { staticClass: "rcal-modal-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.showExport = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    return _vm.downloadExport("xlsx");
  } } }, [_c("i", { staticClass: "fa fa-file-excel-o" }), _vm._v(" Excel ")]), _c("el-button", { attrs: { "size": "small", "type": "primary" }, on: { "click": function($event) {
    return _vm.downloadExport("pdf");
  } } }, [_c("i", { staticClass: "fa fa-file-pdf-o" }), _vm._v(" Descargar PDF ")])], 1)], 2), _c("sale-note-options", { attrs: { "recordId": _vm.saleNoteId, "showClose": true, "showDialog": _vm.showDialogSaleNoteOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", [_c("span", [_c("a", { attrs: { "href": "/hotels" } }, [_vm._v("Hoteles")])])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v("Calendario")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "rcal-legend" }, [_c("span", { staticClass: "rcal-lg-title" }, [_vm._v("Pago:")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-paid" }), _vm._v("Pagado")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-partial" }), _vm._v("Adelanto / parcial")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-unpaid" }), _vm._v("Sin pagar")]), _c("span", { staticClass: "rcal-lg-sep" }), _c("span", { staticClass: "rcal-lg-title" }, [_vm._v("Tipo:")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-booking" }), _vm._v("📅 Reserva (rayada)")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-stay" }), _vm._v("🛏️ En curso (sólida)")]), _c("span", { staticClass: "rcal-lg-sep" }), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-finalized" }), _vm._v("Finalizada")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-cancelled" }), _vm._v("Cancelada")]), _c("span", { staticClass: "rcal-lg-item" }, [_c("i", { staticClass: "rcal-lg-dot lg-maint" }), _vm._v("🔧 Mantenimiento")])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "4383897f",
  null,
  null
);
const Calendar = __component__.exports;
export {
  Calendar as default
};
