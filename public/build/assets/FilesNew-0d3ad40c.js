import { h as hooks } from "./index-9013fab9.js";
import PersonForm from "./form-d777553e.js";
import { v as vue2Dropzone } from "./vue2Dropzone.min-fc0b4c9a.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./vuex-5d38ee4a.js";
import "./functions-0f200c6c.js";
import "./functions-fb58c2e1.js";
const _sfc_main$2 = {
  components: {},
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    editable: {
      type: Boolean,
      required: false,
      default: true
    },
    guides: {
      type: Object,
      required: false,
      default: {}
    }
  },
  data() {
    return {
      headers: headers_token,
      dropzoneOptions: {
        url: "https://httpbin.org/post",
        headers: {
          "X-Requested-With": "X-Requested-With",
          "X-CSRF-TOKEN": document.head.querySelector('meta[name="csrf-token"]').content
        },
        autoProcessQueue: false,
        paramName: function(n) {
          return "file[]";
        },
        dictDefaultMessage: "Arrastra y suelta los archivos aqui.",
        parallelUploads: 10,
        maxFiles: 10,
        uploadMultiple: true
      },
      form_stage: {
        add: false,
        name: ""
      },
      form_status: {
        add: false,
        name: ""
      },
      type_calc: " (Días hábiles)",
      tabActive: "first",
      tempAttachments: [],
      fileList: [],
      current_files: [],
      attachments: [],
      input_person: null,
      index: 0,
      urlDropzone: null,
      guide: {
        id: null,
        total_day: 1,
        guide: null,
        by_day: true,
        date_take: hooks().format("YYYY-MM-DD HH:mm"),
        date_end: hooks().format("YYYY-MM-DD HH:mm"),
        created_at: hooks().format("YYYY-MM-DD HH:mm"),
        doc_office_id: null,
        documentary_guides_number_status_id: null,
        user_id: null,
        observation: null
      },
      title: "",
      loading: false,
      borrando: false,
      basePath: "/documentary-procedure/files",
      showDialogNewPerson: false,
      errors: {},
      nextId: "",
      currentYear: 0,
      attachFile: null,
      filename: "",
      fileCount: 0,
      requirements_in_process: {
        requirements: []
      }
    };
  },
  created() {
  },
  mounted() {
    this.onInitializeForm();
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
    ]),
    disableWhileData: function() {
      let guide = this.guide;
      if (guide.guide !== null && guide.user_id !== null && guide.doc_office_id !== null && guide.documentary_guides_number_status_id !== null) {
        return false;
      }
      return true;
    }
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
    convertRequirementsIntoArray(val) {
      return this.guide.requirements_id;
    },
    setRequirement() {
      this.requirements_in_process = [];
      if ((this.guide !== void 0 || this.guide !== null) && this.guide.documentary_process_id !== void 0 && this.guide.documentary_process_id !== null) {
        let temp = this.processes.find((it) => {
          return it.id === this.guide.documentary_process_id;
        });
        if (temp.requirements !== void 0) {
          if (temp.requirements !== null) {
            let wo = this.guide.requirements_id;
            if (wo === void 0 || wo == null) {
              wo = [];
            }
            this.guide.requirements_id = wo;
          }
        }
        this.requirements_in_process = temp;
      }
      this.convertRequirementsIntoArray();
    },
    ChangeSelect() {
      this.setRequirement();
      this.convertRequirementsIntoArray();
    },
    haveObservation(file) {
      if (file === null)
        return false;
      if (file === void 0)
        return false;
      if (file.observations === void 0)
        return false;
      if (file.observations == null)
        return false;
      if (file.observations.length == null)
        return false;
      if (file.observations.length < 1)
        return false;
      return true;
    },
    addRow() {
      this.$emit("addrow", this.guide);
      this.onClose();
    },
    onClose() {
      this.$emit("update:visible", false);
    },
    calculateDays() {
      if (this.guide.by_day) {
        this.type_calc = "(Días hábiles)";
      } else {
        this.type_calc = "(Días calendario)";
      }
      this.$http.post(`${this.basePath}/calculateDays`, this.guide).then((response) => {
        let data = response.data;
        if (data.date_end) {
          this.guide.date_end = data.date_end;
        }
      }).catch((error) => {
      }).finally(() => {
      });
    },
    async onGetDataForNewFile() {
      this.loading = true;
      await this.$http.get(`${this.basePath}/create`).then((response) => {
        const data = response.data.data;
        this.nextId = data.next_id;
        this.currentYear = data.current_year;
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onGetFilenameFromPath(path) {
      if (path) {
        const parts = path.split("/");
        if (parts.length === 4) {
          return parts[3];
        }
      }
      return "";
    },
    onInitializeForm() {
      this.guide = {
        id: null,
        guide: null,
        created_at: hooks().format("YYYY-MM-DD HH:mm:ss"),
        date_take: hooks().format("YYYY-MM-DD HH:mm:ss"),
        doc_office_id: null,
        by_day: true,
        date_end: null,
        documentary_guides_number_status_id: null,
        user_id: null,
        total_day: 1,
        observation: null
      };
      this.calculateDays();
    },
    onCreate() {
      this.loading = true;
      let newItem = true;
      if (this.guides !== void 0) {
        if (this.guides.id !== void 0) {
          newItem = false;
        }
      }
      this.tabActive = "first";
      if (newItem === true) {
        this.title = "Crear Etapa";
        this.onInitializeForm();
      } else {
        this.guide = this.guides;
        if (this.guide.by_day === void 0 || this.guide.by_day === null) {
          this.$set(this.guide, "by_day", true);
        }
        this.type_calc = this.guide.by_day ? "(Días hábiles)" : "(Días calendario)";
        this.title = "Editar Etapa";
      }
      this.loading = false;
    },
    clickAddStep() {
      if (this.guide.guides === void 0)
        this.guide.guides = [];
      if (this.guide.guides === null)
        this.guide.guides = [];
      if (this.guide.guides.length < 1)
        this.guide.guides = [];
      this.guide.guides.push({
        id: null,
        guide: null,
        created_at: hooks().format("YYYY-MM-DD"),
        doc_office_id: null,
        date_take: null,
        date_end: null,
        documentary_guides_number_status_id: null,
        user_id: null,
        observation: null
      });
    },
    handleRemove(file, fileList) {
      this.guide.files[this.index_file].filename = null;
      this.guide.files[this.index_file].temp_path = null;
      this.fileList = [];
      this.index_file = null;
    },
    onSuccess(response, file, fileList) {
      this.fileList = fileList;
      if (response.success) {
        this.index_file = response.data.index;
        this.guide.files[this.index_file].filename = response.data.filename;
        this.guide.files[this.index_file].temp_path = response.data.temp_path;
      } else {
        this.cleanFileList();
        this.$message.error(response.message);
      }
    },
    cleanFileList() {
      this.fileList = [];
    },
    downloadFile(url) {
      window.open(url, "_blank");
    },
    removeFile(id, index) {
      this.borrando = true;
      this.$http.delete(`/documentary-procedure/file/remove/${id}`).then((result) => {
        this.updateFiles();
        this.borrando = false;
        this.guide.files.splice(index, 1);
      }).catch((err) => {
        this.updateFiles();
      }).finally(() => {
        this.borrando = false;
      });
    },
    updateFiles() {
      this.$emit("updateFiles");
    },
    saveStage() {
      this.form_stage.add = false;
      this.$http.post(`${this.basePath}/addStage`, this.form_stage).then((response) => {
        if (response.data.success) {
          let off = this.offices;
          this.$message.success(response.data.message);
          off.push(response.data.data);
          this.$store.commit("setOffices", off);
          this.form_stage.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    },
    saveStatus() {
      this.form_status.add = false;
      this.$http.post(`${this.basePath}/addStatus`, this.form_status).then((response) => {
        if (response.data.success) {
          let off = this.statusDocumentary;
          this.$message.success(response.data.message);
          off.push(response.data.data);
          this.$store.commit("setStatusDocumentary", off);
          this.form_status.name = null;
        } else {
          this.$message.error("No se guardaron los cambios");
        }
      }).catch((error) => {
      });
    }
  }
};
var _sfc_render$2 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "closeOnClickModal": false, "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.guide } }, [_c("label", [_vm._v(" Número de seguimiento "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "Número de seguimiento" }, model: { value: _vm.guide.guide, callback: function($$v) {
    _vm.$set(_vm.guide, "guide", $$v);
  }, expression: "guide.guide" } }), _vm.errors.guide ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.guide[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Fecha/Hora de registro "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-date-picker", { attrs: { "format": "dd/MM/yyyy HH:mm", "placeholder": "Fecha/Hora de registro", "type": "datetime", "value-format": "yyyy-MM-dd HH:mm:ss" }, model: { value: _vm.guide.created_at, callback: function($$v) {
    _vm.$set(_vm.guide, "created_at", $$v);
  }, expression: "guide.created_at " } }), _vm.errors.created_at ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.created_at[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Etapa "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _vm.form_stage.add == false ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    _vm.form_stage.add = true;
  } } }, [_vm._v(" [ + Nuevo]")]) : _vm._e(), _vm.form_stage.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    return _vm.saveStage();
  } } }, [_vm._v(" [ + Guardar]")]) : _vm._e(), _vm.form_stage.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-danger", attrs: { "href": "#" }, on: { "click": function($event) {
    _vm.form_stage.add = false;
  } } }, [_vm._v(" [ Cancelar]")]) : _vm._e(), _vm.form_stage.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, model: { value: _vm.form_stage.name, callback: function($$v) {
    _vm.$set(_vm.form_stage, "name", $$v);
  }, expression: "form_stage.name" } }) : _vm._e(), _vm.form_stage.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Etapa" }, model: { value: _vm.guide.doc_office_id, callback: function($$v) {
    _vm.$set(_vm.guide, "doc_office_id", $$v);
  }, expression: "guide.doc_office_id" } }, _vm._l(_vm.offices, function(of) {
    return _c("el-option", { key: of.id, attrs: { "disabled": !of.active, "label": of.name, "value": of.id } });
  }), 1) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.date_take } }, [_c("label", [_vm._v(" Fecha cuando se toma la etapa ")]), _c("el-date-picker", { attrs: { "format": "dd/MM/yyyy HH:mm", "placeholder": "Fecha cuando se toma la etapa", "type": "datetime", "value-format": "yyyy-MM-dd HH:mm:ss" }, on: { "change": _vm.calculateDays }, model: { value: _vm.guide.date_take, callback: function($$v) {
    _vm.$set(_vm.guide, "date_take", $$v);
  }, expression: "guide.date_take " } })], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.total_day } }, [_c("label", [_vm._v(" Días que toma la etapa "), _c("small", [_vm._v(" " + _vm._s(_vm.type_calc) + " ")])]), _c("el-input", { attrs: { "type": "number" }, on: { "keyup": _vm.calculateDays, "change": _vm.calculateDays }, model: { value: _vm.guide.total_day, callback: function($$v) {
    _vm.$set(_vm.guide, "total_day", $$v);
  }, expression: "guide.total_day" } })], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Fecha de finalización ")]), _c("el-date-picker", { attrs: { "disabled": true, "format": "dd/MM/yyyy HH:mm", "placeholder": "Fecha de finalización", "type": "datetime", "value-format": "yyyy-MM-dd HH:mm:ss" }, on: { "keyup": _vm.calculateDays, "change": _vm.calculateDays }, model: { value: _vm.guide.date_end, callback: function($$v) {
    _vm.$set(_vm.guide, "date_end", $$v);
  }, expression: "guide.date_end " } })], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Estado de etapa "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _vm.form_status.add == false ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    _vm.form_status.add = true;
  } } }, [_vm._v(" [ + Nuevo]")]) : _vm._e(), _vm.form_status.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    return _vm.saveStatus();
  } } }, [_vm._v(" [ + Guardar]")]) : _vm._e(), _vm.form_status.add == true ? _c("a", { staticClass: "control-label font-weight-bold text-danger", attrs: { "href": "#" }, on: { "click": function($event) {
    _vm.form_status.add = false;
  } } }, [_vm._v(" [ Cancelar]")]) : _vm._e(), _vm.form_status.add == true ? _c("el-input", { staticStyle: { "margin-bottom": "1.5%" }, attrs: { "dusk": "item_code" }, model: { value: _vm.form_status.name, callback: function($$v) {
    _vm.$set(_vm.form_status, "name", $$v);
  }, expression: "form_status.name" } }) : _vm._e(), _vm.form_status.add == false ? _c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Estado de etapa" }, model: { value: _vm.guide.documentary_guides_number_status_id, callback: function($$v) {
    _vm.$set(_vm.guide, "documentary_guides_number_status_id", $$v);
  }, expression: "guide.documentary_guides_number_status_id" } }, _vm._l(_vm.statusDocumentary, function(of) {
    return _c("el-option", { key: of.id, attrs: { "label": of.name, "value": of.id } });
  }), 1) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Responsable "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Responsable", "popper-class": "el-select-customers" }, model: { value: _vm.guide.user_id, callback: function($$v) {
    _vm.$set(_vm.guide, "user_id", $$v);
  }, expression: "guide.user_id" } }, _vm._l(_vm.sellers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.created_at } }, [_c("label", [_vm._v(" Observaciones ")]), _c("el-input", { attrs: { "placeholder": "Observaciones" }, model: { value: _vm.guide.observation, callback: function($$v) {
    _vm.$set(_vm.guide, "observation", $$v);
  }, expression: "guide.observation" } })], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.total_day } }, [_c("label", [_vm._v(" Cálculo por días hábiles ")]), _c("el-checkbox", { on: { "change": _vm.calculateDays }, model: { value: _vm.guide.by_day, callback: function($$v) {
    _vm.$set(_vm.guide, "by_day", $$v);
  }, expression: "guide.by_day" } })], 1), _vm.guide.files !== void 0 && _vm.guide.files.length > 0 ? [_c("div", { staticClass: "col-12 table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v(" # ")]), _c("th", [_vm._v(" Nombre de archivo ")]), _c("th", [_vm._v(" Accion ")])])]), _c("tbody", _vm._l(_vm.guide.files, function(archive, index) {
    return _c("tr", { key: archive.id }, [_c("td", [_vm._v(" " + _vm._s(index + 1) + " ")]), _c("td", [_vm._v(" " + _vm._s(archive.public_name) + " ")]), _c("td", [_c("el-button", { staticClass: "me-1", attrs: { "type": "primary" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadFile(archive.public_url);
    } } }, [_vm._v("Descargar ")]), _c("el-button", { attrs: { "loading": _vm.borrando, "type": "danger" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.removeFile(archive.id, index);
    } } }, [_vm._v("Borrar ")])], 1)]);
  }), 0)])])] : _vm._e()], 2), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar ")]), _vm.editable ? _c("el-button", { attrs: { "disabled": _vm.disableWhileData, "loading": _vm.loading, "native-type": "submit", "type": "primary" }, on: { "click": _vm.addRow } }, [_vm._v("Guardar ")]) : _vm._e()], 1)])], 1);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const AddProcessModal = __component__$2.exports;
const _sfc_main$1 = {
  components: {
    vueDropzone: vue2Dropzone
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
    },
    stageId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      urlUpload: "",
      headers: headers_token,
      fileList: [],
      tabActive: "first",
      tempAttachments: [],
      current_files: [],
      attachments: [],
      input_person: null,
      urlDropzone: null,
      form: {
        requirements_id: [],
        guides: [{}]
      },
      title: "",
      loading: false,
      basePath: "/documentary-procedure/files_simplify/upload",
      showDialogNewPerson: false,
      errors: {},
      nextId: "",
      sendFile: false,
      currentYear: 0,
      attachFile: null,
      filename: "",
      fileCount: 0,
      requirements_in_process: {
        requirements: []
      }
    };
  },
  created() {
    this.urlUpload = `${this.basePath}/${this.stageId}/update`;
  },
  mounted() {
    this.onInitializeForm();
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
      "statusDocumentary"
    ]),
    hasRequiements: function() {
      if (this.requirements_in_process !== void 0 && this.requirements_in_process !== null && this.requirements_in_process.requirements !== void 0 && this.requirements_in_process.requirements !== null && this.requirements_in_process.requirements.length > 0) {
        return true;
      }
      return false;
    },
    showArchives: function() {
      if (this.form === void 0)
        return false;
      if (this.form === null)
        return false;
      if (this.form.documentary_file_archives === void 0)
        return false;
      if (this.form.documentary_file_archives === null)
        return false;
      if (this.form.documentary_file_archives.length > 0)
        return true;
      return false;
    }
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
    canSubmit() {
      this.loading = false;
      let id = parseInt(this.stageId);
      if (isNaN(id))
        id = 0;
      this.sendFile = id !== 0 && !this.loading;
      this.urlUpload = "";
      if (this.form && this.stageId) {
        this.urlUpload = `${this.basePath}/${this.stageId}/update`;
      }
    },
    updateFiles() {
      this.$emit("updateFiles");
    },
    success(file, response) {
      this.$emit("onUploadComplete", null);
      this.onClose();
    },
    sendingEvent(file, xhr, formData) {
      formData.append("stage_id", this.stageId);
      if (this.attachFile) {
        formData.append("attachFile", this.attachFile);
      }
      for (let files in this.$refs.myVueDropzone.dropzone.files) {
        formData.append("attachments[]", this.$refs.myVueDropzone.dropzone.files[files]);
      }
    },
    onGenerateData() {
      const data = new FormData();
      data.append("date_register", this.form.date_register);
      data.append("time_register", this.form.time_register);
      data.append("offices", this.form.offices);
      data.append("documentary_process_id", this.form.documentary_process_id);
      data.append("requirements_id", JSON.stringify(this.form.requirements_id));
      data.append("person_id", this.form.person_id);
      data.append("invoice", this.form.invoice);
      data.append("year", this.currentYear);
      if (this.form.sender) {
        data.append("person", JSON.stringify(this.form.sender));
      }
      if (this.form.offices) {
        data.append("offices", JSON.stringify(this.form.offices));
      }
      if (this.attachFile) {
        data.append("attachFile", this.attachFile);
      }
      for (let files in this.fileList) {
        data.append("attachments[]", files);
      }
      return data;
    },
    onGenerateData2(File, form) {
      const data = new FormData();
      data.append("date_register", form.date_register);
      data.append("time_register", form.time_register);
      data.append("offices", form.offices);
      data.append("documentary_process_id", form.documentary_process_id);
      data.append("person_id", form.person_id);
      data.append("id", this.stageId);
      data.append("stage_id", this.stageId);
      this.urlUpload = `${this.basePath}/${this.stageId}/update`;
      data.append("invoice", form.invoice);
      data.append("year", this.currentYear);
      if (form.sender) {
        data.append("person", JSON.stringify(form.sender));
      }
      if (form.offices) {
        data.append("offices", JSON.stringify(form.offices));
      }
      data.append("file", File);
      return data;
    },
    changeCustomer() {
      const customer = this.customers.filter((c) => this.form.person_id == c.id).reduce((c) => c);
      this.form.sender = {
        name: customer.name,
        address: customer.address,
        number: customer.number,
        identity_document_type_id: customer.identity_document_type_id
      };
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading = true;
        let parameters = `input=${input}&document_type_id=&operation_type_id=`;
        this.$http.get(`/documents/search/customers?${parameters}`).then((response) => {
          this.$store.commit("setCustomers", response.data.customers);
        }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
      }
    },
    onUpdate(file) {
      const data = this.onGenerateData2(file, this.form);
      this.loading = true;
      this.$http.post(`${this.basePath}/${this.stageId}/update`, data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }).then((response) => {
        let data2 = response.data;
        if (data2.withStage !== 0) {
          this.$message({
            message: data2.message,
            type: "success"
          });
          this.$emit("onUpdateItem", data2.data);
          this.$emit("updateStage", true);
        }
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        console.log(error);
        if (error.response.status === 500) {
          this.$message.error(error.response.data.message);
        }
        if (error == true && error.response !== void 0) {
          this.axiosError(error);
        }
      });
    },
    onStore(data) {
      this.loading = true;
      this.$http.post(`${this.basePath}/store`, data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.$emit("onAddItem", response.data.data);
        this.$emit("updateStage", true);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onSubmit() {
      const data = this.onGenerateData();
      let dropfile = this.$refs.myVueDropzone.dropzone.files.length;
      if (dropfile > 0) {
        if (this.form && this.form.id) {
          this.$refs.myVueDropzone.dropzone.options.url = `${this.basePath}/${this.form.id}/update`;
        } else {
          this.$refs.myVueDropzone.dropzone.options.url = `${this.basePath}/store`;
        }
        this.$refs.myVueDropzone.dropzone.processQueue();
      } else {
        if (this.form && this.form.id) {
          this.onUpdate(data);
        } else {
          this.onStore(data);
        }
      }
    },
    onClose() {
      this.tabActive = "first";
      this.fileList = [];
      this.$emit("update:visible", false);
      this.$emit("closeElement", false);
    },
    async onGetDocumentNumber() {
      const params = {
        document_id: this.form.documentary_document_id
      };
      this.loading = true;
      await this.$http.get(`${this.basePath}/document-number`, { params }).then((response) => {
        const data = response.data.data;
        this.form.number = data.number;
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    async onGetDataForNewFile() {
      this.loading = true;
      await this.$http.get(`${this.basePath}/create`).then((response) => {
        const data = response.data.data;
        this.nextId = data.next_id;
        this.currentYear = data.current_year;
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onGetFilenameFromPath(path) {
      if (path) {
        const parts = path.split("/");
        if (parts.length === 4) {
          return parts[3];
        }
      }
      return "";
    },
    onInitializeForm() {
      const date = hooks();
      this.form = {
        date_register: date.format("YYYY-MM-DD"),
        time_register: date.format("H:mm:ss"),
        offices: [],
        documentary_process_id: null,
        tempAttachments: [],
        requirements_id: [],
        full_stages: [],
        disable: false
      };
      this.filename = "";
      this.attachFile = null;
    },
    onCreate() {
      this.canSubmit();
      return null;
    },
    clickAddStep() {
      if (this.form.guides === void 0)
        this.form.guides = [];
      if (this.form.guides === null)
        this.form.guides = [];
      if (this.form.guides.length < 1)
        this.form.guides = [];
      this.form.guides.push({
        id: null,
        guide: null,
        created_at: hooks().format("YYYY-MM-DD"),
        doc_office_id: null,
        date_take: null,
        date_end: null,
        documentary_guides_number_status_id: null,
        user_id: null,
        observation: null
      });
    }
  }
};
var _sfc_render$1 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "30%", "center": "" }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("div", { staticClass: "form-body text-center" }, [_c("div", { staticClass: "form-group" }, [_c("label", [_vm._v(" Carga de archivos ")]), _c("el-upload", { staticClass: "upload-demo", attrs: { "drag": "", "headers": _vm.headers, "action": _vm.urlUpload, "file-list": _vm.fileList, "beforeUpload": _vm.onUpdate, "multiple": "" } }, [_c("i", { staticClass: "el-icon-upload" }), _c("div", { staticClass: "el-upload__text" }, [_vm._v("Suelta tu archivo aquí o "), _c("em", [_vm._v("haz clic para cargar")])])]), _vm.errors.documentary_process_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.documentary_process_id[0]) + " ")]) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v(" Cerrar ")])], 1)])], 1);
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
const ModalFileUpload = __component__$1.exports;
const _sfc_main = {
  components: {
    // TableObservation,
    ModalFileUpload,
    AddProcessModal,
    // TableArchives,
    PersonForm,
    // OfficesRows,
    vueDropzone: vue2Dropzone
  },
  props: {
    /*
    visible: {
        type: Boolean,
        required: true,
        default: false,
    },
    */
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
    },
    recordid: {
      type: Number,
      required: false
    }
  },
  data() {
    return {
      dropzoneOptions: {
        url: "https://httpbin.org/post",
        headers: {
          "X-Requested-With": "X-Requested-With",
          "X-CSRF-TOKEN": document.head.querySelector('meta[name="csrf-token"]').content
        },
        autoProcessQueue: false,
        paramName: function(n) {
          return "file[]";
        },
        dictDefaultMessage: "Arrastra y suelta los archivos aqui.",
        parallelUploads: 10,
        maxFiles: 10,
        uploadMultiple: true
      },
      tabActive: "first",
      tempAttachments: [],
      current_files: [],
      editGuide: {},
      attachments: [],
      data_load: false,
      input_person: null,
      color_status: null,
      showFileUpload: false,
      stageId: 0,
      urlDropzone: null,
      form: {
        date_register: hooks().format("YYYY-MM-DD"),
        time_register: hooks().format("H:mm:ss"),
        offices: [],
        guides: [],
        documentary_process_id: null,
        tempAttachments: [],
        requirements_id: [],
        full_stages: [],
        disable: false
      },
      disable: false,
      title: "",
      titleDescription: "",
      loading: false,
      resource: "/documentary-procedure/files_simplify",
      showDialogNewPerson: false,
      showDialogNewProcess: false,
      errors: {},
      nextId: "",
      currentYear: 0,
      attachFile: null,
      filename: "",
      fileCount: 0,
      requirements_in_process: {
        requirements: []
      }
    };
  },
  created() {
    this.$store.commit("setOffices", this.local_offices);
    this.$store.commit("setFiles", this.local_files);
    this.$store.commit("setProcesses", this.local_processes);
    this.$store.commit("setActions", this.local_actions);
    this.$store.commit("setCustomers", this.local_customers);
    this.$store.commit("setDocumentTypes", this.local_documentTypes);
    this.$store.commit("setStatusDocumentary", this.local_statusDocumentary);
    this.$store.commit("setFile", null);
    this.onCreate();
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
      "sellers",
      "statusDocumentary"
    ]),
    onlyShow() {
      if (this.form !== void 0 && this.form.disable !== void 0)
        return this.form.disable;
      return false;
    },
    canSubmit() {
      if (this.form.documentary_process_id !== null && this.form.person_id !== null && this.loading === false) {
        return false;
      }
      return true;
    },
    hasRequiements: function() {
      if (this.requirements_in_process !== void 0 && this.requirements_in_process !== null && this.requirements_in_process.requirements !== void 0 && this.requirements_in_process.requirements !== null && this.requirements_in_process.requirements.length > 0) {
        return true;
      }
      return false;
    },
    showArchives: function() {
      if (this.form === void 0)
        return false;
      if (this.form === null)
        return false;
      if (this.form.documentary_file_archives === void 0)
        return false;
      if (this.form.documentary_file_archives === null)
        return false;
      if (this.form.documentary_file_archives.length > 0)
        return true;
      return false;
    }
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
    handleGuideDropdownCommand(command, row, index) {
      switch (command) {
        case "edit":
          this.clickEditStep(row, index);
          break;
        case "remove":
          if (!this.form.is_completed) {
            this.clickRemoveItem(index, row);
          }
          break;
        case "upload":
          if (row.id > 0) {
            this.clickFileUpload(row.id);
          }
          break;
      }
    },
    getColorStatusComputed(id) {
      let stageT = this.statusDocumentary.find((it) => {
        return it.id === id;
      });
      let retu = "#FFFFFF";
      if (stageT !== void 0) {
        retu = stageT.color || "#6c757d";
      }
      return retu;
    },
    getDiffDay(dateEnd) {
      let str = "";
      if (dateEnd === void 0)
        return str;
      if (dateEnd === null)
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
    },
    formatDateTime(value) {
      if (!value)
        return "";
      const date = String(value).indexOf("T") > -1 ? hooks(value) : hooks(value, "YYYY-MM-DD HH:mm:ss");
      return date.isValid() ? date.format("DD/MM/YYYY HH:mm") : value;
    },
    convertRequirementsIntoArray(val) {
      return this.form.requirements_id;
    },
    setRequirement() {
      this.requirements_in_process = [];
      if ((this.form !== void 0 || this.form !== null) && this.form.documentary_process_id !== void 0 && this.form.documentary_process_id !== null) {
        let temp = this.processes.find((it) => {
          return it.id === this.form.documentary_process_id;
        });
        if (temp.requirements !== void 0) {
          if (temp.requirements !== null) {
            let wo = this.form.requirements_id;
            if (wo === void 0 || wo == null) {
              wo = [];
            }
            this.form.requirements_id = wo;
          }
        }
        this.requirements_in_process = temp;
      }
      this.convertRequirementsIntoArray();
    },
    ChangeSelect() {
      this.setRequirement();
      this.convertRequirementsIntoArray();
      this.titleDescription = this.getProcessDescription(this.form.documentary_process_id);
    },
    haveObservation(file) {
      if (file === null)
        return false;
      if (file === void 0)
        return false;
      if (file.observations === void 0)
        return false;
      if (file.observations == null)
        return false;
      if (file.observations.length == null)
        return false;
      if (file.observations.length < 1)
        return false;
      return true;
    },
    updateFiles() {
      this.$emit("updateFiles");
    },
    fileAdded(file) {
      let attachment = {};
      attachment._id = file.upload.uuid;
      attachment.title = file.name;
      attachment.type = "file";
      attachment.extension = "." + file.type.split("/")[1];
      attachment.user = JSON.parse(localStorage.getItem("user"));
      attachment.content = "File Upload by Select or Drop";
      attachment.thumb = file.dataURL;
      attachment.thumb_list = file.dataURL;
      attachment.isLoading = true;
      attachment.progress = null;
      attachment.size = file.size;
      this.tempAttachments = [...this.tempAttachments, attachment];
    },
    sendingFiles(files, xhr, formData) {
      this.current_files = files;
    },
    uploadProgress(file, progress, bytesSent) {
      this.tempAttachments.map((attachment) => {
        if (attachment.title === file.name) {
          attachment.progress = `${Math.floor(progress)}`;
        }
      });
    },
    error(file, response) {
      if (response !== void 0 && response.status !== void 0) {
        this.axiosError(response);
      }
      if (response !== void 0 && response.message !== void 0) {
        this.errors = response.message;
      }
      let dropzone = this.$refs.myVueDropzone.dropzone;
      file.previewTemplate.classList.toggle("dz-error");
      if (file.status === "error")
        file.status = "added";
      this.addOnError(dropzone, file);
    },
    errormultiple(file, response, other) {
      if (response.message !== void 0) {
        response.status = 422;
        if (response.data === void 0) {
          response.data = {
            message: response.message
          };
        }
      }
      if (response !== void 0 && response.status !== void 0) {
        this.axiosError(response);
      }
    },
    addOnError(dropzone, file) {
      dropzone.enqueueFile(file);
    },
    // called on successful upload of a file
    success(file, response) {
      this.$emit("onUploadComplete", null);
      this.onClose();
    },
    sendingEvent(file, xhr, formData) {
      formData.append("date_register", this.form.date_register);
      formData.append("time_register", this.form.time_register);
      formData.append("offices", this.form.offices);
      formData.append("documentary_process_id", this.form.documentary_process_id);
      formData.append("requirements_id", JSON.stringify(this.form.requirements_id));
      formData.append("person_id", this.form.person_id);
      formData.append("invoice", this.form.invoice);
      formData.append("year", this.currentYear);
      if (this.form.sender) {
        formData.append("person", JSON.stringify(this.form.sender));
      }
      if (this.form.offices) {
        formData.append("offices", JSON.stringify(this.form.offices));
      }
      formData.append("invoice", this.form.invoice || "");
      formData.append("observation", this.form.observation || "");
      if (this.attachFile) {
        formData.append("attachFile", this.attachFile);
      }
      for (let files in this.$refs.myVueDropzone.dropzone.files) {
        formData.append("attachments[]", this.$refs.myVueDropzone.dropzone.files[files]);
      }
    },
    getFileCount() {
      if ("undefined" !== typeof this.$refs.myVueDropzone.dropzone) {
        this.fileCount = this.$refs.myVueDropzone.dropzone.files.length;
      } else {
        this.fileCount = 0;
      }
    },
    addFile() {
      var file = { size: 123, name: "XYZ.pdf" };
      var url = "xyz.pdf";
      this.$refs.myVueDropzone.manuallyAddFile(file, url);
    },
    onSearchFile() {
      this.$refs.inputFile.click();
    },
    onSelectFile(event) {
      const files = event.target.files;
      if (files.length > 0) {
        this.attachFile = files[0];
        this.filename = this.attachFile.name;
      } else {
        this.attachFile = null;
        this.filename = "";
      }
    },
    onGenerateData() {
      const data = new FormData();
      data.append("date_register", this.form.date_register);
      data.append("time_register", this.form.time_register);
      data.append("offices", this.form.offices);
      data.append("documentary_process_id", this.form.documentary_process_id);
      data.append("requirements_id", JSON.stringify(this.form.requirements_id));
      data.append("person_id", this.form.person_id);
      data.append("invoice", this.form.invoice);
      data.append("year", this.currentYear);
      if (this.form.sender) {
        data.append("person", JSON.stringify(this.form.sender));
      }
      if (this.form.offices) {
        data.append("offices", JSON.stringify(this.form.offices));
      }
      if (this.attachFile) {
        data.append("attachFile", this.attachFile);
      }
      for (let files in this.$refs.myVueDropzone.dropzone.files) {
        let cor = this.$refs.myVueDropzone.dropzone.files[files];
        data.append("attachments[]", cor);
      }
      return data;
    },
    changeCustomer() {
      const customer = this.customers.filter((c) => this.form.person_id == c.id).reduce((c) => c);
      this.form.sender = {
        name: customer.name,
        address: customer.address,
        number: customer.number,
        identity_document_type_id: customer.identity_document_type_id
      };
    },
    searchRemoteCustomers(input) {
      if (input.length > 0) {
        this.loading = true;
        let parameters = `input=${input}&document_type_id=&operation_type_id=`;
        this.$http.get(`/documents/search/customers?${parameters}`).then((response) => {
          this.$store.commit("setCustomers", response.data.customers);
        }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
      }
    },
    onUpdate(data) {
      this.loading = true;
      this.$http.post(`${this.resource}/${this.form.id}/update`, this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.$emit("onUpdateItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onStore(data) {
      this.loading = true;
      this.$http.post(`${this.resource}/store`, this.form).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.$emit("onAddItem", response.data.data);
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onSubmit() {
      let data = "";
      if (this.form && this.form.id) {
        this.onUpdate(data);
      } else {
        this.onStore(data);
      }
    },
    onClose() {
      window.location = "/documentary-procedure/files_simplify";
    },
    onGetDocumentNumber() {
      const params = {
        document_id: this.form.documentary_document_id
      };
      this.loading = true;
      this.$http.get(`${this.resource}/document-number`, { params }).then((response) => {
        const data = response.data.data;
        this.form.number = data.number;
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onGetDataForNewFile() {
      this.loading = true;
      this.$http.get(`${this.resource}/create`).then((response) => {
        const data = response.data.data;
        this.nextId = data.next_id;
        this.currentYear = data.current_year;
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    },
    onGetFilenameFromPath(path) {
      if (path) {
        const parts = path.split("/");
        if (parts.length === 4) {
          return parts[3];
        }
      }
      return "";
    },
    onInitializeForm() {
      const date = hooks();
      this.form = {
        date_register: date.format("YYYY-MM-DD"),
        time_register: date.format("H:mm:ss"),
        offices: [],
        guides: [],
        documentary_process_id: null,
        tempAttachments: [],
        requirements_id: [],
        full_stages: [],
        disable: false
      };
      this.filename = "";
      this.attachFile = null;
      this.setRequirement();
    },
    onCreate() {
      this.loading = true;
      this.tabActive = "first";
      this.$http.get(`${this.resource}/tables`).then((response) => {
        const data = response.data.data;
        this.$store.commit("setCustomers", data.customers);
        this.$store.commit("setDocumentTypes", data.document_types);
        this.$store.commit("setActions", data.actions);
        this.$store.commit("setSellers", data.sellers);
        this.data_load = true;
      }).catch((error) => this.axiosError(error)).finally(() => {
        if (this.file !== null) {
          let f = this.file;
          if (f.offices == null)
            f.offices = [];
          if (f.documentary_process_id == null)
            f.documentary_process_id = null;
          if (f.tempAttachments == null)
            f.tempAttachments = [];
          if (f.requirements_id == null)
            f.requirements_id = [];
          if (f.full_stages == null)
            f.full_stages = [];
          if (f.disable == null)
            f.disable = this.disable;
          if (f.guides === void 0)
            f.guides = [];
          if (f.guides === null)
            f.guides = [];
          this.form = f;
          this.title = "Editar trámite";
          this.filename = this.onGetFilenameFromPath(this.form.attached_file);
          this.nextId = this.form.id;
          this.number = this.form.number;
          this.currentYear = this.form.year;
          this.attachFile = null;
          this.ChangeSelect();
        } else if (this.recordid !== void 0) {
          this.title = "Editar trámite";
          this.updateData();
        } else if (this.file == null) {
          this.title = "Crear trámite";
          this.onInitializeForm();
        }
        this.loading = false;
      });
    },
    updateData() {
      if (this.recordid !== void 0) {
        this.$http.post(`${this.resource}/ask/${this.recordid}`).then((response) => {
          this.form = response.data;
          this.searchCustomer();
        });
      }
    },
    clickAddStep() {
      this.clearStep();
      if (this.data_load == true) {
        this.showDialogNewProcess = true;
      }
    },
    addStep(row) {
      if (row.index !== void 0) {
        this.form.guides[row.index] = row;
      } else {
        this.form.guides.push(row);
      }
      this.editGuide = {};
    },
    clearStep() {
      this.editGuide = {};
    },
    getStage(doc_office_id) {
      if (this.offices === void 0)
        return "";
      if (this.offices.length < 1)
        return "";
      let stageT = this.offices.find((it) => {
        return it.id === doc_office_id;
      });
      let retu = "";
      if (stageT !== void 0) {
        retu = stageT.name;
      }
      return retu;
    },
    getStageDescription(doc_office_id) {
      if (this.offices === void 0)
        return "";
      if (this.offices.length < 1)
        return "";
      let stageT = this.offices.find((it) => {
        return it.id === doc_office_id;
      });
      let retu = "";
      if (stageT !== void 0) {
        retu = stageT.description;
      }
      return retu;
    },
    getProcessDescription(documentary_process_id) {
      if (this.processes === void 0)
        return "";
      if (this.processes.length < 1)
        return "";
      let stageT = this.processes.find((it) => {
        return it.id === documentary_process_id;
      });
      let retu = "";
      if (stageT !== void 0) {
        retu = stageT.name + ": " + stageT.description;
      }
      return retu;
    },
    getUser(user_id) {
      if (this.sellers === void 0)
        return "";
      if (this.sellers.length < 1)
        return "";
      let stageT = this.sellers.find((it) => {
        return it.id === user_id;
      });
      let retu = "";
      if (stageT !== void 0) {
        retu = stageT.name;
      }
      return retu;
    },
    getStatus(documentary_guides_number_status_id) {
      if (this.statusDocumentary === void 0)
        return "";
      if (this.statusDocumentary.length < 1)
        return "";
      let stageT = this.statusDocumentary.find((it) => {
        return it.id === documentary_guides_number_status_id;
      });
      let retu = "";
      if (stageT !== void 0) {
        retu = stageT.name;
      }
      return retu;
    },
    clickEditStep(row, index) {
      if (this.data_load == true) {
        this.showDialogNewProcess = true;
        row.index = index;
        this.editGuide = row;
      }
    },
    clickFileUpload(id) {
      this.stageId = id;
      this.showFileUpload = true;
    },
    clickRemoveItem(index, row) {
      this.$confirm(
        "¿Deseas eliminar esta etapa?",
        "Atención",
        {
          confirmButtonText: "Si, eliminar",
          cancelButtonText: "No, cerrar",
          type: "warning"
        }
      ).then(() => {
        if (row.id > 0) {
          this.$http.post(`${this.resource}/removeStage/${row.id}`, {}).then((response) => {
            this.$message({
              message: response.data.message,
              type: "success"
            });
            this.form.guides.splice(index, 1);
          }).finally(() => {
          });
        } else {
          this.form.guides.splice(index, 1);
        }
      }).catch(() => {
      });
    },
    updateStatus(row) {
      let url = `${this.resource}/updateStage/${row.id}`;
      this.$http.post(url, { "id": row.id, "status": row.documentary_guides_number_status_id }).then((response) => {
        this.$message.success(response.data.message);
        row.color = this.getColorStatus(row.documentary_guides_number_status_id);
      }).finally(() => {
        row.edited = false;
      });
      return row;
    },
    getColorStatus(documentary_guides_number_status_id) {
      if (this.statusDocumentary === void 0)
        return "";
      if (this.statusDocumentary.length < 1)
        return "";
      let stageT = this.statusDocumentary.find((it) => {
        return it.id === documentary_guides_number_status_id;
      });
      let retu = "#FFFFFF";
      if (stageT !== void 0) {
        retu = stageT.color || "#6c757d";
      }
      return retu;
    },
    getColorStage(doc_office_id) {
      if (this.offices === void 0)
        return "";
      if (this.offices.length < 1)
        return "";
      let stageT = this.offices.find((it) => {
        return it.id === doc_office_id;
      });
      let retu = "#FFFFFF";
      if (stageT !== void 0) {
        retu = stageT.color || "#6c757d";
      }
      return retu;
    },
    searchCustomer() {
      let alt = _.find(this.customers, { "id": this.form.person_id });
      if (alt === void 0) {
        this.$http.get(`${this.resource}/search/customers/${this.form.person_id}`).then((response) => {
          let data_customer = response.data.customers;
          this.customers.push(...data_customer);
        });
      }
    }
  }
};
var _sfc_render = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/documentary-procedure/files_simplify" } }, [_c("svg", { staticClass: "feather feather-folder", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v(" " + _vm._s(_vm.title) + " ")])])])]), _c("div", { staticClass: "card tab-content tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body invoice p-3" }, [_c("div", { staticClass: "form-body row" }, [_c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.person_id } }, [_c("label", { staticClass: "control-label font-weight-bold" }, [_vm._v(" Cliente "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "loading": _vm.loading, "remote-method": _vm.searchRemoteCustomers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeCustomer }, model: { value: _vm.form.person_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_id", $$v);
  }, expression: "form.person_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.person_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.person_id[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.documentary_process_id } }, [_vm._m(0), _c("el-select", { attrs: { "loading": _vm.loading, "filterable": "" }, on: { "change": _vm.ChangeSelect }, model: { value: _vm.form.documentary_process_id, callback: function($$v) {
    _vm.$set(_vm.form, "documentary_process_id", $$v);
  }, expression: "form.documentary_process_id" } }, _vm._l(_vm.processes, function(item) {
    return _c("el-option", { key: item.id, attrs: { "disabled": !item.active, "label": item.name_price, "value": item.id }, on: { "change": _vm.ChangeSelect } });
  }), 1), _vm.errors.documentary_process_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.documentary_process_id[0]) + " ")]) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-6 col-lg-4", class: { "has-danger": _vm.errors.number } }, [_vm._m(1), _c("el-input", { attrs: { "loading": _vm.loading }, model: { value: _vm.form.invoice, callback: function($$v) {
    _vm.$set(_vm.form, "invoice", $$v);
  }, expression: "form.invoice" } }), _vm.errors.invoice ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.invoice[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-3 col-lg-3", class: { "has-danger": _vm.errors.date_register } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de registro ")]), _c("el-date-picker", { attrs: { "loading": _vm.loading, "format": "dd/MM/yyyy", "placeholder": "Selecciona una fecha", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.date_register, callback: function($$v) {
    _vm.$set(_vm.form, "date_register", $$v);
  }, expression: "form.date_register" } }), _vm.errors.date_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_register[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-sm-12 col-md-3 col-lg-3", class: { "has-danger": _vm.errors.time_register } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de registro ")]), _c("el-input", { attrs: { "loading": _vm.loading, "placeholder": "13:30:00" }, model: { value: _vm.form.time_register, callback: function($$v) {
    _vm.$set(_vm.form, "time_register", $$v);
  }, expression: "form.time_register" } }), _vm.errors.time_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_register[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12" }, [_c("label", [_vm._v(" Procesos ")]), _c("div", { staticClass: "col-12 table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(2), _vm.form.guides.length > 0 ? _c("tbody", _vm._l(_vm.form.guides, function(row, index) {
    return _c("tr", [row.visible !== false ? [_c("td", [_vm._v(" " + _vm._s(index + 1))]), _c("td", [_vm._v(" " + _vm._s(row.guide) + " ")]), _c("td", [_vm._v(" " + _vm._s(_vm.formatDateTime(row.created_at)) + " ")]), _c("td", [_c("div", { staticClass: "badge", style: "background-color:" + _vm.getColorStage(row.doc_office_id) + ";font-size: 12px;" }, [_vm._v(" " + _vm._s(_vm.getStage(row.doc_office_id)) + " ")])]), _c("td", [_vm._v(" Días que toma " + _vm._s(row.total_day) + " "), _c("br"), _c("strong", [_c("small", [_vm._v(" " + _vm._s(_vm.getDiffDay(row.date_end)) + " ")])])]), _c("td", [_c("span", { class: row.class }, [_vm._v(" " + _vm._s(_vm.formatDateTime(row.date_end)) + " ")])]), _c("td", { staticClass: "row col-12" }, [_vm._l(_vm.statusDocumentary, function(of) {
      return _c("div", { key: of.id, staticClass: "col-1", class: of.id === row.documentary_guides_number_status_id ? "badge" : "d-none", style: "background-color:" + of.color, attrs: { "label": of.name, "value": of.id } }, [of.id === row.documentary_guides_number_status_id ? _c("div", { class: of.id === row.documentary_guides_number_status_id ? "badge" : "d-none" }, [_vm._v("   ")]) : _vm._e()]);
    }), _c("div", { staticClass: "col-8" }, [_c("el-select", { attrs: { "clearable": "", "filterable": "", "placeholder": "Estado de trámite" }, on: { "change": function($event) {
      return _vm.updateStatus(row);
    } }, model: { value: row.documentary_guides_number_status_id, callback: function($$v) {
      _vm.$set(row, "documentary_guides_number_status_id", $$v);
    }, expression: "row.documentary_guides_number_status_id" } }, _vm._l(_vm.statusDocumentary, function(of) {
      return _c("el-option", { key: of.id, attrs: { "label": of.name, "value": of.id } }, [[_c("p", { style: "background-color:" + _vm.getColorStatus(of.id) }, [_vm._v(" " + _vm._s(of.name) + " ")])]], 2);
    }), 1)], 1)], 2), _c("td", [_vm._v(" " + _vm._s(_vm.getUser(row.user_id)) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.observation) + " ")]), _c("td", [_c("el-dropdown", { attrs: { "trigger": "click" }, on: { "command": function($event) {
      return _vm.handleGuideDropdownCommand($event, row, index);
    } } }, [_c("el-button", { staticClass: "btn btn-default btn-sm btn-dropdown-toggle", attrs: { "size": "mini", "native-type": "button" } }, [_c("i", { staticClass: "fas fa-ellipsis-v" }), _c("i", { staticClass: "fas fa-ellipsis-h", staticStyle: { "display": "none" } })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "command": "edit" } }, [_vm._v(" Editar/Ver ")]), !_vm.form.is_completed ? _c("el-dropdown-item", { attrs: { "command": "remove" } }, [_vm._v(" Eliminar ")]) : _vm._e(), row.id > 0 ? _c("el-dropdown-item", { attrs: { "command": "upload" } }, [_vm._v(" Cargar archivo ")]) : _vm._e()], 1)], 1)], 1)] : _vm._e()], 2);
  }), 0) : _vm._e()])]), !_vm.form.is_completed ? _c("div", { directives: [{ name: "show", rawName: "v-show", value: _vm.data_load, expression: "data_load" }], staticClass: "col-12 text-center" }, [_c("label", { staticClass: "control-label" }, [_c("a", { staticClass: "btn", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddStep.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus font-weight-bold text-info" }), _c("span", { staticStyle: { "color": "#777777" } }, [_vm._v("Agregar Etapa")])])])]) : _vm._e()]), _c("div", { staticClass: "col-12 form-actions mt-4 footer-card-default gap-2 d-flex flex-column flex-md-row justify-content-center justify-content-md-between align-items-stretch align-items-md-center" }, [_c("el-button", { staticClass: "second-buton btn btn-default second-buton-default", on: { "click": _vm.onClose } }, [_vm._v(" Cancelar ")]), _vm.form.guides.length > 0 && !_vm.form.is_completed ? _c("el-button", { staticClass: "btn btn-primary btn-submit-default", attrs: { "disabled": _vm.canSubmit, "loading": _vm.loading, "native-type": "submit", "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_vm._v("Guardar ")]) : _vm._e()], 1)]), _c("add-process-modal", { attrs: { "guides": _vm.editGuide, "visible": _vm.showDialogNewProcess, "editable": !_vm.form.is_completed }, on: { "update:visible": function($event) {
    _vm.showDialogNewProcess = $event;
  }, "addrow": _vm.addStep, "closeElement": _vm.clearStep } }), _c("person-form", { attrs: { "document_type_id": _vm.form.document_type_id, "external": true, "input_person": _vm.input_person, "showDialog": _vm.showDialogNewPerson, "type": "customers" }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("modal-file-upload", { attrs: { "stageId": _vm.stageId, "visible": _vm.showFileUpload }, on: { "update:visible": function($event) {
    _vm.showFileUpload = $event;
  }, "updateStage": _vm.updateData, "closeElement": _vm.updateData } })], 1)])]);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v("Tipo de trámite "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("label", { staticClass: "control-label" }, [_vm._v(" Código de expediente (interno) "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Num. De Seguimiento")]), _c("th", [_vm._v("Fecha/Hora De Registro")]), _c("th", [_vm._v("Etapa")]), _c("th", [_vm._v("Tiempo que toma el trámite/Días restantes")]), _c("th", [_vm._v("Fecha Concluida")]), _c("th", { staticStyle: { "min-width": "300px" } }, [_vm._v("Estado")]), _c("th", [_vm._v("Responsable")]), _c("th", [_vm._v("Observaciones")]), _c("th", [_vm._v("Acciones")])])]);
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
const FilesNew = __component__.exports;
export {
  FilesNew as default
};
