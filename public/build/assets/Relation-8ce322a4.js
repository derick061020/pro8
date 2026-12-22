import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const Relation_vue_vue_type_style_index_0_scoped_2ecd8915_lang = "";
const _sfc_main = {
  name: "HotelReservationRelation",
  props: ["establishment"],
  data() {
    return {
      from: hooks().format("YYYY-MM-DD"),
      to: hooks().add(30, "days").format("YYYY-MM-DD"),
      search: "",
      title: "",
      records: [],
      selected: [],
      loading: false,
      searchTimer: null
    };
  },
  computed: {
    selectedGuests() {
      return this.selected.reduce((s, r) => s + (r.guests || 0), 0);
    }
  },
  mounted() {
    this.load();
  },
  methods: {
    fmt(date) {
      return date ? hooks(date).format("DD/MM/YYYY") : "";
    },
    onSearch() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(this.load, 350);
    },
    async load() {
      if (this.to < this.from)
        this.to = this.from;
      this.loading = true;
      try {
        const { data } = await this.$http.get("/hotels/reservations/relation/records", {
          params: { from: this.from, to: this.to, search: this.search }
        });
        this.records = data.records || [];
      } catch (e) {
        this.$message.error("No se pudieron cargar las reservas.");
      } finally {
        this.loading = false;
      }
    },
    download(format) {
      if (!this.selected.length)
        return;
      const params = new URLSearchParams({
        ids: this.selected.map((r) => r.id).join(","),
        format
      });
      if (this.title.trim())
        params.set("title", this.title.trim().toUpperCase());
      window.open(`/hotels/reservations/relation/download?${params.toString()}`, "_blank");
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "hrel" }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reservations/calendar" } }, [_c("svg", { staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" } }), _c("path", { attrs: { "d": "M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M9 12l.01 0" } }), _c("path", { attrs: { "d": "M13 12l2 0" } }), _c("path", { attrs: { "d": "M9 16l.01 0" } }), _c("path", { attrs: { "d": "M13 16l2 0" } })])]), _vm._v(" Relación de reservas ")]), _vm._m(0)]), _c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body" }, [_c("p", { staticClass: "hrel-help" }, [_vm._v(" Marque las reservas que quiere juntar (por ejemplo, las habitaciones de un mismo grupo) y descargue una sola lista con el titular y los acompañantes de cada habitación para enviarla al cliente. ")]), _c("div", { staticClass: "hrel-filters" }, [_c("div", { staticClass: "hrel-field" }, [_c("label", [_vm._v("Ingreso desde")]), _c("el-date-picker", { attrs: { "type": "date", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "clearable": false }, on: { "change": _vm.load }, model: { value: _vm.from, callback: function($$v) {
    _vm.from = $$v;
  }, expression: "from" } })], 1), _c("div", { staticClass: "hrel-field" }, [_c("label", [_vm._v("Ingreso hasta")]), _c("el-date-picker", { attrs: { "type": "date", "size": "small", "format": "dd/MM/yyyy", "value-format": "yyyy-MM-dd", "clearable": false, "picker-options": { disabledDate: (d) => _vm.from && d < /* @__PURE__ */ new Date(_vm.from + "T00:00:00") } }, on: { "change": _vm.load }, model: { value: _vm.to, callback: function($$v) {
    _vm.to = $$v;
  }, expression: "to" } })], 1), _c("div", { staticClass: "hrel-field hrel-field-grow" }, [_c("label", [_vm._v("Buscar (cliente, documento, habitación o código)")]), _c("el-input", { attrs: { "size": "small", "clearable": "", "placeholder": "Ej. Ureña, RD8582415, 36, R-003292" }, on: { "input": _vm.onSearch }, model: { value: _vm.search, callback: function($$v) {
    _vm.search = $$v;
  }, expression: "search" } })], 1)]), _c("div", { staticClass: "hrel-toolbar" }, [_c("span", { staticClass: "hrel-count" }, [_c("b", [_vm._v(_vm._s(_vm.selected.length))]), _vm._v(" de " + _vm._s(_vm.records.length) + " reserva(s) marcada(s) "), _vm.selected.length ? [_vm._v(" · " + _vm._s(_vm.selectedGuests) + " huésped(es)")] : _vm._e()], 2), _c("div", { staticClass: "hrel-actions" }, [_c("el-input", { staticClass: "hrel-title", attrs: { "size": "small", "placeholder": "Título (opcional): Relación de reservas" }, model: { value: _vm.title, callback: function($$v) {
    _vm.title = $$v;
  }, expression: "title" } }), _c("el-button", { attrs: { "size": "small", "type": "success", "icon": "el-icon-document", "disabled": !_vm.selected.length }, on: { "click": function($event) {
    return _vm.download("xlsx");
  } } }, [_vm._v("Excel")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-download", "disabled": !_vm.selected.length }, on: { "click": function($event) {
    return _vm.download("pdf");
  } } }, [_vm._v("PDF")])], 1)]), _c("el-table", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], ref: "table", attrs: { "data": _vm.records, "size": "small", "border": "", "row-key": "id", "empty-text": "No hay reservas con ingreso en esas fechas" }, on: { "selection-change": (rows) => _vm.selected = rows } }, [_c("el-table-column", { attrs: { "type": "selection", "width": "42", "reserve-selection": "" } }), _c("el-table-column", { attrs: { "prop": "code", "label": "Código", "width": "100" } }), _c("el-table-column", { attrs: { "label": "Titular", "min-width": "200" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("div", { staticClass: "hrel-name" }, [_vm._v(_vm._s(row.customer))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.number))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Habitación", "min-width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.room) + " "), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.category))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Ingreso", "width": "125" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.fmt(row.input_date)) + " " + _vm._s(row.input_time))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Salida", "width": "125" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(_vm.fmt(row.output_date)) + " " + _vm._s(row.output_time))];
  } }]) }), _c("el-table-column", { attrs: { "prop": "nights", "label": "Noches", "width": "75", "align": "center" } }), _c("el-table-column", { attrs: { "prop": "guests", "label": "Huéspedes", "width": "90", "align": "center" } }), _c("el-table-column", { attrs: { "label": "Estado", "width": "100", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.is_reserve ? "warning" : "success" } }, [_vm._v(_vm._s(row.is_reserve ? "Reserva" : "Hospedado"))])];
  } }]) })], 1)], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", [_c("span", [_c("a", { attrs: { "href": "/hotels/reservations/calendar" } }, [_vm._v("Reservas")])])]), _c("li", { staticClass: "active" }, [_c("span", [_vm._v("Relación de reservas")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "2ecd8915",
  null,
  null
);
const Relation = __component__.exports;
export {
  Relation as default
};
