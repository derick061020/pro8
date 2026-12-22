import { h as hooks } from "./index-9013fab9.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { q as queryString } from "./base-f17dfd72.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const _sfc_main$1 = {
  components: {},
  props: {
    id: {
      type: Number,
      required: true,
      default: 0
    },
    visible: {
      type: Boolean,
      required: true,
      default: false
    }
  },
  data() {
    return {
      headers: headers_token,
      errors: {},
      form: {
        reason: ""
      },
      loading: false,
      title: ""
    };
  },
  created() {
  },
  mounted() {
  },
  computed: {
    ...mapState([
      "offices",
      "files",
      "file",
      "actions",
      "documentTypes",
      "processes",
      "customers",
      "statusDocumentary",
      "sellers"
    ])
  },
  methods: {
    ...mapActions([
      "loadOffices",
      "loadActions",
      "loadCustomers",
      "loadProcesses",
      "loadDocumentTypes",
      "loadFiles"
    ]),
    sendArchive() {
      this.$http.post(`/documentary-procedure/files_simplify/archive/` + this.id, this.form).then((response) => {
        this.$message({
          type: "success",
          message: response.data.message
        });
      }).catch((error) => {
        this.axiosError(error);
      }).finally(() => {
        this.addRow();
      });
    },
    addRow() {
      this.$emit("addArchive", this.guide);
      this.onClose();
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    onCreate() {
      this.title = "Añade un motivo de archivado";
      this.loading = false;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "closeOnClickModal": false, "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "form-group col-sm-12 col-md-12", class: { "has-danger": _vm.errors.reason } }, [_c("label", [_vm._v(" Motivo ")]), _c("el-input", { attrs: { "type": "textarea", "rows": 2, "placeholder": "Motivo" }, model: { value: _vm.form.reason, callback: function($$v) {
    _vm.$set(_vm.form, "reason", $$v);
  }, expression: "form.reason" } }), _vm.errors.reason ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.reason[0]) } }) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar ")]), _c("el-button", { attrs: { "loading": _vm.loading, "native-type": "submit", "type": "primary" }, on: { "click": _vm.sendArchive } }, [_vm._v("Guardar ")])], 1)])], 1);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const ModalAddReason = __component__$1.exports;
const Files_vue_vue_type_style_index_0_lang = "";
const _sfc_main = {
  props: {
    local_files: {
      type: Array,
      required: true
    },
    local_offices: {
      type: Array,
      required: true
    },
    local_processes: {
      type: Array,
      required: false
    },
    local_actions: {
      type: Array,
      required: false
    },
    local_customers: {
      type: Array,
      required: false
    },
    local_documentTypes: {
      type: Array,
      required: false
    },
    local_statusDocumentary: {
      type: Array,
      required: false
    }
  },
  computed: {
    ...mapState([
      "offices",
      "file",
      "files",
      "processes",
      "actions",
      "customers",
      "documentTypes",
      "statusDocumentary"
    ])
  },
  components: {
    ModalAddReason
    /*
    ModalAddEdit,
    ModalDerive,
    StageModalObservationStage,
    ModalStage,
    */
  },
  data() {
    return {
      isVisible: false,
      showModalDerive: false,
      showModalStage: false,
      showStageModalObservationStage: false,
      items: [],
      openModalAddEdit: false,
      temp_id: 0,
      openModalReason: false,
      loading: false,
      filter: {
        archived: 0,
        expired: 0,
        name: "",
        register_date: "Hoy"
      },
      basePath: "/documentary-procedure/files",
      datesFilter: [
        "Hoy",
        "Ayer",
        "Anteriores a 7 días",
        "Anteriores a 30 días",
        "Este mes",
        "Mes anterior",
        "Este año",
        "Personalizado"
      ],
      showLeftShadow: false,
      showRightShadow: false,
      // Aviso del backend (p. ej. usuario sin etapas asignadas)
      warning: null,
      pagination: {
        total: 0,
        per_page: 20,
        current_page: 1
      }
    };
  },
  created() {
    this.loadOffices();
    this.loadActions();
    this.loadCustomers();
    this.loadProcesses();
    this.loadFiles();
    this.loadDocumentTypes();
  },
  mounted() {
    this.$store.commit("setOffices", this.local_offices);
    this.$store.commit("setFiles", this.local_files);
    this.$store.commit("setProcesses", this.local_processes);
    this.$store.commit("setActions", this.local_actions);
    this.$store.commit("setCustomers", this.local_customers);
    this.$store.commit("setDocumentTypes", this.local_documentTypes);
    this.$store.commit(
      "setStatusDocumentary",
      this.local_statusDocumentary
    );
    this.items = this.files;
    this.onPrepareFilterDate();
    this.updateFiles();
    this.$nextTick(() => {
      const el = this.$refs.scrollContainer;
      if (el) {
        el.addEventListener("scroll", this.checkScrollShadows);
        this.checkScrollShadows();
      }
    });
  },
  methods: {
    checkScrollShadows() {
      const el = this.$refs.scrollContainer;
      if (!el)
        return;
      const scrollLeft = el.scrollLeft;
      const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
      this.showLeftShadow = scrollLeft > 1;
      this.showRightShadow = scrollRight > 1;
    },
    handleDropdownCommand(command, item) {
      switch (command) {
        case "edit":
          this.editItem(item.id);
          break;
        case "print":
          this.printFile(item.id);
          break;
        case "remove":
          this.removeItem(item.id);
          break;
        case "complete":
          this.completeItem(item.id);
          break;
        case "uncomplete":
          this.uncompleteItem(item.id);
          break;
        case "archive":
          this.archiveFile(item.id);
          break;
        case "reactive":
          this.reactiveFile(item.id);
          break;
      }
    },
    formatDateTime(dateTime) {
      if (!dateTime)
        return null;
      const parsedDate = hooks(dateTime, "YYYY-MM-DD - HH:mm:ss");
      return parsedDate.isValid() ? parsedDate.format("DD-MM-YYYY h:mmA") : null;
    },
    toggleInformation() {
      this.isVisible = !this.isVisible;
    },
    ...mapActions([
      "loadOffices",
      "loadActions",
      "loadCustomers",
      "loadProcesses",
      "loadDocumentTypes",
      "loadFiles"
    ]),
    haveStage(item) {
      if (item === null)
        return false;
      if (item === void 0)
        return false;
      if (item.observations === void 0)
        return false;
      if (item.observations == null)
        return false;
      if (item.observations.length == null)
        return false;
      if (item.observations.length < 1)
        return false;
      return true;
    },
    showDocument(item) {
      item.disable = true;
      this.$store.commit("setFile", item);
      this.$store.commit("setOffices", this.offices);
      this.openModalAddEdit = true;
    },
    onShowExtraButtons(file) {
      if (file.offices) {
        if (file.offices.length > 0) {
          return false;
        }
      }
      return true;
    },
    onNextStep(office) {
      this.updateFiles();
    },
    onBackStep(office) {
      this.updateFiles();
    },
    updateFiles() {
      this.loading = true;
      this.$http.post(`/documentary-procedure/file/reload`, {
        ...this.filter,
        page: this.pagination.current_page
      }).then((result) => {
        let files = result.data.data;
        this.$store.commit("setFiles", files);
        this.items = this.files;
        this.warning = result.data.warning || null;
        const meta = result.data.meta;
        if (meta) {
          this.pagination.total = meta.total;
          this.pagination.per_page = parseInt(meta.per_page);
          this.pagination.current_page = meta.current_page;
        }
        this.loading = false;
      }).catch((err) => {
        this.loading = false;
      });
    },
    onAddOffice(office) {
      this.items = this.items.map((i) => {
        if (i.id === this.file.id) {
          i.offices.push(office);
        }
        return i;
      });
    },
    onShowModalDerive(file) {
      this.file = file;
      this.showModalDerive = true;
    },
    onShowModalStage(file) {
      this.$store.commit("setFile", file);
      this.showModalStage = true;
    },
    onPrepareFilterDate() {
      const date = hooks();
      this.filter.simplify = 1;
      if (!this.filter.register_date) {
        this.filter.date_start = null;
        this.filter.date_end = null;
      }
      if (this.filter.register_date === "Hoy") {
        this.filter.date_start = date.format("YYYY-MM-DD");
        this.filter.date_end = this.filter.date_start;
      }
      if (this.filter.register_date === "Ayer") {
        this.filter.date_start = date.subtract(1, "days").format("YYYY-MM-DD");
        this.filter.date_end = this.filter.date_start;
      }
      if (this.filter.register_date === "Anteriores a 7 días") {
        this.filter.date_start = date.subtract(7, "days").format("YYYY-MM-DD");
        this.filter.date_end = hooks().format("YYYY-MM-DD");
      }
      if (this.filter.register_date === "Anteriores a 30 días") {
        this.filter.date_start = date.subtract(30, "days").format("YYYY-MM-DD");
        this.filter.date_end = hooks().format("YYYY-MM-DD");
      }
      if (this.filter.register_date === "Este mes") {
        this.filter.date_start = date.startOf("month").format("YYYY-MM-DD");
        this.filter.date_end = date.endOf("month").format("YYYY-MM-DD");
      }
      if (this.filter.register_date === "Mes anterior") {
        const prevMonth = date.subtract(1, "month");
        this.filter.date_start = prevMonth.startOf("month").format("YYYY-MM-DD");
        this.filter.date_end = prevMonth.endOf("month").format("YYYY-MM-DD");
      }
      if (this.filter.register_date === "Este año") {
        this.filter.date_start = date.startOf("year").format("YYYY-MM-DD");
        this.filter.date_end = date.endOf("year").format("YYYY-MM-DD");
      }
      if (this.filter.register_date === "Personalizado") {
        this.showCalendars = true;
      }
    },
    onFilter() {
      this.pagination.current_page = 1;
      this.updateFiles();
    },
    getPage(page) {
      this.pagination.current_page = page;
      this.updateFiles();
    },
    onDelete(item) {
      this.loading = true;
      this.$confirm(
        `¿estás seguro de eliminar al elemento ${item.invoice}?`,
        "Atención",
        {
          confirmButtonText: "Si, continuar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.updateFiles();
      }).catch();
    },
    onShowHistoricalStage(item) {
      this.$store.commit("setFile", item);
      this.showStageModalObservationStage = true;
    },
    onUpdateItem(data) {
      this.items = this.items.map((i) => {
        if (i.id === data.id) {
          return data;
        }
        return i;
      });
    },
    onUploadComplete() {
      this.updateFiles();
    },
    onAddItem(data) {
      this.updateFiles();
    },
    editItem(id) {
      window.location = `/documentary-procedure/files_simplify/edit/` + id;
    },
    printFile(id) {
      window.open(
        `/documentary-procedure/files_simplify/export_current/` + id,
        "_blank"
      );
    },
    completeItem(id) {
      this.$confirm(
        "¿Deseas finalizar este expediente?",
        "Atención",
        {
          confirmButtonText: "Si, continuar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.$http.post(`/documentary-procedure/files_simplify/complete/` + id).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
        }).catch((error) => {
          this.axiosError(error);
        }).finally(() => {
          this.updateFiles();
        });
      }).catch(() => {
      });
    },
    uncompleteItem(id) {
      this.$confirm(
        "¿Deseas reabrir este expediente?",
        "Atención",
        {
          confirmButtonText: "Si, continuar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.$http.post(`/documentary-procedure/files_simplify/uncomplete/` + id).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
        }).catch((error) => {
          this.axiosError(error);
        }).finally(() => {
          this.updateFiles();
        });
      }).catch(() => {
      });
    },
    archiveFile(id) {
      this.temp_id = id;
      this.openModalReason = true;
      return null;
    },
    onArchive() {
      this.temp_id = 0;
      this.openModalReason = false;
      this.updateFiles();
    },
    reactiveFile(id) {
      this.$http.post(`/documentary-procedure/files_simplify/reactive/` + id).then((response) => {
        this.$message({
          type: "success",
          message: response.data.message
        });
      }).catch((error) => {
        this.axiosError(error);
      }).finally(() => {
        this.updateFiles();
      });
    },
    removeItem(id) {
      this.$confirm(
        "¿Deseas eliminar este expediente? Se eliminarán también sus etapas y archivos adjuntos.",
        "Atención",
        {
          confirmButtonText: "Si, eliminar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        this.$http.post(`/documentary-procedure/files_simplify/destroy/` + id).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message
          });
        }).catch((error) => {
          this.axiosError(error);
        }).finally(() => {
          this.updateFiles();
        });
      }).catch(() => {
      });
    },
    onCreate() {
      window.location = `/documentary-procedure/files_simplify/create`;
      return null;
    },
    onEdit(item) {
      this.$store.commit("setFile", item);
      this.$store.commit("setOffices", this.offices);
      this.openModalAddEdit = true;
    },
    clickDownload(type) {
      let query = queryString.stringify({
        ...this.filter
      });
      if (type == "excel") {
        window.open(
          `/documentary-procedure/files_simplify/export/excel?${query}`,
          "_blank"
        );
        return null;
      }
      window.open(
        `/documentary-procedure/files_simplify/export/pdf?${query}`,
        "_blank"
      );
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading = true;
        let parameters = `input=${input}&document_type_id=&operation_type_id=`;
        this.$http.get(`/documents/search/customers?${parameters}`).then((response) => {
          this.$store.commit(
            "setCustomers",
            response.data.customers
          );
        }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
      }
    },
    getDiffDay(dateEnd) {
      let str = "";
      if (!dateEnd)
        return str;
      let now = hooks().startOf("day");
      dateEnd = hooks(dateEnd, "YYYY-MM-DD HH:mm:ss").startOf("day");
      let total = dateEnd.diff(now, "days");
      if (total > 0) {
        str = "Faltan " + total + (total === 1 ? " día" : " días");
      } else if (total < 0) {
        str = "Venció hace " + Math.abs(total) + (Math.abs(total) === 1 ? " día" : " días");
      } else {
        str = "Hoy finaliza";
      }
      return str;
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header ps-0" }, [_c("h2", [_c("a", { attrs: { "href": "/documentary-procedure/files_simplify" } }, [_c("svg", { staticClass: "feather feather-folder", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("a", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "href": `/documentary-procedure/files_simplify/new`, "type": "button" } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "btn-filter-content mb-3" }, [_c("el-button", { staticClass: "btn-show-filter", class: { shift: _vm.isVisible }, attrs: { "type": "secondary" }, on: { "click": _vm.toggleInformation } }, [_vm._v(" " + _vm._s(_vm.isVisible ? "Ocultar filtros" : "Mostrar filtros") + " ")])], 1), _vm.isVisible ? _c("form", { staticClass: "row mx-0", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "loading": _vm.loading, "remote-method": _vm.searchRemoteCustomers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "", "clearable": "" }, model: { value: _vm.filter.person_id, callback: function($$v) {
    _vm.$set(_vm.filter, "person_id", $$v);
  }, expression: "filter.person_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-input", { attrs: { "placeholder": "Número de expediente", "type": "text" }, model: { value: _vm.filter.invoice, callback: function($$v) {
    _vm.$set(_vm.filter, "invoice", $$v);
  }, expression: "filter.invoice" } })], 1), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-input", { attrs: { "placeholder": "Número de seguimiento", "type": "text" }, model: { value: _vm.filter.guide, callback: function($$v) {
    _vm.$set(_vm.filter, "guide", $$v);
  }, expression: "filter.guide" } })], 1), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Estado de trámite" }, model: { value: _vm.filter.documentary_guides_number_status_id, callback: function($$v) {
    _vm.$set(_vm.filter, "documentary_guides_number_status_id", $$v);
  }, expression: "filter.documentary_guides_number_status_id" } }, _vm._l(_vm.statusDocumentary, function(of) {
    return _c("el-option", { key: of.id, attrs: { "label": of.name, "value": of.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Etapa" }, model: { value: _vm.filter.documentary_office_id, callback: function($$v) {
    _vm.$set(_vm.filter, "documentary_office_id", $$v);
  }, expression: "filter.documentary_office_id" } }, _vm._l(_vm.offices, function(of) {
    return _c("el-option", { key: of.id, attrs: { "disabed": !of.active, "label": of.name, "value": of.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Fecha de registro" }, on: { "change": _vm.onPrepareFilterDate }, model: { value: _vm.filter.register_date, callback: function($$v) {
    _vm.$set(_vm.filter, "register_date", $$v);
  }, expression: "filter.register_date" } }, _vm._l(_vm.datesFilter, function(date, i) {
    return _c("el-option", { key: i, attrs: { "label": date, "value": date } });
  }), 1)], 1), _vm.filter.register_date === "Personalizado" ? _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-date-picker", { attrs: { "format": "yyyy/MM/dd", "placeholder": "Fecha inicial", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.filter.date_start, callback: function($$v) {
    _vm.$set(_vm.filter, "date_start", $$v);
  }, expression: "filter.date_start" } })], 1) : _vm._e(), _vm.filter.register_date === "Personalizado" ? _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("el-date-picker", { attrs: { "format": "yyyy/MM/dd", "placeholder": "Fecha final", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.filter.date_end, callback: function($$v) {
    _vm.$set(_vm.filter, "date_end", $$v);
  }, expression: "filter.date_end" } })], 1) : _vm._e(), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Archivados ")]), _c("div", { staticClass: "form-group" }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.onFilter }, model: { value: _vm.filter.archived, callback: function($$v) {
    _vm.$set(_vm.filter, "archived", $$v);
  }, expression: "filter.archived" } })], 1)]), _c("div", { staticClass: "col-6 col-md-4 mb-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Vencidos ")]), _c("div", { staticClass: "form-group" }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.onFilter }, model: { value: _vm.filter.expired, callback: function($$v) {
    _vm.$set(_vm.filter, "expired", $$v);
  }, expression: "filter.expired" } })], 1)]), _c("div", { staticClass: "col-12 col-md-12" }, [_vm._v(" ")]), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "icon": "el-icon-search", "native-type": "submit", "type": "primary" } }, [_vm._v("Buscar ")]), _vm.items.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel ")]), _c("el-button", { attrs: { "icon": "el-icon-tickets", "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF ")])] : _vm._e()], 2)]) : _vm._e(), _vm.warning ? _c("el-alert", { staticClass: "mb-3", attrs: { "title": _vm.warning, "closable": false, "show-icon": "", "type": "warning" } }) : _vm._e(), _c("div", { staticClass: "col-md-12" }, [_c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showLeftShadow, expression: "showLeftShadow" }], staticClass: "scroll-shadow shadow-left" }), _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.showRightShadow, expression: "showRightShadow" }], staticClass: "scroll-shadow shadow-right" }), _c("div", { ref: "scrollContainer", staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(1), _c("tbody", _vm._l(_vm.items, function(item, index) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(" " + _vm._s(item.invoice) + " "), item.is_archive && item.observation ? [_c("br"), _vm._v(" Motivo: " + _vm._s(item.observation) + " ")] : _vm._e()], 2), _c("td", [item && item.documentary_process && item.documentary_process.requirements && item.documentary_process.requirements.length > 0 ? _c("el-tooltip", { attrs: { "placement": "right-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Requisitos: "), _vm._l(item.documentary_process.requirements, function(requirement) {
      return _c("ul", [requirement.requirement_name.length > 0 ? _c("li", [_vm._v(" " + _vm._s(requirement.requirement_name) + " ")]) : _vm._e()]);
    })], 2), _c("i", { staticClass: "fa fa-info-circle" })]) : _vm._e(), item.documentary_process !== void 0 && item.documentary_process.name !== void 0 ? _c("span", [_vm._v(" " + _vm._s(item.documentary_process.name) + " ")]) : _vm._e()], 1), _c("td", [item.person !== void 0 && item.person.description !== void 0 ? _c("span", [_vm._v(" " + _vm._s(item.person.description) + " ")]) : _vm._e()]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(item.datetime_register)) + " ")]), _c("td", { staticClass: "text-end" }, [_vm._v(" " + _vm._s(item.last_guide && item.last_guide.guide ? item.last_guide.guide : "") + " ")]), _c("td", [item.last_guide && item.last_guide.doc_office && item.last_guide.doc_office.name ? _c("div", { staticClass: "badge ps-0 text-start", style: "background-color:" + (item.last_guide.doc_office.color || "#6c757d") + ";font-size: 12px;" }, [_vm._v(" " + _vm._s(item.last_guide.doc_office.name) + " ")]) : _vm._e()]), _c("td", [item.last_guide_status && item.last_guide_status.name ? _c("div", { staticClass: "badge", style: "background-color:" + (item.last_guide_status.color || "#6c757d") + ";font-size: 12px;" }, [_vm._v(" " + _vm._s(item.last_guide_status.name) + " ")]) : _vm._e()]), _c("td", [item && item.last_guide && item.last_guide.date_end ? _c("div", { class: item.last_guide.class }, [_vm._v(" " + _vm._s(_vm.formatDateTime(item.last_guide.date_end)) + " "), _c("br"), _c("strong", [_vm._v(" " + _vm._s(_vm.getDiffDay(item.last_guide.date_end)) + " ")])]) : _vm._e()]), _c("td", { staticClass: "text-center td-btns" }, [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
      return _vm.handleDropdownCommand($event, item);
    } } }, [_c("el-button", { staticClass: "btn btn-default btn-sm btn-dropdown-toggle", attrs: { "size": "mini", "native-type": "button" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [!item.is_archive ? [_c("el-dropdown-item", { attrs: { "command": "edit" } }, [_vm._v(" Editar/Ver ")]), _c("el-dropdown-item", { attrs: { "command": "print" } }, [_vm._v(" Imprimir ")]), !item.is_completed ? _c("el-dropdown-item", { attrs: { "command": "remove" } }, [_vm._v(" Eliminar ")]) : _vm._e(), !item.is_completed ? _c("el-dropdown-item", { attrs: { "command": "complete" } }, [_vm._v(" Finalizar ")]) : _vm._e(), item.is_completed ? _c("el-dropdown-item", { attrs: { "command": "uncomplete" } }, [_vm._v(" Reabrir ")]) : _vm._e(), _c("el-dropdown-item", { attrs: { "command": "archive" } }, [_vm._v(" Archivar ")])] : [_c("el-dropdown-item", { attrs: { "command": "reactive" } }, [_vm._v(" Retomar trámite ")])]], 2)], 1)], 1)]);
  }), 0)])]), _c("div", { staticClass: "d-flex justify-content-end mt-3" }, [_c("el-pagination", { attrs: { "current-page": _vm.pagination.current_page, "page-size": _vm.pagination.per_page, "total": _vm.pagination.total, "layout": "total, prev, pager, next" }, on: { "update:currentPage": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "update:current-page": function($event) {
    return _vm.$set(_vm.pagination, "current_page", $event);
  }, "current-change": _vm.getPage } })], 1)])], 1)]), _c("ModalAddReason", { attrs: { "visible": _vm.openModalReason, "id": _vm.temp_id }, on: { "update:visible": function($event) {
    _vm.openModalReason = $event;
  }, "addArchive": _vm.onArchive } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("TRÁMITES")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Número de expediente")]), _c("th", [_vm._v("Trámite")]), _c("th", [_vm._v("Cliente")]), _c("th", [_vm._v("Fecha/Hora registro")]), _c("th", { staticClass: "text-end" }, [_vm._v(" Último número de seguimiento ")]), _c("th", [_vm._v("Etapa")]), _c("th", [_vm._v("Estado de etapa")]), _c("th", [_vm._v("Fecha de fin")]), _c("th")])]);
}];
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
const Files = __component__.exports;
export {
  Files as default
};
