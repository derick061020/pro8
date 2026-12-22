import { s as searchDebounce } from "./search-debounce-e1e33ec1.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { c as columnVisibility } from "./column-visibility-8b525c63.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./index-2203e924.js";
import "./index-9013fab9.js";
const status_claim_modal_vue_vue_type_style_index_0_scoped_4ca3ba58_lang = "";
const status_claim_modal_vue_vue_type_style_index_1_lang = "";
const _sfc_main$7 = {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      statuses: [],
      activePanel: null,
      newDescription: "",
      storing: false,
      saving: null,
      users: [],
      draggedId: null,
      originalStatuses: null,
      dropped: false,
      // Paleta de colores predefinidos
      colorPalette: [
        "#909399",
        "#409EFF",
        "#67C23A",
        "#F56C6C",
        "#E6A23C",
        "#8B5CF6",
        "#10B981",
        "#EF4444",
        "#EC4899"
      ]
    };
  },
  computed: {
    activeUsers() {
      return this.users.filter((u) => u.active);
    }
  },
  methods: {
    getRecords() {
      this.$http.get("/statusClaim/records").then((response) => {
        this.statuses = response.data.map((s) => this.normalize(s));
        this.activePanel = null;
      });
      this.$http.get("/users/records").then((response) => {
        this.users = response.data.data;
      });
    },
    // Normaliza valores 0/1 del backend a boolean
    normalize(status) {
      const booleans = ["is_initial", "is_final", "action_send_email"];
      const s = { ...status };
      booleans.forEach((k) => {
        s[k] = Boolean(s[k]);
      });
      return s;
    },
    store() {
      if (!this.newDescription.trim())
        return this.$message.error("Ingrese un nombre para el estado");
      this.storing = true;
      this.$http.post("/statusClaim/store", { description: this.newDescription }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.newDescription = "";
          this.getRecords();
        }
      }).finally(() => {
        this.storing = false;
      });
    },
    update(status) {
      if (!status.description.trim())
        return this.$message.error("Ingrese un nombre para el estado");
      this.saving = status.id;
      const payload = {
        description: status.description,
        color: status.color,
        is_initial: status.is_initial,
        is_final: status.is_final,
        action_send_email: status.action_send_email,
        assigned_user_id: status.is_initial ? status.assigned_user_id : null
      };
      this.$http.put(`/statusClaim/update/${status.id}`, payload).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.activePanel = null;
          this.getRecords();
        }
      }).finally(() => {
        this.saving = null;
      });
    },
    // Marca un estado como inicial y quita el flag en los demás localmente
    onSetInitial(status) {
      if (status.is_initial) {
        this.statuses.forEach((s) => {
          if (s.id !== status.id)
            s.is_initial = false;
        });
        status.is_final = false;
      }
    },
    // Marca un estado como final y quita el flag en los demás localmente
    onSetFinal(status) {
      if (status.is_final) {
        this.statuses.forEach((s) => {
          if (s.id !== status.id)
            s.is_final = false;
        });
        status.is_initial = false;
      }
    },
    destroy(status) {
      this.$confirm(
        `¿Desea eliminar el estado "${status.description}"?`,
        "Eliminar estado",
        { confirmButtonText: "Eliminar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.$http.delete(`/statusClaim/destroy/${status.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.getRecords();
          } else {
            this.$message.error(response.data.message);
          }
        });
      }).catch(() => {
      });
    },
    onDragStart(index2, event) {
      const id = this.statuses[index2].id;
      this.originalStatuses = [...this.statuses];
      this.dropped = false;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(index2));
      const wrapper = event.target.closest(".sc-drag-wrapper");
      if (wrapper)
        event.dataTransfer.setDragImage(wrapper, 20, 20);
      requestAnimationFrame(() => {
        this.draggedId = id;
      });
    },
    onDragOver(index2) {
      if (this.draggedId === null)
        return;
      const currentIndex = this.statuses.findIndex((s) => s.id === this.draggedId);
      if (currentIndex === -1 || currentIndex === index2)
        return;
      const list = [...this.statuses];
      const [moved] = list.splice(currentIndex, 1);
      list.splice(index2, 0, moved);
      this.statuses = list;
    },
    onDrop() {
      if (this.draggedId === null)
        return;
      this.dropped = true;
      this.draggedId = null;
      this.originalStatuses = null;
      this.persistOrder();
    },
    onDragEnd() {
      if (!this.dropped && this.originalStatuses) {
        this.statuses = [...this.originalStatuses];
      }
      this.draggedId = null;
      this.originalStatuses = null;
      this.dropped = false;
    },
    // Persiste el nuevo sort_order en el backend
    persistOrder() {
      const order = this.statuses.map((s, i) => ({ id: s.id, sort_order: i }));
      this.$http.post("/statusClaim/reorder", { order }).then((response) => {
        if (!response.data.success) {
          this.$message.error("Error al guardar el orden");
          this.getRecords();
        }
      }).catch(() => {
        this.$message.error("Error al guardar el orden");
        this.getRecords();
      });
    },
    close() {
      this.activePanel = null;
      this.$emit("update:showDialog", false);
      this.$eventHub.$emit("statusClaimsUpdated");
    }
  }
};
var _sfc_render$7 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Estados del libro de reclamaciones", "visible": _vm.showDialog, "width": "680px" }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "open": _vm.getRecords, "close": _vm.close } }, [_c("p", { staticClass: "sc-subtitle" }, [_vm._v(" El orden define el flujo mostrado al reclamante ")]), _c("el-collapse", { staticClass: "sc-collapse", attrs: { "accordion": "" }, model: { value: _vm.activePanel, callback: function($$v) {
    _vm.activePanel = $$v;
  }, expression: "activePanel" } }, _vm._l(_vm.statuses, function(status, index2) {
    return _c("div", { key: status.id, staticClass: "sc-drag-wrapper", class: { "sc-dragging-ghost": status.id === _vm.draggedId }, on: { "dragover": function($event) {
      $event.preventDefault();
      return _vm.onDragOver(index2);
    }, "drop": function($event) {
      $event.preventDefault();
      return _vm.onDrop();
    }, "dragend": _vm.onDragEnd } }, [_c("el-collapse-item", { staticClass: "sc-collapse-item", attrs: { "name": String(status.id) } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "sc-item-header" }, [_c("span", { staticClass: "sc-drag-handle", attrs: { "draggable": "true" }, on: { "dragstart": function($event) {
      return _vm.onDragStart(index2, $event);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-grip-vertical", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } }), _c("path", { attrs: { "d": "M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" } })])]), _c("span", { staticClass: "sc-color-dot", style: { background: status.color || "#909399" } }), _c("span", { staticClass: "sc-item-name" }, [_vm._v(_vm._s(status.description))]), _c("span", { staticClass: "sc-chips" }, [status.action_send_email ? _c("el-tag", { staticClass: "sc-chip", attrs: { "size": "mini", "color": "#8B5CF6" } }, [_vm._v("Notificar cliente")]) : _vm._e(), status.is_initial ? _c("el-tag", { staticClass: "sc-chip sc-chip--gray", attrs: { "size": "mini", "type": "info" } }, [_vm._v(" Inicial ")]) : _vm._e(), status.is_final ? _c("el-tag", { staticClass: "sc-chip sc-chip--gray", attrs: { "size": "mini", "type": "danger" } }, [_vm._v(" Final ")]) : _vm._e()], 1)])]), _c("div", { staticClass: "sc-form px-3" }, [_c("div", { staticClass: "sc-field" }, [_c("label", [_vm._v("Nombre del estado")]), _c("el-input", { attrs: { "size": "small" }, model: { value: status.description, callback: function($$v) {
      _vm.$set(status, "description", $$v);
    }, expression: "status.description" } })], 1), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "sc-field col-6" }, [_c("label", [_vm._v("Color del estado")]), _c("div", { staticClass: "sc-color-palette" }, _vm._l(_vm.colorPalette, function(c) {
      return _c("span", { key: c, staticClass: "sc-palette-dot", class: { "sc-palette-dot--active": status.color === c }, style: { background: c }, on: { "click": function($event) {
        status.color = c;
      } } });
    }), 0)]), status.is_initial ? _c("div", { staticClass: "sc-field col-6" }, [_c("label", [_vm._v("Responsable por defecto")]), _c("el-select", { attrs: { "placeholder": "Seleccionar usuario", "size": "small" }, model: { value: status.assigned_user_id, callback: function($$v) {
      _vm.$set(status, "assigned_user_id", $$v);
    }, expression: "status.assigned_user_id" } }, _vm._l(_vm.activeUsers, function(user) {
      return _c("el-option", { key: user.id, attrs: { "label": user.name, "value": user.id } });
    }), 1)], 1) : _vm._e()]), _c("div", { staticClass: "sc-field" }, [_c("label", { staticClass: "sc-actions-label" }, [_vm._v("ACCIONES AUTOMÁTICAS DEL SISTEMA")]), _c("div", { staticClass: "sc-actions-grid" }, [_c("div", { staticClass: "sc-action-item" }, [_c("el-checkbox", { model: { value: status.action_send_email, callback: function($$v) {
      _vm.$set(status, "action_send_email", $$v);
    }, expression: "status.action_send_email" } }, [_c("span", { staticClass: "sc-action-name" }, [_vm._v("Notificar al cliente")])]), _c("span", { staticClass: "sc-action-desc" }, [_vm._v("Envía email al reclamante al entrar en este estado")])], 1)])]), _c("div", { staticClass: "sc-field sc-field--flags" }, [_c("el-checkbox", { on: { "change": function($event) {
      return _vm.onSetInitial(status);
    } }, model: { value: status.is_initial, callback: function($$v) {
      _vm.$set(status, "is_initial", $$v);
    }, expression: "status.is_initial" } }, [_vm._v(" Usar como estado inicial (apertura) ")]), _c("el-checkbox", { on: { "change": function($event) {
      return _vm.onSetFinal(status);
    } }, model: { value: status.is_final, callback: function($$v) {
      _vm.$set(status, "is_final", $$v);
    }, expression: "status.is_final" } }, [_vm._v(" Usar como estado final (cierre) ")])], 1), _c("div", { staticClass: "sc-panel-actions" }, [_c("el-button", { attrs: { "type": "danger", "size": "mini", "plain": "" }, on: { "click": function($event) {
      return _vm.destroy(status);
    } } }, [_c("i", { staticClass: "el-icon-delete" }), _vm._v(" Eliminar ")]), _c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.saving === status.id }, on: { "click": function($event) {
      return _vm.update(status);
    } } }, [_vm._v(" Listo ")])], 1)])], 2)], 1);
  }), 0), _c("div", { staticClass: "sc-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-input", { staticStyle: { "width": "300px" }, attrs: { "placeholder": "Nombre del nuevo estado...", "size": "small" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.store.apply(null, arguments);
  } }, model: { value: _vm.newDescription, callback: function($$v) {
    _vm.newDescription = $$v;
  }, expression: "newDescription" } }), _c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.storing }, on: { "click": _vm.store } }, [_c("i", { staticClass: "el-icon-plus" }), _vm._v(" Nuevo estado ")])], 1)], 1);
};
var _sfc_staticRenderFns$7 = [];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  "4ca3ba58",
  null,
  null
);
const StatusClaimModal = __component__$7.exports;
const claim_channels_modal_vue_vue_type_style_index_0_scoped_8f714f3c_lang = "";
const _sfc_main$6 = {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // Establecimientos cargados desde /establishments/records
      establishments: [],
      // Canales ya registrados en claim_channels
      channels: [],
      // Nombres en minúsculas para comparación rápida de sincronización
      syncedNames: [],
      loading: false,
      syncing: false,
      storing: false,
      newName: "",
      newDescription: ""
    };
  },
  computed: {
    estByName() {
      const map = {};
      this.establishments.forEach((e) => {
        map[e.description.toLowerCase()] = e;
      });
      return map;
    }
  },
  methods: {
    // Carga establecimientos y canales registrados al abrir el modal
    loadEstablishments() {
      this.loading = true;
      Promise.all([
        this.$http.get("/establishments/records"),
        this.$http.get("/claimChannels/records")
      ]).then(([estResp, chanResp]) => {
        this.establishments = estResp.data.data ?? estResp.data;
        this.channels = chanResp.data ?? [];
        this.syncedNames = this.channels.map((c) => c.name.toLowerCase());
      }).finally(() => {
        this.loading = false;
      });
    },
    // Comprueba si un establecimiento ya está registrado como canal
    isSynced(establishment) {
      return this.syncedNames.includes(establishment.description.toLowerCase());
    },
    channelContactInfo(channel) {
      const est = this.estByName[channel.name.toLowerCase()];
      if (!est)
        return null;
      const parts = [est.address, est.telephone, est.email].filter(Boolean);
      return parts.length ? parts.join(" · ") : null;
    },
    // Agrega un canal extra manualmente
    store() {
      if (!this.newName.trim())
        return this.$message.error("Ingrese un nombre para el canal");
      this.storing = true;
      this.$http.post("/claimChannels/store", { name: this.newName, description: this.newDescription }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.newName = "";
          this.newDescription = "";
          this.refreshChannels();
        }
      }).finally(() => {
        this.storing = false;
      });
    },
    // Elimina un canal registrado
    destroy(channel) {
      this.$confirm(
        `¿Desea eliminar el canal "${channel.name}"?`,
        "Eliminar canal",
        { confirmButtonText: "Eliminar", cancelButtonText: "Cancelar", type: "warning" }
      ).then(() => {
        this.$http.delete(`/claimChannels/destroy/${channel.id}`).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.refreshChannels();
          } else {
            this.$message.error(response.data.message);
          }
        });
      }).catch(() => {
      });
    },
    // Llama al backend para sincronizar los establecimientos como canales
    syncChannels() {
      this.syncing = true;
      this.$http.post("/claimChannels/sync").then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.refreshChannels();
        }
      }).catch(() => {
        this.$message.error("Error al sincronizar los canales");
      }).finally(() => {
        this.syncing = false;
      });
    },
    // Refresca la lista de canales y actualiza el índice de sincronizados
    refreshChannels() {
      this.$http.get("/claimChannels/records").then((res) => {
        this.channels = res.data ?? [];
        this.syncedNames = this.channels.map((c) => c.name.toLowerCase());
      });
    },
    close() {
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$6 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": "Canales de atención", "visible": _vm.showDialog, "width": "600px" }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "open": _vm.loadEstablishments, "close": _vm.close } }, [_c("el-alert", { staticClass: "ch-info-alert", attrs: { "title": "Los canales de atención se generan a partir de los establecimientos del sistema.", "type": "info", "closable": false, "show-icon": "" } }), _c("div", { staticClass: "ch-section-header d-flex justify-content-between align-items-center" }, [_c("h5", { staticClass: "fw-bold" }, [_vm._v("Sucursales del sistema")]), _c("el-button", { staticClass: "btn btn-sm", attrs: { "type": "primary", "plain": "", "loading": _vm.syncing }, on: { "click": _vm.syncChannels } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-refresh", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" } }), _c("path", { attrs: { "d": "M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" } })]), _vm._v(" Sincronizar sucursales ")])], 1), _c("div", { staticClass: "table-responsive ch-table" }, [_c("table", { staticClass: "table table-sm" }, [_c("thead", [_c("tr", [_c("th", { staticClass: "text-center", staticStyle: { "width": "45px" } }, [_vm._v("#")]), _c("th", { staticStyle: { "width": "80px" } }, [_vm._v("Código")]), _c("th", [_vm._v("Establecimiento")]), _c("th", { staticClass: "text-center", staticStyle: { "width": "115px" } }, [_vm._v("Sincronizado")])])]), _c("tbody", [_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center py-3", attrs: { "colspan": "4" } }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Cargando... ")])]) : _vm.establishments.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center py-3 text-muted", attrs: { "colspan": "4" } }, [_vm._v("Sin registros")])]) : _vm._l(_vm.establishments, function(row, index2) {
    return _c("tr", { key: row.id }, [_c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(index2 + 1))]), _c("td", [_vm._v(_vm._s(row.code))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", { staticClass: "text-center" }, [_vm.isSynced(row) ? _c("span", { staticClass: "badge bg-success-lt" }, [_c("i", { staticClass: "el-icon-check" }), _vm._v(" Activo ")]) : _c("span", { staticClass: "ch-pending" }, [_vm._v("—")])])]);
  })], 2)])]), _c("div", { staticClass: "ch-section-header mt-2" }, [_c("h5", { staticClass: "fw-bold" }, [_vm._v("Canales registrados")]), _c("el-tag", { attrs: { "type": "info", "size": "mini", "effect": "plain" } }, [_vm._v(_vm._s(_vm.channels.length))])], 1), _c("div", { staticClass: "table-responsive ch-table" }, [_c("table", { staticClass: "table table-sm" }, [_c("thead", [_c("tr", [_c("th", { staticStyle: { "width": "160px" } }, [_vm._v("Canal")]), _c("th", [_vm._v("Descripción")]), _c("th", { staticClass: "text-end", staticStyle: { "width": "60px" } })])]), _c("tbody", [_vm.channels.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center py-3 text-muted", attrs: { "colspan": "3" } }, [_vm._v("Sin canales registrados")])]) : _vm._l(_vm.channels, function(row) {
    return _c("tr", { key: row.id }, [_c("td", [_vm._v(_vm._s(row.name))]), _c("td", [_vm.channelContactInfo(row) ? _c("span", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.channelContactInfo(row)))]) : row.description ? _c("span", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.description))]) : _c("span", { staticClass: "ch-pending" }, [_vm._v("—")])]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      return _vm.destroy(row);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  })], 2)])]), _c("div", { staticClass: "ch-section-header" }, [_c("h5", { staticClass: "fw-bold" }, [_vm._v("Agregar canal manualmente")])]), _c("div", { staticClass: "row mx-0" }, [_c("div", { staticClass: "col-md-5" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "Nombre del canal", "size": "small" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.store.apply(null, arguments);
  } }, model: { value: _vm.newName, callback: function($$v) {
    _vm.newName = $$v;
  }, expression: "newName" } })], 1), _c("div", { staticClass: "col-md-7" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Descripción (opcional)")]), _c("el-input", { attrs: { "placeholder": "Descripción del canal", "size": "small" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.store.apply(null, arguments);
  } }, model: { value: _vm.newDescription, callback: function($$v) {
    _vm.newDescription = $$v;
  }, expression: "newDescription" } })], 1)]), _c("el-button", { staticClass: "mt-2 ms-auto me-1 btn btn-sm", attrs: { "type": "primary", "loading": _vm.storing }, on: { "click": _vm.store } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-plus", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 5l0 14" } }), _c("path", { attrs: { "d": "M5 12l14 0" } })]), _vm._v(" Agregar ")]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": _vm.close } }, [_vm._v("Cerrar")])], 1)], 1);
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  "8f714f3c",
  null,
  null
);
const ClaimChannelsModal = __component__$6.exports;
const claim_detail_modal_vue_vue_type_style_index_0_scoped_e86852a5_lang = "";
const _sfc_main$5 = {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    claimId: {
      type: Number,
      default: null
    },
    // Lista de estados disponibles (pasada desde el componente padre)
    statusClaims: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      record: null,
      loading: false,
      saving: false,
      users: [],
      // Estado colapsado de cada sección
      collapsed: {
        reclamante: false,
        bien: false,
        detalle: false,
        gestion: false,
        archivos: false
      },
      // Formulario de gestión editable
      form: {
        status_claim_id: null,
        assigned_user_id: null,
        resolution: ""
      }
    };
  },
  computed: {
    dialogTitle() {
      if (!this.record)
        return "Detalle de Reclamación";
      return `Detalle — ${this.record.code}`;
    },
    // Indica si el estado seleccionado en el formulario es un estado final
    selectedStatusIsFinal() {
      if (!this.form.status_claim_id || !this.statusClaims)
        return false;
      const status = this.statusClaims.find((s) => s.id === this.form.status_claim_id);
      return status ? !!status.is_final : false;
    },
    // Indica si ya hay 5 archivos de respuesta guardados (deshabilita uploader)
    maxResponseAttachmentsReached() {
      return this.record && this.record.response_attachments && this.record.response_attachments.length >= 5;
    },
    activeUsers() {
      return this.users.filter((u) => u.active);
    }
  },
  watch: {
    claimId(val) {
      if (val && this.showDialog) {
        this.loadDetail(val);
      }
    },
    showDialog(val) {
      if (val && this.claimId) {
        this.loadDetail(this.claimId);
        this.loadUsers();
      }
      if (!val) {
        this.record = null;
        this.resetForm();
      }
    }
  },
  methods: {
    loadDetail(id) {
      this.loading = true;
      this.$http.get(`/claims/${id}`).then((response) => {
        this.record = response.data;
        this.form.status_claim_id = response.data.status_claim_id || null;
        this.form.assigned_user_id = response.data.assigned_user_id || null;
        this.form.resolution = response.data.resolution || "";
      }).finally(() => {
        this.loading = false;
      });
    },
    loadUsers() {
      if (this.users.length > 0)
        return;
      this.$http.get("/users/records").then((response) => {
        this.users = response.data.data || response.data || [];
      });
    },
    // Guarda los cambios de gestión: estado, responsable, resolución y nuevos adjuntos
    saveUpdate() {
      if (this.selectedStatusIsFinal && !this.form.resolution.trim()) {
        this.$message.error("La resolución es obligatoria para cerrar el reclamo");
        return;
      }
      this.saving = true;
      const fd = new FormData();
      if (this.form.status_claim_id) {
        fd.append("status_claim_id", this.form.status_claim_id);
      }
      if (this.form.resolution) {
        fd.append("resolution", this.form.resolution);
      }
      if (this.form.assigned_user_id !== null && this.form.assigned_user_id !== void 0) {
        fd.append("assigned_user_id", this.form.assigned_user_id);
      }
      const uploadFiles = this.$refs.uploadRef ? this.$refs.uploadRef.uploadFiles : [];
      uploadFiles.forEach((f, i) => {
        if (f.raw)
          fd.append(`response_attachments[${i}]`, f.raw);
      });
      this.$http.post(`/claims/${this.record.id}/update`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      }).then((response) => {
        this.$message.success("Reclamo actualizado correctamente");
        this.$refs.uploadRef && this.$refs.uploadRef.clearFiles();
        this.loadDetail(this.record.id);
        this.$emit("updated");
      }).catch((err) => {
        const msg = err.response && err.response.data && err.response.data.message ? err.response.data.message : "Error al actualizar el reclamo";
        this.$message.error(msg);
      }).finally(() => {
        this.saving = false;
      });
    },
    // Valida el tamaño del archivo antes de agregarlo a la lista
    handleFileChange(file, fileList) {
      const maxSize = 32 * 1024 * 1024;
      if (file.raw && file.raw.size > maxSize) {
        this.$message.error(`"${file.name}" supera el tamaño máximo de 32 MB`);
        const idx = fileList.findIndex((f) => f.uid === file.uid);
        if (idx !== -1)
          fileList.splice(idx, 1);
      }
    },
    handleFileRemove() {
    },
    // Genera la URL pública de un archivo — el backend ya devuelve URLs públicas
    fileUrl(path) {
      if (!path)
        return "";
      if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/"))
        return path;
      return path;
    },
    // Extrae el nombre del archivo desde su ruta
    fileName(path) {
      if (!path)
        return "";
      return path.split("/").pop();
    },
    // Verifica si el establecimiento tiene al menos un dato válido para mostrar
    hasEstablishmentData(est) {
      if (!est)
        return false;
      const addr = this.buildEstablishmentAddress(est);
      const tel = est.telephone && est.telephone !== "-";
      const mail = est.email && est.email !== "-";
      return !!(addr || tel || mail);
    },
    // Construye la dirección legible del establecimiento (igual que en el PDF)
    buildEstablishmentAddress(est) {
      if (!est)
        return "";
      const parts = [
        est.address && est.address !== "-" ? est.address : null,
        est.district_id && est.district_id !== "-" && est.district ? est.district.description : null,
        est.province_id && est.province_id !== "-" && est.province ? est.province.description : null,
        est.department_id && est.department_id !== "-" && est.department ? est.department.description : null
      ];
      return parts.filter(Boolean).join(", ");
    },
    resetForm() {
      this.form.status_claim_id = null;
      this.form.assigned_user_id = null;
      this.form.resolution = "";
      this.$nextTick(() => {
        this.$refs.uploadRef && this.$refs.uploadRef.clearFiles();
      });
    },
    close() {
      this.record = null;
      this.resetForm();
      this.$emit("update:showDialog", false);
    }
  }
};
var _sfc_render$5 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.dialogTitle, "visible": _vm.showDialog, "width": "760px" }, on: { "update:visible": function($event) {
    _vm.showDialog = $event;
  }, "close": _vm.close } }, [_vm.record ? _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_vm.record.public_code ? _c("div", { staticClass: "cd-public-code-bar" }, [_c("i", { staticClass: "el-icon-key" }), _vm._v(" Código público: "), _c("strong", [_vm._v(_vm._s(_vm.record.public_code))]), _c("span", { staticClass: "cd-public-code-hint" }, [_vm._v("El reclamante puede usar este código para consultar el estado de su reclamo.")])]) : _vm._e(), _c("div", { staticClass: "cd-section" }, [_c("div", { staticClass: "cd-section-title", on: { "click": function($event) {
    _vm.collapsed.reclamante = !_vm.collapsed.reclamante;
  } } }, [_c("span", [_c("svg", { staticClass: "cd-section-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" } }), _c("path", { attrs: { "d": "M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" } }), _c("path", { attrs: { "d": "M6.168 18.849a4 4 0 0 1 3.832 -2.849h4a4 4 0 0 1 3.834 2.855" } })]), _vm._v(" Datos del reclamante ")]), _c("svg", { staticClass: "cd-chevron", class: { "cd-chevron--up": !_vm.collapsed.reclamante }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 9l6 6l6 -6" } })])]), _c("el-row", { directives: [{ name: "show", rawName: "v-show", value: !_vm.collapsed.reclamante, expression: "!collapsed.reclamante" }], attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Tipo de documento")]), _c("span", [_vm._v(_vm._s(_vm.record.identity_document_type_label || _vm.record.identity_document_type || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("N° de documento")]), _c("span", [_vm._v(_vm._s(_vm.record.identity_document_number || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Nombre completo")]), _c("span", [_vm._v(_vm._s(_vm.record.name))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Email")]), _c("span", [_vm._v(_vm._s(_vm.record.email || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Teléfono")]), _c("span", [_vm._v(_vm._s(_vm.record.phone || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Distrito")]), _c("span", [_vm._v(_vm._s(_vm.record.district_name || "—"))])])]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Dirección")]), _c("span", [_vm._v(_vm._s(_vm.record.address || "—"))])])]), _vm.record.is_minor ? [_c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Menor de edad · Datos del " + _vm._s((_vm.record.guardian_type_label || "representante").toLowerCase()))]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_name || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Tipo de documento")]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_identity_document_type_label || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("N° de documento")]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_document_number || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Email")]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_email || "—"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Teléfono")]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_phone || "—"))])])]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Domicilio")]), _c("span", [_vm._v(_vm._s(_vm.record.guardian_address || "—"))])])])] : _vm._e()], 2)], 1), _c("div", { staticClass: "cd-section" }, [_c("div", { staticClass: "cd-section-title", on: { "click": function($event) {
    _vm.collapsed.bien = !_vm.collapsed.bien;
  } } }, [_c("span", [_c("svg", { staticClass: "cd-section-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 3l8 4.5v9l-8 4.5l-8 -4.5v-9l8 -4.5" } }), _c("path", { attrs: { "d": "M12 12l8 -4.5" } }), _c("path", { attrs: { "d": "M12 12v9" } }), _c("path", { attrs: { "d": "M12 12l-8 -4.5" } })]), _vm._v(" Bien contratado ")]), _c("svg", { staticClass: "cd-chevron", class: { "cd-chevron--up": !_vm.collapsed.bien }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 9l6 6l6 -6" } })])]), _c("el-row", { directives: [{ name: "show", rawName: "v-show", value: !_vm.collapsed.bien, expression: "!collapsed.bien" }], attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Tipo de bien")]), _c("span", [_vm._v(_vm._s(_vm.record.asset_type === "producto" ? "Producto" : "Servicio"))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Fecha de contratación")]), _c("span", [_vm._v(_vm._s(_vm.record.asset_date || "—"))])])]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Descripción del bien")]), _c("span", [_vm._v(_vm._s(_vm.record.asset_description))])])]), _vm.record.has_receipt ? [_c("el-col", { attrs: { "span": 8 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Monto reclamado")]), _c("span", [_vm._v(_vm._s(_vm.record.receipt_currency) + " " + _vm._s(_vm.record.receipt_amount))])])]), _c("el-col", { attrs: { "span": 8 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("N° de comprobante")]), _c("span", [_vm.record.receipt_document_type_label ? [_vm._v(_vm._s(_vm.record.receipt_document_type_label))] : _vm._e(), _vm._v(" " + _vm._s(_vm.record.receipt_series) + "-" + _vm._s(_vm.record.receipt_number) + " ")], 2)])])] : _vm._e()], 2)], 1), _c("div", { staticClass: "cd-section" }, [_c("div", { staticClass: "cd-section-title", on: { "click": function($event) {
    _vm.collapsed.detalle = !_vm.collapsed.detalle;
  } } }, [_c("span", [_c("svg", { staticClass: "cd-section-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17h6" } }), _c("path", { attrs: { "d": "M9 13h6" } })]), _vm._v(" Detalle del reclamo ")]), _c("svg", { staticClass: "cd-chevron", class: { "cd-chevron--up": !_vm.collapsed.detalle }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 9l6 6l6 -6" } })])]), _c("el-row", { directives: [{ name: "show", rawName: "v-show", value: !_vm.collapsed.detalle, expression: "!collapsed.detalle" }], attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Tipo")]), _c("el-tag", { attrs: { "type": _vm.record.claim_type === "reclamo" ? "danger" : "warning", "size": "small" } }, [_vm._v(" " + _vm._s(_vm.record.claim_type === "reclamo" ? "Reclamo" : "Queja") + " ")])], 1)]), _c("el-col", { attrs: { "span": 12 } }, [_vm.record.channel_establishment && _vm.hasEstablishmentData(_vm.record.channel_establishment) ? _c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Datos de la sucursal")]), _c("div", { staticClass: "cd-establishment-info" }, [_vm.buildEstablishmentAddress(_vm.record.channel_establishment) ? _c("span", { staticClass: "cd-establishment-line" }, [_vm._v(" " + _vm._s(_vm.buildEstablishmentAddress(_vm.record.channel_establishment)) + " ")]) : _vm._e(), _vm.record.channel_establishment.telephone && _vm.record.channel_establishment.telephone !== "-" || _vm.record.channel_establishment.email && _vm.record.channel_establishment.email !== "-" ? _c("small", { staticStyle: { "margin-top": "-8px" } }, [_vm.record.channel_establishment.telephone && _vm.record.channel_establishment.telephone !== "-" ? [_vm._v(_vm._s(_vm.record.channel_establishment.telephone))] : _vm._e(), _vm.record.channel_establishment.telephone && _vm.record.channel_establishment.telephone !== "-" && _vm.record.channel_establishment.email && _vm.record.channel_establishment.email !== "-" ? [_vm._v(" · ")] : _vm._e(), _vm.record.channel_establishment.email && _vm.record.channel_establishment.email !== "-" ? [_vm._v(_vm._s(_vm.record.channel_establishment.email))] : _vm._e()], 2) : _vm._e()])]) : _vm.record.channel_description ? _c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Descripción del canal")]), _c("div", [_c("span", [_vm._v(_vm._s(_vm.record.channel_description))])])]) : _vm._e()]), _c("el-col", { attrs: { "span": _vm.record.channel_establishment && _vm.hasEstablishmentData(_vm.record.channel_establishment) || _vm.record.channel_description ? 24 : 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Canal de atención")]), _c("span", [_vm._v(_vm._s(_vm.record.channel || "—"))])])]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Detalle")]), _c("div", { staticClass: "cd-text-block" }, [_vm._v(_vm._s(_vm.record.detail))])])]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Pedido/resultado esperado")]), _c("div", { staticClass: "cd-text-block" }, [_vm._v(_vm._s(_vm.record.expected_result || "—"))])])]), _vm.record.attachments && _vm.record.attachments.length ? _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Archivos adjuntos del reclamante")]), _c("div", { staticClass: "cd-attachments-list" }, _vm._l(_vm.record.attachments, function(path, idx) {
    return _c("a", { key: "att-" + idx, staticClass: "cd-attachment-item", attrs: { "href": _vm.fileUrl(path), "target": "_blank" } }, [_c("i", { staticClass: "el-icon-paperclip" }), _vm._v(" " + _vm._s(_vm.fileName(path)) + " ")]);
  }), 0)])]) : _vm._e(), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Constancia PDF")]), _vm.record.pdf_url ? _c("a", { staticClass: "cd-attachment-item", attrs: { "href": _vm.record.pdf_url, "target": "_blank" } }, [_c("i", { staticClass: "el-icon-document" }), _vm._v(" Descargar constancia PDF ")]) : _c("el-button", { attrs: { "size": "mini", "icon": "el-icon-document", "disabled": "" } }, [_vm._v(" PDF aún no generado ")])], 1)])], 1)], 1), _c("div", { staticClass: "cd-section" }, [_c("div", { staticClass: "cd-section-title", on: { "click": function($event) {
    _vm.collapsed.gestion = !_vm.collapsed.gestion;
  } } }, [_c("span", [_c("svg", { staticClass: "cd-section-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Gestión del reclamo ")]), _c("svg", { staticClass: "cd-chevron", class: { "cd-chevron--up": !_vm.collapsed.gestion }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 9l6 6l6 -6" } })])]), _c("el-row", { directives: [{ name: "show", rawName: "v-show", value: !_vm.collapsed.gestion, expression: "!collapsed.gestion" }], attrs: { "gutter": 16 } }, [_c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Estado")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "placeholder": "Seleccionar estado", "disabled": _vm.saving }, model: { value: _vm.form.status_claim_id, callback: function($$v) {
    _vm.$set(_vm.form, "status_claim_id", $$v);
  }, expression: "form.status_claim_id" } }, _vm._l(_vm.statusClaims, function(s) {
    return _c("el-option", { key: s.id, attrs: { "label": s.description, "value": s.id } });
  }), 1)], 1)]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Responsable")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "size": "small", "placeholder": "Asignar responsable", "disabled": _vm.saving, "clearable": "" }, model: { value: _vm.form.assigned_user_id, callback: function($$v) {
    _vm.$set(_vm.form, "assigned_user_id", $$v);
  }, expression: "form.assigned_user_id" } }, _vm._l(_vm.activeUsers, function(u) {
    return _c("el-option", { key: u.id, attrs: { "label": u.name, "value": u.id } });
  }), 1)], 1)]), _c("el-col", { attrs: { "span": 24 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v(" Resolución / Notas de respuesta "), _vm.selectedStatusIsFinal ? _c("span", { staticClass: "cd-required" }, [_vm._v("*")]) : _vm._e()]), _c("el-input", { attrs: { "type": "textarea", "rows": 3, "placeholder": "Resolución adoptada o notas internas...", "disabled": _vm.saving }, model: { value: _vm.form.resolution, callback: function($$v) {
    _vm.$set(_vm.form, "resolution", $$v);
  }, expression: "form.resolution" } })], 1)]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Fecha de registro")]), _c("span", [_vm._v(_vm._s(_vm.record.date_formatted))])])]), _c("el-col", { attrs: { "span": 12 } }, [_c("div", { staticClass: "cd-field" }, [_c("label", [_vm._v("Fecha límite (15 días hábiles)")]), _c("span", [_vm._v(" " + _vm._s(_vm.record.due_date_formatted || "—") + " "), _vm.record.is_overdue ? _c("span", { staticClass: "text-danger" }, [_vm._v(" (vencido hace " + _vm._s(_vm.record.overdue_days) + " " + _vm._s(_vm.record.overdue_days === 1 ? "día" : "días") + ") ")]) : _vm._e()])])])], 1)], 1), _c("div", { staticClass: "cd-section" }, [_c("div", { staticClass: "cd-section-title", on: { "click": function($event) {
    _vm.collapsed.archivos = !_vm.collapsed.archivos;
  } } }, [_c("span", [_c("svg", { staticClass: "cd-section-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3l6.5 -6.5a3 3 0 0 0 -6 -6l-6.5 6.5a4.5 4.5 0 0 0 9 9l6.5 -6.5" } })]), _vm._v(" Archivos de respuesta ")]), _c("svg", { staticClass: "cd-chevron", class: { "cd-chevron--up": !_vm.collapsed.archivos }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M6 9l6 6l6 -6" } })])]), _c("div", { directives: [{ name: "show", rawName: "v-show", value: !_vm.collapsed.archivos, expression: "!collapsed.archivos" }] }, [_vm.record.response_attachments && _vm.record.response_attachments.length ? _c("div", { staticClass: "cd-attachments-list mb-2" }, _vm._l(_vm.record.response_attachments, function(path, idx) {
    return _c("a", { key: "resp-" + idx, staticClass: "cd-attachment-item", attrs: { "href": _vm.fileUrl(path), "target": "_blank" } }, [_c("i", { staticClass: "el-icon-paperclip" }), _vm._v(" " + _vm._s(_vm.fileName(path)) + " ")]);
  }), 0) : _c("p", { staticClass: "cd-none-label" }, [_vm._v("Sin archivos de respuesta adjuntos.")]), _c("el-upload", { ref: "uploadRef", attrs: { "action": "#", "auto-upload": false, "on-change": _vm.handleFileChange, "on-remove": _vm.handleFileRemove, "limit": 5, "on-exceed": () => _vm.$message.warning("Máximo 5 archivos permitidos"), "multiple": "", "accept": ".pdf,.png,.jpg,.jpeg,.mp4", "disabled": _vm.saving || _vm.maxResponseAttachmentsReached } }, [_c("el-button", { attrs: { "size": "small", "icon": "el-icon-upload2", "disabled": _vm.saving || _vm.maxResponseAttachmentsReached } }, [_vm._v(" Adjuntar archivos de respuesta ")]), _c("div", { staticClass: "el-upload__tip", attrs: { "slot": "tip" }, slot: "tip" }, [_vm._v(" PDF, PNG, JPG, MP4 · máx. 32 MB por archivo · máx. 5 archivos ")])], 1)], 1)])]) : _vm.loading ? _c("div", { staticClass: "cd-loading-placeholder" }, [_vm._v(" Cargando detalle... ")]) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "small", "disabled": _vm.saving }, on: { "click": _vm.close } }, [_vm._v("Cerrar")]), _vm.record ? _c("el-button", { attrs: { "size": "small", "type": "primary", "loading": _vm.saving }, on: { "click": _vm.saveUpdate } }, [_vm._v(" Guardar cambios ")]) : _vm._e()], 1)]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  "e86852a5",
  null,
  null
);
const ClaimDetailModal = __component__$5.exports;
const ClaimsDataTable_vue_vue_type_style_index_0_scoped_5b869fe3_lang = "";
const _sfc_main$4 = {
  name: "ClaimsDataTable",
  data() {
    return {
      users: []
    };
  },
  props: {
    records: {
      type: Array,
      default: () => []
    },
    statusClaims: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    pagination: {
      type: Object,
      default: () => ({ total: 0, per_page: 20, current_page: 1 })
    },
    visibleColumns: {
      type: Array,
      default: () => []
    },
    highlightRows: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    visibleColspan() {
      return this.visibleColumns.length;
    },
    activeUsers() {
      return this.users.filter((u) => u.active);
    }
  },
  methods: {
    getStatusColor(statusId) {
      const s = this.statusClaims.find((s2) => s2.id === statusId);
      return s && s.color ? s.color : "#909399";
    },
    getRowHighlight(row) {
      const hex = this.getStatusColor(row.status_claim_id);
      let r = 200, g = 200, b = 200;
      const clean = hex.replace("#", "");
      if (clean.length === 6) {
        r = parseInt(clean.slice(0, 2), 16);
        g = parseInt(clean.slice(2, 4), 16);
        b = parseInt(clean.slice(4, 6), 16);
      } else if (clean.length === 3) {
        r = parseInt(clean[0] + clean[0], 16);
        g = parseInt(clean[1] + clean[1], 16);
        b = parseInt(clean[2] + clean[2], 16);
      }
      return { backgroundColor: `rgba(${r}, ${g}, ${b}, 0.15)` };
    },
    onPageChange(page) {
      this.$emit("page-change", page);
    },
    formatDate(dateStr) {
      if (!dateStr)
        return "";
      return moment ? moment(dateStr).format("DD/MM/YYYY") : dateStr.slice(0, 10);
    },
    onAssign(row, userId) {
      this.$emit("assign-change", row, userId);
    }
  },
  mounted() {
    this.$http.get("/users/records").then((response) => {
      this.users = response.data.data || [];
    }).catch(() => {
      this.users = [];
    });
  }
};
var _sfc_render$4 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "table-responsive mt-3" }, [_c("table", { staticClass: "table table-claims" }, [_c("thead", [_c("tr", [_vm._l(_vm.visibleColumns, function(col) {
    return [col.key === "code" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Código")]) : _vm._e(), col.key === "customer" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Cliente")]) : _vm._e(), col.key === "tipo" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Tipo")]) : _vm._e(), col.key === "fecha" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Fecha")]) : _vm._e(), col.key === "vencimiento" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Vencimiento")]) : _vm._e(), col.key === "comprobante" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Comprobante")]) : _vm._e(), col.key === "monto" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Monto")]) : _vm._e(), col.key === "canal" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Canal")]) : _vm._e(), col.key === "estado" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Estado")]) : _vm._e(), col.key === "responsable" ? _c("th", { key: col.key, staticClass: "text-start" }, [_vm._v("Responsable")]) : _vm._e(), col.key === "options" ? _c("th", { key: col.key, staticClass: "text-end" }, [_vm._v("Opciones")]) : _vm._e()];
  })], 2)]), _c("tbody", [_vm.loading ? _c("tr", [_c("td", { staticClass: "text-center py-4", attrs: { "colspan": _vm.visibleColspan } }, [_c("i", { staticClass: "el-icon-loading" }), _vm._v(" Cargando... ")])]) : _vm.records.length === 0 ? _c("tr", [_c("td", { staticClass: "text-center py-4 text-muted", attrs: { "colspan": _vm.visibleColspan } }, [_vm._v(" No se encontraron registros ")])]) : _vm._l(_vm.records, function(row) {
    return _c("tr", { key: row.id, style: _vm.highlightRows ? _vm.getRowHighlight(row) : {} }, [_vm._l(_vm.visibleColumns, function(col) {
      return [col.key === "code" ? _c("td", { key: col.key }, [_c("div", { staticClass: "cb-code" }, [_vm._v(_vm._s(row.code))]), _c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(row.public_code))])]) : _vm._e(), col.key === "customer" ? _c("td", { key: col.key }, [_c("div", { staticClass: "cb-customer-name" }, [_vm._v(_vm._s(row.name))]), _c("small", { staticClass: "text-muted" }, [_vm._v(" " + _vm._s(row.identity_document_type_label) + " " + _vm._s(row.identity_document_number) + " ")])]) : _vm._e(), col.key === "tipo" ? _c("td", { key: col.key, staticClass: "text-start" }, [_c("span", { staticClass: "badge", class: row.claim_type === "reclamo" ? "bg-danger" : "bg-warning", staticStyle: { "text-transform": "capitalize" } }, [_vm._v(" " + _vm._s(row.claim_type) + " ")])]) : _vm._e(), col.key === "fecha" ? _c("td", { key: col.key, staticClass: "text-start" }, [_vm._v(" " + _vm._s(_vm.formatDate(row.created_at)) + " ")]) : _vm._e(), col.key === "vencimiento" ? _c("td", { key: col.key, staticClass: "text-start", staticStyle: { "white-space": "nowrap" } }, [row.is_closed && row.days_to_resolve !== null ? _c("span", { staticClass: "text-success" }, [_vm._v(" Resuelto en " + _vm._s(row.days_to_resolve) + " " + _vm._s(row.days_to_resolve === 1 ? "día" : "días") + " ")]) : !row.is_closed && row.is_overdue ? _c("span", { staticClass: "text-danger fw-bold" }, [_vm._v(" Vencido hace " + _vm._s(row.overdue_days) + " " + _vm._s(row.overdue_days === 1 ? "día" : "días") + " ")]) : !row.is_closed && row.remaining_business_days !== null ? _c("span", { staticClass: "text-danger" }, [row.remaining_business_days === 0 ? [_vm._v("Vence hoy")] : [_vm._v(_vm._s(row.remaining_business_days) + " " + _vm._s(row.remaining_business_days === 1 ? "día" : "días"))]], 2) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]) : _vm._e(), col.key === "comprobante" ? _c("td", { key: col.key, staticClass: "text-start" }, [row.receipt_series ? _c("span", [_vm._v(" " + _vm._s(row.receipt_series) + "-" + _vm._s(row.receipt_number) + " ")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]) : _vm._e(), col.key === "monto" ? _c("td", { key: col.key, staticClass: "text-start" }, [row.has_receipt ? _c("span", [_vm._v(" " + _vm._s(row.receipt_currency) + " " + _vm._s(row.receipt_amount) + " ")]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]) : _vm._e(), col.key === "canal" ? _c("td", { key: col.key, staticClass: "text-start" }, [row.channel ? _c("span", [_vm._v(_vm._s(row.channel))]) : _c("span", { staticClass: "text-muted" }, [_vm._v("—")])]) : _vm._e(), col.key === "estado" ? _c("td", { key: col.key, staticClass: "text-start" }, [_c("div", { staticStyle: { "display": "flex", "align-items": "center", "gap": "6px" } }, [_c("span", { staticStyle: { "display": "inline-block", "width": "8px", "height": "8px", "border-radius": "50%" }, style: { background: _vm.getStatusColor(row.status_claim_id), flexShrink: 0 } }), _c("el-select", { class: { "select-white": _vm.highlightRows }, staticStyle: { "width": "100%", "min-width": "150px" }, attrs: { "value": row.status_claim_id, "size": "mini" }, on: { "change": (newVal) => _vm.$emit("status-change", row, newVal) } }, _vm._l(_vm.statusClaims, function(s) {
        return _c("el-option", { key: s.id, attrs: { "label": s.description, "value": s.id } }, [_c("span", { style: { color: s.color || "#909399" } }, [_vm._v("● ")]), _vm._v(" " + _vm._s(s.description) + " ")]);
      }), 1)], 1)]) : _vm._e(), col.key === "responsable" ? _c("td", { key: col.key, staticClass: "text-start" }, [_c("el-select", { class: { "select-white": _vm.highlightRows }, staticStyle: { "width": "100%", "min-width": "150px" }, attrs: { "size": "mini" }, on: { "change": (newVal) => _vm.onAssign(row, newVal) }, model: { value: row.assigned_user_id, callback: function($$v) {
        _vm.$set(row, "assigned_user_id", $$v);
      }, expression: "row.assigned_user_id" } }, _vm._l(_vm.activeUsers, function(user) {
        return _c("el-option", { key: user.id, attrs: { "label": user.name, "value": user.id } });
      }), 1)], 1) : _vm._e(), col.key === "options" ? _c("td", { key: col.key, staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-primary btn-shad btn-shad-text", attrs: { "type": "button", "title": "Abrir detalle del reclamo" }, on: { "click": function($event) {
        return _vm.$emit("view", row);
      } } }, [_c("svg", { staticStyle: { "vertical-align": "-2px", "margin-right": "3px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 17h6" } }), _c("path", { attrs: { "d": "M9 13h6" } }), _c("path", { attrs: { "d": "M9 9h1" } })]), _vm._v(" Abrir ")])]) : _vm._e()];
    })], 2);
  })], 2)]), _c("div", { staticClass: "cb-pagination" }, [_c("el-pagination", { attrs: { "layout": "total, prev, pager, next", "total": _vm.pagination.total, "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page }, on: { "current-change": _vm.onPageChange } })], 1)]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  "5b869fe3",
  null,
  null
);
const ClaimsDataTable = __component__$4.exports;
const ClaimStatusChangeDialog_vue_vue_type_style_index_0_lang = "";
const ClaimStatusChangeDialog_vue_vue_type_style_index_1_scoped_36fd6087_lang = "";
const _sfc_main$3 = {
  name: "ClaimStatusChangeDialog",
  props: {
    // Controla la visibilidad del dialog (.sync)
    visible: {
      type: Boolean,
      default: false
    },
    // 'resolution' = cerrado con texto obligatorio | 'reopen' = advertencia de reapertura
    mode: {
      type: String,
      default: "resolution",
      validator: (v) => ["resolution", "reopen"].includes(v)
    },
    // Estado de carga del botón confirmar
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      resolution: ""
    };
  },
  computed: {
    internalVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit("update:visible", val);
      }
    },
    dialogTitle() {
      return this.mode === "resolution" ? "Registrar resolución final" : "Advertencia";
    },
    confirmLabel() {
      return this.mode === "resolution" ? "Confirmar y cerrar" : "Sí, reabrir";
    }
  },
  watch: {
    // Limpiar campos al cerrar el dialog
    visible(val) {
      if (!val) {
        this.resolution = "";
        this.$nextTick(() => {
          this.$refs.uploadRef && this.$refs.uploadRef.clearFiles();
        });
      }
    }
  },
  methods: {
    confirm() {
      const files = this.$refs.uploadRef ? this.$refs.uploadRef.uploadFiles : [];
      this.$emit("confirm", { resolution: this.resolution, files });
    },
    cancel() {
      this.$emit("update:visible", false);
      this.$emit("cancel");
    },
    // Valida tamaño máximo al agregar un archivo
    handleFileChange(file, fileList) {
      const maxSize = 32 * 1024 * 1024;
      if (file.raw && file.raw.size > maxSize) {
        this.$message.error(`"${file.name}" supera el tamaño máximo de 32 MB`);
        const idx = fileList.findIndex((f) => f.uid === file.uid);
        if (idx !== -1)
          fileList.splice(idx, 1);
      }
    },
    handleFileRemove() {
    }
  }
};
var _sfc_render$3 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.dialogTitle, "visible": _vm.internalVisible, "width": _vm.mode === "resolution" ? "520px" : "420px", "close-on-click-modal": false, "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.internalVisible = $event;
  }, "close": function($event) {
    return _vm.$emit("cancel");
  } } }, [_vm.mode === "resolution" ? [_c("p", { staticClass: "csd-hint" }, [_vm._v(" Este estado cierra el reclamo. Ingrese la resolución o respuesta al reclamante. ")]), _c("el-input", { attrs: { "type": "textarea", "rows": 6, "placeholder": "Resolución adoptada o respuesta al reclamante..." }, model: { value: _vm.resolution, callback: function($$v) {
    _vm.resolution = $$v;
  }, expression: "resolution" } }), _c("div", { staticClass: "csd-upload-section" }, [_c("p", { staticClass: "csd-hint" }, [_vm._v("Adjuntar archivos de respuesta (opcional)")]), _c("el-upload", { ref: "uploadRef", attrs: { "action": "#", "auto-upload": false, "on-change": _vm.handleFileChange, "on-remove": _vm.handleFileRemove, "limit": 5, "on-exceed": () => _vm.$message.warning("Máximo 5 archivos permitidos"), "multiple": "", "accept": ".pdf,.png,.jpg,.jpeg,.mp4" } }, [_c("el-button", { attrs: { "size": "small", "icon": "el-icon-upload2" } }, [_vm._v("Adjuntar archivos")]), _c("div", { staticClass: "el-upload__tip", attrs: { "slot": "tip" }, slot: "tip" }, [_vm._v("PDF, PNG, JPG, MP4 · máx. 32 MB por archivo")])], 1)], 1)] : _vm._e(), _vm.mode === "reopen" ? [_c("el-alert", { attrs: { "title": "El reclamo ya fue cerrado. ¿Desea reabrirlo cambiando el estado?", "type": "warning", "closable": false, "show-icon": "" } })] : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": _vm.cancel } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "small", "type": _vm.mode === "reopen" ? "warning" : "primary", "loading": _vm.loading }, on: { "click": _vm.confirm } }, [_vm._v(" " + _vm._s(_vm.confirmLabel) + " ")])], 1)], 2);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "36fd6087",
  null,
  null
);
const ClaimStatusChangeDialog = __component__$3.exports;
const ClaimEmbedModal_vue_vue_type_style_index_0_scoped_58a9aef4_lang = "";
const _sfc_main$2 = {
  name: "ClaimEmbedModal",
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      activeName: "first",
      widgetUrl: "",
      embedCode: "",
      primaryColor: "#18181b",
      showCompany: true,
      useCustomUrl: false,
      customUrl: "",
      savingUrl: false,
      showQrModal: false
    };
  },
  computed: {
    activeWidgetUrl() {
      return this.useCustomUrl && this.customUrl.trim() ? this.customUrl.trim() : this.widgetUrl;
    },
    qrImageUrl() {
      const url = encodeURIComponent(this.activeWidgetUrl);
      return `https://api.qrserver.com/v1/create-qr-code/?size=260x260&ecc=M&data=${url}`;
    }
  },
  methods: {
    hexToOklch(hex) {
      const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
      const toLinear = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b);
      const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
      const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
      const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
      const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
      const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
      const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
      const bv = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
      const C = Math.sqrt(a * a + bv * bv);
      let H = Math.atan2(bv, a) * 180 / Math.PI;
      if (H < 0)
        H += 360;
      return { l: +L.toFixed(4), c: +C.toFixed(4), h: +H.toFixed(2) };
    },
    oklchToHex(l, c, h) {
      const hRad = h * Math.PI / 180;
      const a = c * Math.cos(hRad), bv = c * Math.sin(hRad);
      const l_ = l + 0.3963377774 * a + 0.2158037573 * bv;
      const m_ = l - 0.1055613458 * a - 0.0638541728 * bv;
      const s_ = l - 0.0894841775 * a - 1.291485548 * bv;
      const lv = l_ ** 3, mv = m_ ** 3, sv = s_ ** 3;
      const r = 4.0767416621 * lv - 3.3077115913 * mv + 0.2309699292 * sv;
      const g = -1.2684380046 * lv + 2.6097574011 * mv - 0.3413193965 * sv;
      const b = -0.0041960863 * lv - 0.7034186147 * mv + 1.707614701 * sv;
      const toSrgb = (v) => {
        const cl = Math.max(0, Math.min(1, v));
        return cl <= 31308e-7 ? 12.92 * cl : 1.055 * cl ** (1 / 2.4) - 0.055;
      };
      const toHex = (v) => Math.round(toSrgb(v) * 255).toString(16).padStart(2, "0");
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    },
    async onOpen() {
      try {
        const { data } = await this.$http.get("/claims/widget-settings");
        this.customUrl = data.widget_custom_url || "";
        this.useCustomUrl = !!data.widget_custom_url_active;
        if (data.primary_color && /^#[0-9A-Fa-f]{6}$/.test(data.primary_color)) {
          this.primaryColor = data.primary_color;
        }
        if (data.show_company !== void 0) {
          this.showCompany = !!data.show_company;
        }
      } catch {
        this.customUrl = "";
        this.useCustomUrl = false;
        const savedOklch = localStorage.getItem("claims_widget_primary_oklch");
        if (savedOklch) {
          try {
            const { l, c, h } = JSON.parse(savedOklch);
            this.primaryColor = this.oklchToHex(l, c, h);
          } catch {
          }
        } else {
          const saved = localStorage.getItem("claims_widget_primary_color");
          if (saved && /^#[0-9A-Fa-f]{6}$/.test(saved))
            this.primaryColor = saved;
        }
        const savedCompany = localStorage.getItem("claims_widget_show_company");
        if (savedCompany !== null)
          this.showCompany = savedCompany !== "false";
      }
      this.buildCode();
    },
    async saveWidgetSettings() {
      var _a, _b, _c, _d, _e, _f;
      this.savingUrl = true;
      try {
        await this.$http.put("/claims/widget-settings", {
          widget_custom_url: this.customUrl.trim() || null,
          widget_custom_url_active: this.useCustomUrl
        });
        this.$message.success("URL personalizada guardada");
        this.buildCode();
      } catch (e) {
        const msg = ((_b = (_a = e == null ? void 0 : e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || ((_f = (_e = (_d = (_c = e == null ? void 0 : e.response) == null ? void 0 : _c.data) == null ? void 0 : _d.errors) == null ? void 0 : _e.widget_custom_url) == null ? void 0 : _f[0]) || "No se pudo guardar la configuración";
        this.$message.error(msg);
      } finally {
        this.savingUrl = false;
      }
    },
    async onShowCompanyChange() {
      this.buildCode();
      try {
        await this.$http.put("/claims/widget-settings", { show_company: this.showCompany });
      } catch {
        this.$message.error("No se pudo guardar la configuración");
      }
    },
    async onColorChange() {
      const oklch = this.hexToOklch(this.primaryColor);
      localStorage.setItem("claims_widget_primary_oklch", JSON.stringify(oklch));
      localStorage.setItem("claims_widget_primary_color", this.primaryColor);
      this.buildCode();
      try {
        await this.$http.put("/claims/widget-settings", { primary_color: this.primaryColor });
      } catch {
        this.$message.error("No se pudo guardar el color");
      }
    },
    buildCode() {
      const origin = window.location.origin;
      const scriptUrl = `${origin}/claims/embed.js`;
      const isDefault = this.primaryColor === "#18181b";
      let colorAttrs = "";
      if (!isDefault) {
        const { l, c, h } = this.hexToOklch(this.primaryColor);
        colorAttrs = ` data-color-l="${l}" data-color-c="${c}" data-color-h="${h}"`;
      }
      if (!this.showCompany)
        ;
      this.widgetUrl = `${origin}/claims/widget`;
      const companyAttr = this.showCompany ? "" : ` data-show-company="false"`;
      const urlAttr = this.useCustomUrl && this.customUrl.trim() ? ` data-url="${this.customUrl.trim()}"` : "";
      this.embedCode = [
        `<!-- Libro de Reclamaciones — Copie y pegue para mostrar el formulario -->`,
        `<script src="${scriptUrl}"${colorAttrs}${companyAttr}${urlAttr}><\/script>`
      ].join("\n");
      localStorage.setItem("claims_widget_show_company", String(this.showCompany));
    },
    async onCustomUrlToggle() {
      this.buildCode();
      try {
        await this.$http.put("/claims/widget-settings", {
          widget_custom_url_active: this.useCustomUrl
        });
        this.$message.success(this.useCustomUrl ? "URL personalizada activada" : "URL personalizada desactivada");
      } catch {
        this.$message.error("No se pudo guardar el cambio");
        this.useCustomUrl = !this.useCustomUrl;
      }
    },
    openWidgetUrl() {
      window.open(this.activeWidgetUrl, "_blank");
    },
    downloadAvisoPdf() {
      window.open("/claims/complaints-book-notice", "_blank");
    },
    copyWidgetUrl() {
      const url = this.activeWidgetUrl;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(() => {
          this.$message.success("URL copiada al portapapeles");
        }).catch(() => this.$message.error("No se pudo copiar"));
      } else {
        const el = document.createElement("textarea");
        el.value = url;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        try {
          document.execCommand("copy");
          this.$message.success("URL copiada al portapapeles");
        } catch {
          this.$message.error("No se pudo copiar");
        }
        document.body.removeChild(el);
      }
    },
    async resetColor() {
      this.primaryColor = "#18181b";
      localStorage.removeItem("claims_widget_primary_color");
      localStorage.removeItem("claims_widget_primary_oklch");
      this.buildCode();
      try {
        await this.$http.put("/claims/widget-settings", { primary_color: "#18181b" });
      } catch {
        this.$message.error("No se pudo restablecer el color");
      }
    },
    // Copia el código al portapapeles del usuario
    copyCode() {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(this.embedCode).then(() => {
          this.$message.success("Código copiado al portapapeles");
        }).catch(() => {
          this.fallbackCopy();
        });
      } else {
        this.fallbackCopy();
      }
    },
    downloadQr() {
      const a = document.createElement("a");
      a.href = this.qrImageUrl;
      a.download = "qr-libro-reclamaciones.png";
      a.target = "_blank";
      a.click();
    },
    // Fallback para entornos sin Clipboard API
    fallbackCopy() {
      const el = document.createElement("textarea");
      el.value = this.embedCode;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
        this.$message.success("Código copiado al portapapeles");
      } catch {
        this.$message.error("No se pudo copiar automáticamente. Seleccione el código manualmente.");
      }
      document.body.removeChild(el);
    }
  }
};
var _sfc_render$2 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": "Código de integración — Libro de Reclamaciones", "visible": _vm.visible, "width": "640px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.visible = $event;
  }, "open": _vm.onOpen, "close": function($event) {
    return _vm.$emit("update:visible", false);
  } } }, [_c("div", { staticClass: "cem-body" }, [_c("div", { staticClass: "cem-section" }, [_c("div", { staticClass: "cem-section-header" }, [_c("i", { staticClass: "el-icon-magic-stick cem-section-icon" }), _c("span", { staticClass: "cem-section-title" }, [_vm._v("Personalización")])]), _c("div", { staticClass: "cem-section-body" }, [_c("div", { staticClass: "cem-option-row" }, [_c("span", { staticClass: "cem-option-label" }, [_vm._v("Color primario")]), _c("div", { staticClass: "cem-option-control" }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.primaryColor, expression: "primaryColor" }], staticClass: "cem-color-input", attrs: { "type": "color" }, domProps: { "value": _vm.primaryColor }, on: { "change": _vm.onColorChange, "input": function($event) {
    if ($event.target.composing)
      return;
    _vm.primaryColor = $event.target.value;
  } } }), _c("span", { staticClass: "cem-color-hint" }, [_vm._v(_vm._s(_vm.primaryColor))]), _c("el-button", { staticClass: "cem-reset-color", attrs: { "size": "mini", "type": "text" }, on: { "click": _vm.resetColor } }, [_vm._v(" Restablecer ")])], 1)]), _c("div", { staticClass: "cem-option-row cem-option-row--last" }, [_c("span", { staticClass: "cem-option-label" }, [_vm._v("Datos de la empresa")]), _c("div", { staticClass: "cem-option-control" }, [_c("el-switch", { attrs: { "active-color": "#18181b" }, on: { "change": _vm.onShowCompanyChange }, model: { value: _vm.showCompany, callback: function($$v) {
    _vm.showCompany = $$v;
  }, expression: "showCompany" } }), _c("span", { staticClass: "cem-color-hint" }, [_vm._v(" " + _vm._s(_vm.showCompany ? "Logo, razón social y RUC visibles" : "Se mostrará el ícono del libro") + " ")])], 1)])])]), [_c("form", { attrs: { "autocomplete": "off" } }, [_c("el-tabs", { staticClass: "rounded", attrs: { "type": "border-card" }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("URL pública del libro")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "cem-url-row" }, [_c("span", { staticClass: "cem-url-label" }, [_vm._v("Enlace público")]), _c("div", { staticClass: "d-flex flex-column align-items-start" }, [_c("span", { staticClass: "cem-url-text" }, [_vm._v(_vm._s(_vm.activeWidgetUrl))]), _c("div", { staticClass: "d-flex align-items-center justify-content-start gap-2 mt-2 w-100" }, [_c("button", { staticClass: "btn btn-sm btn-outline-primary", attrs: { "type": "button" }, on: { "click": _vm.copyWidgetUrl } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-copy", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" } }), _c("path", { attrs: { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" } })]), _vm._v(" Copiar ")]), _c("button", { staticClass: "btn btn-sm btn-outline-info", attrs: { "type": "button" }, on: { "click": _vm.openWidgetUrl } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-external-link", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" } }), _c("path", { attrs: { "d": "M11 13l9 -9" } }), _c("path", { attrs: { "d": "M15 4h5v5" } })]), _vm._v(" Abrir ")])])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Código de integración")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "cem-section-body" }, [_c("p", { staticClass: "cem-description" }, [_vm._v(" Copia y pega el siguiente tag "), _c("code", [_vm._v("<script>")]), _vm._v(" en tu sitio web externo. El formulario de reclamos se insertará automáticamente en esa posición. ")]), _c("div", { staticClass: "cem-code-block" }, [_c("pre", { ref: "codeBlock", staticClass: "cem-pre" }, [_vm._v(_vm._s(_vm.embedCode))]), _c("el-button", { staticClass: "cem-copy-btn btn btn-sm", attrs: { "size": "mini", "type": "primary", "icon": "el-icon-document-copy" }, on: { "click": _vm.copyCode } }, [_vm._v("Copiar")])], 1)])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "third" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Aviso")]), _c("div", { staticClass: "row" }, [_c("div", [_c("div", { staticClass: "d-flex align-items-center justify-content-start gap-2 mt-2" }, [_c("button", { staticClass: "btn btn-sm btn-outline-success", attrs: { "type": "button" }, on: { "click": _vm.downloadAvisoPdf } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-text", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" } }), _c("path", { attrs: { "d": "M9 9l1 0" } }), _c("path", { attrs: { "d": "M9 13l6 0" } }), _c("path", { attrs: { "d": "M9 17l6 0" } })]), _vm._v(" Imprimir aviso ")]), _c("button", { staticClass: "btn btn-sm btn-outline-info", attrs: { "type": "button" }, on: { "click": function($event) {
    _vm.showQrModal = true;
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-qrcode", staticStyle: { "margin-top": "-2px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" } }), _c("path", { attrs: { "d": "M7 17l0 .01" } }), _c("path", { attrs: { "d": "M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" } }), _c("path", { attrs: { "d": "M7 7l0 .01" } }), _c("path", { attrs: { "d": "M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" } }), _c("path", { attrs: { "d": "M17 7l0 .01" } }), _c("path", { attrs: { "d": "M14 14l3 0" } }), _c("path", { attrs: { "d": "M20 14l0 .01" } }), _c("path", { attrs: { "d": "M14 14l0 3" } }), _c("path", { attrs: { "d": "M14 20l3 0" } }), _c("path", { attrs: { "d": "M17 17l3 0" } }), _c("path", { attrs: { "d": "M20 17l0 3" } })]), _vm._v(" Ver QR ")])]), _c("div", { staticClass: "cem-option-row cem-option-row--last", staticStyle: { "margin-top": "10px" } }, [_c("div", [_c("span", { staticClass: "cem-option-label" }, [_vm._v("Usar URL personalizada")]), _c("p", { staticClass: "cem-url-hint" }, [_vm._v("Si tu sitio web está en otro dominio, indica su URL para que el widget cargue correctamente.")])]), _c("el-switch", { attrs: { "active-color": "#18181b" }, on: { "change": _vm.onCustomUrlToggle }, model: { value: _vm.useCustomUrl, callback: function($$v) {
    _vm.useCustomUrl = $$v;
  }, expression: "useCustomUrl" } })], 1), _vm.useCustomUrl ? _c("div", { staticClass: "cem-custom-url-input" }, [_c("el-input", { attrs: { "size": "small", "placeholder": "https://miempresa.com", "prefix-icon": "el-icon-link", "clearable": "" }, on: { "input": _vm.buildCode }, model: { value: _vm.customUrl, callback: function($$v) {
    _vm.customUrl = $$v;
  }, expression: "customUrl" } }), _c("div", { staticClass: "cem-save-row" }, [_c("el-button", { attrs: { "size": "mini", "type": "primary", "loading": _vm.savingUrl }, on: { "click": _vm.saveWidgetSettings } }, [_vm._v("Guardar")])], 1)], 1) : _vm._e()])])])], 1)], 1)]], 2), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": function($event) {
    return _vm.$emit("update:visible", false);
  } } }, [_vm._v("Cerrar")])], 1)]), _c("el-dialog", { attrs: { "title": "Código QR — Libro de Reclamaciones", "visible": _vm.showQrModal, "width": "380px", "append-to-body": "", "close-on-click-modal": true }, on: { "update:visible": function($event) {
    _vm.showQrModal = $event;
  } } }, [_c("div", { staticClass: "qr-modal-body" }, [_c("img", { staticClass: "qr-image", attrs: { "src": _vm.qrImageUrl, "alt": "Código QR" } }), _c("p", { staticClass: "qr-url-hint" }, [_vm._v(_vm._s(_vm.activeWidgetUrl))])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.showQrModal = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "size": "small", "type": "primary" }, on: { "click": _vm.downloadQr } }, [_vm._v("Descargar")])], 1)])], 1);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  "58a9aef4",
  null,
  null
);
const ClaimEmbedModal = __component__$2.exports;
const ClaimsMetrics_vue_vue_type_style_index_0_scoped_9be3f719_lang = "";
const _sfc_main$1 = {
  name: "ClaimsMetrics",
  data() {
    return {
      metrics: null
    };
  },
  mounted() {
    this.$http.get("/claims/metrics").then((response) => {
      this.metrics = response.data;
    }).catch(() => {
    });
  },
  methods: {
    reload() {
      this.$http.get("/claims/metrics").then((response) => {
        this.metrics = response.data;
      }).catch(() => {
      });
    }
  }
};
var _sfc_render$1 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _vm.metrics ? _c("div", { staticClass: "cbm-wrap" }, [_c("div", { staticClass: "cbm-primary-grid" }, [_c("div", { staticClass: "cbm-card" }, [_c("div", { staticClass: "cbm-card__icon cbm-card__icon--neutral" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12" } }), _c("path", { attrs: { "d": "M19 16h-12a2 2 0 0 0 -2 2" } }), _c("path", { attrs: { "d": "M9 8h6" } })])]), _c("div", { staticClass: "cbm-card__body" }, [_c("span", { staticClass: "cbm-card__value" }, [_vm._v(_vm._s(_vm.metrics.total))]), _c("span", { staticClass: "cbm-card__label" }, [_vm._v("Total registros")])])]), _c("div", { staticClass: "cbm-card" }, [_c("div", { staticClass: "cbm-card__icon cbm-card__icon--warning" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("circle", { attrs: { "cx": "12", "cy": "12", "r": "9" } }), _c("polyline", { attrs: { "points": "12 7 12 12 15 15" } })])]), _c("div", { staticClass: "cbm-card__body" }, [_c("span", { staticClass: "cbm-card__value cbm-card__value--warning" }, [_vm._v(_vm._s(_vm.metrics.open))]), _c("span", { staticClass: "cbm-card__label" }, [_vm._v("En proceso")])])]), _c("div", { staticClass: "cbm-card" }, [_c("div", { staticClass: "cbm-card__icon cbm-card__icon--success" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("circle", { attrs: { "cx": "12", "cy": "12", "r": "9" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })])]), _c("div", { staticClass: "cbm-card__body" }, [_c("span", { staticClass: "cbm-card__value cbm-card__value--success" }, [_vm._v(_vm._s(_vm.metrics.closed))]), _c("span", { staticClass: "cbm-card__label" }, [_vm._v("Resueltos")])])]), _c("div", { staticClass: "cbm-card" }, [_c("div", { staticClass: "cbm-card__icon cbm-card__icon--danger" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })])]), _c("div", { staticClass: "cbm-card__body" }, [_c("span", { staticClass: "cbm-card__value cbm-card__value--danger" }, [_vm._v(_vm._s(_vm.metrics.overdue))]), _c("span", { staticClass: "cbm-card__label" }, [_vm._v("Vencidos")])])]), _c("div", { staticClass: "cbm-card cbm-card--highlight" }, [_c("div", { staticClass: "cbm-card__icon cbm-card__icon--success" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("circle", { attrs: { "cx": "17", "cy": "17", "r": "3" } }), _c("circle", { attrs: { "cx": "7", "cy": "7", "r": "3" } }), _c("path", { attrs: { "d": "M10 7l8.5 8.5" } }), _c("path", { attrs: { "d": "M7 10v7.5a2.5 2.5 0 0 0 2.5 2.5h1.5" } })])]), _c("div", { staticClass: "cbm-card__body" }, [_c("span", { staticClass: "cbm-card__value cbm-card__value--success" }, [_vm._v(_vm._s(_vm.metrics.resolution_rate) + "%")]), _c("span", { staticClass: "cbm-card__label" }, [_vm._v("Tasa de resolución")]), _c("div", { staticClass: "cbm-progress" }, [_c("div", { staticClass: "cbm-progress__bar", style: { width: _vm.metrics.resolution_rate + "%" } })])])])]), _c("div", { staticClass: "cbm-secondary-grid" }, [_c("div", { staticClass: "cbm-stat" }, [_c("svg", { staticClass: "cbm-stat__icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" } }), _c("path", { attrs: { "d": "M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _c("span", { staticClass: "cbm-stat__label" }, [_vm._v("Reclamos")]), _c("span", { staticClass: "cbm-stat__value" }, [_vm._v(_vm._s(_vm.metrics.reclamos))])]), _c("div", { staticClass: "cbm-stat" }, [_c("svg", { staticClass: "cbm-stat__icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" } }), _c("path", { attrs: { "d": "M12 8v4" } }), _c("path", { attrs: { "d": "M12 16v.01" } })]), _c("span", { staticClass: "cbm-stat__label" }, [_vm._v("Quejas")]), _c("span", { staticClass: "cbm-stat__value" }, [_vm._v(_vm._s(_vm.metrics.quejas))])]), _c("div", { staticClass: "cbm-stat" }, [_c("svg", { staticClass: "cbm-stat__icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("polyline", { attrs: { "points": "12 7 12 12 15 15" } }), _c("circle", { attrs: { "cx": "12", "cy": "12", "r": "9" } })]), _c("span", { staticClass: "cbm-stat__label" }, [_vm._v("Tiempo promedio de resolución")]), _c("span", { staticClass: "cbm-stat__value" }, [_vm._v(_vm._s(_vm.metrics.avg_resolution_days !== null ? _vm.metrics.avg_resolution_days + " días" : "—"))])]), _c("div", { staticClass: "cbm-stat" }, [_c("svg", { staticClass: "cbm-stat__icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("rect", { attrs: { "x": "3", "y": "12", "width": "6", "height": "8", "rx": "1" } }), _c("rect", { attrs: { "x": "9", "y": "8", "width": "6", "height": "12", "rx": "1" } }), _c("rect", { attrs: { "x": "15", "y": "4", "width": "6", "height": "16", "rx": "1" } })]), _c("span", { staticClass: "cbm-stat__label" }, [_vm._v("Pendientes abiertos")]), _c("span", { staticClass: "cbm-stat__value" }, [_vm._v(_vm._s(_vm.metrics.open))])]), _c("div", { staticClass: "cbm-stat" }, [_c("svg", { staticClass: "cbm-stat__icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _c("span", { staticClass: "cbm-stat__label" }, [_vm._v("Atendidos vs. registrados")]), _c("span", { staticClass: "cbm-stat__value" }, [_vm._v(_vm._s(_vm.metrics.closed) + "/" + _vm._s(_vm.metrics.total))])])])]) : _vm._e();
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "9be3f719",
  null,
  null
);
const ClaimsMetrics = __component__$1.exports;
const index_vue_vue_type_style_index_0_scoped_c0650062_lang = "";
const defaultTableColumns = () => ({
  code: { title: "Código", visible: true, order: 0 },
  customer: { title: "Cliente", visible: true, order: 1 },
  tipo: { title: "Tipo", visible: true, order: 2 },
  fecha: { title: "Fecha", visible: true, order: 3 },
  vencimiento: { title: "Vencimiento", visible: true, order: 4 },
  comprobante: { title: "Comprobante", visible: true, order: 5 },
  monto: { title: "Monto", visible: false, order: 6 },
  canal: { title: "Canal", visible: true, order: 7 },
  estado: { title: "Estado", visible: true, order: 8 },
  responsable: { title: "Responsable", visible: true, order: 9 },
  options: { title: "Opciones", visible: true, order: 10 }
});
const _sfc_main = {
  mixins: [searchDebounce, columnVisibility("claims_index", { prop: "tableColumns", legacyKey: "claims_table_columns" })],
  components: {
    StatusClaimModal,
    ClaimChannelsModal,
    ClaimDetailModal,
    ClaimsDataTable,
    ClaimStatusChangeDialog,
    ClaimEmbedModal,
    ClaimsMetrics
  },
  props: {
    applyFilter: {
      type: Boolean,
      default: true,
      required: false
    }
  },
  computed: {
    visibleColumns() {
      return this.orderedColumns.filter((col) => col.visible);
    }
  },
  data() {
    return {
      loading: false,
      records: [],
      showFilters: ["filters"],
      // Filtros del listado
      filters: {
        code: "",
        search: "",
        // Sin rango por defecto: las tarjetas cuentan todo el histórico y la lista también
        dateRange: [],
        status_claim_id: "",
        claim_type: "",
        channel: ""
      },
      // Paginación
      pagination: {
        total: 0,
        per_page: 20,
        current_page: 1
      },
      // Tablas auxiliares
      tables: {
        status_claims: [],
        claim_channels: []
      },
      // Columnas visibles de la tabla
      tableColumns: defaultTableColumns(),
      // Control de modales
      showStatusModal: false,
      showChannelsModal: false,
      showDetailModal: false,
      showEmbedModal: false,
      selectedClaimId: null,
      showClosed: true,
      // los cerrados se listan por defecto (614080f80); "Ocultar cerrados" envía show_closed=0
      highlightRows: false,
      // Cambio de estado
      pendingStatusChange: null,
      // { row, newStatusId, oldStatusId }
      showStatusChangeDialog: false,
      // dialog unificado resolución/reapertura
      statusChangeMode: "resolution",
      // 'resolution' | 'reopen'
      savingStatus: false,
      isVisible: false
    };
  },
  created() {
    this.loadColumnVisibility();
    this.loadTables();
    this.loadRecords();
    this.$eventHub.$on("statusClaimsUpdated", () => {
      this.loadTables();
    });
  },
  beforeDestroy() {
    this.$eventHub.$off("statusClaimsUpdated");
  },
  methods: {
    // ── Carga de datos ────────────────────────────────────────────
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    onFilterChange() {
      this.pagination.current_page = 1;
      this.loadRecords();
    },
    loadTables() {
      this.$http.get("/claims/tables").then((response) => {
        this.tables.status_claims = response.data.status_claims;
        this.tables.claim_channels = response.data.claim_channels;
      });
    },
    loadRecords() {
      this.loading = true;
      const params = this.buildParams();
      this.$http.get("/claims/records", { params }).then((response) => {
        this.records = response.data.data;
        this.pagination.total = response.data.meta.total;
        this.pagination.per_page = response.data.meta.per_page;
        this.pagination.current_page = response.data.meta.current_page;
      }).finally(() => {
        this.loading = false;
      });
    },
    toggleShowClosed() {
      this.showClosed = !this.showClosed;
      this.pagination.current_page = 1;
      this.loadRecords();
    },
    buildParams() {
      const p = { page: this.pagination.current_page };
      p.show_closed = this.showClosed ? 1 : 0;
      if (this.filters.code)
        p.code = this.filters.code;
      if (this.filters.search)
        p.search = this.filters.search;
      if (this.filters.status_claim_id)
        p.status_claim_id = this.filters.status_claim_id;
      if (this.filters.claim_type)
        p.claim_type = this.filters.claim_type;
      if (this.filters.channel)
        p.channel = this.filters.channel;
      if (this.filters.dateRange && this.filters.dateRange.length === 2) {
        p.date_from = this.filters.dateRange[0];
        p.date_to = this.filters.dateRange[1];
      }
      return p;
    },
    // ── Paginación ────────────────────────────────────────────────
    onPageChange(page) {
      this.pagination.current_page = page;
      this.loadRecords();
    },
    // ── Detalle ───────────────────────────────────────────────────
    viewDetail(row) {
      this.selectedClaimId = row.id;
      this.showDetailModal = true;
    },
    // ── Cambio de estado ──────────────────────────────────────────
    onStatusChange(row, newStatusId) {
      const oldStatusId = row.status_claim_id;
      const newStatus = this.tables.status_claims.find((s) => s.id === newStatusId);
      if (!newStatus)
        return;
      this.pendingStatusChange = { row, newStatusId, oldStatusId };
      if (row.is_closed) {
        this.statusChangeMode = "reopen";
        this.showStatusChangeDialog = true;
        return;
      }
      if (newStatus.is_final) {
        this.statusChangeMode = "resolution";
        this.showStatusChangeDialog = true;
        return;
      }
      this.saveStatusChange(row, newStatusId, null);
    },
    cancelStatusChange() {
      if (this.pendingStatusChange) {
        this.pendingStatusChange.row.status_claim_id = this.pendingStatusChange.oldStatusId;
      }
      this.pendingStatusChange = null;
      this.showStatusChangeDialog = false;
    },
    confirmStatusChange({ resolution, files }) {
      if (!this.pendingStatusChange)
        return;
      const { row, newStatusId } = this.pendingStatusChange;
      if (this.statusChangeMode === "resolution" && (!resolution || !resolution.trim())) {
        this.$message.error("Ingrese la resolución para cerrar el reclamo");
        return;
      }
      this.saveStatusChange(row, newStatusId, resolution || null, files || []);
      this.showStatusChangeDialog = false;
    },
    saveStatusChange(row, statusId, resolution, files = []) {
      this.savingStatus = true;
      const fd = new FormData();
      fd.append("status_claim_id", statusId);
      if (resolution)
        fd.append("resolution", resolution);
      files.forEach((f, i) => {
        if (f.raw)
          fd.append(`response_attachments[${i}]`, f.raw);
      });
      this.$http.post(`/claims/${row.id}/update`, fd).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          row.status_claim_id = statusId;
          const newStatus = this.tables.status_claims.find((s) => s.id === statusId);
          row.is_closed = !!(newStatus && newStatus.is_final);
        }
      }).catch(() => {
        this.$message.error("Error al actualizar el estado");
        this.loadRecords();
      }).finally(() => {
        this.savingStatus = false;
        this.pendingStatusChange = null;
        this.loadRecords();
        this.$refs.metrics && this.$refs.metrics.reload();
      });
    },
    // Al guardar desde el detalle cambian el listado y las métricas (resueltos, pendientes…)
    onDetailUpdated() {
      this.loadRecords();
      this.$refs.metrics && this.$refs.metrics.reload();
    },
    // Maneja el cambio de responsable desde la tabla (emitted by ClaimsDataTable)
    onAssignChange(row, userId) {
      this.$http.put(`/claims/${row.id}/assign`, { assigned_user_id: userId }).then((response) => {
        if (response.data && response.data.success) {
          this.$message.success(response.data.message || "Responsable asignado correctamente");
          row.assigned_user_id = userId;
        } else {
          this.$message.error(response.data && response.data.message || "Error al asignar responsable");
        }
      }).catch(() => {
        this.$message.error("Error al asignar responsable");
        this.loadRecords();
      }).finally(() => {
        this.loadRecords();
      });
    },
    // ── Helpers ───────────────────────────────────────────────────
    formatDate(dateStr) {
      if (!dateStr)
        return "";
      const d = moment ? moment(dateStr).format("DD/MM/YYYY") : dateStr.slice(0, 10);
      return d;
    }
  }
};
var _sfc_render = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-book-2", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12" } }), _c("path", { attrs: { "d": "M19 16h-12a2 2 0 0 0 -2 2" } }), _c("path", { attrs: { "d": "M9 8h6" } })])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right d-flex gap-2 h-100 py-2 me-4" }, [_c("el-button", { staticClass: "btn btn-custom btn-sm", attrs: { "title": "Gestionar estados" }, on: { "click": function($event) {
    _vm.showStatusModal = true;
  } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37c1 .608 2.296.07 2.572-1.065z" } }), _c("path", { attrs: { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0-6 0" } })]), _vm._v(" Gestionar estados ")]), _c("el-button", { staticClass: "btn btn-custom btn-sm", attrs: { "title": "Canales de atención" }, on: { "click": function($event) {
    _vm.showChannelsModal = true;
  } } }, [_c("i", { staticClass: "el-icon-connection" }), _vm._v(" Canales ")]), _c("el-button", { staticClass: "btn btn-custom btn-sm", attrs: { "title": "Código de integración (embed)" }, on: { "click": function($event) {
    _vm.showEmbedModal = true;
  } } }, [_c("i", { staticClass: "el-icon-share" }), _vm._v(" Integrar en mi web ")])], 1)]), _c("claims-metrics", { ref: "metrics" }), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content", staticStyle: { "display": "flex", "align-items": "center", "justify-content": "space-between" } }, [_c("el-button", { staticClass: "btn-show-filter mb-3", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")]), _c("el-button", { staticClass: "mb-3 ms-auto me-2", attrs: { "type": _vm.highlightRows ? "primary" : "secondary" }, on: { "click": function($event) {
    _vm.highlightRows = !_vm.highlightRows;
  } } }, [_c("i", { class: _vm.highlightRows ? "el-icon-magic-stick" : "el-icon-magic-stick" }), _vm._v(" " + _vm._s(_vm.highlightRows ? "Quitar resaltado" : "Resaltar filas") + " ")]), _c("el-dropdown", { staticClass: "mb-3", attrs: { "hide-on-click": false } }, [_c("el-button", { attrs: { "type": "secondary" } }, [_vm._v(" Mostrar columnas "), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, _vm._l(_vm.orderedColumns, function(col) {
    return _c("el-dropdown-item", { key: col.key }, [_c("el-checkbox", { on: { "change": _vm.saveColumnVisibility }, model: { value: _vm.tableColumns[col.key].visible, callback: function($$v) {
      _vm.$set(_vm.tableColumns[col.key], "visible", $$v);
    }, expression: "tableColumns[col.key].visible" } }, [_vm._v(" " + _vm._s(col.title) + " ")])], 1);
  }), 1)], 1)], 1), _vm.applyFilter && _vm.isVisible ? _c("div", { staticClass: "row mx-0 g-2" }, [_c("div", { staticClass: "col-lg-2 col-md-3 col-sm-6 col-12" }, [_c("el-input", { attrs: { "placeholder": "Código", "size": "small", "clearable": "" }, on: { "input": function($event) {
    return _vm.searchDebounced("onFilterChange", $event);
  }, "clear": _vm.onFilterChange, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.filters.code, callback: function($$v) {
    _vm.$set(_vm.filters, "code", $$v);
  }, expression: "filters.code" } })], 1), _c("div", { staticClass: "col-lg-4 col-md-5 col-sm-6 col-12" }, [_c("el-input", { attrs: { "placeholder": "Nombre o N° documento", "size": "small", "clearable": "" }, on: { "input": function($event) {
    return _vm.searchDebounced("onFilterChange", $event);
  }, "clear": _vm.onFilterChange, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.filters.search, callback: function($$v) {
    _vm.$set(_vm.filters, "search", $$v);
  }, expression: "filters.search" } })], 1), _c("div", { staticClass: "col-lg-6 col-md-4 col-sm-12 col-12" }, [_c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "daterange", "start-placeholder": "Fecha inicio", "end-placeholder": "Fecha fin", "value-format": "yyyy-MM-dd", "size": "small" }, on: { "change": _vm.onFilterChange, "focus": function($event) {
    return $event.target.select();
  } }, model: { value: _vm.filters.dateRange, callback: function($$v) {
    _vm.$set(_vm.filters, "dateRange", $$v);
  }, expression: "filters.dateRange" } })], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-12 col-12" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Estado", "size": "small", "clearable": "" }, on: { "change": _vm.onFilterChange }, model: { value: _vm.filters.status_claim_id, callback: function($$v) {
    _vm.$set(_vm.filters, "status_claim_id", $$v);
  }, expression: "filters.status_claim_id" } }, _vm._l(_vm.tables.status_claims, function(s) {
    return _c("el-option", { key: s.id, attrs: { "label": s.description, "value": s.id } });
  }), 1)], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-6 col-12" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Tipo", "size": "small", "clearable": "" }, on: { "change": _vm.onFilterChange }, model: { value: _vm.filters.claim_type, callback: function($$v) {
    _vm.$set(_vm.filters, "claim_type", $$v);
  }, expression: "filters.claim_type" } }, [_c("el-option", { attrs: { "value": "queja", "label": "Queja" } }), _c("el-option", { attrs: { "value": "reclamo", "label": "Reclamo" } })], 1)], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-6 col-12" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Canal", "size": "small", "clearable": "" }, on: { "change": _vm.onFilterChange }, model: { value: _vm.filters.channel, callback: function($$v) {
    _vm.$set(_vm.filters, "channel", $$v);
  }, expression: "filters.channel" } }, _vm._l(_vm.tables.claim_channels, function(c) {
    return _c("el-option", { key: c.id, attrs: { "label": c.name, "value": c.name } });
  }), 1)], 1), _c("div", { staticClass: "col-lg-3 col-md-4 col-sm-6 col-12" }, [_c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Registros", "size": "small" }, on: { "change": _vm.onFilterChange }, model: { value: _vm.showClosed, callback: function($$v) {
    _vm.showClosed = $$v;
  }, expression: "showClosed" } }, [_c("el-option", { attrs: { "value": false, "label": "Ocultar cerrados" } }), _c("el-option", { attrs: { "value": true, "label": "Mostrar cerrados" } })], 1)], 1)]) : _vm._e(), _c("claims-data-table", { attrs: { "records": _vm.records, "status-claims": _vm.tables.status_claims, "loading": _vm.loading, "pagination": _vm.pagination, "visible-columns": _vm.visibleColumns, "highlight-rows": _vm.highlightRows }, on: { "status-change": _vm.onStatusChange, "assign-change": _vm.onAssignChange, "view": _vm.viewDetail, "page-change": _vm.onPageChange } })], 1)]), _c("claim-status-change-dialog", { attrs: { "visible": _vm.showStatusChangeDialog, "mode": _vm.statusChangeMode, "loading": _vm.savingStatus }, on: { "update:visible": function($event) {
    _vm.showStatusChangeDialog = $event;
  }, "confirm": _vm.confirmStatusChange, "cancel": _vm.cancelStatusChange } }), _c("status-claim-modal", { attrs: { "showDialog": _vm.showStatusModal }, on: { "update:showDialog": function($event) {
    _vm.showStatusModal = $event;
  }, "update:show-dialog": function($event) {
    _vm.showStatusModal = $event;
  } } }), _c("claim-channels-modal", { attrs: { "showDialog": _vm.showChannelsModal }, on: { "update:showDialog": function($event) {
    _vm.showChannelsModal = $event;
  }, "update:show-dialog": function($event) {
    _vm.showChannelsModal = $event;
  } } }), _c("claim-detail-modal", { attrs: { "showDialog": _vm.showDetailModal, "claimId": _vm.selectedClaimId, "status-claims": _vm.tables.status_claims }, on: { "update:showDialog": function($event) {
    _vm.showDetailModal = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDetailModal = $event;
  }, "updated": _vm.onDetailUpdated } }), _c("claim-embed-modal", { attrs: { "visible": _vm.showEmbedModal }, on: { "update:visible": function($event) {
    _vm.showEmbedModal = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Libro de Reclamaciones")])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "c0650062",
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
