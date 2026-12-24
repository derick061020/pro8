import { h as hooks } from "./index-9013fab9.js";
import { m as mapState, a as mapActions } from "./vue-clipboard-4d1accef.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import PersonForm from "./form-d777553e.js";
import { v as vue2Dropzone } from "./vue2Dropzone.min-fc0b4c9a.js";
import { q as queryString } from "./base-f17dfd72.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
import "./vuex-5d38ee4a.js";
import "./functions-0f200c6c.js";
import "./functions-fb58c2e1.js";
const _sfc_main$7 = {
  name: "table-archives-documentary",
  props: [],
  computed: {
    ...mapState([
      "file",
      "files"
    ])
  },
  data() {
    return {
      borrando: false
    };
  },
  mounted() {
  },
  methods: {
    downloadFile(url) {
      window.open(url, "_blank");
    },
    removeFile(id, documentary_file_id) {
      this.borrando = true;
      this.$http.delete(`/documentary-procedure/file/remove/${id}`).then((result) => {
        this.updateFile(documentary_file_id);
        this.updateFiles();
        this.borrando = false;
      }).catch((err) => {
        this.updateFile(documentary_file_id);
        this.updateFiles();
      }).finally(() => {
        this.borrando = false;
      });
    },
    updateFiles() {
      this.$emit("updateFiles");
    },
    updateFile(id) {
      this.$http.post(`/documentary-procedure/file/reload/${id}`).then((result) => {
        let item = result.data.item;
        this.$store.commit("setFile", item);
      });
    }
  }
};
var _sfc_render$7 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _vm.file !== null && _vm.file.documentary_file_archives !== null && _vm.file.documentary_file_archives.length > 0 ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(this.file.documentary_file_archives, function(archive, index) {
    return _c("tr", { key: archive.id }, [_c("td", [_vm._v(" " + _vm._s(index + 1) + " ")]), _c("td", [_vm._v(" " + _vm._s(archive.public_name) + " ")]), _c("td", [_c("el-button", { staticClass: "me-1", attrs: { "type": "primary" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.downloadFile(archive.public_url);
    } } }, [_vm._v("Descargar ")]), _c("el-button", { attrs: { "loading": _vm.borrando, "type": "danger" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.removeFile(archive.id, archive.documentary_file_id);
    } } }, [_vm._v("Borrar ")])], 1)]);
  }), 0)])]) : _vm._e();
};
var _sfc_staticRenderFns$7 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v(" # ")]), _c("th", [_vm._v(" Nombre de archivo ")]), _c("th", [_vm._v(" Accion ")])])]);
}];
var __component__$7 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$7,
  _sfc_render$7,
  _sfc_staticRenderFns$7,
  false,
  null,
  null,
  null,
  null
);
const TableArchives = __component__$7.exports;
const Offices_vue_vue_type_style_index_0_land_scss_lang = "";
const _sfc_main$6 = {
  props: {
    offices: {
      type: Array,
      required: true
    },
    actions: {
      type: Array,
      required: true
    },
    form: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      officesSelected: []
    };
  },
  beforeMount() {
    this.onAddOffice();
  },
  methods: {
    onAddOffice() {
      this.form.offices.push({
        documentary_action_id: null,
        documentary_office_id: null,
        observation: null
      });
    },
    onDeleteOffice(index) {
      this.form.offices.splice(index, 1);
    }
  }
};
var _sfc_render$6 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div");
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  null,
  null,
  null
);
const OfficesRows = __component__$6.exports;
const _sfc_main$5 = {
  name: "table-observation-historical",
  props: [],
  computed: {
    ...mapState([
      "file"
    ])
  },
  data() {
    return {
      borrando: false
    };
  },
  mounted() {
  },
  methods: {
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
    }
  }
};
var _sfc_render$5 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _vm.haveObservation(_vm.file) ? _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.file.observations, function(item, index) {
    return _c("tr", { key: item.id }, [_c("td", [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(" " + _vm._s(item.observation) + " ")]), _c("td", [_vm._v(" " + _vm._s(item.created_at) + " ")])]);
  }), 0)])]) : _vm._e();
};
var _sfc_staticRenderFns$5 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Observacion")]), _c("th", [_vm._v("Fecha")])])]);
}];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const TableObservation = __component__$5.exports;
const _sfc_main$4 = {
  components: {
    TableObservation,
    TableArchives,
    PersonForm,
    OfficesRows,
    vueDropzone: vue2Dropzone
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
      default: false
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
      attachments: [],
      input_person: null,
      urlDropzone: null,
      form: {
        requirements_id: []
      },
      title: "",
      loading: false,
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
      "customers"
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
      console.log("File Dropped => ", file);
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
      console.log("errormultiple");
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
      this.$http.post(`${this.basePath}/${this.form.id}/update`, data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }).then((response) => {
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
      this.$refs.myVueDropzone.dropzone.removeAllFiles(true);
      this.$emit("update:visible", false);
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
      this.setRequirement();
    },
    onCreate() {
      this.tabActive = "first";
      console.dir(this.file);
      if (this.file == null) {
        this.title = "Crear tramite";
        this.onInitializeForm();
        this.onGetDataForNewFile();
      } else {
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
          f.disable = disable;
        this.form = f;
        this.title = "Editar tramite";
        this.filename = this.onGetFilenameFromPath(this.form.attached_file);
        this.nextId = this.form.id;
        this.number = this.form.number;
        this.currentYear = this.form.year;
        this.attachFile = null;
        this.ChangeSelect();
      }
      this.loading = true;
      this.$http.get(`${this.basePath}/tables`).then((response) => {
        const data = response.data.data;
        this.$store.commit("setCustomers", data.customers);
        this.$store.commit("setDocumentTypes", data.document_types);
        this.$store.commit("setActions", data.actions);
      }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
    }
  }
};
var _sfc_render$4 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onCreate } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.tabActive, callback: function($$v) {
    _vm.tabActive = $$v;
  }, expression: "tabActive" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos del Trámite")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12", class: { "has-danger": _vm.errors.documentary_process_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tipo de tramite "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-select", { on: { "change": _vm.ChangeSelect }, model: { value: _vm.form.documentary_process_id, callback: function($$v) {
    _vm.$set(_vm.form, "documentary_process_id", $$v);
  }, expression: "form.documentary_process_id" } }, _vm._l(_vm.processes, function(item) {
    return _c("el-option", { key: item.id, attrs: { "label": item.name_price, "value": item.id }, on: { "change": _vm.ChangeSelect } });
  }), 1), _vm.errors.documentary_process_id ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.documentary_process_id[0]) + " ")]) : _vm._e()], 1), _vm.hasRequiements ? _c("div", { staticClass: "col-12 form-group" }, [_c("label", [_vm._v("Requisitos del tramite "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("div", { staticClass: "row" }, _vm._l(_vm.requirements_in_process.requirements, function(item, index) {
    return _c("el-checkbox", { key: item.requirement_id, staticClass: "col-6", attrs: { "label": item.requirement_id, "true-label": item.requirement_id, "false-label": null }, on: { "change": _vm.convertRequirementsIntoArray }, model: { value: _vm.form.requirements_id[item.requirement_id], callback: function($$v) {
      _vm.$set(_vm.form.requirements_id, item.requirement_id, $$v);
    }, expression: "form.requirements_id[item.requirement_id]" } }, [_vm._v(" " + _vm._s(item.requirement_name) + " ")]);
  }), 1)]) : _vm._e(), _c("div", { staticClass: "form-group col-6", class: { "has-danger": _vm.errors.date_register } }, [_c("label", [_vm._v("Fecha de registro "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-date-picker", { attrs: { "placeholder": "Selecciona una fecha", "type": "date" }, model: { value: _vm.form.date_register, callback: function($$v) {
    _vm.$set(_vm.form, "date_register", $$v);
  }, expression: "form.date_register" } }), _vm.errors.date_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.date_register[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-6", class: { "has-danger": _vm.errors.time_register } }, [_c("label", [_vm._v("Hora de registro "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")])]), _c("el-input", { attrs: { "placeholder": "13:30:00" }, model: { value: _vm.form.time_register, callback: function($$v) {
    _vm.$set(_vm.form, "time_register", $$v);
  }, expression: "form.time_register" } }), _vm.errors.time_register ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.time_register[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-12", class: { "has-danger": _vm.errors.person_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Cliente "), _c("span", { staticClass: "text-danger" }, [_vm._v("*")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    _vm.showDialogNewPerson = true;
  } } }, [_vm._v("[+ Nuevo]")])]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "loading": _vm.loading, "remote-method": _vm.searchRemoteCustomers, "filterable": "", "placeholder": "Escriba el nombre o número de documento del cliente", "popper-class": "el-select-customers", "remote": "" }, on: { "change": _vm.changeCustomer }, model: { value: _vm.form.person_id, callback: function($$v) {
    _vm.$set(_vm.form, "person_id", $$v);
  }, expression: "form.person_id" } }, _vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1), _vm.errors.person_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.person_id[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-6", class: { "has-danger": _vm.errors.number } }, [_c("label", [_vm._v("Código de expediente (interno) ")]), _c("el-input", { model: { value: _vm.form.invoice, callback: function($$v) {
    _vm.$set(_vm.form, "invoice", $$v);
  }, expression: "form.invoice" } }), _vm.errors.invoice ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.invoice[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12" }, [_c("label", [_vm._v("Numeros de referencia ")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v(" Institucion ")]), _c("th", [_vm._v(" Guia ")])])]), _c("tbody", _vm._l(_vm.form.guides, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_vm._v(" " + _vm._s(row.origin) + " ")]), _c("td", [_vm._v(" " + _vm._s(row.guide) + " ")])]);
  }), 0)])])])])]), _vm.showArchives ? _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Archivos")]), _c("table-archives", { on: { "updateFiles": _vm.updateFiles } })], 1) : _vm._e(), _c("el-tab-pane", { attrs: { "name": "thirdh" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos Complementarios")]), _c("vue-dropzone", { ref: "myVueDropzone", attrs: { "id": "dropzone", "options": _vm.dropzoneOptions }, on: { "vdropzone-upload-progress": _vm.uploadProgress, "vdropzone-file-added": _vm.fileAdded, "vdropzone-sending-multiple": _vm.sendingFiles, "vdropzone-error": _vm.error, "vdropzone-error-multiple": _vm.errormultiple, "vdropzone-success-multiple": _vm.success, "vdropzone-sending": _vm.sendingEvent, "vdropzone-removed-file": _vm.getFileCount, "vdropzone-file-added-manually": _vm.getFileCount } })], 1), _vm.haveObservation(_vm.file) ? _c("el-tab-pane", { attrs: { "name": "four" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Observaciones")]), _c("table-observation")], 1) : _vm._e()], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cancelar")]), !_vm.onlyShow ? _c("el-button", { attrs: { "disabled": _vm.canSubmit, "loading": _vm.loading, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")]) : _vm._e()], 1)]), _c("person-form", { attrs: { "document_type_id": _vm.form.document_type_id, "external": true, "input_person": _vm.input_person, "showDialog": _vm.showDialogNewPerson, "type": "customers" }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } })], 1);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const ModalAddEdit = __component__$4.exports;
const _sfc_main$3 = {
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    file: {
      type: Object,
      required: false
    }
  },
  data() {
    return {
      form: {},
      loading: false,
      offices: [],
      actions: [],
      title: ""
    };
  },
  mounted() {
    this.loading = true;
    this.$http.get("/documentary-procedure/files/tables").then((response) => {
      const data = response.data.data;
      this.offices = data.offices;
      this.actions = data.actions;
    }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
  },
  methods: {
    onSubmit() {
      this.loading = true;
      this.$http.post(
        `/documentary-procedure/files/${this.file.id}/add-office`,
        this.form
      ).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.$emit("onAddOffice", response.data.data);
        this.onClose();
      }).finally(() => this.loading = false);
    },
    onOpened() {
      this.title = `Derivar tramite: ${this.file.invoice}`;
    },
    onClose() {
      this.$emit("update:visible", false);
    }
  }
};
var _sfc_render$3 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "500px", "close-on-click-modal": false }, on: { "close": _vm.onClose, "open": _vm.onOpened } }, [_c("form", { attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-6" }, [_c("label", [_vm._v("Trámite")]), _c("el-select", { model: { value: _vm.form.documentary_office_id, callback: function($$v) {
    _vm.$set(_vm.form, "documentary_office_id", $$v);
  }, expression: "form.documentary_office_id" } }, _vm._l(_vm.offices, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.name } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-6" }, [_c("label", [_vm._v("Acción")]), _c("el-select", { model: { value: _vm.form.documentary_action_id, callback: function($$v) {
    _vm.$set(_vm.form, "documentary_action_id", $$v);
  }, expression: "form.documentary_action_id" } }, _vm._l(_vm.actions, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.name } });
  }), 1)], 1), _c("div", { staticClass: "form-group col-12" }, [_c("label", [_vm._v("Observación")]), _c("el-input", { attrs: { "type": "textarea" }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } })], 1)])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "type": "primary", "native-type": "submit", "form": "dialog-form-" + _vm._uid, "loading": _vm.loading } }, [_vm._v("Guardar")])], 1)]);
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const ModalDerive = __component__$3.exports;
const _sfc_main$2 = {
  components: {
    TableObservation
  },
  props: {
    visible: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      title: ""
    };
  },
  computed: {
    ...mapState([
      "file"
    ])
  },
  created() {
  },
  mounted() {
  },
  methods: {
    onClose() {
      this.$emit("update:visible", false);
    },
    onOpened() {
      this.title = `Historico de Observaciones para el tramite: ${this.file.invoice}`;
    }
  }
};
var _sfc_render$2 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onOpened } }, [_c("div", { staticClass: "form-body" }, [_c("table-observation")], 1), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": _vm.onClose } }, [_vm._v("Cerrar")])], 1)]);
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
const StageModalObservationStage = __component__$2.exports;
const _sfc_main$1 = {
  components: {
    TableArchives,
    TableObservation,
    vueDropzone: vue2Dropzone
  },
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    hasError: function() {
      if (this.form === void 0)
        ;
      if (this.form.observation === void 0)
        ;
      if (this.form.observation === void 0)
        ;
      if (his.form.observation.length > 0)
        ;
      return false;
    },
    errors: function() {
      let observacion = "";
      if (this.form !== void 0) {
        if (this.form.observation !== void 0 && this.form.observation.length === 0)
          observacion = "Debes colocar una observacion";
      }
      return {
        observation: observacion
        // documentary_office_id:documentary_office_id,
      };
    }
    /*
    file: {
        type: Object,
        required: false,
    },*/
  },
  data() {
    return {
      // form: {},
      hadObservation: false,
      tabActive: "first",
      dropzoneOptions: {
        url: "https://httpbin.org/post",
        // thumbnailWidth: 50,
        // thumbnailHeight: 50,
        //maxFilesize: 0.5,
        headers: {
          "X-Requested-With": "X-Requested-With",
          "X-CSRF-TOKEN": document.head.querySelector('meta[name="csrf-token"]').content
        },
        autoProcessQueue: false,
        // The way you want to receive the files in the server
        paramName: function(n) {
          return "file[]";
        },
        dictDefaultMessage: "Arrastra y suelta los archivos aqui.",
        // includeStyling: false,
        // previewsContainer: false,
        parallelUploads: 10,
        maxFiles: 10,
        uploadMultiple: true
      },
      loading: false,
      title: ""
    };
  },
  computed: {
    ...mapState([
      "file",
      "actions",
      "offices"
    ]),
    form: function() {
      if (this.file === null)
        return { documentary_office_id: "", observation: null };
      let temp = this.file;
      temp.observation = "";
      this.hadObservation = false;
      this.observation = null;
      return temp;
    },
    showArchives: function() {
      if (this.file === void 0 || this.file === null)
        return false;
      if (this.file.documentary_file_archives === void 0 || this.file.documentary_file_archives === null)
        return false;
      if (this.file.documentary_file_archives.length > 0)
        return true;
      return false;
    }
  },
  created() {
  },
  mounted() {
    this.loading = true;
    this.$http.get("/documentary-procedure/files/tables").then((response) => {
      const data = response.data.data;
      this.$store.commit("setActions", data.actions);
      this.$store.commit("setOffices", data.offices);
    }).catch((error) => this.axiosError(error)).finally(() => this.loading = false);
  },
  methods: {
    toggleObserved() {
      !this.form.hadObservation;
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
    fileAdded(file) {
      console.log("File Dropped => ", file);
      this.filesa = [...this.filesa, file];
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
    // a middle layer function where you can change the XHR request properties
    sendingFiles(files, xhr, formData) {
      this.current_files = files;
    },
    // function where we get the upload progress
    uploadProgress(file, progress, bytesSent) {
      this.tempAttachments.map((attachment) => {
        if (attachment.title === file.name) {
          attachment.progress = `${Math.floor(progress)}`;
        }
      });
    },
    // called on successful upload of a file
    error(file, response) {
      if (response !== void 0 && response.status !== void 0) {
        this.axiosError(response);
      }
      if (response !== void 0 && response.message !== void 0) {
        this.errors = response.message;
      }
      let dropzone = this.$refs.myVueDropObservaction.dropzone;
      file.previewTemplate.classList.toggle("dz-error");
      if (file.status === "error")
        file.status = "added";
      this.addOnError(dropzone, file);
    },
    errormultiple(file, response, other) {
      console.log("errormultiple");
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
      this.tabActive = "first";
      this.updateFiles();
    },
    sendingEvent(file, xhr, formData) {
      formData.append("documentary_office_id", this.form.documentary_office_id);
      formData.append("documentary_action_id", this.form.documentary_action_id);
      formData.append("observation", this.form.observation);
      formData.append("hadObservation", this.hadObservation);
      formData.append("guides", JSON.stringify(this.form.guides));
      formData.append("id", this.form.id);
    },
    getFileCount() {
      if ("undefined" !== typeof this.$refs.myVueDropObservaction.dropzone) {
        this.fileCount = this.$refs.myVueDropObservaction.dropzone.files.length;
      } else {
        this.fileCount = 0;
      }
    },
    addFile() {
      var file = { size: 123, name: "XYZ.pdf" };
      var url = "xyz.pdf";
      this.$refs.myVueDropObservaction.manuallyAddFile(file, url);
    },
    onGenerateData() {
      const data = new FormData();
      data.append("id", this.form.id);
      data.append("hadObservation", this.hadObservation);
      data.append("documentary_office_id", this.form.documentary_office_id);
      data.append("guides", JSON.stringify(this.form.guides));
      data.append("documentary_action_id", this.form.documentary_action_id);
      data.append("observation", this.form.observation);
      return data;
    },
    onUpdate(data) {
      this.loading = true;
      this.$http.post(`documentary-procedure/files/next`, data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        console.error(response);
        this.$emit("onUpdateItem", response.data.data);
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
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
        this.onClose();
      }).finally(() => {
        this.loading = false;
        this.errors = {};
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    updateFiles() {
      this.$emit("updateFiles");
    },
    NextStep() {
      if (this.hasError) {
        return null;
      } else {
        this.getFileCount();
        if (this.fileCount > 0) {
          this.$refs.myVueDropObservaction.dropzone.options.url = `/documentary-procedure/files/next`;
          this.$refs.myVueDropObservaction.dropzone.processQueue();
        } else {
          this.loading = true;
          this.$http.post(
            `/documentary-procedure/files/next`,
            this.onGenerateData()
          ).then((response) => {
            this.$message({
              message: response.data.message,
              type: "success"
            });
            this.$store.commit("setFiles", response.data.files);
            this.$emit("onNextStep", response.data.data);
            this.onClose();
          });
        }
      }
    },
    BackStep() {
      if (this.hasError) {
        return null;
      } else {
        this.getFileCount();
        if (this.fileCount > 0) {
          this.$refs.myVueDropObservaction.dropzone.options.url = `/documentary-procedure/files/back`;
          this.$refs.myVueDropObservaction.dropzone.processQueue();
        } else {
          this.loading = true;
          this.$http.post(
            `/documentary-procedure/files/back`,
            this.onGenerateData()
          ).then((response) => {
            this.$message({
              message: response.data.message,
              type: "success"
            });
            this.$store.commit("setFiles", response.data.files);
            this.$emit("onBackStep", response.data.data);
            this.onClose();
          });
        }
      }
    },
    onSubmit() {
      this.loading = true;
      this.$http.post(
        `/documentary-procedure/files/${this.file.id}/add-office`,
        this.form
      ).then((response) => {
        this.$message({
          message: response.data.message,
          type: "success"
        });
        this.$store.commit("setFiles", response.data.files);
        this.$emit("onNextStep", response.data.data);
        this.onClose();
      });
    },
    onOpened() {
      this.tabActive = "first";
      this.hadObservation = false;
      this.title = `Etapas para el tramite: ${this.file.invoice}`;
    },
    onClose() {
      this.$refs.myVueDropObservaction.dropzone.removeAllFiles(true);
      this.$emit("update:visible", false);
    },
    addObservation(row) {
      this.form.guides.push({
        guide: null
      });
    }
  }
};
var _sfc_render$1 = function render7() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "close-on-click-modal": false, "title": _vm.title, "visible": _vm.visible }, on: { "close": _vm.onClose, "open": _vm.onOpened } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.tabActive, callback: function($$v) {
    _vm.tabActive = $$v;
  }, expression: "tabActive" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos del Trámite")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-6" }, [_c("label", [_vm._v("Etapa")]), _c("el-select", { attrs: { "slot": "prepend" }, slot: "prepend", model: { value: _vm.form.documentary_office_id, callback: function($$v) {
    _vm.$set(_vm.form, "documentary_office_id", $$v);
  }, expression: "form.documentary_office_id" } }, _vm._l(_vm.form.documentary_file_offices, function(item) {
    return _c("el-tooltip", { key: item.documentary_office_id, attrs: { "placement": "top" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" Dias: " + _vm._s(item.days) + " "), _c("br"), _vm._v(" Fecha de inicio: " + _vm._s(item.start_date) + " "), _c("br"), _vm._v(" Fecha de finalización: " + _vm._s(item.end_date) + " "), _c("br")]), _c("el-option", { attrs: { "label": item.office_name, "value": item.documentary_office_id } })], 1);
  }), 1)], 1), _c("div", { staticClass: "col-6 form-group" }, [_c("label", [_vm._v(" ")]), _c("el-checkbox", { attrs: { "false-label": "false", "true-label": "true" }, on: { "change": _vm.toggleObserved }, model: { value: _vm.hadObservation, callback: function($$v) {
    _vm.hadObservation = $$v;
  }, expression: "hadObservation" } }, [_vm._v(" ¿Ha sido observado? ")])], 1), _vm.hadObservation == "true" ? _c("div", { staticClass: "form-group col-12" }, [_c("label", [_vm._v("Observación")]), _c("el-input", { attrs: { "disabled": _vm.form.hadObservation, "readonly": _vm.form.hadObservation, "type": "textarea" }, model: { value: _vm.form.observation, callback: function($$v) {
    _vm.$set(_vm.form, "observation", $$v);
  }, expression: "form.observation" } }), _vm.errors !== void 0 && _vm.errors.observation !== void 0 && _vm.errors.observation.length > 0 ? _c("div", { staticClass: "invalid-feedback" }, [_vm._v(" " + _vm._s(_vm.errors.observation) + " ")]) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "form-group col-12" }, [_c("label", [_vm._v("Numeros de seguimiento ")]), _c("a", { attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.addObservation.apply(null, arguments);
  } } }, [_c("i", { staticClass: "fa fa-plus font-weight-bold text-info" }), _vm._v(" "), _c("span", { staticStyle: { "color": "#777777" } })]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v(" Institucion ")]), _c("th", [_vm._v(" Guia ")])])]), _c("tbody", _vm._l(_vm.form.guides, function(row, index) {
    return _c("tr", { key: index }, [_c("td", [_c("el-input", { model: { value: row.origin, callback: function($$v) {
      _vm.$set(row, "origin", $$v);
    }, expression: "row.origin" } })], 1), _c("td", [_c("el-input", { model: { value: row.guide, callback: function($$v) {
      _vm.$set(row, "guide", $$v);
    }, expression: "row.guide" } })], 1)]);
  }), 0)])])])])]), _vm.showArchives ? _c("el-tab-pane", { attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Archivos")]), _c("table-archives", { on: { "updateFiles": _vm.updateFiles } })], 1) : _vm._e(), _c("el-tab-pane", { attrs: { "name": "thirdhob" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Complemento de archivos")]), _c("vue-dropzone", { ref: "myVueDropObservaction", attrs: { "id": "dropzone", "options": _vm.dropzoneOptions }, on: { "vdropzone-upload-progress": _vm.uploadProgress, "vdropzone-file-added": _vm.fileAdded, "vdropzone-sending-multiple": _vm.sendingFiles, "vdropzone-error": _vm.error, "vdropzone-error-multiple": _vm.errormultiple, "vdropzone-success-multiple": _vm.success, "vdropzone-sending": _vm.sendingEvent, "vdropzone-removed-file": _vm.getFileCount, "vdropzone-file-added-manually": _vm.getFileCount } })], 1), _vm.haveObservation(_vm.file) ? _c("el-tab-pane", { attrs: { "name": "four" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Observaciones")]), _c("table-observation")], 1) : _vm._e()], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "danger" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.BackStep.apply(null, arguments);
  } } }, [_vm._v("Devolver")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.NextStep.apply(null, arguments);
  } } }, [_vm._v("Avanzar")])], 1)]);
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
const ModalStage = __component__$1.exports;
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
      "documentTypes"
    ])
  },
  components: {
    ModalAddEdit,
    ModalDerive,
    StageModalObservationStage,
    ModalStage
  },
  data() {
    return {
      showModalDerive: false,
      showModalStage: false,
      showStageModalObservationStage: false,
      items: [],
      openModalAddEdit: false,
      loading: false,
      filter: {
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
      ]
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
    this.items = this.files;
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
      this.$http.post(`/documentary-procedure/file/reload`, this.filter).then((result) => {
        let files = result.data;
        this.$store.commit("setFiles", files);
        this.items = this.files;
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
      if (this.filter.register_date === "Hoy") {
        this.filter.date_start = date.format("YYYY-MM-DD");
        this.filter.date_end = null;
      }
      if (this.filter.register_date === "Ayer") {
        this.filter.date_start = date.subtract(1, "days").format("YYYY-MM-DD");
        this.filter.date_end = null;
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
    onCreate() {
      this.$store.commit("setFile", null);
      this.$store.commit("setOffices", this.offices);
      this.openModalAddEdit = true;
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
        window.open(`/documentary-procedure/files/export/excel?${query}`, "_blank");
      } else {
        window.open(`/documentary-procedure/files/export/pdf?${query}`, "_blank");
      }
    }
  }
};
var _sfc_render = function render8() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pr-0" }, [_vm._m(0), _vm._m(1), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap" }, [_c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2", attrs: { "type": "button" }, on: { "click": _vm.onCreate } }, [_c("i", { staticClass: "fa fa-plus-circle" }), _vm._v(" Nuevo ")])])])]), _c("div", { staticClass: "card mb-0" }, [_vm._m(2), _c("div", { staticClass: "card-body" }, [_c("form", { staticClass: "row", on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onFilter.apply(null, arguments);
  } } }, [_c("div", { staticClass: "col-6 col-md-2 mb-3" }, [_c("el-input", { attrs: { "placeholder": "Filtrar por numero de expediente", "type": "text" }, model: { value: _vm.filter.invoice, callback: function($$v) {
    _vm.$set(_vm.filter, "invoice", $$v);
  }, expression: "filter.invoice" } })], 1), _c("div", { staticClass: "col-6 col-md-2 mb-3" }, [_c("el-select", { attrs: { "clearable": "", "placeholder": "Etapa" }, model: { value: _vm.filter.documentary_office_id, callback: function($$v) {
    _vm.$set(_vm.filter, "documentary_office_id", $$v);
  }, expression: "filter.documentary_office_id" } }, _vm._l(_vm.offices, function(of) {
    return _c("el-option", { key: of.id, attrs: { "label": of.name, "value": of.id } });
  }), 1)], 1), _c("div", { staticClass: "col-6 col-md-2 mb-3" }, [_c("el-select", { attrs: { "clearable": "", "placeholder": "Fecha de registro" }, on: { "change": _vm.onPrepareFilterDate }, model: { value: _vm.filter.register_date, callback: function($$v) {
    _vm.$set(_vm.filter, "register_date", $$v);
  }, expression: "filter.register_date" } }, _vm._l(_vm.datesFilter, function(date, i) {
    return _c("el-option", { key: i, attrs: { "label": date, "value": date } });
  }), 1)], 1), _vm.filter.register_date === "Personalizado" ? _c("div", { staticClass: "col-6 col-md-2 mb-3" }, [_c("el-date-picker", { attrs: { "format": "yyyy/MM/dd", "placeholder": "Fecha inicial", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.filter.date_start, callback: function($$v) {
    _vm.$set(_vm.filter, "date_start", $$v);
  }, expression: "filter.date_start" } })], 1) : _vm._e(), _vm.filter.register_date === "Personalizado" ? _c("div", { staticClass: "col-6 col-md-2 mb-3" }, [_c("el-date-picker", { attrs: { "format": "yyyy/MM/dd", "placeholder": "Fecha final", "type": "date", "value-format": "yyyy-MM-dd" }, model: { value: _vm.filter.date_end, callback: function($$v) {
    _vm.$set(_vm.filter, "date_end", $$v);
  }, expression: "filter.date_end" } })], 1) : _vm._e(), _c("div", { staticClass: "col-lg-7 col-md-7 col-md-7 col-sm-12", staticStyle: { "margin-top": "29px" } }, [_c("el-button", { attrs: { "type": "primary", "native-type": "submit", "icon": "el-icon-search" } }, [_vm._v("Buscar")]), _vm.items.length > 0 ? [_c("el-button", { staticClass: "me-2", attrs: { "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("excel");
  } } }, [_c("i", { staticClass: "fa fa-file-excel" }), _vm._v(" Exportar Excel")]), _c("el-button", { attrs: { "type": "danger", "icon": "el-icon-tickets" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickDownload("pdf");
  } } }, [_vm._v("Exportar PDF")])] : _vm._e()], 2)]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(3), _c("tbody", _vm._l(_vm.items, function(item, index) {
    return _c("tr", { key: item.id }, [_c("td", { staticClass: "text-right" }, [_vm._v(_vm._s(index + 1))]), _c("td", [_vm._v(_vm._s(item.invoice))]), _c("td", [_vm._v(_vm._s(item.date_register) + " - " + _vm._s(item.time_register))]), _c("td", [_vm._v(_vm._s(item.sender.name))]), _c("td", [item.documentary_process !== void 0 && item.documentary_process.name !== void 0 ? _c("span", [_vm._v(" " + _vm._s(item.documentary_process.name) + " ")]) : _vm._e()]), _c("td", [item.last_complete ? _c("div", [_c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("div", { attrs: { "slot": "content" }, slot: "content" }, [_vm._v(" " + _vm._s(item.last_complete.office_name)), _c("br"), _vm._v("Inicia " + _vm._s(item.last_complete.start_date)), _c("br"), _vm._v("Finaliza " + _vm._s(item.last_complete.end_date) + " ")]), _c("div", { class: item.last_complete.class }, [_vm._v(_vm._s(item.last_complete.office_name) + " ")])])], 1) : _vm._e()]), _c("td", [item.last_complete.end_date ? _c("div", { class: item.last_complete.class }, [_vm._v(" " + _vm._s(item.last_complete.end_date) + " ")]) : _vm._e()]), _c("td", { staticClass: "text-center td-btns" }, [_c("el-dropdown", { attrs: { "trigger": "click" } }, [_c("el-button", [_vm._v(" Opciones "), _c("i", { staticClass: "el-icon-arrow-down el-icon--right" })]), _c("el-dropdown-menu", { attrs: { "slot": "dropdown" }, slot: "dropdown" }, [_c("el-dropdown-item", { attrs: { "disabled": _vm.loading }, nativeOn: { "click": function($event) {
      return _vm.onShowModalStage(item);
    } } }, [_c("i", { staticClass: "fa fa-file-export" }), _c("span", { staticClass: "ml-3" }, [_vm._v(" Etapas ")])]), _vm.haveStage(item) ? _c("el-dropdown-item", { attrs: { "disabled": _vm.loading }, nativeOn: { "click": function($event) {
      return _vm.onShowHistoricalStage(item);
    } } }, [_c("i", { staticClass: "fa fa-eye" }), _c("span", { staticClass: "ml-3" }, [_vm._v("Histórico de observaciones")])]) : _vm._e(), _c("el-dropdown-item", { attrs: { "disabled": _vm.loading }, nativeOn: { "click": function($event) {
      return _vm.showDocument(item);
    } } }, [_c("i", { staticClass: "fa fa-eye" }), _c("span", { staticClass: "ml-3" }, [_vm._v("Ver")])]), _vm.onShowExtraButtons(item) ? [_c("el-dropdown-item", { attrs: { "disabled": _vm.loading }, nativeOn: { "click": function($event) {
      return _vm.onEdit(item);
    } } }, [_c("i", { staticClass: "fa fa-edit" }), _c("span", { staticClass: "ml-3" }, [_vm._v("Editar")])]), _c("el-dropdown-item", { attrs: { "disabled": _vm.loading }, nativeOn: { "click": function($event) {
      return _vm.onDelete(item);
    } } }, [_c("i", { staticClass: "fa fa-trash" }), _c("span", { staticClass: "ml-3" }, [_vm._v("Eliminar")])])] : _vm._e()], 2)], 1)], 1)]);
  }), 0)])])])]), _c("ModalAddEdit", { attrs: { "visible": _vm.openModalAddEdit }, on: { "update:visible": function($event) {
    _vm.openModalAddEdit = $event;
  }, "onAddItem": _vm.onAddItem, "onUpdateItem": _vm.onUpdateItem, "onUploadComplete": _vm.onUploadComplete } }), _c("ModalDerive", { attrs: { "file": _vm.file, "visible": _vm.showModalDerive }, on: { "update:visible": function($event) {
    _vm.showModalDerive = $event;
  }, "onAddOffice": _vm.onAddOffice } }), _c("ModalStage", { attrs: { "visible": _vm.showModalStage }, on: { "update:visible": function($event) {
    _vm.showModalStage = $event;
  }, "onBackStep": _vm.onBackStep, "onNextStep": _vm.onNextStep, "updateFiles": _vm.updateFiles } }), _c("StageModalObservationStage", { attrs: { "visible": _vm.showStageModalObservationStage }, on: { "update:visible": function($event) {
    _vm.showStageModalObservationStage = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h2", [_c("a", { attrs: { "href": "/dashboard" } }, [_c("i", { staticClass: "fas fa-tachometer-alt" })])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("TRÁMITES")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "card-header bg-info" }, [_c("h3", { staticClass: "my-0" }, [_vm._v("Todos los trámites")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Número de expediente")]), _c("th", [_vm._v("Fecha/Hora registro")]), _c("th", [_vm._v("Remitente")]), _c("th", [_vm._v("Proceso")]), _c("th", [_vm._v("Etapa")]), _c("th", [_vm._v("Fecha de fin")]), _c("th")])]);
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
