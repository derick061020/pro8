import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const Parking_vue_vue_type_style_index_0_scoped_3f73e165_lang = "";
const _sfc_main = {
  name: "HotelParking",
  data() {
    return {
      loading: false,
      loaded: false,
      saving: false,
      error: "",
      spots: [],
      rents: [],
      establishments: [],
      establishmentId: null,
      isAdmin: false,
      shared: false,
      sharedExists: false,
      sharedEstablishments: [],
      sharedNames: [],
      sharedAll: true,
      current: null,
      assignDialog: false,
      detailDialog: false,
      configDialog: false,
      assignForm: { hotel_rent_id: null, license_plate: "", vehicle: "" },
      configForm: { quantity: 10, prefix: "", shared: false, shared_establishments: [] },
      perRow: 8
    };
  },
  computed: {
    sharedLabel() {
      return this.sharedAll || !this.sharedNames.length ? "Compartida por todas las sucursales" : "Compartida por: " + this.sharedNames.join(", ");
    },
    // ¿la sucursal que se ve entra o sale de la cochera compartida con este cambio?
    viewingChanges() {
      if (!this.sharedExists || !this.configForm.shared)
        return false;
      return this.configForm.shared_establishments.includes(this.establishmentId) !== this.shared;
    },
    freeCount() {
      return this.spots.filter((s) => !s.hotel_rent_id).length;
    },
    busyCount() {
      return this.spots.filter((s) => s.hotel_rent_id).length;
    },
    rows() {
      const rows = [];
      for (let i = 0; i < this.spots.length; i += this.perRow) {
        rows.push(this.spots.slice(i, i + this.perRow));
      }
      return rows;
    }
  },
  created() {
    this.onResize();
    window.addEventListener("resize", this.onResize);
    this.load();
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.onResize);
  },
  methods: {
    onResize() {
      const w = window.innerWidth;
      this.perRow = w < 576 ? 3 : w < 992 ? 5 : 8;
    },
    formatDate(value) {
      return value ? hooks(value).format("DD/MM/YYYY HH:mm") : "";
    },
    load() {
      this.loading = true;
      this.$http.get("/hotels/parking/data", { params: { establishment_id: this.establishmentId } }).then(({ data }) => {
        if (!data.success) {
          this.error = data.message;
          return;
        }
        this.error = "";
        this.spots = data.spots;
        this.rents = data.rents;
        this.establishments = data.establishments || [];
        this.establishmentId = data.establishment_id;
        this.isAdmin = data.is_admin;
        this.shared = !!data.shared;
        this.sharedExists = !!data.shared_exists;
        this.sharedEstablishments = (data.shared_establishments || []).map(Number);
        this.sharedNames = data.shared_names || [];
        this.sharedAll = data.shared_all !== false;
      }).catch(() => {
        this.error = "No se pudo cargar la cochera.";
      }).finally(() => {
        this.loading = false;
        this.loaded = true;
      });
    },
    onSpot(spot) {
      this.current = spot;
      if (spot.hotel_rent_id) {
        this.detailDialog = true;
      } else {
        this.openAssign(spot);
      }
    },
    openAssign(spot, editing = false) {
      this.current = spot;
      this.assignForm = {
        hotel_rent_id: editing ? spot.hotel_rent_id : null,
        license_plate: editing ? spot.license_plate || "" : "",
        vehicle: editing ? spot.vehicle || "" : ""
      };
      this.detailDialog = false;
      this.assignDialog = true;
    },
    onRentChange(id) {
      const rent = this.rents.find((r) => r.id === id);
      if (rent && rent.license_plate && !this.assignForm.license_plate) {
        this.assignForm.license_plate = rent.license_plate;
      }
    },
    assign() {
      this.saving = true;
      this.$http.post(`/hotels/parking/${this.current.id}/assign`, this.assignForm).then(({ data }) => {
        if (!data.success) {
          this.$message.error(data.message);
          return;
        }
        this.$message.success(data.message);
        this.assignDialog = false;
        this.load();
      }).catch((error) => {
        const errors = error.response && error.response.data && error.response.data.errors;
        this.$message.error(errors ? Object.values(errors)[0][0] : "No se pudo asignar.");
      }).finally(() => {
        this.saving = false;
      });
    },
    release() {
      this.$confirm(`¿Liberar la cochera ${this.current.name}?`, "Liberar espacio", {
        confirmButtonText: "Sí, liberar",
        cancelButtonText: "No",
        type: "warning"
      }).then(() => {
        this.saving = true;
        return this.$http.post(`/hotels/parking/${this.current.id}/release`).then(({ data }) => {
          this.$message.success(data.message);
          this.detailDialog = false;
          this.load();
        }).finally(() => {
          this.saving = false;
        });
      }).catch(() => {
      });
    },
    openConfig() {
      const first = this.spots[0];
      const prefix = first ? String(first.name).replace(/\d+$/, "") : "";
      const quantity = this.spots.length || (this.sharedExists && !this.shared ? 0 : 10);
      const branches = this.sharedExists && this.sharedEstablishments.length ? [...this.sharedEstablishments] : this.establishments.map((e) => e.id);
      this.configForm = { quantity, prefix, shared: this.sharedExists, shared_establishments: branches };
      this.configDialog = true;
    },
    saveConfig() {
      if (this.configForm.shared && this.establishments.length > 1 && !this.configForm.shared_establishments.length) {
        this.$message.warning("Marque al menos una sucursal que comparta la cochera.");
        return;
      }
      this.saving = true;
      this.$http.post("/hotels/parking/configure", { ...this.configForm, establishment_id: this.establishmentId, viewing_shared: this.shared }).then(({ data }) => {
        if (!data.success) {
          this.$message.error(data.message);
          return;
        }
        this.$message.success(data.message);
        this.configDialog = false;
        this.load();
      }).catch(() => {
        this.$message.error("No se pudo guardar.");
      }).finally(() => {
        this.saving = false;
      });
    }
  }
};
var _sfc_render = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "parking-page" }, [_vm._m(0), _c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "d-flex flex-wrap align-items-center justify-content-between mb-3", staticStyle: { "gap": "10px" } }, [_c("div", { staticClass: "d-flex flex-wrap align-items-center", staticStyle: { "gap": "10px" } }, [_c("span", { staticClass: "pk-chip pk-chip--free" }, [_c("b", [_vm._v(_vm._s(_vm.freeCount))]), _vm._v(" disponibles")]), _c("span", { staticClass: "pk-chip pk-chip--busy" }, [_c("b", [_vm._v(_vm._s(_vm.busyCount))]), _vm._v(" ocupados")]), _vm.shared ? _c("el-tag", { attrs: { "type": "info", "size": "small" } }, [_vm._v(_vm._s(_vm.sharedLabel))]) : _vm._e(), _vm.isAdmin && _vm.establishments.length > 1 ? _c("el-select", { staticStyle: { "width": "220px" }, attrs: { "size": "small" }, on: { "change": _vm.load }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  }), 1) : _vm._e()], 1), _c("div", { staticClass: "d-flex", staticStyle: { "gap": "8px" } }, [_c("el-button", { attrs: { "size": "small", "icon": "el-icon-refresh", "loading": _vm.loading }, on: { "click": _vm.load } }, [_vm._v("Actualizar")]), _vm.isAdmin ? _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-setting" }, on: { "click": _vm.openConfig } }, [_vm._v("Configurar espacios")]) : _vm._e()], 1)]), _vm.error ? _c("p", { staticClass: "text-danger" }, [_vm._v(_vm._s(_vm.error))]) : _vm.loaded && !_vm.spots.length ? _c("div", { staticClass: "text-center text-muted py-5" }, [_c("i", { staticClass: "fas fa-parking fa-3x mb-2" }), _c("p", { staticClass: "mb-2" }, [_vm._v("Todavía no hay espacios de cochera en esta sucursal.")]), _vm.isAdmin ? _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.openConfig } }, [_vm._v("Configurar espacios")]) : _c("p", { staticClass: "small" }, [_vm._v("Pida al administrador que los configure.")])], 1) : _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], staticClass: "pk-lot" }, [_vm._l(_vm.rows, function(row, rowIndex) {
    return [_c("div", { key: "row" + rowIndex, staticClass: "pk-row", style: { gridTemplateColumns: `repeat(${_vm.perRow}, minmax(0, 1fr))` } }, _vm._l(row, function(spot) {
      return _c("button", { key: spot.id, staticClass: "pk-spot", class: spot.hotel_rent_id ? "pk-spot--busy" : "pk-spot--free", attrs: { "type": "button" }, on: { "click": function($event) {
        return _vm.onSpot(spot);
      } } }, [_c("span", { staticClass: "pk-spot__name" }, [_vm._v(_vm._s(spot.name))]), spot.hotel_rent_id ? [_c("svg", { staticClass: "pk-car", attrs: { "viewBox": "0 0 40 72", "aria-hidden": "true" } }, [_c("rect", { attrs: { "x": "4", "y": "3", "width": "32", "height": "66", "rx": "11", "fill": "#e5e7eb", "stroke": "#9ca3af", "stroke-width": "1.5" } }), _c("rect", { attrs: { "x": "8", "y": "16", "width": "24", "height": "13", "rx": "4", "fill": "#4b5563" } }), _c("rect", { attrs: { "x": "8", "y": "46", "width": "24", "height": "10", "rx": "4", "fill": "#4b5563" } }), _c("rect", { attrs: { "x": "9", "y": "31", "width": "22", "height": "13", "rx": "3", "fill": "#d1d5db" } }), _c("rect", { attrs: { "x": "1", "y": "20", "width": "4", "height": "9", "rx": "2", "fill": "#374151" } }), _c("rect", { attrs: { "x": "35", "y": "20", "width": "4", "height": "9", "rx": "2", "fill": "#374151" } }), _c("rect", { attrs: { "x": "1", "y": "47", "width": "4", "height": "9", "rx": "2", "fill": "#374151" } }), _c("rect", { attrs: { "x": "35", "y": "47", "width": "4", "height": "9", "rx": "2", "fill": "#374151" } })]), _c("span", { staticClass: "pk-spot__tag" }, [_vm._v("Hab. " + _vm._s(spot.room_name))]), _vm.shared && spot.establishment_name ? _c("span", { staticClass: "pk-spot__branch" }, [_vm._v(_vm._s(spot.establishment_name))]) : _vm._e(), spot.license_plate ? _c("span", { staticClass: "pk-spot__plate" }, [_vm._v(_vm._s(spot.license_plate))]) : _vm._e()] : [_c("span", { staticClass: "pk-p" }, [_vm._v("P")]), _c("span", { staticClass: "pk-spot__tag" }, [_vm._v("Disponible")])]], 2);
    }), 0), rowIndex % 2 === 0 && rowIndex < _vm.rows.length - 1 ? _c("div", { key: "lane" + rowIndex, staticClass: "pk-lane" }, [_c("span", [_vm._v("→")]), _c("span", [_vm._v("→")]), _c("span", [_vm._v("→")])]) : _vm._e()];
  })], 2)])]), _c("el-dialog", { attrs: { "visible": _vm.assignDialog, "title": "Asignar cochera " + (_vm.current ? _vm.current.name : ""), "width": "440px", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.assignDialog = $event;
  } } }, [_vm.current ? _c("div", [_c("label", { staticClass: "small" }, [_vm._v("Habitación")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "", "placeholder": "Elija la habitación ocupada o reservada" }, on: { "change": _vm.onRentChange }, model: { value: _vm.assignForm.hotel_rent_id, callback: function($$v) {
    _vm.$set(_vm.assignForm, "hotel_rent_id", $$v);
  }, expression: "assignForm.hotel_rent_id" } }, _vm._l(_vm.rents, function(r) {
    return _c("el-option", { key: r.id, attrs: { "value": r.id, "label": "Hab. " + r.room + " — " + r.customer + (r.has_spot ? " (ya tiene cochera)" : "") } });
  }), 1), !_vm.rents.length ? _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("No hay habitaciones ocupadas ni reservadas en esta sucursal.")]) : _vm._e(), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "small" }, [_vm._v("Placa")]), _c("el-input", { attrs: { "maxlength": "20", "placeholder": "ABC-123" }, on: { "input": (v) => _vm.assignForm.license_plate = (v || "").toUpperCase() }, model: { value: _vm.assignForm.license_plate, callback: function($$v) {
    _vm.$set(_vm.assignForm, "license_plate", $$v);
  }, expression: "assignForm.license_plate" } })], 1), _c("div", { staticClass: "col-6" }, [_c("label", { staticClass: "small" }, [_vm._v("Vehículo (opcional)")]), _c("el-input", { attrs: { "maxlength": "60", "placeholder": "Auto rojo, moto…" }, model: { value: _vm.assignForm.vehicle, callback: function($$v) {
    _vm.$set(_vm.assignForm, "vehicle", $$v);
  }, expression: "assignForm.vehicle" } })], 1)]), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v("Al dar salida a la habitación el espacio se libera solo.")])], 1) : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.assignDialog = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "success", "loading": _vm.saving, "disabled": !_vm.assignForm.hotel_rent_id }, on: { "click": _vm.assign } }, [_vm._v("Confirmar")])], 1)]), _c("el-dialog", { attrs: { "visible": _vm.detailDialog, "title": "Cochera " + (_vm.current ? _vm.current.name : ""), "width": "420px", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.detailDialog = $event;
  } } }, [_vm.current ? _c("div", [_c("p", { staticClass: "mb-1" }, [_c("b", [_vm._v("Habitación:")]), _vm._v(" " + _vm._s(_vm.current.room_name)), _vm.current.establishment_name ? _c("span", [_vm._v(" · " + _vm._s(_vm.current.establishment_name))]) : _vm._e()]), _vm.current.customer_name ? _c("p", { staticClass: "mb-1" }, [_c("b", [_vm._v("Huésped:")]), _vm._v(" " + _vm._s(_vm.current.customer_name))]) : _vm._e(), _c("p", { staticClass: "mb-1" }, [_c("b", [_vm._v("Placa:")]), _vm._v(" " + _vm._s(_vm.current.license_plate || "—")), _vm.current.vehicle ? _c("span", [_vm._v(" · " + _vm._s(_vm.current.vehicle))]) : _vm._e()]), _vm.current.output ? _c("p", { staticClass: "mb-1" }, [_c("b", [_vm._v("Salida prevista:")]), _vm._v(" " + _vm._s(_vm.current.output))]) : _vm._e(), _vm.current.assigned_at ? _c("p", { staticClass: "mb-0 text-muted small" }, [_vm._v("Asignado " + _vm._s(_vm.formatDate(_vm.current.assigned_at))), _vm.current.assigned_by_name ? _c("span", [_vm._v(" por " + _vm._s(_vm.current.assigned_by_name))]) : _vm._e()]) : _vm._e()]) : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    return _vm.openAssign(_vm.current, true);
  } } }, [_vm._v("Cambiar datos")]), _c("el-button", { attrs: { "type": "danger", "loading": _vm.saving }, on: { "click": _vm.release } }, [_vm._v("Liberar espacio")])], 1)]), _c("el-dialog", { attrs: { "visible": _vm.configDialog, "title": "Configurar cochera", "width": "420px", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.configDialog = $event;
  } } }, [_c("label", { staticClass: "small" }, [_vm._v("¿Cuántos espacios tiene la cochera?")]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "min": 0, "max": 200, "controls-position": "right" }, model: { value: _vm.configForm.quantity, callback: function($$v) {
    _vm.$set(_vm.configForm, "quantity", $$v);
  }, expression: "configForm.quantity" } }), _c("label", { staticClass: "small mt-3" }, [_vm._v("Letra o prefijo de los espacios (opcional)")]), _c("el-input", { attrs: { "maxlength": "10", "placeholder": "Ej.: E → E1, E2, E3…" }, model: { value: _vm.configForm.prefix, callback: function($$v) {
    _vm.$set(_vm.configForm, "prefix", $$v);
  }, expression: "configForm.prefix" } }), _c("small", { staticClass: "text-muted d-block mt-2" }, [_vm._v("Si quita espacios, se quitan los últimos (deben estar libres).")]), _vm.establishments.length > 1 ? _c("el-switch", { staticClass: "mt-3", attrs: { "active-text": "Cochera compartida entre sucursales" }, model: { value: _vm.configForm.shared, callback: function($$v) {
    _vm.$set(_vm.configForm, "shared", $$v);
  }, expression: "configForm.shared" } }) : _vm._e(), _vm.establishments.length > 1 ? _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v(" " + _vm._s(_vm.configForm.shared ? "Una sola cochera: las sucursales marcadas asignan sus habitaciones a estos espacios. Las demás tienen su propia cochera." : "Cada sucursal tiene su propia cochera.") + " ")]) : _vm._e(), _vm.establishments.length > 1 && _vm.configForm.shared ? _c("div", { staticClass: "mt-2" }, [_c("label", { staticClass: "small d-block" }, [_vm._v("¿Qué sucursales comparten la cochera?")]), _c("el-checkbox-group", { model: { value: _vm.configForm.shared_establishments, callback: function($$v) {
    _vm.$set(_vm.configForm, "shared_establishments", $$v);
  }, expression: "configForm.shared_establishments" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-checkbox", { key: "pk" + e.id, staticClass: "d-block mb-1", attrs: { "label": e.id } }, [_vm._v(_vm._s(e.description))]);
  }), 1), !_vm.configForm.shared_establishments.length ? _c("small", { staticClass: "text-danger d-block" }, [_vm._v("Marque al menos una sucursal.")]) : _vm.viewingChanges ? _c("small", { staticClass: "text-warning d-block" }, [_vm._v(" Esta sucursal " + _vm._s(_vm.configForm.shared_establishments.includes(_vm.establishmentId) ? "pasará a usar la cochera compartida" : "dejará la cochera compartida y verá solo sus propios espacios") + ": se guardarán solo las sucursales; luego revise la cantidad de espacios. ")]) : _vm._e()], 1) : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.configDialog = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.saving }, on: { "click": _vm.saveConfig } }, [_vm._v("Guardar")])], 1)], 1)], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pr-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("i", { staticClass: "fas fa-car" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Control de Cochera")])])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "3f73e165",
  null,
  null
);
const Parking = __component__.exports;
export {
  Parking as default
};
